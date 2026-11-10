# Backlog 020: Correct Provenance URL and Enforce Strict Preset Guard

## Status
Accepted

## Context
During platform verification, the preset benchmark audit card displayed a misleading Kaggle URL (`himanshupoddar/zomato-bangalore-restaurants`).
That dataset contains restaurant menus and dining spot records in Bangalore.
The actual datasets used by Compensey (`zomato_clean.csv` and `swiggy_clean.csv`) contain 100,000 real Google Play Store user reviews.
Additionally, the data loader contained a legacy fallback that mapped unknown company names to Zomato files.
Users require authentic provenance links and strict error rejection when data is unavailable.

## Implementation Details
1. **Corrected Benchmark Provenance URL ([compare.py](file:///Users/yashsharma/Compensey/backend/app/api/compare.py))**:
   - Replaced the hardcoded Bangalore restaurant link with the authentic Kaggle dataset URL:
     `https://www.kaggle.com/datasets/saloni1712/zomato-and-swiggy-play-store-reviews`.
   - Updated the dataset title to `Zomato & Swiggy Play Store Reviews`.

2. **Eliminated Random File Fallback ([data_loader.py](file:///Users/yashsharma/Compensey/backend/app/services/data_loader.py))**:
   - Removed the legacy fallback that assigned Zomato reviews to unknown company queries.
   - Raised an explicit `FileNotFoundError` when an unsupported company name is queried in preset mode.
   - Instructs users to use Kaggle Discovery or Custom Data Room for non-preset brands.

## Affected Files
- `backend/app/api/compare.py`
- `backend/app/services/data_loader.py`
- `backlog/020-correct-provenance-url-and-strict-preset-guard.md`

## Verification
- Verified preset comparison loads authentic Play Store reviews and outputs valid provenance links.
- Verified unsupported preset queries immediately return HTTP 404 SSE error events with explicit explanations.
- All modified files remain strictly under 300 lines.

