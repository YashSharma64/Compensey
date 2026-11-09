# Backlog Record 005 — Phase 3: Real-Time SSE Telemetry & Observability Suite

- **Date**: 2026-11-08
- **Feature**: Real-Time SSE Telemetry, Multi-Stage Milestones & Streaming Audit Terminal
- **Scope**: Full Stack (`backend/app/api/`, `backend/app/schemas/`, `frontend/src/`)
- **Status**: Complete & Verified

---

## 1. Context & Motivation
Following Phase 1 (Custom File Upload) and Phase 2 (Kaggle Integration), the analysis pipeline takes 5 to 20 seconds depending on dataset size. The legacy interface displayed a single generic progress bar. For enterprise consultants and executive users, a black-box spinner reduces credibility. Phase 3 introduces a real-time observability suite streaming structured stage telemetry, sequential milestone pills, data quality metrics, and millisecond-accurate audit logs directly to the user.

---

## 2. Changes Implemented

### Backend
1. **SSE Schemas ([`backend/app/schemas/compare.py`](file:///Users/yashsharma/Compensey/backend/app/schemas/compare.py))**:
   - Added `TelemetryPayload` model declaring `stage`, `progress`, `message`, `elapsed_ms`, and `details`.
2. **Comparison Route Telemetry ([`backend/app/api/compare.py`](file:///Users/yashsharma/Compensey/backend/app/api/compare.py))**:
   - Implemented helper `_make_event` emitting structured JSON payloads for every SSE stage.
   - Refactored `_compute_metrics_and_scores` into a dedicated helper to enforce the $\le 60$ lines per function rule.
   - Emitted structured telemetry for all stages:
     - `loading`/`upload`/`kaggle_fetch`: Emitted company names, file sizes, and repository refs.
     - `features`: Emitted feature matrix dimensions and total review row counts.
     - `sentiment`: Emitted sentiment scores and feature vector status.
     - `risk`: Emitted review velocity delta and anomaly scores.
     - `shap`: Emitted extracted driver feature names from TreeExplainer.
     - `explain`: Emitted calculated score delta and winner identity.
     - `complete`: Emitted full structured result and total execution duration.
3. **Model Retries Optimization ([`backend/app/services/gemini_langchain.py`](file:///Users/yashsharma/Compensey/backend/app/services/gemini_langchain.py))**:
   - Configured `max_retries=1` on `ChatGoogleGenerativeAI` to ensure instant deterministic fallback when network connectivity is absent.

### Frontend
1. **Executive Loading Suite ([`frontend/src/components/LoadingOverlay.jsx`](file:///Users/yashsharma/Compensey/frontend/src/components/LoadingOverlay.jsx))**:
   - Replaced basic spinner with a 5-step milestone stepper (`INGEST`, `SENTIMENT`, `VELOCITY`, `SHAP`, `MEMO`).
   - Added live data quality audit banner showing exact ingested record counts and schema status.
   - Implemented real-time streaming audit terminal log with auto-scrolling execution traces and millisecond timestamps.
   - Maintained luxury pitch-black styling (`#000000`, `#D4AF37`) with gold metallic progress bar.
2. **SSE Consumer ([`frontend/src/api/compare.js`](file:///Users/yashsharma/Compensey/frontend/src/api/compare.js))**:
   - Passed full structured event data to the `onProgress` consumer callback.

---

## 3. Verification & Compliance
- **Backend Test**: Tested full pipeline with `TestClient` across 100,000 total reviews (50,000 Zomato, 50,000 Swiggy). All 7 SSE telemetry events streamed with monotonic progress and millisecond timings.
- **Offline Fallback Speed**: Tested with `GEMINI_API_KEY=""`. Entire deterministic ML pipeline and 3-sentence grounded fallback memo completed in 4.58 seconds.
- **Frontend Build**: `npm --prefix frontend run build` completed in 665ms with zero errors.
- **Code Limits**:
  - `compare.py`: 270 LOC ($\le 300$)
  - `LoadingOverlay.jsx`: 169 LOC ($\le 300$)
  - All functions have 60 lines or fewer.
- **Core Principles**: Deterministic ML calculates all scores; generative layer writes prose; fallback engine works completely offline.

---

## 4. Next Steps
- Implement Golden Test fixtures and suite in `backend/tests/` to lock deterministic baseline scores against regressions.

