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

[Live Web Application](https://compensey.vercel.app) | [GitHub Repository](https://github.com/YashSharma64/Compensey)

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
    subgraph INGESTION["1. Ingestion and Schema Normalization"]
        A["Preset Benchmarks: Zomato vs Swiggy"] --> D["Agentic Schema Normalizer"]
        B["Live Kaggle REST API v1: Bearer KGAT Auth"] --> D
        C["Custom Data Room: Client CSV Upload"] --> D
        D --> E["Clean Review Tensors: Valid Text Verified"]
    end

    subgraph TELEMETRY["2. Real-Time Streaming Telemetry"]
        E --> F["FastAPI SSE Telemetry Stream: /compare/kaggle or /compare/custom"]
        F --> G["Client Real-Time Progress Bar: 7 Monotonic Execution Stages"]
    end

    subgraph DETERMINISTIC_ML["3. Deterministic Scikit-Learn Pipelines"]
        E --> H["Sentiment Engine: TF-IDF and Logistic Regression"]
        E --> I["Growth Engine: Week-over-Week Volume Velocity"]
        E --> J["Stability Engine: Isolation Forest Anomaly Detection"]
        
        H --> K["Sentiment Score: 40% Weight"]
        I --> L["Growth Velocity: 40% Weight"]
        J --> M["Stability Index: 20% Weight"]
        
        K --> N["Composite Scoring Engine: 40% Sentiment + 40% Growth + 20% Stability"]
        L --> N
        M --> N
        N --> O["Deterministic Winner Declared"]
    end

    subgraph EXPLAINABLE_AI["4. Explainability and Attribution"]
        E --> P["SHAP TreeExplainer"]
        P --> Q["Empirical Feature Drivers: Customer Rating vs Review Length"]
    end

    subgraph PRESENTATION["5. Presentation and Strategic Synthesis"]
        O --> R{"Gemini API Online?"}
        Q --> R
        R -->|Yes| S["Gemini 2.5 Flash: McKinsey Structured Memo"]
        R -->|No or Timeout| T["Deterministic Fallback Engine: Template-Based Strategy Memo"]
        S --> U["Executive Cockpit UI: 3-Pillar Dashboard and Scenario Engine"]
        T --> U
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
  $$\text{Growth Ratio} = \frac{N_{\text{recent}}}{N_{\text{prior}}}, \quad \text{Growth Score} = \min\left(\max(\text{Growth Ratio} \times 0.5, 0.0), 1.0\right)$$

### 3. Operational Stability Index (20% Weight)
- **Model**: Scikit-Learn Isolation Forest (`contamination=0.10`).
- **Basis**: Detects statistical anomalies in the joint distribution of customer star ratings and review character lengths (`X = [rating, review_length]`).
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

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
