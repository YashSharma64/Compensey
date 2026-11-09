# Backlog Record 010 — Kaggle Dataset Provenance and Due Diligence Ledger

- **Date**: 2026-11-09
- **Feature**: Kaggle Dataset Provenance, Row Counts, Date Horizons & Verified Source Links
- **Scope**: Full Stack (`backend/app/services/schema_normalizer.py`, `backend/app/api/compare.py`, `frontend/src/components/DataProvenanceCard.jsx`, `frontend/src/pages/Result.jsx`)
- **Status**: Complete & Verified

## Context & Problem

Consultants and private equity analysts require verifiable dataset provenance when evaluating competitor intelligence briefs. 

Previously, the platform presented model signals (Sentiment, Growth, Stability) without immediate visual transparency regarding the underlying dataset origin. Analysts could not verify:
1. The exact row count of cleaned reviews evaluated.
2. The temporal span (`date_start` to `date_end`) covered by the data.
3. The source link pointing to the original Kaggle dataset.

Without this auditability, commercial due diligence deliverables risked client pushback on data authenticity.

## Solution & Architecture

We implemented a deterministic **Dataset Provenance Ledger** across the backend data pipelines and the frontend Result page:

1. **Temporal Horizon Extraction (`schema_normalizer.py`)**:
   During schema normalization, the system extracts the minimum and maximum parsed timestamps (`date_start` and `date_end`) formatted as `YYYY-MM-DD`.

2. **Unified Provenance Structuring (`compare.py`)**:
   The backend constructs a standardized `audit` object across all three comparison pipelines (`/compare`, `/compare/custom`, and `/compare/kaggle`). The object contains:
   - `clean_rows`: Exact integer count of valid review tensors.
   - `date_start` and `date_end`: Earliest and latest review timestamps.
   - `dataset_ref`: Kaggle dataset slug (e.g., `surajjha101/mcdonalds-store-reviews`) or custom filename.
   - `dataset_url`: Direct external link to `https://www.kaggle.com/datasets/<ref>`.

3. **Executive Provenance Card (`DataProvenanceCard.jsx`)**:
   Built a dedicated consulting component (`frontend/src/components/DataProvenanceCard.jsx`) embedded in the right column of the main Intelligence Grid. It presents:
   - Gold winner indicator tag.
   - Number of verified reviews with thousands grouping.
   - Date horizon span (`YYYY-MM-DD → YYYY-MM-DD`).
   - Clickable Kaggle source link opening the origin repository in a new browser tab with external icon (`↗`).

## Files Changed

- `backend/app/services/schema_normalizer.py`: Added date range extraction to audit payload.
- `backend/app/api/compare.py`: Unified provenance metadata builder helper (`_format_audit_meta`).
- `frontend/src/components/DataProvenanceCard.jsx`: Created provenance component (103 LOC).
- `frontend/src/pages/Result.jsx`: Integrated `DataProvenanceCard` within main Intelligence Grid (252 LOC).
- `backlog/010-kaggle-dataset-provenance-ledger.md`: Created architectural decision record.

## Verification Results

1. **Backend Integration Test**:
   Executed automated verification script testing `normalize_review_dataframe` and `_format_audit_meta`. Verified that `date_start`, `date_end`, `clean_rows`, and `dataset_url` compute accurately.
2. **Frontend Production Build**:
   Executed `npm --prefix frontend run build`. Vite completed in 680ms with 0 syntax or JSX errors.
3. **Typography & Styling Audit**:
   Confirmed zero graphical emojis in user-facing components. Formatted text in accordance with enterprise consulting design standards.

## Known Limitations & Debt

- When datasets omit a timestamp column or timestamps fail parsing, the date horizon falls back gracefully to `Continuous sample`.
