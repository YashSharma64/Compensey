"""Kaggle dataset discovery, search, and secure ingestion service."""
from __future__ import annotations

import base64
import io
import json
import logging
import os
import urllib.parse
import urllib.request
import zipfile
from typing import Any, Dict, List, Optional

import pandas as pd

logger = logging.getLogger(__name__)

MAX_KAGGLE_BYTES = 25 * 1024 * 1024  # 25 MB max to protect Render memory


def _get_kaggle_headers() -> Optional[Dict[str, str]]:
    """Returns authorization headers for Kaggle API supporting Bearer token and Basic Auth."""
    key = os.getenv("KAGGLE_KEY")
    username = os.getenv("KAGGLE_USERNAME")
    if not key:
        return None
    key_clean = key.strip().strip("\"'")
    if key_clean.startswith("KGAT_"):
        return {
            "Authorization": f"Bearer {key_clean}",
            "User-Agent": "CompenseyAI/1.0",
        }
    if username:
        user_clean = username.strip().strip("\"'")
        creds = base64.b64encode(f"{user_clean}:{key_clean}".encode("utf-8")).decode("utf-8")
        return {
            "Authorization": f"Basic {creds}",
            "User-Agent": "CompenseyAI/1.0",
        }
    return None


def search_kaggle_datasets(query: str) -> List[Dict[str, Any]]:
    """
    Queries live Kaggle API for datasets matching the query.
    Returns empty list if no credentials exist or no datasets match.
    Never generates synthetic dataset candidates.
    """
    q = (query or "").lower().strip()
    if not q:
        return []

    headers = _get_kaggle_headers()
    if not headers:
        logger.warning("[kaggle] KAGGLE_KEY missing in environment.")
        return []

    try:
        url = f"https://www.kaggle.com/api/v1/datasets/list?search={urllib.parse.quote(q + ' reviews')}&fileType=csv&maxSize={MAX_KAGGLE_BYTES}&page=1"
        req = urllib.request.Request(url, headers=headers)

        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            results: List[Dict[str, Any]] = []
            for ds in data[:6]:
                total_bytes = ds.get("totalBytes", 0)
                results.append({
                    "ref": ds.get("ref", ""),
                    "title": ds.get("title", ""),
                    "size": f"{total_bytes / (1024 * 1024):.1f} MB",
                    "total_bytes": total_bytes,
                    "verified": not ds.get("isPrivate", False),
                    "download_count": ds.get("downloadCount", 0),
                    "source": "kaggle-live",
                })
            return results
    except Exception as exc:
        logger.error(f"[kaggle] Live API search failed for '{query}': {exc}")
        return []


def fetch_kaggle_dataset(dataset_ref: str, company_name: str) -> pd.DataFrame:
    """
    Downloads real CSV dataset archive from Kaggle API.
    Raises FileNotFoundError or ValueError if credentials missing or dataset unavailable.
    Never generates synthetic review data.
    """
    headers = _get_kaggle_headers()
    if not headers:
        logger.error(f"[kaggle] API credentials missing on server when requesting '{company_name}'")
        raise ValueError(
            f"Data is not available yet for '{company_name}'. Add CSV file manually in Custom Data Room."
        )

    clean_ref = dataset_ref.strip() if dataset_ref else ""
    if not clean_ref or clean_ref.startswith("curated/") or clean_ref.startswith("verified/"):
        candidates = search_kaggle_datasets(company_name)
        safe_candidates = [c for c in candidates if c.get("total_bytes", 0) <= MAX_KAGGLE_BYTES]
        selected = safe_candidates[0] if safe_candidates else (candidates[0] if candidates else None)
        if not selected:
            raise FileNotFoundError(
                f"Data is not available yet for '{company_name}'. Add CSV file manually in Custom Data Room."
            )
        clean_ref = selected["ref"]

    logger.info(f"[kaggle] Downloading live dataset '{clean_ref}' for '{company_name}'")
    url = f"https://www.kaggle.com/api/v1/datasets/download/{clean_ref}"
    req = urllib.request.Request(url, headers=headers)

    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw_bytes = resp.read()
    except Exception as exc:
        logger.error(f"[kaggle] Failed to download '{clean_ref}' for '{company_name}': {exc}")
        raise FileNotFoundError(
            f"Data is not available yet for '{company_name}'. Add CSV file manually in Custom Data Room."
        )

    if len(raw_bytes) > MAX_KAGGLE_BYTES:
        raise ValueError(
            f"Data for '{company_name}' exceeds 25 MB. Add CSV file manually in Custom Data Room."
        )

    try:
        with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
            csv_names = [f for f in zf.namelist() if f.lower().endswith(".csv") and not f.startswith("__MACOSX")]
            if not csv_names:
                raise FileNotFoundError(f"No CSV file found in Kaggle archive for '{clean_ref}'.")
            
            # Sort: prioritize filenames containing review/feedback/comment/rating
            csv_names = sorted(
                csv_names,
                key=lambda f: any(k in f.lower() for k in ["review", "comment", "feedback", "rating"]),
                reverse=True
            )
            with zf.open(csv_names[0]) as csv_file:
                df = pd.read_csv(csv_file)
                logger.info(f"[kaggle] Successfully loaded {len(df)} real rows from '{csv_names[0]}'")
                return df
    except zipfile.BadZipFile:
        return pd.read_csv(io.BytesIO(raw_bytes))
