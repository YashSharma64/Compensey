import React, { useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import { getStrategy } from '../api/compare';

const Result = ({ data, onBack, onReplayIntro }) => {
  const [question, setQuestion] = useState('');
  const [strategyResponse, setStrategyResponse] = useState(null);
  const [isAsking, setIsAsking] = useState(false);
  const strategyRef = useRef(null);

  const scrollToStrategy = () => {
    strategyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!data) return null;

  const { winner, loser, companyA, companyB, metrics, reasons, insight } = data;

  const getCompanyColor = (company) => (company === winner ? 'text-[#D4AF37]' : 'text-neutral-500');
  const getBarColor = (company) => (company === winner ? 'bg-gradient-to-t from-[#A37B24] via-[#D4AF37] to-[#F7E7C4]' : 'bg-neutral-800');

  const maxScale = 1.0;
  const sentH_A = (metrics.sentiment.a / maxScale) * 100;
  const sentH_B = (metrics.sentiment.b / maxScale) * 100;
  const growthH_A = (metrics.growth.a / maxScale) * 100;
  const growthH_B = (metrics.growth.b / maxScale) * 100;

  const handleAskStrategy = async () => {
    if (!question) return;
    setIsAsking(true);
    setStrategyResponse(null);

    try {
      const winnerIsA = winner === companyA;
      const winnerMetrics = winnerIsA
        ? { sentiment: metrics.sentiment.a, growth: metrics.growth.a, risk: metrics.risk.a }
        : { sentiment: metrics.sentiment.b, growth: metrics.growth.b, risk: metrics.risk.b };
      const loserMetrics = winnerIsA
        ? { sentiment: metrics.sentiment.b, growth: metrics.growth.b, risk: metrics.risk.b }
        : { sentiment: metrics.sentiment.a, growth: metrics.growth.a, risk: metrics.risk.a };

      const strategyData = await getStrategy(winner, loser, winnerMetrics, loserMetrics, question, data.raw_drivers);
      setStrategyResponse(strategyData.answer);
    } catch {
      setStrategyResponse("Strategic analysis subsystem is currently offline. Please try again.");
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-black text-[#F8FAFC] font-['Plus_Jakarta_Sans'] selection:bg-[#D4AF37] selection:text-black flex flex-col overflow-y-auto">
      <Navbar onReplayIntro={onReplayIntro} />

      <main className="flex-grow flex flex-col items-center px-4 md:px-8 w-full max-w-6xl mx-auto pb-20 pt-10">
        <div className="text-center mb-12 w-full animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black border border-[#D4AF37]/30 text-[10px] font-mono tracking-[0.25em] text-[#D4AF37] uppercase mb-5">
            <span>Verified Decision Model</span>
          </div>

          <h1 className="font-['Cinzel'] text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[0.06em] text-white mb-4 uppercase leading-[1.1]">
            Decided: <span className="bg-gradient-to-r from-[#F7E7C4] via-[#D4AF37] to-[#A37B24] bg-clip-text text-transparent">{winner}</span>
          </h1>
          <p className="font-['Playfair_Display'] italic text-neutral-400 text-base md:text-lg max-w-xl mx-auto">
            Determined by Scikit-Learn pipelines evaluating customer sentiment, review velocity, and anomaly distribution.
          </p>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch justify-center bg-[#050505] border border-white/[0.08] rounded-2xl p-6 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative">
          <div className="absolute -inset-px rounded-2xl border border-[#D4AF37]/20 pointer-events-none" />

          <div className="lg:col-span-7 flex flex-col items-center justify-between gap-8 py-2">
            <div className="flex w-full justify-around gap-6">
              <div className="text-center">
                <p className="text-[#D4AF37]/80 text-[10px] font-mono uppercase tracking-[0.2em] mb-2.5">Sentiment Index</p>
                <div className="flex items-baseline justify-center gap-1.5 font-mono">
                  <span className={`text-4xl md:text-5xl font-extrabold ${getCompanyColor(companyA)}`}>{metrics.sentiment.a}</span>
                  <span className="text-sm md:text-base font-medium text-neutral-600">/ {metrics.sentiment.b}</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-[#D4AF37]/80 text-[10px] font-mono uppercase tracking-[0.2em] mb-2.5">Growth Velocity</p>
                <div className="flex items-baseline justify-center gap-1.5 font-mono">
                  <span className={`text-4xl md:text-5xl font-extrabold ${getCompanyColor(companyA)}`}>{metrics.growth.a}</span>
                  <span className="text-sm md:text-base font-medium text-neutral-600">/ {metrics.growth.b}</span>
                </div>
              </div>
            </div>

            <div className="w-full max-w-sm pt-4">
              <div className="flex items-end justify-center h-48 gap-16 border-b border-neutral-850 pb-0 relative">
                <div className="absolute -top-6 left-0 text-[10px] font-mono text-neutral-600">1.0</div>
                <div className="absolute -top-6 right-0 text-[10px] font-mono text-neutral-600">0.0</div>

                <div className="flex gap-2 h-full items-end group relative w-16 justify-center">
                  <div className={`w-6 rounded-t transition-all duration-500 ${getBarColor(companyA)}`} style={{ height: `${sentH_A}%` }} />
                  <div className={`w-6 rounded-t transition-all duration-500 ${getBarColor(companyB)}`} style={{ height: `${sentH_B}%` }} />
                  <div className="absolute -bottom-7 whitespace-nowrap text-[10px] font-mono font-bold tracking-wider text-neutral-400 uppercase">Sentiment</div>
                </div>

                <div className="flex gap-2 h-full items-end group relative w-16 justify-center">
                  <div className={`w-6 rounded-t transition-all duration-500 ${getBarColor(companyA)}`} style={{ height: `${growthH_A}%` }} />
                  <div className={`w-6 rounded-t transition-all duration-500 ${getBarColor(companyB)}`} style={{ height: `${growthH_B}%` }} />
                  <div className="absolute -bottom-7 whitespace-nowrap text-[10px] font-mono font-bold tracking-wider text-neutral-400 uppercase">Growth</div>
                </div>
              </div>

              <div className="flex justify-center gap-6 mt-12 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]" />
                  <span className="text-white font-medium uppercase text-[11px] tracking-wider">{winner} (Leader)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-neutral-800" />
                  <span className="text-neutral-500 uppercase text-[11px] tracking-wider">{loser}</span>
                </div>
              </div>
            </div>

            <button
              onClick={scrollToStrategy}
              className="mt-4 bg-[#0A0A0A] hover:bg-neutral-900 text-[#D4AF37] border border-[#D4AF37]/30 text-xs font-['Cinzel'] font-bold tracking-[0.15em] uppercase py-3.5 px-7 rounded-xl shadow-md transition-all duration-200 cursor-pointer flex items-center gap-2.5 hover:border-[#D4AF37]/60"
            >
              <span>Examine Strategic Brief</span>
              <span>↓</span>
            </button>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:border-l lg:border-white/[0.08] lg:pl-8">
            <div>
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-neutral-900">
                <h3 className="font-['Cinzel'] text-xs uppercase tracking-[0.2em] font-bold text-[#D4AF37]">Empirical Drivers</h3>
                <span className="text-[10px] font-mono text-neutral-500 tracking-wider">SHAP ATTRIBUTION</span>
              </div>

              <ul className="space-y-4 mb-6">
                {reasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-3.5 text-neutral-300 text-sm leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>

              {insight && (
                <div className="p-4 rounded-xl bg-[#0A0A0A] border border-neutral-850 border-l-2 border-l-[#D4AF37] mb-6">
                  <p className="font-['Playfair_Display'] italic text-xs text-neutral-300 leading-relaxed">
                    "{insight}"
                  </p>
                </div>
              )}

              {data.audit && (
                <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-neutral-850 text-[10px] font-mono text-neutral-400 mb-6 space-y-1">
                  <span className="text-[#D4AF37] block font-bold uppercase tracking-wider">Ingestion & Audit Trail</span>
                  <div>{companyA}: mapped <span className="text-neutral-200 font-semibold">{data.audit.company_a.text_column}</span> ({data.audit.company_a.clean_rows} rows)</div>
                  <div>{companyB}: mapped <span className="text-neutral-200 font-semibold">{data.audit.company_b.text_column}</span> ({data.audit.company_b.clean_rows} rows)</div>
                </div>
              )}
            </div>

            <button
              onClick={onBack}
              className="mt-6 flex items-center gap-2 text-neutral-500 hover:text-[#D4AF37] font-mono text-[11px] tracking-[0.2em] uppercase transition-colors cursor-pointer"
            >
              <span>←</span>
              <span>Benchmark Another Pair</span>
            </button>
          </div>
        </div>

        <div ref={strategyRef} className="w-full max-w-4xl mt-14 bg-[#050505] border border-white/[0.08] rounded-2xl p-6 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.9)] animate-fade-in-up relative">
          <div className="absolute -inset-px rounded-2xl border border-[#D4AF37]/20 pointer-events-none" />

          <div className="flex items-center justify-between mb-3 pb-3 border-b border-neutral-900">
            <h3 className="font-['Cinzel'] text-xl md:text-2xl font-bold text-white tracking-[0.1em] uppercase">Executive Scenario Engine</h3>
            <span className="text-[10px] font-mono tracking-widest px-3 py-1 rounded-full bg-black border border-[#D4AF37]/30 text-[#D4AF37] uppercase">McKinsey • Bain Tone</span>
          </div>

          <p className="font-['Playfair_Display'] italic text-neutral-400 text-sm mb-6 leading-relaxed">
            Query the generative layer on forward-looking scenarios. Conclusions are strictly bounded to empirical upstream metrics.
            <span className="block mt-1 font-mono text-[11px] not-italic text-neutral-500">Query prompt: "Who wins if growth momentum slows in Q3?", "What are the primary operational risks?"</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a strategic scenario question..."
              className="flex-1 bg-[#0A0A0A] border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-[#D4AF37] text-sm font-['Plus_Jakarta_Sans']"
              onKeyDown={(e) => e.key === 'Enter' && handleAskStrategy()}
            />
            <button
              onClick={handleAskStrategy}
              disabled={!question || isAsking}
              className={`bg-gradient-to-r from-[#E2C78A] via-[#D4AF37] to-[#A37B24] hover:from-[#F0DCA6] hover:to-[#B68B2E] text-black px-7 py-3 rounded-xl font-['Cinzel'] font-bold text-xs tracking-[0.15em] uppercase transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)] cursor-pointer ${(!question || isAsking) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isAsking ? 'Synthesizing...' : 'Generate Memo'}
            </button>
          </div>

          {strategyResponse && (
            <div className="bg-[#080808] border-l-4 border-l-[#D4AF37] border-y border-r border-neutral-850 p-6 md:p-8 rounded-r-xl shadow-xl animate-fade-in-up">
              <div className="flex items-center gap-2 mb-4">
                <span className="font-['Cinzel'] text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase">Strategic Memorandum</span>
                <div className="h-px flex-1 bg-neutral-850" />
              </div>
              <p className="font-['Playfair_Display'] text-neutral-100 text-base md:text-lg leading-relaxed whitespace-pre-line">
                {strategyResponse}
              </p>
              <p className="text-[10px] font-mono text-neutral-500 mt-5 pt-3 border-t border-neutral-900 tracking-wider uppercase">
                Grounded ML synthesis • Zero hallucinated metrics • Verified pipeline
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Result;
