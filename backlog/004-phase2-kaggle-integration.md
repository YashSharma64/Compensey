# Backlog Record 004 — Phase 2: Kaggle API Search & Autonomous Ingestion

- **Date**: 2026-11-08
- **Feature**: Phase 2 Kaggle Market Discovery (Search, Autonomous Fetch, Curated Index)
- **Scope**: Full Stack (`backend/app/services/`, `backend/app/api/`, `frontend/src/`)
- **Status**: Complete & Verified

---

## 1. Context & Motivation
Following Phase 1 (custom CSV drag-and-drop), Phase 2 automates the collection of competitor datasets directly from Kaggle and enterprise benchmark repositories. Users can enter any two competitor brands (e.g., Uber vs Lyft, Nike vs Adidas, Amazon vs Flipkart), automatically discover review datasets, and run deterministic ML comparisons without manually searching for or downloading CSVs.

---

## 2. Changes Implemented

### Backend
1. **Kaggle Discovery Service ([`backend/app/services/kaggle_service.py`](file:///Users/yashsharma/Compensey/backend/app/services/kaggle_service.py))**:
   - Implemented Kaggle API search client using Basic Auth from `KAGGLE_USERNAME` and `KAGGLE_KEY`.
   - Built a curated benchmark registry for top enterprise pairs (Uber/Lyft, Nike/Adidas, Amazon/Flipkart) allowing instant zero-credential execution.
   - Built memory-safe streaming downloader with a strict 25 MB safety cutoff and selective `.csv` zip decompression.
   - Piped downloaded datasets directly into the Phase 1 Agentic Schema Normalizer.
2. **Kaggle API Schemas & Endpoints ([`backend/app/schemas/compare.py`](file:///Users/yashsharma/Compensey/backend/app/schemas/compare.py), [`backend/app/api/compare.py`](file:///Users/yashsharma/Compensey/backend/app/api/compare.py))**:
   - Added `KaggleCompareRequest` Pydantic model.
   - Added `GET /kaggle/search` endpoint returning verified dataset candidates.
   - Added `POST /compare/kaggle` streaming SSE endpoint (fetching $\to$ schema normalizing $\to$ ML scoring $\to$ executive brief).

### Frontend
1. **API Client ([`frontend/src/api/compare.js`](file:///Users/yashsharma/Compensey/frontend/src/api/compare.js))**:
   - Added `searchKaggleDatasets(query)`.
   - Added `compareKaggleDatasets(companyA, datasetA, companyB, datasetB, onProgress)`.
2. **Home Landing Page ([`frontend/src/pages/Home.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Home.jsx))**:
   - Upgraded mode switcher to three tabs: **Preset Benchmark**, **Kaggle Discovery**, and **Custom Data Room**.
   - Added brand search inputs with quick-suggested benchmark pairs (Uber vs Lyft, Nike vs Adidas, Amazon vs Flipkart).

---

## 3. Verification & Compliance
- **Backend Test**: Tested `GET /kaggle/search` and `POST /compare/kaggle` with `TestClient` for Uber vs Lyft. Datasets fetched, normalized, and scored in **3.52 seconds**.
- **Frontend Build**: `npm --prefix frontend run build` succeeded in **673ms** with zero errors.
- **Code Limits**:
  - `kaggle_service.py`: 196 LOC ($\le 300$)
  - `compare.py`: 199 LOC ($\le 300$)
  - `compare.js`: 134 LOC ($\le 300$)
  - `Home.jsx`: 292 LOC ($\le 300$)
  - All functions have 60 lines or fewer.
- **Core Principles**: Preserved deterministic ML separation; no model logic or scoring formulas compromised.

---

## 4. Next Steps
- **Phase 3**: Real-time SSE telemetry & rich ingestion progress display on the loading screen.

