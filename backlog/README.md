# Compensey Architectural Decision Records (ADRs) & Backlog Register

This directory maintains the immutable chronological record of all architectural decisions, vertical slices, and security hardening implementations in Compensey.

---

## Architectural Decision Records

| Record | Date | Feature / Slice | Scope | Status |
|---|---|---|---|---|
| [001](001-dark-theme-ui.md) | 2026-11-07 | Executive Dark Theme & Premium UI Refresh | Frontend | Complete & Verified |
| [002](002-luxury-black-ui.md) | 2026-11-07 | Pure Black (`#000000`) & High-Finance Typography | Frontend | Complete & Verified |
| [003](003-phase1-custom-csv-upload.md) | 2026-11-08 | Phase 1: Custom CSV Upload & Agentic Schema Normalizer | Full Stack | Complete & Verified |
| [004](004-phase2-kaggle-integration.md) | 2026-11-08 | Phase 2: Kaggle API Search & Autonomous Ingestion | Full Stack | Complete & Verified |
| [005](005-phase3-realtime-telemetry.md) | 2026-11-08 | Phase 3: Real-Time SSE Telemetry & Streaming Audit Terminal | Full Stack | Complete & Verified |
| [006](006-zero-synthetic-live-kaggle.md) | 2026-11-09 | Zero-Synthetic Hardening, Live Bearer Kaggle API & Defensive UX | Full Stack | Complete & Verified |
| [007](007-cinematic-splash-intro.md) | 2026-11-09 | Cinematic Brand Splash, Subpixel GPU Docking & Session Persistence | Frontend | Complete & Verified |
| [008](008-decision-transparency-auditability.md) | 2026-11-09 | Three-Pillar Commercial Scoring, Audit Trail & Anomaly Diagnostics | Full Stack | Complete & Verified |
| [009](009-strict-review-validation.md) | 2026-11-09 | Strict Review Text Validation & Zero-False-Solution Gate | Full Stack | Complete & Verified |
| [010](010-kaggle-dataset-provenance-ledger.md) | 2026-11-09 | Kaggle Dataset Provenance, Row Counts & Clickable Source Links | Full Stack | Complete & Verified |
| [011](011-inertial-smooth-scrolling-sticky-transparent-navbar.md) | 2026-11-09 | Native Zero-Delay Scrolling & Transparent Sticky Frosted Navbar | Frontend | Complete & Verified |
| [012](012-docker-containerization-postgres-compose.md) | 2026-11-09 | SaaS Docker Multi-Service Orchestration & PostgreSQL 16 | Full Stack | Complete & Verified |
| [013](013-supabase-database-dossier-persistence.md) | 2026-11-09 | Supabase Cloud Database Layer, PostgREST Client & Dossier Drawer | Full Stack | Complete & Verified |

---

## Standards and Governance

1. **Deterministic ML Separation**: All mathematical scoring, sentiment classification, growth velocities, and anomaly detection execute deterministically upstream. The LLM only presents and structures synthesis.
2. **Provenance Transparency**: Every decision preserves verifiable data audit trails, column provenance, and verified source repository links.
3. **Engineering Limits**: All repository code adheres strictly to maximum file limits ($\le 300$ lines) and maximum function lengths ($\le 60$ lines).
4. **Zero-Synthetic Guarantee**: Synthetic review fabrication is strictly forbidden across all production inference and Kaggle pipelines.
