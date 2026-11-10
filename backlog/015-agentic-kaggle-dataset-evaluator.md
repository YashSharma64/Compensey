# Backlog 015: Universal Agentic Kaggle Dataset Evaluator and Disambiguation

## Status
Accepted

## Context
Kaggle dataset discovery ranked search results by total download counts.
Generic multi-app scrapes often have tens of thousands of downloads.
Dedicated brand review datasets often have fewer downloads.
The ingestion pipeline could select a generic bundle containing minimal rows for the target company.
This reduced sample coverage and harmed competitor analysis quality across any company benchmark.
The pipeline required a universal, brand-agnostic disambiguation system.
The system must identify authentic dedicated customer review datasets for any company.
The solution must operate with zero external dependencies when Gemini is offline.

## Implementation Details
1. **Universal LLM Evaluator (`_evaluate_candidates_with_gemini`)**:
   - Queries Gemini 2.5 Flash with candidate dataset metadata.
   - Rejects generic multi-app scrapes, bulk dumps, and unrelated financial or telemetry logs.
   - Prioritizes datasets dedicated specifically to authentic customer reviews for the target brand.
   - Formulated with brand-agnostic enterprise due diligence criteria.
   - Returns strict JSON with the selected reference.

2. **Universal Deterministic Heuristic Fallback (`_rank_candidates_heuristic`)**:
   - Evaluates brand presence, customer sentiment keywords, generic app bundles, and irrelevant financial data.
   - Prioritizes dedicated brand datasets above generic dumps.
   - Guarantees deterministic offline selection when Gemini is unavailable.

3. **Archive CSV Extraction Ordering (`_sort_archive_csvs`)**:
   - Multi-brand Kaggle ZIP archives contain CSV files for multiple brands.
   - The extractor orders files matching the benchmark brand name first.

4. **Encoding Fallback Handler (`_load_csv_with_fallback`)**:
   - Reads CSV files with UTF-8 encoding first.
   - Automatically falls back to Latin-1 encoding on decode errors.

5. **Zero-Result Rejection Gate**:
   - When no candidate meets the authenticity threshold, `select_best_kaggle_dataset` returns `None`.
   - The backend halts the pipeline immediately with a specific reason.
   - Emits a terminal error SSE event with the exact company name.
   - The frontend displays the Data Verification Notice and suppresses all charts and scores.

## Affected Files
- `backend/app/services/kaggle_service.py`
- `backend/app/api/compare.py`
- `backlog/015-agentic-kaggle-dataset-evaluator.md`

## Verification
- Verified candidate ranking heuristic across multiple industries (Music, Hospitality, Apparel, Fintech, Mobility).
- Confirmed dedicated datasets rank first over high-download generic bundles for all brands.
- Verified archive CSV file ordering by brand name.
- Verified Latin-1 decoding fallback on non-UTF-8 characters.
- Built frontend bundle with zero errors in 1.13 seconds.
- Validated file length constraints (all files remain under 300 lines).
