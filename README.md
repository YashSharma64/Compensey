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

**Enterprise Compound AI System for Commercial Due Diligence and Competitor Intelligence**

*Deterministic ML decides. Explainable AI attributes. Generative AI presents.*

[Live Web Application](https://compensey.vercel.app) | [GitHub Repository](https://github.com/YashSharma64/Compensey)

</div>

---

## Executive Summary

Compensey turns customer review datasets into consulting-grade competitor intelligence briefs in under 16 seconds.

Most AI tools send unverified text to an LLM and ask it to pick a winner. That causes hallucinations, non-deterministic scores, and invalid rankings.

Compensey uses a **Compound AI Architecture**:
- **Deterministic Machine Learning**: Scikit-Learn pipelines compute sentiment polarity, volume growth velocity, and anomaly distribution.
- **Statistical Parity Balancer**: Eliminates sample size bias by downsampling asymmetric datasets ($N = \min(N_A, N_B)$) and calculating Margin of Error.
- **Explainable AI (XAI)**: Accelerated SHAP TreeExplainer isolates mathematical score drivers in 2.2 seconds.
- **Generative Presentation**: Gemini 2.5 Flash formats upstream numbers into a McKinsey Pyramid Principle brief.
- **Deterministic Fallback Engine**: A zero-dependency rules engine operates if external LLM APIs fail.

> **The Core Rule:** The LLM never calculates, ranks, or decides. Deterministic ML decides; the LLM only presents.

---

## Architecture

```mermaid
flowchart TD
    subgraph INGESTION["1. Ingestion and Discovery"]
        direction TB
        PRESET["Preset Benchmark<br/>(Play Store Reviews)"]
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

    subgraph DETERMINISTIC_ML["4. Deterministic ML Scoring"]
        direction TB
        CLEAN_TENSORS --> SENTIMENT["Brand Sentiment Engine<br/>(TF-IDF + Logistic Regression)"]
        CLEAN_TENSORS --> GROWTH["Growth Velocity Engine<br/>(Volume Velocity Ratio)"]
        CLEAN_TENSORS --> STABILITY["Operational Stability Engine<br/>(Isolation Forest Anomaly Detection)"]

        SENTIMENT --> SCORE_SENT["Sentiment Score (40%)"]
        GROWTH --> SCORE_GROWTH["Growth Score (40%)"]
        STABILITY --> SCORE_STAB["Stability Score (20%)"]

        SCORE_SENT --> COMPOSITE["Composite Score<br/>(0.40S + 0.40G + 0.20R)"]
        SCORE_GROWTH --> COMPOSITE
        SCORE_STAB --> COMPOSITE
        COMPOSITE --> VERDICT["Commercial Verdict<br/>(Deterministic Decision)"]
    end

    subgraph EXPLAINABLE_AI["5. Explainability"]
        direction TB
        CLEAN_TENSORS --> SHAP_ENGINE["Accelerated SHAP TreeExplainer<br/>(N = 100 Sample Optimization)"]
        SHAP_ENGINE --> DRIVERS["Feature Driver Attribution<br/>(Rating vs Review Length)"]
    end

    subgraph PRESENTATION["6. Presentation and Persistence"]
        direction TB
        VERDICT --> SYNTH_GATE{"Gemini Online?"}
        DRIVERS --> SYNTH_GATE
        
        SYNTH_GATE -->|Yes| GEMINI["Gemini 2.5 Flash<br/>(McKinsey Pyramid Memo)"]
        SYNTH_GATE -->|No or Timeout| FALLBACK["Fallback Engine<br/>(Zero-Dependency Strategy)"]
        
        GEMINI --> COCKPIT["Executive Cockpit<br/>(Verdict, Pillars, Brief)"]
        FALLBACK --> COCKPIT
        
        COCKPIT --> LEDGER["Dataset Provenance Ledger<br/>(Verified Counts, MoE, URLs)"]
        COCKPIT --> SCENARIO["Executive Scenario Engine<br/>(Gated Boardroom Q&A)"]
        COCKPIT --> SUPABASE["Supabase Database<br/>(Persistent Dossier Storage)"]
    end
```

---

## Scoring Methodology

$$\text{Composite Score} = (0.40 \times \text{Sentiment}) + (0.40 \times \text{Growth}) + (0.20 \times \text{Stability})$$

| Pillar | Model | Metric Definition |
|---|---|---|
| **Statistical Parity** | Equal-N Downsampler | Samples down to $N = \min(N_A, N_B)$. Computes Margin of Error: $\text{MoE}_{95\%} = \frac{98\%}{\sqrt{N}}$. |
| **Brand Sentiment (40%)** | TF-IDF + Logistic Regression | Evaluates review polarity: $\text{Score} = \frac{\text{Rating} - 1.0}{4.0} \in [0.0, 1.0]$. |
| **Growth Velocity (40%)** | Volume Velocity Ratio | Measures weekly momentum: $\text{Ratio} = \frac{N_{\text{recent}}}{N_{\text{prior}}}$. Clamped to $[0.0, 1.0]$. |
| **Operational Stability (20%)** | Scikit-Learn Isolation Forest | Detects joint rating-length anomalies (`X = [rating, review_length]`): $\text{Score} = 1.0 - \text{Anomaly Rate}$. |
| **Feature Attribution** | Fast SHAP TreeExplainer | Optimized 100-sample slice attributes momentum to Customer Rating vs Review Length in 2.2 seconds. |
| **Parity Guard** | Deterministic Threshold | If $|\text{Score}_A - \text{Score}_B| < 0.005$, the system declares statistical parity instead of a false winner. |

---

## Key Engineering Decisions

1. **Strict ML vs LLM Separation**: Upstream code calculates all scores. The LLM receives numbers and formats prose. Grounding checks reject outputs with unverified metrics.
2. **Agentic Kaggle Review Evaluator**: Gemini 2.5 Flash and heuristic rankers evaluate live Kaggle search results. The engine discards restaurant menus and recipe tables to ingest authentic consumer reviews.
3. **Sub-3s Explainability on Free Tier**: Reducing SHAP sample size from 500 to 100 cut latency from 77 seconds to 2.2 seconds with identical feature rankings, eliminating proxy timeouts.
4. **Hybrid Strategic Auth Wall**: Public users run preset benchmarks. Authenticated users access live Kaggle discovery, custom CSV uploads, the scenario engine, and Supabase persistence.
5. **Dataset Provenance Ledger**: The UI displays verified row counts, date horizons ($T_{\min} \to T_{\max}$), Kaggle source URLs, and statistical confidence tiers.

---

## Tech Stack

- **Backend**: FastAPI (Python 3.13), Scikit-Learn 1.5.2, SHAP 0.46.0, Pandas 2.2.3, LangChain Google GenAI (Gemini 2.5 Flash).
- **Frontend**: React 19, Vite, Tailwind CSS v4, Supabase Client SDK.
- **Database & Auth**: Supabase PostgreSQL with Row Level Security.
- **Telemetry**: Server-Sent Events (SSE) with 8 monotonic stages and proxy keep-alive pulses.

---

## Quickstart

### 1. Backend Setup
```bash
git clone https://github.com/YashSharma64/Compensey.git && cd Compensey/backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env # Set GEMINI_API_KEY, KAGGLE_KEY, SUPABASE_URL
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Client runs at `http://localhost:5173`. Backend docs run at `http://localhost:8000/docs`.

---

## API Summary

| Endpoint | Method | Description |
|---|---|---|
| `/api/compare` | `POST` | Deterministic benchmark on preset pairs (`{"company_a": "zomato", "company_b": "swiggy"}`). |
| `/api/compare/kaggle` | `POST` (SSE) | Real-time discovery and evaluation of Kaggle datasets (Requires auth). |
| `/api/compare/custom` | `POST` (SSE) | Multipart CSV upload with streaming normalization and evaluation (Requires auth). |
| `/api/strategy` | `POST` | Boardroom scenario engine grounded in upstream metrics. |
| `/auth/config` | `GET` | Returns Supabase credentials for client authentication. |

---

## License

MIT License. See [LICENSE](LICENSE) for details.
