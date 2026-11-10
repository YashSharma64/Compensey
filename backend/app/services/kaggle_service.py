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
from pathlib import Path
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
import pandas as pd

from app.services.gemini_langchain import gemini_generate_text

logger = logging.getLogger(__name__)

_ENV_PATH = Path(__file__).resolve().parent.parent.parent / ".env"
if _ENV_PATH.exists():
    load_dotenv(dotenv_path=_ENV_PATH)

MAX_KAGGLE_BYTES = 25 * 1024 * 1024  # 25 MB max to protect memory


def _get_kaggle_headers() -> Optional[Dict[str, str]]:
    """Return authorization headers for Kaggle API supporting Bearer token and Basic Auth."""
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


def _rank_candidates_heuristic(candidates: List[Dict[str, Any]], brand: str) -> List[Dict[str, Any]]:
    """Rank datasets by brand specificity, review relevance, and clean signal."""
    b = brand.lower().strip()

    def score(c: Dict[str, Any]) -> tuple[int, int]:
        title = c.get("title", "").lower()
        ref = c.get("ref", "").lower()

        has_review = any(k in title or k in ref for k in [
            "review", "comment", "feedback", "rating", "sentiment", "customer", "opinion"
        ])
        has_brand = b in title or b in ref

        is_generic_dump = any(g in title or g in ref for g in [
            "multilingual", "multi-app", "multi app", "all app", "top app",
            "play store apps", "100+", "1000+", "various apps", "collection of apps"
        ])
        is_irrelevant_data = any(irr in title or irr in ref for irr in [
            "stock price", "stock data", "share price", "financial statement", "telemetry", "sensor"
        ])

        if has_brand and has_review and not is_generic_dump and not is_irrelevant_data:
            priority = 4
        elif has_brand and has_review and not is_irrelevant_data:
            priority = 3
        elif has_brand and not is_generic_dump and not is_irrelevant_data:
            priority = 2
        elif has_brand and not is_irrelevant_data:
            priority = 1
        else:
            priority = 0

        return (priority, int(c.get("download_count", 0)))

    return sorted(candidates, key=score, reverse=True)


def _evaluate_candidates_with_gemini(candidates: List[Dict[str, Any]], brand: str) -> Optional[str]:
    """Use Gemini 2.5 Flash to disambiguate the authentic dedicated review dataset."""
    if not candidates:
        return None

    summary = [
        {"ref": c.get("ref"), "title": c.get("title"), "downloads": c.get("download_count", 0)}
        for c in candidates[:10]
    ]
    prompt = (
        f"You are an enterprise Data Due Diligence Auditor evaluating data sources for competitor intelligence.\n"
        f"Target company to benchmark: '{brand}'.\n"
        f"Candidate Kaggle datasets:\n{json.dumps(summary, indent=2)}\n\n"
        f"Evaluation criteria:\n"
        f"1. Select the candidate dataset that is specifically dedicated to authentic customer reviews and user feedback for '{brand}'.\n"
        f"2. Strictly REJECT generic multi-app collections, bulk app scrapes, or multi-company dumps where '{brand}' is merely a minor sub-item.\n"
        f"3. Strictly REJECT non-review datasets (e.g. stock market price histories, financial ticker logs, sensor telemetry).\n"
        f"4. If NO candidate is an authentic dedicated customer review dataset for '{brand}', return {{\"selected_ref\": null, \"reason\": \"No dedicated customer review dataset found\"}}.\n"
        f"5. Return ONLY a single JSON object in this format: {{\"selected_ref\": \"author/dataset-name\" or null, \"reason\": \"short reason\"}}."
    )
    try:
        res = gemini_generate_text(prompt)
        if res:
            cleaned = res.strip()
            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```")[1].split("```")[0].strip()
            parsed = json.loads(cleaned)
            selected_ref = parsed.get("selected_ref")
            if not selected_ref or str(selected_ref).lower() in ["null", "none"]:
                logger.info(f"[kaggle:gemini] No authentic candidate verified for '{brand}': {parsed.get('reason')}")
                return None
            matched = next((c["ref"] for c in candidates if c["ref"].lower() == str(selected_ref).lower().strip()), None)
            if matched:
                logger.info(f"[kaggle:gemini] Selected authentic dataset '{matched}' for '{brand}'")
                return matched
    except Exception as exc:
        logger.warning(f"[kaggle:gemini] Evaluation skipped: {exc}")

    return None


def select_best_kaggle_dataset(candidates: List[Dict[str, Any]], brand: str) -> Optional[str]:
    """Select the best authentic dataset candidate using Gemini with heuristic fallback."""
    if not candidates:
        return None
    safe = [c for c in candidates if c.get("total_bytes", 0) <= MAX_KAGGLE_BYTES]
    pool = safe if safe else candidates

    selected = _evaluate_candidates_with_gemini(pool, brand)
    if selected:
        return selected

    ranked = _rank_candidates_heuristic(pool, brand)
    if not ranked:
        return None

    top = ranked[0]
    b = brand.lower().strip()
    title = top.get("title", "").lower()
    ref = top.get("ref", "").lower()
    if b not in title and b not in ref:
        logger.warning(f"[kaggle:heuristic] Rejection: No candidate contains brand '{brand}' in metadata")
        return None

    return top.get("ref")


def search_kaggle_datasets(query: str) -> List[Dict[str, Any]]:
    """
    Query live Kaggle API for datasets matching the query.
    Return ordered list with dedicated brand datasets first.
    """
    q = (query or "").lower().strip()
    if not q:
        return []

    headers = _get_kaggle_headers()
    if not headers:
        logger.warning("[kaggle] KAGGLE_KEY missing in environment.")
        return []

    try:
        url = (
            f"https://www.kaggle.com/api/v1/datasets/list?"
            f"search={urllib.parse.quote(q + ' reviews')}&fileType=csv&maxSize={MAX_KAGGLE_BYTES}&page=1"
        )
        req = urllib.request.Request(url, headers=headers)

        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            results: List[Dict[str, Any]] = []
            for ds in data[:12]:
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
            return _rank_candidates_heuristic(results, q)
    except Exception as exc:
        logger.error(f"[kaggle] Live API search failed for '{query}': {exc}")
        return []


def _sort_archive_csvs(csv_names: List[str], company_name: str) -> List[str]:
    """Sort archive CSV files with brand and review matches first."""
    b = company_name.lower().strip()

    def csv_score(filename: str) -> tuple[int, int]:
        fn = filename.lower()
        has_brand = 1 if b in fn else 0
        has_review = 1 if any(k in fn for k in [
            "review", "comment", "feedback", "rating", "sentiment", "customer", "opinion"
        ]) else 0
        return (has_brand, has_review)

    return sorted(csv_names, key=csv_score, reverse=True)


def _load_csv_with_fallback(file_obj_or_bytes: Any) -> pd.DataFrame:
    """Load CSV with UTF-8 first, then fallback to Latin-1 encoding."""
    try:
        if hasattr(file_obj_or_bytes, "seek"):
            file_obj_or_bytes.seek(0)
        return pd.read_csv(file_obj_or_bytes, encoding="utf-8")
    except UnicodeDecodeError:
        if hasattr(file_obj_or_bytes, "seek"):
            file_obj_or_bytes.seek(0)
        return pd.read_csv(file_obj_or_bytes, encoding="latin-1")


def fetch_kaggle_dataset(dataset_ref: str, company_name: str) -> pd.DataFrame:
    """
    Download real CSV dataset archive from Kaggle API.
    Raise FileNotFoundError or ValueError if credentials missing or dataset unavailable.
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
        selected_ref = select_best_kaggle_dataset(candidates, company_name)
        if not selected_ref:
            raise FileNotFoundError(
                f"Data is not available yet for '{company_name}'. Add CSV file manually in Custom Data Room."
            )
        clean_ref = selected_ref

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

            sorted_csvs = _sort_archive_csvs(csv_names, company_name)
            with zf.open(sorted_csvs[0]) as csv_file:
                df = _load_csv_with_fallback(csv_file)
                logger.info(f"[kaggle] Successfully loaded {len(df)} real rows from '{sorted_csvs[0]}'")
                return df
    except zipfile.BadZipFile:
        return _load_csv_with_fallback(io.BytesIO(raw_bytes))
