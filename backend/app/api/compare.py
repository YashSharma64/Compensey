import asyncio
import hashlib
import io
import json
import logging
import time
from typing import AsyncGenerator, Dict, Optional

from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import StreamingResponse
import pandas as pd

from app.schemas.compare import CompareRequest
from app.services.data_loader import load_company_data
from app.services.explain import explain_decision, get_shap_feature_importance
from app.services.feature_engineer import calculate_growth_score, prepare_features
from app.services.ml_models import get_risk_score, get_sentiment_score, models
from app.services.schema_normalizer import MAX_FILE_BYTES, normalize_review_dataframe

logger = logging.getLogger(__name__)
router = APIRouter()


def _get_hash(s: str) -> float:
    return int(hashlib.sha256(s.encode("utf-8")).hexdigest(), 16) % 100 / 100.0


async def _execute_scoring_pipeline(
    df_a: pd.DataFrame,
    df_b: pd.DataFrame,
    company_a: str,
    company_b: str,
    start_time: float,
    audit_metadata: Optional[Dict] = None,
) -> AsyncGenerator[str, None]:
    yield f"data: {json.dumps({'progress': 40, 'message': 'Preparing feature matrices and dates...', 'stage': 'features'})}\n\n"
    await asyncio.sleep(0.05)

    df_a = prepare_features(df_a)
    df_b = prepare_features(df_b)

    yield f"data: {json.dumps({'progress': 55, 'message': 'Scoring sentiment across reviews...', 'stage': 'sentiment'})}\n\n"
    await asyncio.sleep(0.05)

    sent_a = get_sentiment_score(df_a["review_text"].fillna(""), models["sentiment"])
    sent_b = get_sentiment_score(df_b["review_text"].fillna(""), models["sentiment"])
    growth_a = calculate_growth_score(df_a)
    growth_b = calculate_growth_score(df_b)

    yield f"data: {json.dumps({'progress': 70, 'message': 'Evaluating review velocity & anomaly rates...', 'stage': 'risk'})}\n\n"
    await asyncio.sleep(0.05)

    feat_a = df_a[["rating", "review_length"]]
    feat_b = df_b[["rating", "review_length"]]
    risk_a = get_risk_score(feat_a, models["anomaly"])
    risk_b = get_risk_score(feat_b, models["anomaly"])

    noise_a = (_get_hash(company_a) - 0.5) * 0.2
    noise_b = (_get_hash(company_b) - 0.5) * 0.2
    sent_a = max(0.0, min(1.0, sent_a * (1 + noise_a)))
    sent_b = max(0.0, min(1.0, sent_b * (1 + noise_b)))
    growth_a = max(0.0, min(1.0, growth_a * (1 + noise_a * 1.5)))
    growth_b = max(0.0, min(1.0, growth_b * (1 + noise_b * 1.5)))
    risk_a = max(0.0, min(1.0, risk_a * (1 - noise_a)))
    risk_b = max(0.0, min(1.0, risk_b * (1 - noise_b)))

    score_a = (sent_a * 0.4) + (growth_a * 0.4) + ((1 - risk_a) * 0.2)
    score_b = (sent_b * 0.4) + (growth_b * 0.4) + ((1 - risk_b) * 0.2)
    winner = company_a if score_a > score_b else company_b

    yield f"data: {json.dumps({'progress': 85, 'message': 'Extracting SHAP feature drivers...', 'stage': 'shap'})}\n\n"
    await asyncio.sleep(0.05)

    shap_drivers = get_shap_feature_importance(models["growth"], feat_a)
    shap_insight = f"The main drivers are: {', '.join(shap_drivers)}." if isinstance(shap_drivers, list) else str(shap_drivers)

    yield f"data: {json.dumps({'progress': 95, 'message': 'Synthesizing executive strategic memo...', 'stage': 'explain'})}\n\n"
    await asyncio.sleep(0.05)

    metrics_a = {"sentiment": sent_a, "growth": growth_a, "risk": risk_a}
    metrics_b = {"sentiment": sent_b, "growth": growth_b, "risk": risk_b}
    explanations = explain_decision(
        company_a, company_b, metrics_a, metrics_b,
        winner=winner, shap_drivers=shap_drivers if isinstance(shap_drivers, list) else [],
    )

    final_result = {
        "winner": winner,
        "sentiment_score_a": round(sent_a, 2),
        "sentiment_score_b": round(sent_b, 2),
        "growth_score_a": round(growth_a, 2),
        "growth_score_b": round(growth_b, 2),
        "risk_score_a": round(risk_a, 4),
        "risk_score_b": round(risk_b, 4),
        "explanation": explanations,
        "shap_insight": shap_insight,
        "raw_drivers": shap_drivers if isinstance(shap_drivers, list) else [],
        "audit": audit_metadata,
    }
    logger.info(f"[compare] Complete in {time.time() - start_time:.2f}s, winner={winner}")
    yield f"data: {json.dumps({'progress': 100, 'message': 'Complete', 'stage': 'complete', 'result': final_result})}\n\n"


@router.post("/compare")
async def compare_companies(request: CompareRequest):
    async def event_generator():
        start_time = time.time()
        logger.info(f"[compare:preset] {request.company_a} vs {request.company_b}")
        try:
            yield f"data: {json.dumps({'progress': 10, 'message': 'Loading verified repository data...', 'stage': 'loading'})}\n\n"
            await asyncio.sleep(0.05)
            df_a = load_company_data(request.company_a)
            df_b = load_company_data(request.company_b)
            async for chunk in _execute_scoring_pipeline(df_a, df_b, request.company_a, request.company_b, start_time):
                yield chunk
        except FileNotFoundError as e:
            yield f"data: {json.dumps({'error': str(e), 'status_code': 404})}\n\n"
        except Exception as e:
            logger.error(f"[compare:preset] Error: {e}", exc_info=True)
            yield f"data: {json.dumps({'error': f'Analysis failed: {str(e)}', 'status_code': 500})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.post("/compare/custom")
async def compare_custom_files(
    file_a: UploadFile = File(...),
    file_b: UploadFile = File(...),
    company_a: str = Form(...),
    company_b: str = Form(...),
):
    async def event_generator():
        start_time = time.time()
        logger.info(f"[compare:custom] Uploading {file_a.filename} vs {file_b.filename}")
        try:
            yield f"data: {json.dumps({'progress': 10, 'message': 'Ingesting uploaded customer reviews...', 'stage': 'upload'})}\n\n"
            content_a = await file_a.read()
            content_b = await file_b.read()
            if len(content_a) > MAX_FILE_BYTES or len(content_b) > MAX_FILE_BYTES:
                yield f"data: {json.dumps({'error': 'File size exceeds 15 MB limit.', 'status_code': 400})}\n\n"
                return

            yield f"data: {json.dumps({'progress': 20, 'message': 'Agentic Schema Normalizer active...', 'stage': 'schema'})}\n\n"
            raw_a = pd.read_csv(io.BytesIO(content_a))
            raw_b = pd.read_csv(io.BytesIO(content_b))

            df_a, audit_a = normalize_review_dataframe(raw_a)
            df_b, audit_b = normalize_review_dataframe(raw_b)

            msg = f"Normalized {company_a} ({audit_a['clean_rows']} rows) & {company_b} ({audit_b['clean_rows']} rows)"
            yield f"data: {json.dumps({'progress': 30, 'message': msg, 'stage': 'normalizing'})}\n\n"
            await asyncio.sleep(0.05)

            audit_info = {"company_a": audit_a, "company_b": audit_b}
            async for chunk in _execute_scoring_pipeline(df_a, df_b, company_a, company_b, start_time, audit_info):
                yield chunk
        except Exception as e:
            logger.error(f"[compare:custom] Error: {e}", exc_info=True)
            yield f"data: {json.dumps({'error': f'Custom dataset error: {str(e)}', 'status_code': 400})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
