# Backlog Record 003 — Phase 1: Custom CSV Upload & Agentic Schema Normalizer

- **Date**: 2026-11-08
- **Feature**: Phase 1 Custom Data Room (CSV Drag-and-Drop + Schema Normalizer)
- **Scope**: Full Stack (`backend/app/services/`, `backend/app/api/`, `frontend/src/`)
- **Status**: Complete & Verified

---

## 1. Context & Motivation
Compensey was originally limited to two hardcoded datasets (Zomato vs Swiggy). To serve real-world strategy consulting workflows, the system needed to accept arbitrary customer review CSVs for any two competitors (e.g., Nike vs Adidas, Uber vs Lyft), normalize divergent column schemas automatically, and produce the same deterministic ML benchmarks and McKinsey strategic memos.

---

## 2. Changes Implemented

### Backend
1. **Agentic Schema Normalizer ([`backend/app/services/schema_normalizer.py`](file:///Users/yashsharma/Compensey/backend/app/services/schema_normalizer.py))**:
   - Implemented heuristic matching for review text, star ratings, and dates.
   - Built automatic rating scale normalization (converts 10-point, 1-point, and 5-point scales to standard 1.0–5.0).
   - Added robust date parsing with fallback chronological index generation.
   - Built fast Gemini 2.5 Flash schema mapping fallback for ambiguous CSV headers.
   - Enforced maximum sample cap of 25,000 rows to guarantee sub-15s response times on Render.
2. **Custom Compare Endpoint ([`backend/app/api/compare.py`](file:///Users/yashsharma/Compensey/backend/app/api/compare.py))**:
   - Refactored ML scoring into a shared pipeline generator (`_execute_scoring_pipeline`).
   - Added `POST /compare/custom` supporting multipart file uploads (`file_a`, `file_b`, `company_a`, `company_b`).
   - Added file size limit check ($\le 15$ MB).
   - Streamed SSE progress events for file upload (10%), schema normalization (20%), cleaning & sampling (30%), features (40%), sentiment (55%), velocity & anomalies (70%), SHAP (85%), and final memo (100%).

### Frontend
1. **API Client ([`frontend/src/api/compare.js`](file:///Users/yashsharma/Compensey/frontend/src/api/compare.js))**:
   - Extracted SSE stream processing into `_consumeSseStream(...)`.
   - Added `compareCustomFiles(...)` sending `multipart/form-data`.
2. **Home Landing Page ([`frontend/src/pages/Home.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Home.jsx))**:
   - Added mode toggle: **"Preset Benchmark"** (Demo Mode) and **"Custom Data Room (Upload)"** (Real Consulting Mode).
   - Built luxury drag-and-drop file upload zones for Company A and Company B with file names, sizes, and company name inputs.
3. **Results View ([`frontend/src/pages/Result.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Result.jsx))**:
   - Added **Data Provenance Audit** card displaying the exact mapped text columns and cleaned row counts for both competitors.

---

## 3. Verification & Compliance
- **Backend Test**: Tested `POST /compare/custom` using `TestClient` with non-standard column names (`UserFeedback`, `StarRating`, `CustomerComments`, `UserScore`). All columns mapped accurately and ML pipeline completed in 0.36s.
- **Frontend Build**: `npm --prefix frontend run build` succeeded in 698ms with zero errors.
- **Code Limits**:
  - `schema_normalizer.py`: 146 LOC ($\le 300$)
  - `compare.py`: 156 LOC ($\le 300$)
  - `compare.js`: 108 LOC ($\le 300$)
  - `Home.jsx`: 256 LOC ($\le 300$)
  - `Result.jsx`: 202 LOC ($\le 300$)
  - All functions have 60 lines or fewer.
- **Core Principles**: Deterministic ML models compute all numeric scores; LLM is strictly used for schema fallback and memo generation.

---

## 4. Next Steps
- **Phase 2**: Add Kaggle API search and automated download service for popular competitor review datasets.

