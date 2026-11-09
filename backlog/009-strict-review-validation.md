# Backlog Record 009 — Strict Review Dataset Validation and Zero-False-Solution Gate

- **Date**: 2026-11-09
- **Feature**: Strict Natural Language Review Text Validation and Provenance Integrity Gate
- **Scope**: Full Stack (`backend/app/services/schema_normalizer.py`, `backend/app/services/kaggle_service.py`, `backend/app/api/compare.py`, `frontend/src/pages/Home.jsx`)
- **Status**: Complete and Verified

---

## 1. Context and Problem
During a Kaggle benchmark between Bain and McKinsey, the normalizer encountered a McKinsey dataset that contained only web links (`sourceURLs`) without genuine customer review sentences.
Previously, the fallback algorithm picked the longest string column.
This mapped `sourceURLs` as customer review text.
The ML models analyzed URLs as sentiment, assigned synthetic ratings, and produced a 1.00 anomaly score.
This created a false solution for a company whose review data did not exist on Kaggle.
Consulting tools must never present false or corrupted conclusions from invalid datasets.
If verified review text does not exist, the platform must halt immediately and explain why.

---

## 2. Solution and Architecture

1. **Content and Vocabulary Disqualification**:
   - Disqualified columns whose names contain metadata terms: `url`, `link`, `href`, `id`, `uuid`, `email`, `hash`, `token`, `address`, `website`, `image`, `photo`, `source`.
   - Implemented `_is_valid_review_text_series(series)`.
   - Rejects columns where $>15\%$ of sampled entries are URLs or web links.
   - Rejects columns where average word count is $< 2.5$ words per entry (real reviews contain sentences).
   - Rejects columns where unique entry ratios are $< 5\%$ (repetitive status codes or categories).

2. **Zero-False-Solution Rejection Gate**:
   - If no column passes the natural language review criteria, `normalize_review_dataframe` raises `FileNotFoundError`.
   - The error message reports the exact technical reason:
     `"Data is not available yet for '{company}'. Reason: {rejection_reason}. Add CSV file manually in Custom Data Room."`

3. **Priority CSV Archive Parsing**:
   - In `kaggle_service.py`, Kaggle zip archives now sort and prioritize CSV files named with `review`, `comment`, `feedback`, or `rating` keywords over metadata files.

4. **Executive Error Banner in UI**:
   - Updated `Home.jsx` with an executive **Data Verification Notice** banner.
   - Clearly explains why the dataset was rejected.
   - Provides a direct one-click button: `[ Upload CSV Manually → ]`.

---

## 3. Files Modified
- [`backend/app/services/schema_normalizer.py`](file:///Users/yashsharma/Compensey/backend/app/services/schema_normalizer.py) — Added review content validation, URL rejection, and strict failure gates.
- [`backend/app/services/kaggle_service.py`](file:///Users/yashsharma/Compensey/backend/app/services/kaggle_service.py) — Added intelligent review CSV prioritization in multi-file zip archives.
- [`backend/app/api/compare.py`](file:///Users/yashsharma/Compensey/backend/app/api/compare.py) — Forwarded company names to normalizer for clear rejection messaging.
- [`frontend/src/pages/Home.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Home.jsx) — Redesigned error banner with structured provenance alert.

---

## 4. Verification and Compliance
- **Automated Validation Test**:
  - Tested DataFrame with `sourceURLs` column: Rejected with `"No natural language text columns found (string columns only contain URLs, IDs, or metadata)"`.
  - Tested DataFrame with real human review sentences: Successfully accepted as `review_text`.
- **Frontend Production Build**: `npm --prefix frontend run build` completed in 712ms with zero errors.
- **Python Syntax Check**: Validated via `py_compile` with zero errors.
- **Code Limits**:
  - `schema_normalizer.py`: 230 lines ($\le 300$).
  - `kaggle_service.py`: 141 lines ($\le 300$).
  - `compare.py`: 277 lines ($\le 300$).
  - All functions contain fewer than 60 lines.

