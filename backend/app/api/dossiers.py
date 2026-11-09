"""API endpoints for competitor intelligence dossiers."""
from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Query

from app.services.supabase_client import get_dossier_by_id, list_dossiers

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/dossiers")
@router.get("/api/dossiers")
async def get_all_dossiers(limit: int = Query(25, ge=1, le=100)) -> Dict[str, Any]:
    """Retrieves chronological competitor intelligence dossiers."""
    items = await list_dossiers(limit=limit)
    return {"dossiers": items, "count": len(items)}


@router.get("/dossiers/{dossier_id}")
@router.get("/api/dossiers/{dossier_id}")
async def get_single_dossier(dossier_id: str) -> Dict[str, Any]:
    """Retrieves one competitor intelligence dossier by identifier."""
    item = await get_dossier_by_id(dossier_id)
    if not item:
        raise HTTPException(status_code=404, detail=f"Dossier '{dossier_id}' not found.")
    return item

