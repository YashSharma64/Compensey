# Backlog Record 006 — Zero-Synthetic Hardening, Live Kaggle API Integration & Defensive UX

- **Date**: 2026-11-09
- **Feature**: Zero-Synthetic Hardening, Live Kaggle Bearer Token API, and Defensive Error Recovery UX
- **Scope**: Full Stack (`backend/app/services/kaggle_service.py`, `backend/app/api/compare.py`, `frontend/src/pages/Home.jsx`)
- **Status**: Complete & Verified

---

## 1. Context & Motivation
In early testing of Kaggle Discovery, missing Kaggle credentials caused the backend to fall back to a synthetic review generator (`_generate_synthetic_benchmark`). In real consulting workflows and technical interviews, generating synthetic reviews destroys credibility. A production-grade system must enforce absolute data integrity: compute only on real datasets, connect to live authenticated APIs, and fail honestly with clear, client-friendly error handling when datasets are unavailable.

---

## 2. Changes Implemented

### Backend
1. **Eradication of Synthetic Data Generation ([`backend/app/services/kaggle_service.py`](file:///Users/yashsharma/Compensey/backend/app/services/kaggle_service.py))**:
   - Completely deleted `_generate_synthetic_benchmark` and all fake seed phrases.
   - Enforced strict failure when datasets or API credentials are not present.
2. **Kaggle REST API v1 Bearer Authentication ([`backend/app/services/kaggle_service.py`](file:///Users/yashsharma/Compensey/backend/app/services/kaggle_service.py))**:
   - Implemented `_get_kaggle_headers()` supporting both modern `Bearer KGAT_...` tokens and legacy Basic Auth.
   - Added `User-Agent: CompenseyAI/1.0` header.
   - Added `&maxSize=26214400` query parameter to the Kaggle search URL, ensuring Kaggle only returns datasets within Render's 25 MB memory boundary.
3. **Client-Facing Error Sanitization ([`backend/app/api/compare.py`](file:///Users/yashsharma/Compensey/backend/app/api/compare.py))**:
   - Removed all developer `.env` file references from client-facing error messages.
   - Standardized client error message: `"Data is not available yet for '{company}'. Add CSV file manually in Custom Data Room."`

### Frontend
1. **Error Recovery Action Button ([`frontend/src/pages/Home.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Home.jsx))**:
   - Enhanced the error banner with a one-click action button: `[ Upload CSV Manually → ]`.
   - Clicking the button automatically switches the tab to `Custom Data Room`, pre-fills the company names, and prompts the user to drag-and-drop their CSV file.
2. **Truthful UI Badges ([`frontend/src/pages/Home.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Home.jsx))**:
   - Updated benchmark footer text to accurately reflect live Kaggle REST API v1.

---

## 3. Verification & Compliance
- **Live Kaggle Test (Ola vs Rapido)**:
  - Fetched live dataset `sonalshinde123/ola-ride-reviews-dataset-sentiments-and-ratings` (10,000 real rows for Ola).
  - Fetched live dataset `chhavisharma9/ola-vs-uber-vs-rapido-reviews-dataset` (10,000 real rows for Rapido).
  - Full Scikit-learn sentiment inference, growth velocity, anomaly risk, SHAP feature extraction, and Gemini 2.5 Flash brief completed in **15.8 seconds**.
- **Missing Dataset Test (Zoho vs Snabbit)**:
  - Halts at 10% progress and emits: `"Data is not available yet for 'snabbit'. Add CSV file manually in Custom Data Room."`.
  - Zero synthetic reviews fabricated.
- **Frontend Build**: `npm --prefix frontend run build` succeeded in 662ms with zero errors.
- **Code Limits**:
  - `kaggle_service.py`: 137 LOC ($\le 300$)
  - `compare.py`: 275 LOC ($\le 300$)
  - All functions have 60 lines or fewer.

---

## 4. Next Steps
- Implement Golden Test fixtures and test suite in `backend/tests/` with `pytest`.
- Execute granular Git commits for the completed Phase 2, Phase 3, and Zero-Synthetic slices.

