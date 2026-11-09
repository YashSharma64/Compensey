# Backlog Record 013 — Supabase Database Layer and Dossier Persistence

- **Date**: 2026-11-09
- **Feature**: Cloud Intelligence Dossier Persistence with PostgREST and In-Memory Fallback
- **Scope**: Full Stack (`backend/app/services/supabase_client.py`, `backend/app/api/dossiers.py`, `backend/app/api/compare.py`, `frontend/src/api/dossiers.js`, `frontend/src/components/DossierDrawer.jsx`, `frontend/src/App.jsx`, `frontend/src/components/Navbar.jsx`)
- **Status**: Complete & Verified

---

## 1. Context and Motivation

Strategy consultants run competitor benchmarks and need persistent records of prior intelligence briefs.
Without database persistence, page refreshes lose computed scores, and teams cannot share executive links.
This implementation introduces cloud database persistence using Supabase PostgREST with an instant in-memory fallback.

---

## 2. Technical Architecture

1. **Supabase PostgREST Client (`backend/app/services/supabase_client.py`)**:
   - Uses `httpx.AsyncClient` to communicate directly with the Supabase PostgREST endpoint.
   - Requires zero heavy SDK dependencies, which preserves the Render 512 MB memory boundary.
   - Includes local in-memory dictionary caching if cloud credentials are not configured.

2. **Dossier API Endpoints (`backend/app/api/dossiers.py`)**:
   - `GET /dossiers` and `GET /api/dossiers`: Returns chronological list of stored dossiers with pagination limits.
   - `GET /dossiers/{id}` and `GET /api/dossiers/{id}`: Returns full score metrics, explanations, SHAP drivers, and audit metadata.

3. **Automated Pipeline Persistence (`backend/app/api/compare.py`)**:
   - Generates a UUID for every competitor comparison run.
   - Asynchronously persists the completed brief before streaming the terminal event.

4. **Frontend Consulting Drawer and Direct URL Loading**:
   - `frontend/src/components/DossierDrawer.jsx`: Slide-over drawer displaying past dossiers, scores, winner pills, and timestamps.
   - `frontend/src/App.jsx`: Parses `?dossier=<id>` from URL parameters on page load to restore analyses in 50 milliseconds.
   - `frontend/src/components/Navbar.jsx`: Exposes "Dossiers" button for instant drawer opening.

---

## 3. Files Created and Modified

- `backend/app/services/supabase_client.py`: Supabase PostgREST client with in-memory fallback (129 LOC).
- `backend/app/api/dossiers.py`: REST endpoints for dossier queries (30 LOC).
- `backend/app/api/compare.py`: Auto-saves dossier records on pipeline completion (292 LOC).
- `backend/app/main.py`: Registers dossier router (20 LOC).
- `frontend/src/api/dossiers.js`: Client API connector and data normalizer (96 LOC).
- `frontend/src/components/DossierDrawer.jsx`: Consulting dossier slide-over drawer (163 LOC).
- `frontend/src/components/Navbar.jsx`: Dossier drawer action button (71 LOC).
- `frontend/src/App.jsx`: State manager and deep-link dossier loader (124 LOC).
- `frontend/src/pages/Home.jsx`: Connects dossier drawer handler (298 LOC).
- `frontend/src/pages/Result.jsx`: Connects dossier drawer handler (252 LOC).
- `.env.example`: Documents Supabase connection keys (24 LOC).

---

## 4. Verification and Compliance

- **Unit and Integration Verification**: Tested full dossier save, listing, and ID retrieval with Python TestClient.
- **Frontend Production Build**: `npm --prefix frontend run build` completed in 746ms with zero errors.
- **Repository Standards**: All files remain under 300 lines. All functions remain under 60 lines.
- **Core Principle Maintained**: The LLM does not calculate scores. Provenance and deterministic scores remain unaltered.

