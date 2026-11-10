"""Statistical balancer and sample size parity service for competitor intelligence."""
from __future__ import annotations

import logging
import math
from typing import Any, Dict, Tuple

import pandas as pd

logger = logging.getLogger(__name__)


def calculate_margin_of_error(n: int, confidence_z: float = 1.96) -> float:
    """Calculate the margin of error percentage for a given sample size."""
    if n <= 0:
        return 50.0
    # Standard conservative error formula with p=0.5
    moe = (confidence_z * 0.5 / math.sqrt(n)) * 100.0
    return round(min(moe, 50.0), 2)


def get_confidence_tier(n: int) -> str:
    """Return human-readable statistical confidence tier based on sample volume."""
    if n >= 2000:
        return "High Statistical Power"
    if n >= 400:
        return "Robust Sample"
    return "Exploratory Sample"


def check_temporal_overlap(df_a: pd.DataFrame, df_b: pd.DataFrame) -> Dict[str, Any]:
    """Check whether two review datasets share overlapping calendar time horizons."""
    d_a = pd.to_datetime(df_a.get("date", pd.Series([], dtype="object")), errors="coerce").dropna()
    d_b = pd.to_datetime(df_b.get("date", pd.Series([], dtype="object")), errors="coerce").dropna()

    if d_a.empty or d_b.empty:
        return {"overlap_status": "Unknown", "overlap_days": 0}

    start_a, end_a = d_a.min(), d_a.max()
    start_b, end_b = d_b.min(), d_b.max()

    overlap_start = max(start_a, start_b)
    overlap_end = min(end_a, end_b)

    if overlap_start <= overlap_end:
        days = (overlap_end - overlap_start).days
        return {
            "overlap_status": "Overlapping",
            "overlap_days": int(days),
            "overlap_start": overlap_start.strftime("%Y-%m-%d"),
            "overlap_end": overlap_end.strftime("%Y-%m-%d"),
        }

    return {
        "overlap_status": "Disjoint Periods",
        "overlap_days": 0,
        "span_a": f"{start_a.strftime('%Y-%m-%d')} to {end_a.strftime('%Y-%m-%d')}",
        "span_b": f"{start_b.strftime('%Y-%m-%d')} to {end_b.strftime('%Y-%m-%d')}",
    }


def balance_datasets_for_evaluation(
    df_a: pd.DataFrame,
    df_b: pd.DataFrame,
    company_a: str,
    company_b: str,
    random_state: int = 42,
) -> Tuple[pd.DataFrame, pd.DataFrame, Dict[str, Any]]:
    """
    Equalize sample sizes between competitors to ensure unbiased ML scoring.
    Draws a reproducible balanced sample when one competitor has excess volume.
    """
    n_a = len(df_a)
    n_b = len(df_b)

    temporal_info = check_temporal_overlap(df_a, df_b)

    if n_a == 0 or n_b == 0:
        return df_a, df_b, {
            "is_balanced": False,
            "eval_n": max(n_a, n_b),
            "margin_of_error": 50.0,
            "confidence_tier": "Low Sample",
            **temporal_info,
        }

    min_n = min(n_a, n_b)
    imbalance_ratio = max(n_a, n_b) / min_n

    if imbalance_ratio > 1.25 and min_n >= 100:
        logger.info(
            f"[balancer] Imbalance detected ({company_a}: {n_a} vs {company_b}: {n_b}). "
            f"Balancing both competitors to N={min_n} for unbiased parity."
        )
        bal_a = df_a.sample(n=min_n, random_state=random_state).reset_index(drop=True) if n_a > min_n else df_a
        bal_b = df_b.sample(n=min_n, random_state=random_state).reset_index(drop=True) if n_b > min_n else df_b
        is_balanced = True
    else:
        bal_a = df_a
        bal_b = df_b
        is_balanced = False

    eval_n = min_n
    moe = calculate_margin_of_error(eval_n)
    tier = get_confidence_tier(eval_n)

    balance_meta = {
        "is_balanced": is_balanced,
        "eval_n": int(eval_n),
        "original_rows_a": int(n_a),
        "original_rows_b": int(n_b),
        "margin_of_error": moe,
        "confidence_tier": tier,
        "imbalance_ratio": round(imbalance_ratio, 2),
        **temporal_info,
    }

    return bal_a, bal_b, balance_meta

