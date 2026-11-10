import asyncio
import io
import json
import logging
import time
import uuid
from typing import Any, AsyncGenerator, Dict, Optional

from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import StreamingResponse
import pandas as pd

from app.schemas.compare import CompareRequest, KaggleCompareRequest
from app.services.data_loader import load_company_data
from app.services.explain import explain_decision, get_shap_feature_importance
from app.services.feature_engineer import calculate_growth_score, prepare_features
from app.services.kaggle_service import fetch_kaggle_dataset, search_kaggle_datasets, select_best_kaggle_dataset
from app.services.ml_models import get_risk_score, get_sentiment_score, models
from app.services.schema_normalizer import MAX_FILE_BYTES, normalize_review_dataframe
from app.services.statistical_balancer import balance_datasets_for_evaluation
from app.services.supabase_client import save_dossier

logger = logging.getLogger(__name__)
router = APIRouter()


def _make_event(
    stage: str, progress: int, message: str, milestone: int, start_time: float,
    telemetry: Optional[Dict[str, Any]] = None, result: Optional[Dict[str, Any]] = None,
) -> str:
    elapsed_ms = int((time.time() - start_time) * 1000)
    payload: Dict[str, Any] = {
        "stage": stage, "progress": progress, "message": message,
        "milestone": milestone, "elapsed_ms": elapsed_ms, "telemetry": telemetry or {},
    }
    if result is not None:
        payload["result"] = result
    return f"data: {json.dumps(payload)}\n\n"


def _compute_metrics_and_scores(
    df_a: pd.DataFrame, df_b: pd.DataFrame, company_a: str, company_b: str
) -> Dict[str, Any]:
    sent_a = max(0.0, min(1.0, float(get_sentiment_score(df_a["review_text"].fillna(""), models["sentiment"]))))
    sent_b = max(0.0, min(1.0, float(get_sentiment_score(df_b["review_text"].fillna(""), models["sentiment"]))))
    growth_a, growth_b = calculate_growth_score(df_a), calculate_growth_score(df_b)
    feat_a, feat_b = df_a[["rating", "review_length"]], df_b[["rating", "review_length"]]
    risk_a, risk_b = get_risk_score(feat_a, models["anomaly"]), get_risk_score(feat_b, models["anomaly"])

    score_a = (sent_a * 0.4) + (growth_a * 0.4) + ((1 - risk_a) * 0.2)
    score_b = (sent_b * 0.4) + (growth_b * 0.4) + ((1 - risk_b) * 0.2)
    winner = company_a if score_a > score_b else (company_b if score_b > score_a else "Tie (Parity)")

    return {
        "sent_a": sent_a, "sent_b": sent_b,
        "growth_a": growth_a, "growth_b": growth_b,
        "risk_a": risk_a, "risk_b": risk_b,
        "score_a": score_a, "score_b": score_b,
        "winner": winner, "feat_a": feat_a, "feat_b": feat_b,
    }


async def _execute_scoring_pipeline(
    df_a: pd.DataFrame, df_b: pd.DataFrame, company_a: str, company_b: str,
    start_time: float, audit_metadata: Optional[Dict[str, Any]] = None,
    user_id: Optional[str] = None,
) -> AsyncGenerator[str, None]:
    df_a, df_b, bal = balance_datasets_for_evaluation(df_a, df_b, company_a, company_b)
    if audit_metadata is not None:
        audit_metadata["balance_meta"] = bal

    msg = f"Parity sampling: N={bal['eval_n']} (±{bal['margin_of_error']}%)" if bal["is_balanced"] else "Preparing feature matrices..."
    t_ingest = {"rows_a": len(df_a), "rows_b": len(df_b), "balance": bal, "audit": audit_metadata}
    yield _make_event("features", 35, msg, 1, start_time, t_ingest)
    await asyncio.sleep(0.04)

    df_a, df_b = prepare_features(df_a), prepare_features(df_b)

    t_feat = {"features": ["rating", "review_length", "review_text", "date"], "rows": len(df_a) + len(df_b)}
    yield _make_event("sentiment", 50, "Scoring sentiment across reviews...", 2, start_time, t_feat)
    await asyncio.sleep(0.04)

    m = _compute_metrics_and_scores(df_a, df_b, company_a, company_b)

    t_risk = {"sent_delta": round(m["sent_a"] - m["sent_b"], 2), "growth_a": round(m["growth_a"], 2), "growth_b": round(m["growth_b"], 2)}
    yield _make_event("risk", 68, "Evaluating review velocity & anomaly rates...", 3, start_time, t_risk)
    await asyncio.sleep(0.04)

    yield _make_event("shap_calc", 76, "Computing SHAP feature attributions...", 4, start_time)
    await asyncio.sleep(0.04)

    shap_drivers = get_shap_feature_importance(models["growth"], m["feat_a"], sample_size=100)
    shap_insight = f"The main drivers are: {', '.join(shap_drivers)}." if isinstance(shap_drivers, list) else str(shap_drivers)
    t_shap = {"drivers_extracted": shap_drivers if isinstance(shap_drivers, list) else [str(shap_drivers)], "model": "SHAP-TreeExplainer"}
    yield _make_event("shap", 82, "Extracting SHAP feature drivers...", 4, start_time, t_shap)
    await asyncio.sleep(0.04)

    t_memo = {"winner": m["winner"], "score_delta": round(abs(m["score_a"] - m["score_b"]), 2)}
    yield _make_event("explain", 92, "Synthesizing executive strategic memo...", 5, start_time, t_memo)
    await asyncio.sleep(0.04)

    metrics_a = {"sentiment": m["sent_a"], "growth": m["growth_a"], "risk": m["risk_a"]}
    metrics_b = {"sentiment": m["sent_b"], "growth": m["growth_b"], "risk": m["risk_b"]}
    explanations = explain_decision(
        company_a, company_b, metrics_a, metrics_b,
        winner=m["winner"], shap_drivers=shap_drivers if isinstance(shap_drivers, list) else [],
    )

    final_result = {
        "id": str(uuid.uuid4()),
        "company_a": company_a,
        "company_b": company_b,
        "mode": (audit_metadata or {}).get("source_type", "preset"),
        "winner": m["winner"],
        "sentiment_score_a": round(m["sent_a"], 2),
        "sentiment_score_b": round(m["sent_b"], 2),
        "growth_score_a": round(m["growth_a"], 2),
        "growth_score_b": round(m["growth_b"], 2),
        "risk_score_a": round(m["risk_a"], 4),
        "risk_score_b": round(m["risk_b"], 4),
        "composite_score_a": round(m["score_a"], 3),
        "composite_score_b": round(m["score_b"], 3),
        "explanation": explanations,
        "shap_insight": shap_insight,
        "raw_drivers": shap_drivers if isinstance(shap_drivers, list) else [],
        "audit": audit_metadata,
        "balance_meta": bal,
    }
    if user_id:
        final_result["user_id"] = user_id
    try:
        await save_dossier(final_result)
    except Exception as exc:
        logger.warning(f"[compare] Dossier auto-save non-fatal: {exc}")

    logger.info(f"[compare] Complete in {time.time() - start_time:.2f}s, winner={m['winner']}")
    yield _make_event("complete", 100, "Intelligence brief ready", 5, start_time, {"status": "success"}, final_result)


def _format_audit_meta(
    comp: str, ref: Optional[str], url: Optional[str], df: pd.DataFrame, base_audit: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    b = base_audit or {}
    d = pd.to_datetime(df["date"], errors="coerce").dropna() if "date" in df.columns else pd.Series([], dtype="datetime64[ns]")
    return {
        **b,
        "company_name": comp,
        "dataset_ref": ref or "Curated Benchmark Repository",
        "dataset_url": url,
        "clean_rows": str(len(df)),
        "date_start": b.get("date_start") or (d.min().strftime("%Y-%m-%d") if not d.empty else None),
        "date_end": b.get("date_end") or (d.max().strftime("%Y-%m-%d") if not d.empty else None),
        "text_column": b.get("text_column", "review_text"),
    }


@router.post("/compare")
async def compare_companies(request: CompareRequest):
    async def event_generator():
        start_time = time.time()
        logger.info(f"[compare:preset] {request.company_a} vs {request.company_b}")
        try:
            init_tel = {"source": "curated_repository", "company_a": request.company_a, "company_b": request.company_b}
            yield _make_event("loading", 15, "Loading verified repository data...", 1, start_time, init_tel)
            await asyncio.sleep(0.04)
            df_a = load_company_data(request.company_a)
            df_b = load_company_data(request.company_b)

            z_url = "https://www.kaggle.com/datasets/himanshupoddar/zomato-bangalore-restaurants"
            audit_info = {
                "source_type": "benchmark",
                "company_a": _format_audit_meta(request.company_a, "Curated Benchmark", z_url if "zomato" in request.company_a.lower() else None, df_a),
                "company_b": _format_audit_meta(request.company_b, "Curated Benchmark", z_url if "swiggy" in request.company_b.lower() else None, df_b),
            }

            async for chunk in _execute_scoring_pipeline(
                df_a, df_b, request.company_a, request.company_b, start_time, audit_info, request.user_id
            ):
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
    user_id: Optional[str] = Form(None),
):
    async def event_generator():
        start_time = time.time()
        logger.info(f"[compare:custom] Uploading {file_a.filename} vs {file_b.filename}")
        try:
            if not user_id:
                yield f"data: {json.dumps({'error': 'Authentication required. Sign in to your Executive Workspace to upload custom datasets.', 'status_code': 401})}\n\n"
                return

            up_tel = {"file_a": file_a.filename, "file_b": file_b.filename}
            yield _make_event("upload", 10, "Ingesting uploaded customer reviews...", 1, start_time, up_tel)
            content_a = await file_a.read()
            content_b = await file_b.read()
            if len(content_a) > MAX_FILE_BYTES or len(content_b) > MAX_FILE_BYTES:
                yield f"data: {json.dumps({'error': 'File size exceeds 15 MB limit.', 'status_code': 400})}\n\n"
                return

            yield _make_event("schema", 20, "Agentic Schema Normalizer active...", 1, start_time, {"status": "normalizing"})
            raw_a = pd.read_csv(io.BytesIO(content_a))
            raw_b = pd.read_csv(io.BytesIO(content_b))

            df_a, audit_a = normalize_review_dataframe(raw_a, company_name=company_a)
            df_b, audit_b = normalize_review_dataframe(raw_b, company_name=company_b)

            msg = f"Normalized {company_a} ({audit_a['clean_rows']} rows) & {company_b} ({audit_b['clean_rows']} rows)"
            norm_tel = {"audit_a": audit_a, "audit_b": audit_b}
            yield _make_event("normalizing", 28, msg, 1, start_time, norm_tel)
            await asyncio.sleep(0.04)

            audit_info = {
                "source_type": "custom_upload",
                "company_a": _format_audit_meta(company_a, file_a.filename, None, df_a, audit_a),
                "company_b": _format_audit_meta(company_b, file_b.filename, None, df_b, audit_b),
            }
            async for chunk in _execute_scoring_pipeline(df_a, df_b, company_a, company_b, start_time, audit_info, user_id):
                yield chunk
        except Exception as e:
            logger.error(f"[compare:custom] Error: {e}", exc_info=True)
            yield f"data: {json.dumps({'error': f'Custom dataset error: {str(e)}', 'status_code': 400})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.get("/kaggle/search")
async def kaggle_search(query: str):
    """Searches Kaggle API with fallback to curated benchmark sets."""
    return {"results": search_kaggle_datasets(query)}


@router.post("/compare/kaggle")
async def compare_kaggle(request: KaggleCompareRequest):
    async def event_generator():
        start_time = time.time()
        logger.info(f"[compare:kaggle] {request.company_a} vs {request.company_b}")
        try:
            if not request.user_id:
                yield f"data: {json.dumps({'error': 'Authentication required. Sign in to your Executive Workspace to run Kaggle Discovery.', 'status_code': 401})}\n\n"
                return

            yield _make_event("kaggle_search", 10, "Connecting to Kaggle Review Repository...", 1, start_time)
            await asyncio.sleep(0.04)

            search_a = search_kaggle_datasets(request.company_a)
            search_b = search_kaggle_datasets(request.company_b)
            ref_a = request.dataset_a or select_best_kaggle_dataset(search_a, request.company_a)
            ref_b = request.dataset_b or select_best_kaggle_dataset(search_b, request.company_b)

            if not ref_a or not ref_b:
                missing = [f"'{c}'" for c, r in [(request.company_a, ref_a), (request.company_b, ref_b)] if not r]
                raise FileNotFoundError(
                    f"No authentic customer review dataset found on Kaggle for {' and '.join(missing)}. "
                    f"Upload CSV file manually in Custom Data Room."
                )

            yield _make_event("kaggle_fetch", 18, f"Ingesting Kaggle datasets for {request.company_a} & {request.company_b}...", 1, start_time, {"ref_a": ref_a, "ref_b": ref_b})
            raw_a = fetch_kaggle_dataset(ref_a, request.company_a)
            raw_b = fetch_kaggle_dataset(ref_b, request.company_b)

            yield _make_event("schema", 26, "Agentic Schema Normalizer active...", 1, start_time, {"status": "normalizing"})
            df_a, audit_a = normalize_review_dataframe(raw_a, company_name=request.company_a)
            df_b, audit_b = normalize_review_dataframe(raw_b, company_name=request.company_b)

            url_a = f"https://www.kaggle.com/datasets/{ref_a}" if ref_a and not ref_a.startswith("http") else ref_a
            url_b = f"https://www.kaggle.com/datasets/{ref_b}" if ref_b and not ref_b.startswith("http") else ref_b

            audit_info = {
                "source_type": "kaggle",
                "kaggle_ref_a": ref_a,
                "kaggle_ref_b": ref_b,
                "company_a": _format_audit_meta(request.company_a, ref_a, url_a, df_a, audit_a),
                "company_b": _format_audit_meta(request.company_b, ref_b, url_b, df_b, audit_b),
            }
            async for chunk in _execute_scoring_pipeline(
                df_a, df_b, request.company_a, request.company_b, start_time, audit_info, request.user_id
            ):
                yield chunk
        except Exception as e:
            logger.error(f"[compare:kaggle] Error: {e}", exc_info=True)
            yield f"data: {json.dumps({'error': str(e), 'status_code': 404 if isinstance(e, FileNotFoundError) else 400})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
