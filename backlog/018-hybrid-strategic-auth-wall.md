# Backlog 018: Hybrid Strategic Authentication Wall (Model 1 + Model 4)

## Status
Accepted

## Context
Compensey requires a product conversion model for enterprise and executive users.
Visitors must be able to explore the platform without friction.
The preset benchmark (Zomato vs Swiggy) serves as an open public demonstration.
Live Kaggle discovery and custom CSV data rooms consume external network and compute resources.
Forward-looking strategic scenario queries require authenticated executive access.
Private dossier persistence must link to authenticated user workspaces.

## Implementation Details
1. **Public Demo Access (Model 1)**:
   - Preset benchmark comparison (`/compare`) remains open to all unauthenticated visitors.
   - Visitors inspect full machine learning scores, SHAP feature drivers, and executive memorandums.

2. **Gated Discovery and Upload (Model 4)**:
   - Gold lock icons indicate restricted features on Kaggle Discovery and Custom Data Room tabs.
   - Unauthenticated clicks trigger the executive sign-in modal.
   - The backend streaming endpoints (`/compare/kaggle` and `/compare/custom`) reject unauthenticated requests with HTTP 401 SSE events.

3. **Gated Executive Scenario Engine**:
   - The Scenario Engine on the Result view displays an executive lock card when no user is signed in.
   - The sign-in action directs visitors to sign in to query forward-looking scenarios.
   - The backend endpoint (`/strategy`) validates `request.user_id` and rejects missing credentials with HTTP 401.

4. **Private Workspace Dossiers**:
   - Saved briefs persist to the user workspace when `user_id` is present.
   - Unauthenticated demo runs do not pollute private user workspaces.

## Affected Files
- `backend/app/schemas/strategy.py`
- `backend/app/api/strategy.py`
- `backend/app/api/compare.py`
- `frontend/src/api/compare.js`
- `frontend/src/components/ScenarioEngine.jsx`
- `frontend/src/pages/Home.jsx`
- `frontend/src/pages/Result.jsx`
- `backlog/018-hybrid-strategic-auth-wall.md`

## Verification
- Verified preset benchmark (`/compare`) succeeds with HTTP 200 without `user_id`.
- Verified `/strategy` returns HTTP 401 when `user_id` is missing.
- Verified `/strategy` returns HTTP 200 and generates tactical responses when `user_id` is provided.
- Verified `/compare/kaggle` and `/compare/custom` return HTTP 401 error events when unauthenticated.
- Verified frontend build (`npm run build`) passes with zero errors.
- Verified all edited files remain strictly under 300 lines.
