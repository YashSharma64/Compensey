# Backlog Record 008 — Executive Decision Transparency, Three-Pillar Scoring, and Auditability

- **Date**: 2026-11-09
- **Feature**: Three-Pillar Commercial Scoring Dashboard, Audit Trail, and Anomaly Diagnostics
- **Scope**: Full Stack (`backend/app/schemas/compare.py`, `backend/app/api/compare.py`, `frontend/src/pages/Home.jsx`, `frontend/src/pages/Result.jsx`, `frontend/src/components/ScenarioEngine.jsx`)
- **Status**: Complete and Verified

---

## 1. Context and Problem
During competitive benchmarks (e.g., Bain vs McKinsey), users observed that a company with lower sentiment and growth scores could still win the overall benchmark.
The dashboard previously displayed only two metrics (Sentiment Index and Growth Velocity).
It omitted the third scoring pillar: **Operational Stability / Anomaly Risk (20% Weight)**.
This created confusion for consultants reviewing decisions.
Consultants need absolute mathematical clarity, visible composite scores, and transparent data audit trails.

---

## 2. Solution and Architecture

1. **Three-Pillar Scoring Architecture**:
   - Explicitly surfaced the three evaluation pillars:
     - **Brand Sentiment (40% Weight)**: Customer satisfaction and review sentiment proxy.
     - **Growth Velocity (40% Weight)**: Review volume growth and transaction momentum.
     - **Stability Index (20% Weight)**: Inverse anomaly rate ($1 - \text{Risk}$).
   - Added the **Executive Composite Commercial Score** (e.g., Bain 74.4% vs McKinsey 72.4%).

2. **Comparative Three-Pillar Bar Visualization**:
   - Expanded the comparative bar chart from two pairs to three pairs: Sentiment, Growth, and Stability.
   - Highlights the exact factor that decides close matchups (e.g., Bain 98% stability vs McKinsey 0% stability).

3. **Mathematical Audit Trail Box**:
   - Added an on-page calculation card showing the exact deterministic formula:
     $$\text{Bain: } (0.46 \times 0.4) + (0.91 \times 0.4) + (0.98 \times 0.2) = 74.4\%$$
     $$\text{McKinsey: } (0.88 \times 0.4) + (0.93 \times 0.4) + (0.00 \times 0.2) = 72.4\%$$
   - Added an **Integrity Alert** when severe anomaly rates ($\ge 0.40$) occur due to non-standard mapped columns (such as `sourceURLs`).

4. **Component Modularization**:
   - Extracted [`ScenarioEngine.jsx`](file:///Users/yashsharma/Compensey/frontend/src/components/ScenarioEngine.jsx) (85 LOC) from [`Result.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Result.jsx).
   - Reduced [`Result.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Result.jsx) to 252 lines, complying with the repo $\le 300$ LOC limit.

---

## 3. Files Modified
- [`backend/app/schemas/compare.py`](file:///Users/yashsharma/Compensey/backend/app/schemas/compare.py) — Added `composite_score_a` and `composite_score_b` fields.
- [`backend/app/api/compare.py`](file:///Users/yashsharma/Compensey/backend/app/api/compare.py) — Forwarded computed composite scores in final payload.
- [`frontend/src/pages/Home.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Home.jsx) — Mapped composite scores to frontend state.
- [`frontend/src/pages/Result.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Result.jsx) — Implemented three-pillar cards, 3-column bar chart, and mathematical audit trail.
- [`frontend/src/components/ScenarioEngine.jsx`](file:///Users/yashsharma/Compensey/frontend/src/components/ScenarioEngine.jsx) — Modularized scenario generative Q&A subsystem.

---

## 4. Verification and Compliance
- **Frontend Production Build**: `npm --prefix frontend run build` completed in 659ms with zero errors.
- **Python Syntax Check**: Compiled without errors via `py_compile`.
- **Code Limits**:
  - `Result.jsx`: 252 lines ($\le 300$).
  - `ScenarioEngine.jsx`: 85 lines ($\le 300$).
  - `compare.py`: 277 lines ($\le 300$).
  - All functions contain fewer than 60 lines.

