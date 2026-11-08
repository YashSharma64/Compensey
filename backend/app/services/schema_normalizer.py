"""Agentic Schema Normalizer for customer review datasets."""
from __future__ import annotations

import json
import logging
import os
import re
from typing import Dict, Optional, Tuple

import numpy as np
import pandas as pd

from app.services.gemini_langchain import gemini_generate_text

logger = logging.getLogger(__name__)

MAX_SAMPLE_ROWS = 25000
MAX_FILE_BYTES = 15 * 1024 * 1024  # 15 MB

TEXT_CANDIDATES = [
    "review_text", "review", "reviews", "comment", "comments", "text",
    "content", "feedback", "review_body", "body", "description", "message"
]
RATING_CANDIDATES = [
    "rating", "score", "stars", "grade", "user_rating", "star_rating", "rate"
]
DATE_CANDIDATES = [
    "date", "timestamp", "created_at", "review_date", "time", "datetime", "posted_date"
]


def _match_by_name(columns: list[str], candidates: list[str]) -> Optional[str]:
    lowered = {c.lower().strip().replace(" ", "_"): c for c in columns}
    for cand in candidates:
        if cand in lowered:
            return lowered[cand]
    for col_norm, col_orig in lowered.items():
        for cand in candidates:
            if cand in col_norm:
                return col_orig
    return None


def _find_text_column(df: pd.DataFrame) -> Optional[str]:
    matched = _match_by_name(list(df.columns), TEXT_CANDIDATES)
    if matched:
        return matched
    str_cols = [c for c in df.columns if df[c].dtype == object]
    if not str_cols:
        return None
    # Pick column with largest average string length
    return max(str_cols, key=lambda c: df[c].fillna("").astype(str).str.len().mean())


def _find_rating_column(df: pd.DataFrame) -> Optional[str]:
    matched = _match_by_name(list(df.columns), RATING_CANDIDATES)
    if matched:
        return matched
    num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]
    for c in num_cols:
        vals = df[c].dropna()
        if not vals.empty and vals.min() >= 0 and vals.max() <= 10:
            return c
    return None


def _find_date_column(df: pd.DataFrame) -> Optional[str]:
    matched = _match_by_name(list(df.columns), DATE_CANDIDATES)
    if matched:
        return matched
    for c in df.columns:
        if df[c].dtype == object:
            sample = df[c].dropna().head(10).astype(str)
            if sample.str.contains(r"\d{4}[-/]\d{1,2}[-/]\d{1,2}").any():
                return c
    return None


def _gemini_schema_map(df: pd.DataFrame) -> Dict[str, str]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return {}
    sample = df.head(3).to_dict(orient="records")
    prompt = f"""You are a data engineer. Given this CSV sample, identify which column corresponds to:
1. "review_text" (customer written text)
2. "rating" (numeric score)
3. "date" (timestamp or date)

Sample data:
{json.dumps(sample, default=str)}

Return strictly valid JSON with no markdown and no explanation:
{{"review_text": "col_name", "rating": "col_name", "date": "col_name"}}
"""
    try:
        raw = gemini_generate_text(prompt, api_key=api_key)
        if raw:
            cleaned = re.sub(r"^```json\s*|\s*```$", "", raw.strip(), flags=re.MULTILINE)
            mapping = json.loads(cleaned)
            return {k: v for k, v in mapping.items() if v in df.columns}
    except Exception as e:
        logger.warning(f"[normalizer] Gemini schema map failed: {e}")
    return {}


def _normalize_ratings(series: pd.Series) -> pd.Series:
    numeric = pd.to_numeric(series, errors="coerce").fillna(3.0)
    max_val = numeric.max()
    if max_val > 5.0 and max_val <= 10.0:
        return (numeric / 2.0).clip(1.0, 5.0)
    if max_val <= 1.0:
        return (numeric * 4.0 + 1.0).clip(1.0, 5.0)
    return numeric.clip(1.0, 5.0)


def normalize_review_dataframe(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, str]]:
    """Normalizes an arbitrary review DataFrame into standard schema."""
    original_rows = len(df)
    col_text = _find_text_column(df)
    col_rating = _find_rating_column(df)
    col_date = _find_date_column(df)

    if not col_text or not col_rating:
        llm_map = _gemini_schema_map(df)
        col_text = col_text or llm_map.get("review_text")
        col_rating = col_rating or llm_map.get("rating")
        col_date = col_date or llm_map.get("date")

    if not col_text:
        raise ValueError("Could not detect a customer review text column in dataset.")

    normalized = pd.DataFrame()
    normalized["review_text"] = df[col_text].fillna("").astype(str).str.strip()
    normalized = normalized[normalized["review_text"] != ""]

    if col_rating and col_rating in df.columns:
        normalized["rating"] = _normalize_ratings(df.loc[normalized.index, col_rating])
    else:
        normalized["rating"] = 3.0

    if col_date and col_date in df.columns:
        parsed_dates = pd.to_datetime(df.loc[normalized.index, col_date], errors="coerce")
        if parsed_dates.isna().mean() > 0.5:
            now = pd.Timestamp.now()
            normalized["date"] = [now - pd.Timedelta(days=i) for i in range(len(normalized))]
        else:
            normalized["date"] = parsed_dates.ffill().bfill().fillna(pd.Timestamp.now())
    else:
        now = pd.Timestamp.now()
        normalized["date"] = [now - pd.Timedelta(days=i) for i in range(len(normalized))]

    if len(normalized) > MAX_SAMPLE_ROWS:
        normalized = normalized.sample(n=MAX_SAMPLE_ROWS, random_state=42).reset_index(drop=True)
    else:
        normalized = normalized.reset_index(drop=True)

    audit = {
        "text_column": col_text or "unknown",
        "rating_column": col_rating or "synthesized",
        "date_column": col_date or "synthesized",
        "original_rows": str(original_rows),
        "clean_rows": str(len(normalized)),
    }
    logger.info(f"[normalizer] Audit: {audit}")
    return normalized, audit
