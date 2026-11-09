"""Supabase client for persisting and retrieving competitor intelligence dossiers."""
from __future__ import annotations

import datetime
import logging
import os
import uuid
from typing import Any, Dict, List, Optional

import httpx

logger = logging.getLogger(__name__)

# In-memory resilience cache if Supabase is unconfigured or offline
_IN_MEMORY_DOSSIERS: Dict[str, Dict[str, Any]] = {}


def _get_supabase_config() -> Optional[tuple[str, str]]:
    url = os.getenv("SUPABASE_URL", "").strip().strip("\"'")
    key = (
        os.getenv("SUPABASE_KEY")
        or os.getenv("SUPABASE_PUBLISHABLE_KEY")
        or os.getenv("SUPABASE_ANON_KEY")
        or os.getenv("SUPABASE_SECRET_KEY")
        or ""
    ).strip().strip("\"'")
    if not url or not key:
        return None
    return url.rstrip("/"), key


def get_public_auth_config() -> Dict[str, Optional[str]]:
    """Returns safe public connection parameters for client authentication."""
    config = _get_supabase_config()
    if not config:
        return {"supabase_url": None, "supabase_key": None}
    url, key = config
    pub_key = os.getenv("SUPABASE_PUBLISHABLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or key
    return {"supabase_url": url, "supabase_key": pub_key}


async def save_dossier(data: Dict[str, Any]) -> Dict[str, Any]:
    """Persists a completed competitor dossier to Supabase with in-memory fallback."""
    dossier_id = data.get("id") or str(uuid.uuid4())
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()

    record: Dict[str, Any] = {
        "id": dossier_id,
        "company_a": data.get("company_a", "Company A"),
        "company_b": data.get("company_b", "Company B"),
        "mode": data.get("mode", "preset"),
        "winner": data.get("winner", ""),
        "composite_score_a": data.get("composite_score_a"),
        "composite_score_b": data.get("composite_score_b"),
        "sentiment_score_a": data.get("sentiment_score_a"),
        "sentiment_score_b": data.get("sentiment_score_b"),
        "growth_score_a": data.get("growth_score_a"),
        "growth_score_b": data.get("growth_score_b"),
        "risk_score_a": data.get("risk_score_a"),
        "risk_score_b": data.get("risk_score_b"),
        "explanation": data.get("explanation") or [],
        "shap_insight": data.get("shap_insight", ""),
        "raw_drivers": data.get("raw_drivers") or [],
        "audit": data.get("audit") or {},
        "created_at": data.get("created_at") or now_iso,
    }
    if data.get("user_id"):
        record["user_id"] = data["user_id"]

    # Save to local cache first
    _IN_MEMORY_DOSSIERS[dossier_id] = record

    config = _get_supabase_config()
    if not config:
        logger.info(f"[supabase] Stored dossier '{dossier_id}' in local fallback cache.")
        return record

    url, key = config
    endpoint = f"{url}/rest/v1/dossiers"
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(endpoint, json=record, headers=headers)
            if resp.status_code in (200, 201):
                res_json = resp.json()
                logger.info(f"[supabase] Successfully saved dossier '{dossier_id}' to cloud DB.")
                return res_json[0] if isinstance(res_json, list) and res_json else record
            logger.warning(f"[supabase] Insert returned {resp.status_code}: {resp.text}")
    except Exception as exc:
        logger.error(f"[supabase] Failed to save dossier to cloud DB: {exc}")

    return record


async def list_dossiers(limit: int = 25, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
    """Retrieves chronological list of saved dossiers from Supabase or local cache."""
    config = _get_supabase_config()
    if config:
        url, key = config
        user_filter = f"&user_id=eq.{user_id.strip()}" if user_id and user_id.strip() else ""
        endpoint = f"{url}/rest/v1/dossiers?select=*&order=created_at.desc&limit={limit}{user_filter}"
        headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}",
        }
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.get(endpoint, headers=headers)
                if resp.status_code == 200:
                    return resp.json()
                logger.warning(f"[supabase] List query returned {resp.status_code}: {resp.text}")
        except Exception as exc:
            logger.error(f"[supabase] Failed to query cloud dossiers: {exc}")

    # Fallback to local cache sorted by created_at descending
    cached = list(_IN_MEMORY_DOSSIERS.values())
    if user_id and user_id.strip():
        cached = [d for d in cached if d.get("user_id") == user_id.strip()]
    cached.sort(key=lambda d: d.get("created_at", ""), reverse=True)
    return cached[:limit]


async def get_dossier_by_id(dossier_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a single dossier by UUID from Supabase or local cache."""
    clean_id = dossier_id.strip()
    config = _get_supabase_config()
    if config:
        url, key = config
        endpoint = f"{url}/rest/v1/dossiers?id=eq.{clean_id}&select=*"
        headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}",
        }
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.get(endpoint, headers=headers)
                if resp.status_code == 200:
                    items = resp.json()
                    if items:
                        return items[0]
        except Exception as exc:
            logger.error(f"[supabase] Failed to get dossier '{clean_id}': {exc}")

    return _IN_MEMORY_DOSSIERS.get(clean_id)

