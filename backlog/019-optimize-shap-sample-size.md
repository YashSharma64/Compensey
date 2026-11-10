# Backlog 019: Optimize SHAP Sample Size and Stream Health

## Status
Accepted

## Context
During production execution on Render, the comparison stream occasionally disconnected before completion.
The issue occurred between the risk calculation stage and the SHAP driver extraction stage.
The SHAP TreeExplainer evaluated 500 review samples across a 100-tree Random Forest.
On a shared single-core CPU, this calculation required 55 seconds.
During this calculation, the backend sent zero network packets.
Intermediate proxies (Cloudflare and Vercel) dropped the connection after an idle timeout.
The frontend caught the early stream closure and displayed an interrupted stream error.

## Implementation Details
1. **Optimized SHAP Sample Size ([explain.py](file:///Users/yashsharma/Compensey/backend/app/services/explain.py))**:
   - Decreased `sample_size` from 500 to 100.
   - The growth model uses only two input features: `Customer Rating` and `Review Detail (Length)`.
   - Verified that 100 samples generate the exact same driver ranking as 500 samples.
   - Reduced SHAP calculation duration from 55 seconds to under 3 seconds.

2. **Added Intermediate Stream Stage ([compare.py](file:///Users/yashsharma/Compensey/backend/app/api/compare.py))**:
   - Emitted an explicit `shap_calc` event before driver extraction.
   - Prevents network stream silence across intermediate proxies.

3. **Improved Interruption Error Guidance ([compare.js](file:///Users/yashsharma/Compensey/frontend/src/api/compare.js))**:
   - Replaced ambiguous stream closure text with clear retry guidance.

## Affected Files
- `backend/app/services/explain.py`
- `backend/app/api/compare.py`
- `frontend/src/api/compare.js`
- `backlog/019-optimize-shap-sample-size.md`

## Verification
- Verified driver importance ranking remains identical (`['Customer Rating', 'Review Detail (Length)']`).
- Measured local execution duration: complete scoring pipeline finished in 2.29 seconds.
- Verified all 8 SSE stream events delivered without network drop.
- Frontend bundle compiled with zero errors (`npm run build`).
- All modified files remain strictly under 300 lines.

