# CompenseyAI

<div align="center">

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python 3.13](https://img.shields.io/badge/Python-3.13-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.5.2-F7931E.svg?style=flat&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![SHAP](https://img.shields.io/badge/SHAP-0.46.0-black.svg?style=flat)](https://shap.readthedocs.io/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Gemini 2.5 Flash](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4.svg?style=flat&logo=google&logoColor=white)](https://ai.google.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_PostgreSQL-3ECF8E.svg?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Enterprise-Grade Compound AI System for Commercial Due Diligence and Competitor Intelligence**

*Deterministic Machine Learning decides. Explainable AI attributes. Generative AI presents.*

[Live Web Application](https://compensey.vercel.app) | [GitHub Repository](https://github.com/YashSharma64/Compensey)

</div>

---

## Executive Summary

Compensey turns customer-review datasets into consulting-grade competitor intelligence briefs in under 16 seconds.

Traditional AI applications send unverified raw text to a Large Language Model and prompt it to select a winner. That architecture causes hallucinations, non-deterministic scores, and invalid commercial recommendations.

Compensey implements an enterprise **Compound AI Architecture**:
1. **Agentic Discovery and Ingestion**: Gemini 2.5 Flash and heuristic rankers evaluate live Kaggle repositories to identify authentic consumer reviews and discard menu or recipe tables.
2. **Statistical Parity Balancer**: Downsamples asymmetric datasets to identical sample sizes ($N = \min(N_A, N_B)$), computes statistical Margin of Error, and checks temporal overlap.
3. **Deterministic Machine Learning**: Scikit-Learn models evaluate brand sentiment polarity, volume growth velocity, and operational stability anomalies.
4. **Explainable AI Attribution**: SHAP TreeExplainer calculates cooperative game-theory Shapley values to identify mathematical score drivers.
5. **Generative Presentation Layer**: Gemini 2.5 Flash synthesizes upstream empirical metrics into an executive brief structured with the McKinsey Pyramid Principle.
6. **Deterministic Fallback Engine**: A zero-dependency rules engine produces complete strategic memoranda when external LLM APIs are offline.
7. **Hybrid Strategic Auth Wall**: Free public access for benchmark presets, authenticated access for custom CSV uploads, live Kaggle discovery, and the executive scenario engine.

> **Core Principle:** The LLM never calculates, ranks, or decides. Deterministic ML decides; the LLM only presents.

---

## Commercial Value Proposition

| Traditional Consulting Workflow | Compensey Compound AI |
|---|---|
| **3 to 5 Days** of manual analyst spreadsheet cleanup | **15 Seconds** end-to-end ingestion and synthesis |
| **$50,000 to $100,000** weekly billing rate for Commercial Due Diligence | **Instantaneous** deterministic competitor benchmarking |
| **Subjective Analyst Bias**: Confirmation bias and cherry-picked reviews | **Mathematical Objectivity**: Scikit-Learn TF-IDF, Random Forest, and Isolation Forest |
| **Black-Box Outputs**: Unverified LLM hallucinations | **100% Auditable**: Exact formulas, SHAP drivers, and column provenance |
| **Asymmetric Sample Distortion**: Unbalanced review volume skews metrics | **Statistical Parity Balancer**: Equal-N downsampling and Margin of Error calculation |

---

## System Pipeline Architecture

```mermaid
flowchart TD
    subgraph INGESTION["1. Ingestion and Discovery"]
        direction TB
        PRESET["Preset Benchmark<br/>(Zomato vs Swiggy Play Store)"]
        KAGGLE["Kaggle REST API<br/>(Live Discovery Engine)"]
        CUSTOM["Custom Data Room<br/>(Client CSV Upload)"]
        
        AUTH_GATE{"Auth Gate"}
        EVALUATOR["Agentic Review Evaluator<br/>(Gemini 2.5 Flash + Heuristics)"]
        NORMALIZER["Schema Normalizer<br/>(Strict Column Disqualification)"]
        
        PRESET -->|Free Public Tier| BALANCER_ENTRY["Parity Balancer Ingestion"]
        KAGGLE --> AUTH_GATE
        CUSTOM --> AUTH_GATE
        AUTH_GATE -->|Executive Auth| EVALUATOR
        AUTH_GATE -->|Executive Auth| NORMALIZER
        EVALUATOR --> BALANCER_ENTRY
        NORMALIZER --> BALANCER_ENTRY
    end

    subgraph BALANCER["2. Statistical Parity Balancer"]
        direction TB
        BALANCER_ENTRY --> EQUAL_N["Equal-N Downsampling<br/>N = min(Na, Nb)"]
        BALANCER_ENTRY --> MOE["Margin of Error Calculation<br/>MoE = 98% / sqrt(N)"]
        BALANCER_ENTRY --> HORIZON["Temporal Horizon Audit<br/>Tmin to Tmax"]
        EQUAL_N --> CLEAN_TENSORS["Normalized Matched Tensors<br/>(Audited Empirical Reviews)"]
        MOE --> CLEAN_TENSORS
        HORIZON --> CLEAN_TENSORS
    end

    subgraph TELEMETRY["3. Streaming Telemetry"]
        CLEAN_TENSORS --> SSE["FastAPI SSE Stream<br/>(8 Monotonic Stages)"]
        SSE --> CLIENT_UI["Client Progress Ticker<br/>(Live Pipeline Feedback)"]
    end

    subgraph DETERMINISTIC_ML["4. Deterministic Scikit-Learn Scoring"]
        direction TB
        CLEAN_TENSORS --> SENTIMENT["Brand Sentiment Engine<br/>(TF-IDF + Logistic Regression)"]
        CLEAN_TENSORS --> GROWTH["Growth Velocity Engine<br/>(Volume Velocity Ratio)"]
        CLEAN_TENSORS --> STABILITY["Operational Stability Engine<br/>(Isolation Forest Anomaly Detection)"]

        SENTIMENT --> SCORE_SENT["Sentiment Score<br/>(40% Weight)"]
        GROWTH --> SCORE_GROWTH["Growth Score<br/>(40% Weight)"]
        STABILITY --> SCORE_STAB["Stability Score<br/>(20% Weight)"]

        SCORE_SENT --> COMPOSITE["Composite Score<br/>(0.40S + 0.40G + 0.20R)"]
        SCORE_GROWTH --> COMPOSITE
        SCORE_STAB --> COMPOSITE
        COMPOSITE --> VERDICT["Commercial Verdict<br/>(Deterministic Decision)"]
    end

    subgraph EXPLAINABLE_AI["5. Explainability and Attribution"]
        direction TB
        CLEAN_TENSORS --> SHAP_ENGINE["Accelerated SHAP TreeExplainer<br/>(N = 100 Sample Optimization)"]
        SHAP_ENGINE --> DRIVERS["Feature Driver Attribution<br/>(Rating vs Review Length)"]
    end

    subgraph SYNTHESIS_PERSISTENCE["6. Synthesis, Persistence, and Cockpit"]
        direction TB
        VERDICT --> SYNTH_GATE{"Gemini Online?"}
        DRIVERS --> SYNTH_GATE
        
        SYNTH_GATE -->|Yes| GEMINI["Gemini 2.5 Flash<br/>(McKinsey Pyramid Memo)"]
        SYNTH_GATE -->|No or Timeout| FALLBACK["Deterministic Fallback Engine<br/>(Zero-Dependency Strategy)"]
        
        GEMINI --> COCKPIT["Executive Consulting Cockpit<br/>(Verdict, Pillars, Brief)"]
        FALLBACK --> COCKPIT
        
        COCKPIT --> LEDGER["Dataset Provenance Ledger<br/>(Verified Counts, MoE, URLs)"]
        COCKPIT --> SCENARIO["Executive Scenario Engine<br/>(Gated Boardroom Q&A)"]
        COCKPIT --> SUPABASE["Supabase Database<br/>(Persistent Dossier Storage)"]
    end
```

### Pipeline Phase Breakdown

1. **Ingestion and Discovery**:
   - The preset benchmark uses verified Google Play Store reviews (`saloni1712/zomato-and-swiggy-play-store-reviews`).
   - The Kaggle discovery engine searches candidate repositories with size caps ($\le 25\text{ MB}$).
   - The Agentic Review Evaluator uses Gemini 2.5 Flash and keyword heuristics to verify that datasets contain consumer reviews rather than menu items or inventory records.
   - The Schema Normalizer detects text, rating, and timestamp columns while disqualifying tables that contain URLs or machine code.
2. **Statistical Parity Balancer**:
   - Enforces sample equality by downsampling the larger dataset to match the smaller dataset: $N_{\text{balanced}} = \min(N_A, N_B)$.
   - Computes statistical Margin of Error at 95% confidence.
   - Audits temporal date ranges to ensure valid comparative horizons.
3. **Streaming Telemetry**:
   - An asynchronous FastAPI Server-Sent Events (SSE) generator streams real-time status across eight monotonic stages: `search_a`, `download_a`, `search_b`, `download_b`, `ml_clean`, `ml_scoring`, `shap_calc`, and `complete`.
   - The stream sends periodic keep-alive events to prevent Cloudflare and Vercel proxy idle timeouts.
4. **Deterministic Scikit-Learn Scoring**:
   - Sentiment, volume velocity, and stability are computed through pure Scikit-Learn algorithms.
   - The composite commercial score uses fixed weights: 40% Sentiment, 40% Growth, 20% Stability.
5. **Explainability and Attribution**:
   - `shap.TreeExplainer` operates on an optimized 100-sample slice. This reduces execution latency from 77 seconds to 2.2 seconds while preserving identical feature attribution rankings.
6. **Synthesis, Persistence, and Cockpit**:
   - Gemini 2.5 Flash transforms computed numbers into an executive memorandum.
   - If the LLM call fails, the fallback engine generates deterministic text immediately.
   - Completed dossiers persist to Supabase PostgreSQL with user-specific ownership.

---

## Mathematical Evaluation and Scoring Model

The overall evaluation score uses a deterministic three-pillar formula:

$$\text{Composite Score} = (0.40 \times \text{Sentiment}) + (0.40 \times \text{Growth}) + (0.20 \times \text{Stability})$$

### 1. Statistical Parity Balancer
- **Equal-N Downsampling**:
  $$N = \min(N_A, N_B)$$
  When sample sizes are unequal, the larger dataset is downsampled using a fixed random seed. This removes sample size distortion.
- **Margin of Error (95% Confidence)**:
  $$\text{MoE}_{95\%} = \frac{1.96 \times 0.5}{\sqrt{N}} \times 100\% = \frac{98\%}{\sqrt{N}}$$
- **Confidence Tiers**:
  - **High Statistical Power**: $\text{MoE} \le 1.5\%$ ($N \ge 4{,}268$)
  - **Moderate Statistical Power**: $1.5\% < \text{MoE} \le 3.5\%$
  - **Low Sample Warning**: $\text{MoE} > 3.5\%$
- **Statistical Parity Guard**: If $|\text{Score}_A - \text{Score}_B| < 0.005$, the system flags statistical parity rather than declaring an artificial winner.

### 2. Brand Sentiment Index (40% Weight)
- **Model**: TF-IDF Vectorizer (top 1,000 n-grams) + Logistic Regression.
- **Basis**: Evaluates natural language polarity across customer feedback.
- **Formula**:
  $$\text{Sentiment Score} = \frac{\text{Average Predicted Rating} - 1.0}{4.0} \in [0.0, 1.0]$$

### 3. Growth Velocity (40% Weight)
- **Model**: Volume Velocity Ratio.
- **Basis**: Compares review counts in the most recent 7-day window ($N_{\text{recent}}$) against the preceding 7-day baseline ($N_{\text{prior}}$).
- **Formula**:
  $$\text{Growth Ratio} = \frac{N_{\text{recent}}}{N_{\text{prior}}}, \quad \text{Growth Score} = \min\left(\max(\text{Growth Ratio} \times 0.5, 0.0), 1.0\right)$$

### 4. Operational Stability Index (20% Weight)
- **Model**: Scikit-Learn Isolation Forest (`contamination=0.10`).
- **Basis**: Detects statistical anomalies in the joint distribution of customer star ratings and review character lengths ($X = [\text{rating}, \text{review\_length}]$).
- **Formula**:
  $$\text{Anomaly Risk} = \text{Mean}(\text{Predictions} == -1)$$
  $$\text{Stability Index} = 1.0 - \text{Anomaly Risk}$$
- **Defensive Safeguard**: If a dataset contains bot spam, artificial duplicates, or web URLs instead of natural review sentences, the anomaly rate increases to 1.00, reducing stability to 0.00.

### 5. SHAP Feature Attribution
- **Model**: `shap.TreeExplainer` on Random Forest Regressor.
- **Basis**: Calculates cooperative game-theory Shapley values to identify whether Customer Rating or Review Detail (Length) contributed higher mathematical variance to momentum.
- **Optimization**: Evaluated on an optimized 100-sample slice for sub-3-second completion on single-core containers.

---

## Key Platform Features

### 1. Three Ingestion Modes
- **Preset Benchmarks**: 50,000 verified Google Play Store review records (`saloni1712/zomato-and-swiggy-play-store-reviews`). Available publicly without authentication.
- **Live Kaggle Discovery**: Queries Kaggle REST API v1 directly with authenticated Bearer tokens (`KGAT_...`) and automatic server-side size limits ($\le 25\text{ MB}$).
- **Custom Data Room**: Ingest client CSV files up to 15 MB with client-side format checks and automatic schema mapping.

### 2. Hybrid Strategic Auth Wall
- **Public Demo Tier**: Anyone can run the Zomato vs Swiggy benchmark immediately.
- **Executive Auth Tier**: Custom CSV uploads, live Kaggle discovery, and the boardroom scenario engine require executive authentication.
- **Persistent Dossiers**: Verified comparisons save automatically to Supabase PostgreSQL with user ownership and instant reload capability.

### 3. Agentic Kaggle Review Evaluator
- Evaluates search results from the Kaggle API.
- Discard non-review tables, restaurant menus, product catalogs, and recipe datasets.
- Uses Gemini 2.5 Flash and deterministic heuristic scoring to select verified consumer reviews.

### 4. Live Dataset Provenance Ledger
- Displays verified review counts for both target companies.
- Highlights the exact comparative temporal horizon ($T_{\min} \to T_{\max}$).
- Displays direct links to source Kaggle repositories.
- Reports statistical parity status, sample size, and Margin of Error.

### 5. Subpixel FLIP Cinematic Brand Splash
- 4.8-second brand introduction sequence.
- Hardware-accelerated GPU transforms (`translate3d` and `scale`).
- Coordinates dynamically measured from `#navbar-brand` with subpixel accuracy.
- `sessionStorage` persistence prevents replaying on page refreshes.
- Immediate dismissal via Skip Intro or `Escape`, `Enter`, and `Space`.

### 6. Executive Consulting Cockpit
- **Verdict Banner**: Clear overall commercial score (for example, `Blinkit: 69.3% vs Zepto: 64.6%`).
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
- **Database**: Supabase PostgreSQL with REST API
- **Quality and Linting**: Ruff, Mypy (`--strict` target)

### Frontend
- **Framework**: React 19.2.0, Vite 7.3.1
- **Styling**: Tailwind CSS v4, Cinzel and Playfair Display Typography
- **Authentication & Database**: Supabase Client SDK (`@supabase/supabase-js`)
- **Architecture**: Pure React state, CSS keyframe transforms, dedicated API boundary (`src/api/`)

---

## Quickstart and Local Setup

### Prerequisites
- Python 3.13+
- Node.js 20+ and npm 10+
- Kaggle API Credentials (optional, for live Kaggle discovery)
- Gemini API Key (optional, app automatically falls back to deterministic engine)
- Supabase Project URL and Anon Key (optional, for persistent user dossiers)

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
# SUPABASE_URL="https://your-project.supabase.co"
# SUPABASE_KEY="your-supabase-anon-key"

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
Streams real-time Server-Sent Events (SSE) while fetching and evaluating live Kaggle datasets. Requires executive authentication.
```bash
curl -N -X POST http://localhost:8000/api/compare/kaggle \
  -H "Content-Type: application/json" \
  -H "X-User-Id: your-user-id" \
  -d '{"company_a": "zepto", "company_b": "blinkit"}'
```

### 3. `POST /api/compare/custom`
Accepts multipart form uploads for two CSV files with streaming evaluation. Requires executive authentication.

### 4. `POST /api/strategy`
Queries the strategic generative layer with upstream metrics constraint.
```bash
curl -X POST http://localhost:8000/api/strategy \
  -H "Content-Type: application/json" \
  -d '{
    "winner": "Blinkit",
    "loser": "Zepto",
    "winner_metrics": {"sentiment": 0.81, "growth": 0.50, "risk": 0.17},
    "loser_metrics": {"sentiment": 0.67, "growth": 0.50, "risk": 0.12},
    "question": "What 3 actions should Zepto take to close the sentiment gap?",
    "shap_drivers": ["Review Detail (Length)", "Customer Rating"]
  }'
```

### 5. `GET /auth/config`
Returns public Supabase configuration parameters to client instances.

---

## Security and Defensive Engineering

1. **Authentication Gates**: Custom CSV uploads and live Kaggle discovery endpoints require validated user authentication.
2. **Path Traversal Protection**: Company names and file requests resolve only within strict allowlists and sanitized disk directories. Non-preset queries reject invalid names with explicit errors.
3. **Zero Client Provenance Tampering**: Client-sent metrics in `/strategy` are validated against strict Pydantic bounds; the system rejects synthetic scores.
4. **Memory Safeguards for Free-Tier Hosting**: Automatic Kaggle dataset query filtering (`&maxSize=26214400`) and Equal-N downsampling prevent Out-Of-Memory (OOM) crashes on Render free-tier instances.
5. **Data Sanitization**: All error messages sanitize backend stack traces and file paths before returning responses to the browser.
6. **Cold-Start Resilience**: The health endpoint (`GET /`) remains lightweight with zero model loading, ensuring fast container wake-up.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
