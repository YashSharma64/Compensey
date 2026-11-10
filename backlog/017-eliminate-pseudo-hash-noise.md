# Backlog 017: Eliminate Pseudo-Hash Noise and Restore Pure ML Integrity

## Status
Accepted

## Context
A deep codebase audit revealed an artificial legacy modifier in `app.api.compare._compute_metrics_and_scores`.
The function used a SHA-256 hash of company name characters (`_get_hash(company)`).
It applied a mathematical penalty or bonus of up to ±10% to sentiment, growth, and risk scores.
For example, the string `"uber"` produced a -9.6% penalty, while `"ola"` produced a -4.0% penalty.
This noise was originally added during early mock prototyping to avoid ties when testing identical sample files.
In production with real customer reviews, this modifier distorted empirical machine learning scores.
It violated data integrity, scientific reproducibility, and client auditability.

## Implementation Details
1. **Eliminated `_get_hash` and Noise Block (`app.api.compare`)**:
   - Removed `noise_a` and `noise_b` calculations.
   - Removed artificial multiplier adjustments on sentiment, growth, and risk metrics.
   - Removed unused `hashlib` import.
   - Scores are now calculated directly from pure Scikit-Learn models, real timestamps, and Isolation Forest anomalies.

2. **Honest Parity Tie Handling**:
   - When two datasets yield mathematically identical scores, the winner resolution returns `"Tie (Parity)"`.
   - The platform never cheats or biases numbers to force an artificial winner.

## Affected Files
- `backend/app/api/compare.py`
- `backlog/017-eliminate-pseudo-hash-noise.md`

## Verification
- Tested with identical dataframes and verified mathematical score match (0.82 vs 0.82) resulting in `"Tie (Parity)"`.
- Validated pure ML execution on Uber and Ola without name-based penalty distortions.
- Verified backend file length: `backend/app/api/compare.py` is 285 lines (within the 300 line limit).
- Built frontend bundle with zero errors.
