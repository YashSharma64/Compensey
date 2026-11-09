from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class CompareRequest(BaseModel):
    company_a: str
    company_b: str
    user_id: Optional[str] = None


class KaggleCompareRequest(BaseModel):
    company_a: str
    company_b: str
    dataset_a: Optional[str] = None
    dataset_b: Optional[str] = None
    user_id: Optional[str] = None


class TelemetryPayload(BaseModel):
    stage: str
    progress: int
    message: str
    elapsed_ms: Optional[int] = None
    details: Optional[Dict[str, Any]] = None


class CompareResponse(BaseModel):
    winner: str
    sentiment_score_a: float
    sentiment_score_b: float
    growth_score_a: float
    growth_score_b: float
    risk_score_a: float
    risk_score_b: float
    composite_score_a: Optional[float] = None
    composite_score_b: Optional[float] = None
    explanation: List[str]
    shap_insight: str
    raw_drivers: Optional[List[str]] = None
    audit: Optional[Dict[str, Any]] = None
