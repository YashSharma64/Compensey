# Backlog 016: Balanced Statistical Sampling and Sample Size Parity

## Status
Accepted

## Context
When comparing competitors, ingested datasets often differ widely in review volume.
In the Uber vs Ola benchmark, Uber had 490 reviews while Ola had 10,000 reviews.
Comparing 490 reviews against 10,000 reviews introduces statistical power disparity.
The margin of error for 490 reviews is approximately ±4.43%.
The margin of error for 10,000 reviews is approximately ±0.98%.
The smaller dataset carries 4.5 times more sample variance.
A small cluster of negative reviews could unfairly skew scores for the smaller competitor.
The pipeline required a statistical balancer to enforce sample size parity and fair scoring.

## Implementation Details
1. **Statistical Balancer Service (`app.services.statistical_balancer`)**:
   - `calculate_margin_of_error(n)`: Computes statistical margin of error for sample size.
   - `get_confidence_tier(n)`: Categorizes sample volume into statistical tiers.
   - `check_temporal_overlap(df_a, df_b)`: Identifies overlapping calendar horizons.
   - `balance_datasets_for_evaluation(df_a, df_b)`: Detects sample size imbalances.
   - Downsamples the larger dataset to match the smaller dataset using `random_state=42`.
   - Guarantees both competitors are scored on an identical sample size ($N_{\text{eval}} = \min(N_A, N_B)$).

2. **Scoring Pipeline Integration (`app.api.compare`)**:
   - Calls `balance_datasets_for_evaluation` before feature preparation.
   - Emits parity sampling telemetry in Server-Sent Events.
   - Attaches `balance_meta` to the dossier audit ledger.

3. **Frontend UI Statistical Parity Badge (`DataProvenanceCard.jsx`)**:
   - Displays sample size parity indicator (`Equalized Sample N = ...`).
   - Displays statistical Margin of Error (MoE) percentage.
   - Displays statistical confidence tier.

## Affected Files
- `backend/app/services/statistical_balancer.py`
- `backend/app/api/compare.py`
- `frontend/src/components/DataProvenanceCard.jsx`
- `backlog/016-balanced-sample-statistical-fairness.md`

## Verification
- Unit test verified equalized sampling of 490 vs 10,000 down to 490 each.
- Verified margin of error calculation (4.43% for N=490).
- Confirmed reproducibility using fixed seed `random_state=42`.
- Built frontend bundle cleanly in 751ms.
- Validated file constraints (all files remain under 300 lines).

