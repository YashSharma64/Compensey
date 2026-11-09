# CompenseyAI

<div align="center">

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python 3.13](https://img.shields.io/badge/Python-3.13-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.5.2-F7931E.svg?style=flat&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![SHAP](https://img.shields.io/badge/SHAP-0.46.0-black.svg?style=flat)](https://shap.readthedocs.io/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Gemini 2.5 Flash](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4.svg?style=flat&logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Enterprise-Grade Compound AI System for Commercial Due Diligence and Competitor Intelligence**

*Deterministic Machine Learning decides. Explainable AI attributes. Generative AI presents.*

[Live Web Application](https://compensey.vercel.app) | [GitHub Repository](https://github.com/YashSharma64/Compensey) | [Backlog and Architecture Decisions](backlog/)

</div>

---

## Executive Summary

Compensey turns customer-review datasets into consulting-grade competitor intelligence briefs in under 16 seconds.

Most AI applications pass raw text directly to a Large Language Model and prompt it to pick a winner. That approach introduces hallucinations, unstable rankings, and unverified conclusions.

Compensey implements a **Compound AI Architecture**:
1. **Deterministic ML pipelines** (Scikit-Learn) evaluate statistical sentiment, volume velocity, and anomaly distribution.
2. **Explainable AI** (SHAP TreeExplainer) isolates empirical feature drivers with mathematical attribution.
3. **Generative AI** (Gemini 2.5 Flash) operates strictly as a presentation and scenario layer. It formats upstream signals into executive memoranda structured with the McKinsey Pyramid Principle.
4. **Deterministic Fallback Engine** guarantees operational continuity when external LLM APIs are offline.

> **Core Principle:** The LLM never calculates, ranks, or decides. Deterministic ML decides; the LLM only presents.

---

## Commercial Value Proposition

| Traditional Consulting Workflow | Compensey Compound AI |
|---|---|
| **3 to 5 Days** of manual analyst spreadsheet cleanup | **15 Seconds** end-to-end ingestion and synthesis |
| **$50,000 to $100,000** weekly billing rate for Commercial Due Diligence | **Instantaneous** deterministic competitor benchmarking |
| **Subjective Analyst Bias**: Confirmation bias and cherry-picked reviews | **Mathematical Objectivity**: Scikit-Learn TF-IDF, Random Forest, and Isolation Forest |
| **Black-Box Outputs**: Unverified LLM hallucinations | **100% Auditable**: Exact formulas, SHAP drivers, and column provenance |

---

## System Pipeline Architecture

```mermaid
flowchart TD
    subgraph INGESTION["1. Ingestion & Schema Normalization"]
        A[Preset Benchmarks\nZomato vs Swiggy] --> D[Agentic Schema Normalizer]
        B[Live Kaggle REST API v1\nBearer KGAT Auth] --> D
        C[Custom Data Room\nClient CSV Upload] --> D
        D -->|Validate Real Text\nReject URLs & IDs| E[Clean Review Tensors]
    end

    subgraph TELEMETRY["2. Real-Time Streaming Telemetry"]
        E --> F[FastAPI SSE Telemetry Stream\n/compare/kaggle | /compare/custom]
        F --> G[Client Real-Time Progress Bar\n7 Monotonic Execution Stages]
    end

    subgraph DETERMINISTIC_ML["3. Deterministic Scikit-Learn Pipelines"]
        E --> H[Sentiment Engine\nTF-IDF + Logistic Regression]
        E --> I[Growth Engine\nWeek-over-Week Volume Velocity]
        E --> J[Stability Engine\nIsolation Forest Anomaly Detection]
        
        H --> K["Sentiment Score (40%)"]
        I --> L["Growth Velocity (40%)"]
        J --> M["Stability Index (20%)\n1 - Anomaly Rate"]
        
        K & L & M --> N["Composite Scoring Engine\n(Sent * 0.4) + (Growth * 0.4) + (Stab * 0.2)"]
        N --> O[Deterministic Winner Declared]
    end

    subgraph EXPLAINABLE_AI["4. Explainability & Attribution"]
        E --> P[SHAP TreeExplainer]
        P --> Q[Empirical Feature Drivers\nCustomer Rating vs Review Length]
    end

    subgraph PRESENTATION["5. Presentation & Strategic Synthesis"]
        O & Q --> R{Gemini API Online?}
        R -->|Yes| S[Gemini 2.5 Flash\nMcKinsey Structured Memo]
        R -->|No / Timeout| T[Deterministic Fallback Engine\nTemplate-Based Strategy Memo]
        S & T --> U[Executive Cockpit UI\n3-Pillar Dashboard + Scenario Engine]
    end
```

---

## Mathematical Evaluation and Scoring Model

The overall evaluation score uses a deterministic three-pillar formula:

$$\text{Composite Score} = (0.40 \times \text{Sentiment}) + (0.40 \times \text{Growth}) + (0.20 \times \text{Stability})$$

### 1. Brand Sentiment Index (40% Weight)
- **Model**: TF-IDF Vectorizer (1,000 top n-grams) + Logistic Regression.
- **Basis**: Evaluates natural language polarity across customer feedback.
- **Formula**:
  $$\text{Sentiment Score} = \frac{\text{Average Predicted Rating} - 1.0}{4.0} \in [0.0, 1.0]$$

### 2. Growth Velocity (40% Weight)
- **Model**: Volume Velocity Ratio.
- **Basis**: Compares review counts in the most recent 7-day window ($N_{\text{recent}}$) against the preceding 7-day baseline ($N_{\text{prior}}$).
- **Formula**:
  $$\text{Growth Ratio} = \frac{N_{\text{recent}}}{N_{\text{prior}}}, \quad \text{Growth Score} = \min(\max(\text{Growth Ratio} \times 0.5, 0.0), 1.0)$$

### 3. Operational Stability Index (20% Weight)
- **Model**: Scikit-Learn Isolation Forest (`contamination=0.10`).
- **Basis**: Detects statistical anomalies in the joint distribution of customer star ratings and review character lengths ($X = [\text{rating}, \text{review\_length}]$).
- **Formula**:
  $$\text{Anomaly Risk} = \text{Mean}(\text{Predictions} == -1)$$
  $$\text{Stability Index} = 1.0 - \text{Anomaly Risk}$$
- **Defensive Safeguard**: If a dataset contains bot spam, artificial duplicates, or web URLs instead of natural review sentences, the anomaly rate increases to 1.00, reducing stability to 0.00 and protecting clients from invalid data.

### 4. SHAP Feature Attribution
- **Model**: `shap.TreeExplainer` on Random Forest Regressor.
- **Basis**: Calculates cooperative game-theory Shapley values to identify whether Customer Rating or Review Detail (Length) contributed higher mathematical variance to momentum.

---

## Key Platform Features

### 1. Three Ingestion Modes
- **Preset Benchmarks**: 50,000 verified local review records (Zomato vs Swiggy).
- **Live Kaggle Discovery**: Queries Kaggle REST API v1 directly with authenticated Bearer tokens (`KGAT_...`) and automatic server-side size limits (`<= 25 MB`).
- **Custom Data Room**: Ingest client CSV files up to 15 MB with client-side format checks and automatic schema mapping.

### 2. Agentic Schema Normalizer and Provenance Gate
- Ingests arbitrary CSV files with unknown schemas.
- Maps text, ratings, and timestamps automatically.
- **Strict Content Validation**: Disqualifies columns containing URLs, links, user IDs, or code tokens. Rejects non-review tables before they reach ML inference.

### 3. Subpixel FLIP Cinematic Brand Splash
- 4.8-second brand introduction sequence.
- Hardware-accelerated GPU transforms (`translate3d` and `scale`).
- Coordinates dynamically measured from `#navbar-brand` with subpixel accuracy.
- `sessionStorage` persistence prevents replaying on page refreshes.
- Immediate dismissal via Skip Intro or `Escape`, `Enter`, and `Space`.

### 4. Executive Consulting Cockpit
- **Verdict Banner**: Clear overall commercial score (for example, `Bain: 74.4% vs McKinsey: 72.4%`).
- **Three-Pillar Bar Visualization**: Side-by-side comparative bars for Sentiment, Growth, and Stability.
- **Auditable Calculation Breakdown**: Shows the exact arithmetic equation behind every decision.
- **Executive Scenario Engine**: Interactive boardroom Q&A grounded strictly in empirical upstream metrics.

---

## Tech Stack and Engineering Standards

### Backend
- **Framework**: FastAPI (Async Python 3.13)
- **Machine Learning**: Scikit-Learn 1.5.2, SHAP 0.46.0, NumPy, Pandas 2.2.3
- **Generative AI**: LangChain Google GenAI (`langchain-google-genai` 4.2.2, Gemini 2.5 Flash)
- **Streaming**: Server-Sent Events (SSE) via Starlette `StreamingResponse`
- **Quality and Linting**: Ruff, Mypy (`--strict` target)

### Frontend
- **Framework**: React 19.2.0, Vite 7.3.1
- **Styling**: Tailwind CSS v4, Cinzel and Playfair Display Typography
- **Architecture**: Pure React state, CSS keyframe transforms, dedicated API boundary (`src/api/`)

---

## Quickstart and Local Setup

### Prerequisites
- Python 3.13+
- Node.js 20+ and npm 10+
- Kaggle API Credentials (optional, for live Kaggle discovery)
- Gemini API Key (optional, app automatically falls back to deterministic engine)

### 1. Clone the Repository
```bash
git clone https://github.com/YashSharma64/Compensey.git
cd Compensey
```

### 2. Backend Setup
```bash
cd backend

# Create canonical virtual environment
python3 -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate

# Install pinned dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your keys:
# GEMINI_API_KEY="your-gemini-key"
# KAGGLE_USERNAME="your-kaggle-username"
# KAGGLE_KEY="KGAT_your-kaggle-bearer-key"

# Start FastAPI server with live reload
uvicorn app.main:app --reload --port 8000
```
Backend API docs available at: **http://localhost:8000/docs**

### 3. Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Client application running at: **http://localhost:5173**

---

## API Reference

### 1. `POST /api/compare`
Runs deterministic benchmark on local preset pairs.
```bash
curl -X POST http://localhost:8000/api/compare \
  -H "Content-Type: application/json" \
  -d '{"company_a": "zomato", "company_b": "swiggy"}'
```

### 2. `POST /api/compare/kaggle`
Streams real-time Server-Sent Events (SSE) while fetching and evaluating live Kaggle datasets.
```bash
curl -N -X POST http://localhost:8000/api/compare/kaggle \
  -H "Content-Type: application/json" \
  -d '{"company_a": "ola", "company_b": "rapido"}'
```

### 3. `POST /api/compare/custom`
Accepts multipart form uploads for two CSV files with streaming evaluation.

### 4. `POST /api/strategy`
Queries the strategic generative layer with upstream metrics constraint.
```bash
curl -X POST http://localhost:8000/api/strategy \
  -H "Content-Type: application/json" \
  -d '{
    "winner": "Zomato",
    "loser": "Swiggy",
    "winner_metrics": {"sentiment": 0.82, "growth": 0.74, "risk": 0.08},
    "loser_metrics": {"sentiment": 0.71, "growth": 0.65, "risk": 0.14},
    "question": "What 3 actions should Swiggy take to close the retention gap?",
    "shap_drivers": ["Customer Rating", "Review Length"]
  }'
```

---

## Security and Defensive Engineering

1. **Path Traversal Protection**: Company names and file requests resolve only within strict allowlists and sanitized disk directories.
2. **Zero Client Provenance Tampering**: Client-sent metrics in `/strategy` are validated against strict Pydantic bounds; the system rejects synthetic scores.
3. **Memory Safeguards for Free-Tier Hosting**: Automatic Kaggle dataset query filtering (`&maxSize=26214400`) prevents Out-Of-Memory (OOM) crashes on Render free-tier instances.
4. **Data Sanitization**: All error messages sanitize backend stack traces and file paths before returning responses to the browser.
5. **Cold-Start Resilience**: The health endpoint (`GET /`) remains lightweight with zero model loading, ensuring fast container wake-up.

---

## Project Memory and Backlog Register

Compensey maintains a complete architectural decision record (ADR) history in [`backlog/`](backlog/):

- [`backlog/001-dark-theme-ui.md`](backlog/001-dark-theme-ui.md) - Initial dark aesthetic implementation.
- [`backlog/002-luxury-black-ui.md`](backlog/002-luxury-black-ui.md) - Executive luxury design overhaul.
- [`backlog/003-phase1-custom-csv-upload.md`](backlog/003-phase1-custom-csv-upload.md) - Custom Data Room and Schema Normalizer.
- [`backlog/004-phase2-kaggle-integration.md`](backlog/004-phase2-kaggle-integration.md) - Live Kaggle REST API v1 integration.
- [`backlog/005-phase3-realtime-telemetry.md`](backlog/005-phase3-realtime-telemetry.md) - Real-time SSE telemetry streaming pipeline.
- [`backlog/006-zero-synthetic-live-kaggle.md`](backlog/006-zero-synthetic-live-kaggle.md) - Zero-synthetic hardening and Kaggle Bearer authentication.
- [`backlog/007-cinematic-splash-intro.md`](backlog/007-cinematic-splash-intro.md) - Brand splash animation and subpixel navbar docking.
- [`backlog/008-decision-transparency-auditability.md`](backlog/008-decision-transparency-auditability.md) - Three-pillar consulting scoring dashboard and audit trail.
- [`backlog/009-strict-review-validation.md`](backlog/009-strict-review-validation.md) - Strict review text validation and provenance rejection gate.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
