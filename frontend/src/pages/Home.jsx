import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import LoadingOverlay from '../components/LoadingOverlay';
import { compareCompanies, compareCustomFiles, compareKaggleDatasets, warmupBackend } from '../api/compare';

const LOADING_STAGES = [
  "Connecting to Kaggle & review data stores...",
  "Agentic Schema Normalizer mapping columns...",
  "Running TF-IDF vectorization across reviews...",
  "Calculating review velocity & growth momentum...",
  "Detecting anomaly patterns via Isolation Forest...",
  "Extracting SHAP feature attributions...",
  "Synthesizing McKinsey-grade strategic brief..."
];

const VALID_PRESETS = ["zomato", "swiggy"];

const Home = ({ onAnalyze, onReplayIntro }) => {
  const [mode, setMode] = useState('preset'); // 'preset' | 'kaggle' | 'custom'
  const [companyA, setCompanyA] = useState('');
  const [companyB, setCompanyB] = useState('');
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [customNameA, setCustomNameA] = useState('');
  const [customNameB, setCustomNameB] = useState('');
  const [loading, setLoading] = useState(false);
  const [progressData, setProgressData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    warmupBackend();
  }, []);

  const handleQuickSelect = (compA, compB, targetMode = 'preset') => {
    setMode(targetMode);
    setCompanyA(compA);
    setCompanyB(compB);
    setError(null);
  };

  const handleFileSelect = (file, target) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('File size exceeds the 15 MB limit.');
      return;
    }
    const cleanName = file.name.replace(/\.csv$/i, '').replace(/[_-]/g, ' ');
    if (target === 'A') {
      setFileA(file);
      if (!customNameA) setCustomNameA(cleanName);
    } else {
      setFileB(file);
      if (!customNameB) setCustomNameB(cleanName);
    }
    setError(null);
  };

  const handleAnalyzeClick = async () => {
    setError(null);
    let nameA = companyA.toLowerCase().trim();
    let nameB = companyB.toLowerCase().trim();

    if (mode === 'preset') {
      if (!nameA || !nameB) {
        setError('Please specify both competitor names.');
        return;
      }
      if (!VALID_PRESETS.includes(nameA) || !VALID_PRESETS.includes(nameB)) {
        setError('Preset mode supports Zomato vs Swiggy. Use "Kaggle Discovery" to compare other brands.');
        return;
      }
    } else if (mode === 'kaggle') {
      if (!nameA || !nameB) {
        setError('Please specify both competitor brands for Kaggle discovery.');
        return;
      }
    } else {
      if (!fileA || !fileB) {
        setError('Please upload CSV review files for both Company A and Company B.');
        return;
      }
      nameA = customNameA.trim() || fileA.name.replace(/\.csv$/i, '');
      nameB = customNameB.trim() || fileB.name.replace(/\.csv$/i, '');
    }

    setLoading(true);
    setProgressData(null);

    try {
      let data;
      if (mode === 'preset') {
        data = await compareCompanies(companyA, companyB, (prog) => setProgressData(prog));
      } else if (mode === 'kaggle') {
        data = await compareKaggleDatasets(companyA, null, companyB, null, (prog) => setProgressData(prog));
      } else {
        data = await compareCustomFiles(fileA, fileB, nameA, nameB, (prog) => setProgressData(prog));
      }

      const winner = data.winner;
      const loser = winner === (mode === 'custom' ? nameA : companyA) ? (mode === 'custom' ? nameB : companyB) : (mode === 'custom' ? nameA : companyA);

      const mappedData = {
        winner,
        loser,
        companyA: mode === 'custom' ? nameA : companyA,
        companyB: mode === 'custom' ? nameB : companyB,
        metrics: {
          sentiment: { a: data.sentiment_score_a, b: data.sentiment_score_b },
          growth: { a: data.growth_score_a, b: data.growth_score_b },
          risk: { a: data.risk_score_a, b: data.risk_score_b },
          composite: {
            a: data.composite_score_a ?? Number(((data.sentiment_score_a * 0.4) + (data.growth_score_a * 0.4) + ((1 - data.risk_score_a) * 0.2)).toFixed(3)),
            b: data.composite_score_b ?? Number(((data.sentiment_score_b * 0.4) + (data.growth_score_b * 0.4) + ((1 - data.risk_score_b) * 0.2)).toFixed(3))
          }
        },
        reasons: data.explanation,
        insight: data.shap_insight,
        raw_drivers: data.raw_drivers || null,
        audit: data.audit || null
      };

      if (onAnalyze) onAnalyze(mappedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setProgressData(null);
    }
  };

  return (
    <div className="min-h-screen w-full bg-black text-[#F8FAFC] font-['Plus_Jakarta_Sans'] selection:bg-[#D4AF37] selection:text-black flex flex-col relative overflow-x-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#D4AF37]/15 via-black/80 to-transparent blur-3xl pointer-events-none -z-10" />

      <Navbar onReplayIntro={onReplayIntro} />

      <main className="flex-grow flex flex-col items-center justify-center px-4 md:px-8 w-full max-w-6xl mx-auto py-12">
        <div className="text-center mb-10 max-w-3xl">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-black border border-[#D4AF37]/30 text-[10px] font-mono tracking-[0.25em] text-[#D4AF37] uppercase mb-6 shadow-[0_0_20px_rgba(212,175,55,0.08)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse"></span>
            <span>Private Competitor Intelligence</span>
          </div>

          <h1 className="font-['Cinzel'] text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[0.06em] text-white mb-5 uppercase leading-[1.1]">
            Strategic Market <br />
            <span className="bg-gradient-to-r from-[#F7E7C4] via-[#D4AF37] to-[#A37B24] bg-clip-text text-transparent">
              Intelligence
            </span>
          </h1>

          <p className="font-['Playfair_Display'] italic text-neutral-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Deterministic Scikit-Learn models evaluate market volume and sentiment. SHAP isolates empirical drivers. Gemini constructs the executive brief.
          </p>

          <div className="mt-8 inline-flex p-1 rounded-xl bg-[#0A0A0A] border border-neutral-800">
            <button
              type="button"
              onClick={() => { setMode('preset'); setError(null); }}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${mode === 'preset' ? 'bg-[#D4AF37] text-black font-bold shadow' : 'text-neutral-400 hover:text-white'}`}
            >
              Preset Benchmark
            </button>
            <button
              type="button"
              onClick={() => { setMode('kaggle'); setError(null); if (!companyA) { setCompanyA('uber'); setCompanyB('lyft'); } }}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${mode === 'kaggle' ? 'bg-[#D4AF37] text-black font-bold shadow' : 'text-neutral-400 hover:text-white'}`}
            >
              Kaggle Discovery
            </button>
            <button
              type="button"
              onClick={() => { setMode('custom'); setError(null); }}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${mode === 'custom' ? 'bg-[#D4AF37] text-black font-bold shadow' : 'text-neutral-400 hover:text-white'}`}
            >
              Custom Data Room
            </button>
          </div>
        </div>

        <div className="w-full max-w-4xl bg-[#050505] border border-white/[0.09] rounded-2xl p-8 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative mb-12">
          <div className="absolute -inset-px rounded-2xl border border-[#D4AF37]/20 pointer-events-none" />

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-800/60 text-red-200 text-xs font-mono animate-fade-in-up flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-red-400 font-bold uppercase tracking-wider text-[11px]">
                  <span>⚠️</span>
                  <span>Data Verification Notice</span>
                </div>
                <p className="text-neutral-300 text-xs leading-relaxed">{error}</p>
              </div>
              {mode !== 'custom' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('custom');
                    if (companyA && !customNameA) setCustomNameA(companyA);
                    if (companyB && !customNameB) setCustomNameB(companyB);
                    setError(null);
                  }}
                  className="shrink-0 px-4 py-2 rounded-lg bg-[#D4AF37] text-black font-mono font-bold text-[11px] uppercase tracking-wider hover:bg-[#F0DCA6] transition-all cursor-pointer shadow-md"
                >
                  Upload CSV Manually →
                </button>
              )}
            </div>
          )}

          {mode === 'custom' ? (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="p-5 rounded-xl bg-[#0A0A0A] border border-neutral-850 hover:border-[#D4AF37]/40 transition-all">
                  <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] mb-3">Company A Reviews (CSV)</span>
                  <input
                    type="text"
                    placeholder="Company Name (e.g. Nike)"
                    value={customNameA}
                    onChange={(e) => setCustomNameA(e.target.value)}
                    className="w-full mb-3 px-3 py-2 bg-black border border-neutral-800 rounded-lg text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-800 hover:border-[#D4AF37]/60 rounded-xl cursor-pointer bg-black/40 transition-colors">
                    <span className="text-xs font-mono text-neutral-400 text-center">
                      {fileA ? <span className="text-[#D4AF37] font-bold block">{fileA.name} ({(fileA.size / 1024 / 1024).toFixed(2)} MB)</span> : "Drop Company A CSV file here or click to browse"}
                    </span>
                    <input type="file" accept=".csv" onChange={(e) => handleFileSelect(e.target.files[0], 'A')} className="hidden" />
                  </label>
                  {fileA && <button type="button" onClick={() => setFileA(null)} className="mt-2 text-[10px] text-red-400 hover:underline">Remove file</button>}
                </div>

                <div className="p-5 rounded-xl bg-[#0A0A0A] border border-neutral-850 hover:border-[#D4AF37]/40 transition-all">
                  <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] mb-3">Company B Reviews (CSV)</span>
                  <input
                    type="text"
                    placeholder="Company Name (e.g. Adidas)"
                    value={customNameB}
                    onChange={(e) => setCustomNameB(e.target.value)}
                    className="w-full mb-3 px-3 py-2 bg-black border border-neutral-800 rounded-lg text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-800 hover:border-[#D4AF37]/60 rounded-xl cursor-pointer bg-black/40 transition-colors">
                    <span className="text-xs font-mono text-neutral-400 text-center">
                      {fileB ? <span className="text-[#D4AF37] font-bold block">{fileB.name} ({(fileB.size / 1024 / 1024).toFixed(2)} MB)</span> : "Drop Company B CSV file here or click to browse"}
                    </span>
                    <input type="file" accept=".csv" onChange={(e) => handleFileSelect(e.target.files[0], 'B')} className="hidden" />
                  </label>
                  {fileB && <button type="button" onClick={() => setFileB(null)} className="mt-2 text-[10px] text-red-400 hover:underline">Remove file</button>}
                </div>
              </div>

              <div className="mt-6 p-3 rounded-lg bg-black border border-neutral-900 text-[11px] font-mono text-neutral-400 flex items-center justify-between">
                <span>Agentic Normalizer auto-maps: Text, Ratings & Dates</span>
                <span className="text-[#D4AF37]">Max 15 MB per file</span>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center justify-between w-full">
                <div className="w-full relative group">
                  <label className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37]/80 mb-2.5">
                    {mode === 'kaggle' ? 'Kaggle Competitor A' : 'Target Competitor A'}
                  </label>
                  <div className="bg-[#0A0A0A] border border-neutral-800 rounded-xl px-5 py-4 focus-within:border-[#D4AF37] focus-within:shadow-[0_0_15px_rgba(212,175,55,0.15)] transition-all duration-200">
                    <input
                      type="text"
                      placeholder={mode === 'kaggle' ? 'uber' : 'zomato'}
                      value={companyA}
                      onChange={(e) => setCompanyA(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeClick()}
                      className="w-full font-['Cinzel'] text-2xl md:text-3xl font-bold text-white placeholder-neutral-700 bg-transparent outline-none tracking-wider uppercase"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-center shrink-0 my-[-6px] md:my-0 md:mt-6">
                  <div className="w-11 h-11 rounded-full bg-black border border-[#D4AF37]/40 text-[#D4AF37] font-['Cinzel'] font-bold text-xs flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.12)]">
                    VS
                  </div>
                </div>

                <div className="w-full relative group">
                  <label className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37]/80 mb-2.5">
                    {mode === 'kaggle' ? 'Kaggle Competitor B' : 'Target Competitor B'}
                  </label>
                  <div className="bg-[#0A0A0A] border border-neutral-800 rounded-xl px-5 py-4 focus-within:border-[#D4AF37] focus-within:shadow-[0_0_15px_rgba(212,175,55,0.15)] transition-all duration-200">
                    <input
                      type="text"
                      placeholder={mode === 'kaggle' ? 'lyft' : 'swiggy'}
                      value={companyB}
                      onChange={(e) => setCompanyB(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeClick()}
                      className="w-full font-['Cinzel'] text-2xl md:text-3xl font-bold text-white placeholder-neutral-700 bg-transparent outline-none tracking-wider uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-neutral-900">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-400">
                  <span className="text-neutral-500 uppercase tracking-wider text-[11px]">Benchmark:</span>
                  {mode === 'kaggle' ? (
                    <span className="text-[#D4AF37] text-[11px]">Live Kaggle API (Downloads Real Datasets directly from kaggle.com)</span>
                  ) : (
                    <button type="button" onClick={() => handleQuickSelect('zomato', 'swiggy', 'preset')} className="px-3 py-1 rounded bg-[#0D0D0D] hover:bg-neutral-900 text-neutral-300 hover:text-[#D4AF37] border border-neutral-800 uppercase text-[11px] cursor-pointer">Zomato vs Swiggy</button>
                  )}
                </div>
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                  {mode === 'kaggle' ? 'Live Kaggle REST API v1' : '50,000 Verified Local Records'}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-center mt-10">
            <button
              onClick={handleAnalyzeClick}
              disabled={loading}
              className={`w-full md:w-auto min-w-[320px] bg-gradient-to-r from-[#E2C78A] via-[#D4AF37] to-[#A37B24] hover:from-[#F0DCA6] hover:to-[#B68B2E] text-black font-['Cinzel'] font-bold text-sm tracking-[0.2em] uppercase py-4 px-10 rounded-xl shadow-[0_0_25px_rgba(212,175,55,0.2)] hover:shadow-[0_0_35px_rgba(212,175,55,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer flex items-center justify-center gap-3 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <span>{loading ? 'Executing ML Pipeline...' : 'Generate Executive Brief'}</span>
              <span className="text-xs font-mono opacity-70">↵</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl text-left">
          <div className="p-5 rounded-xl bg-[#050505] border border-white/[0.06] hover:border-[#D4AF37]/30 transition-colors">
            <div className="font-['Cinzel'] text-[#D4AF37] text-xs font-bold uppercase tracking-[0.2em] mb-2">I • Deterministic ML</div>
            <p className="text-xs text-neutral-400 leading-relaxed font-light">Scikit-Learn models compute hard numeric signals for sentiment, growth velocity, and anomaly frequency.</p>
          </div>
          <div className="p-5 rounded-xl bg-[#050505] border border-white/[0.06] hover:border-[#D4AF37]/30 transition-colors">
            <div className="font-['Cinzel'] text-[#D4AF37] text-xs font-bold uppercase tracking-[0.2em] mb-2">II • Explainable AI</div>
            <p className="text-xs text-neutral-400 leading-relaxed font-light">SHAP TreeExplainer calculates mathematical feature attributions to eliminate black-box guesswork.</p>
          </div>
          <div className="p-5 rounded-xl bg-[#050505] border border-white/[0.06] hover:border-[#D4AF37]/30 transition-colors">
            <div className="font-['Cinzel'] text-[#D4AF37] text-xs font-bold uppercase tracking-[0.2em] mb-2">III • Executive Memo</div>
            <p className="text-xs text-neutral-400 leading-relaxed font-light">Gemini translates computed signals into McKinsey/Bain strategic briefs with zero hallucinated figures.</p>
          </div>
        </div>
      </main>

      <footer className="w-full text-center py-6 border-t border-white/[0.05] text-[11px] font-mono text-neutral-600 tracking-wider uppercase">
        Compensey Private Intelligence • Deterministic ML Core • McKinsey Standard Presentation
      </footer>

      {loading && <LoadingOverlay progressData={progressData} messages={LOADING_STAGES} />}
    </div>
  );
};

export default Home;
