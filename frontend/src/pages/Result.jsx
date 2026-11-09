import React, { useRef } from 'react';
import Navbar from '../components/Navbar';
import ScenarioEngine from '../components/ScenarioEngine';

const Result = ({ data, onBack, onReplayIntro }) => {
  const strategyRef = useRef(null);

  const scrollToStrategy = () => {
    strategyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!data) return null;

  const { winner, loser, companyA, companyB, metrics, reasons, insight } = data;

  const getCompanyColor = (company) => (company === winner ? 'text-[#D4AF37]' : 'text-neutral-500');
  const getBarColor = (company) =>
    company === winner
      ? 'bg-gradient-to-t from-[#A37B24] via-[#D4AF37] to-[#F7E7C4]'
      : 'bg-neutral-800';

  // Three-pillar metric calculations
  const maxScale = 1.0;
  const sentH_A = (metrics.sentiment.a / maxScale) * 100;
  const sentH_B = (metrics.sentiment.b / maxScale) * 100;
  const growthH_A = (metrics.growth.a / maxScale) * 100;
  const growthH_B = (metrics.growth.b / maxScale) * 100;

  // Stability Index is (1 - Risk Score)
  const stability_a = Math.max(0, Math.min(1, 1 - metrics.risk.a));
  const stability_b = Math.max(0, Math.min(1, 1 - metrics.risk.b));
  const stabH_A = (stability_a / maxScale) * 100;
  const stabH_B = (stability_b / maxScale) * 100;

  // Composite overall evaluated score: (Sent * 0.4) + (Growth * 0.4) + (Stability * 0.2)
  const compScore_a =
    metrics.composite?.a ??
    Number(((metrics.sentiment.a * 0.4) + (metrics.growth.a * 0.4) + (stability_a * 0.2)).toFixed(3));
  const compScore_b =
    metrics.composite?.b ??
    Number(((metrics.sentiment.b * 0.4) + (metrics.growth.b * 0.4) + (stability_b * 0.2)).toFixed(3));

  const compPct_a = (compScore_a * 100).toFixed(1);
  const compPct_b = (compScore_b * 100).toFixed(1);

  return (
    <div className="min-h-screen w-full bg-black text-[#F8FAFC] font-['Plus_Jakarta_Sans'] selection:bg-[#D4AF37] selection:text-black flex flex-col overflow-y-auto">
      <Navbar onReplayIntro={onReplayIntro} />

      <main className="flex-grow flex flex-col items-center px-4 md:px-8 w-full max-w-6xl mx-auto pb-20 pt-10">
        {/* Header Decided Section */}
        <div className="text-center mb-8 w-full animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black border border-[#D4AF37]/30 text-[10px] font-mono tracking-[0.25em] text-[#D4AF37] uppercase mb-4">
            <span>Verified Decision Model</span>
          </div>

          <h1 className="font-['Cinzel'] text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[0.06em] text-white mb-3 uppercase leading-[1.1]">
            Decided: <span className="bg-gradient-to-r from-[#F7E7C4] via-[#D4AF37] to-[#A37B24] bg-clip-text text-transparent">{winner}</span>
          </h1>

          {/* Executive Verdict Callout */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-4 px-4 py-1.5 rounded-full bg-[#0A0A0A] border border-[#D4AF37]/40 text-xs font-mono mb-3 shadow-[0_0_20px_rgba(212,175,55,0.1)]">
            <span className="text-white font-semibold uppercase tracking-wider">Commercial Score:</span>
            <span className="text-[#D4AF37] font-bold">
              {winner}: {winner === companyA ? compPct_a : compPct_b}%
            </span>
            <span className="text-neutral-600">vs</span>
            <span className="text-neutral-400">
              {loser}: {winner === companyA ? compPct_b : compPct_a}%
            </span>
          </div>

          <p className="font-['Playfair_Display'] italic text-neutral-400 text-sm md:text-base max-w-xl mx-auto">
            Determined by 3 deterministic Scikit-Learn signals: 40% Sentiment, 40% Growth Momentum, and 20% Operational Stability.
          </p>
        </div>

        {/* Main Intelligence Grid */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch justify-center bg-[#050505] border border-white/[0.08] rounded-2xl p-6 md:p-10 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative">
          <div className="absolute -inset-px rounded-2xl border border-[#D4AF37]/20 pointer-events-none" />

          {/* Left Column: Metrics & Comparative Bars */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-2">
            {/* Three Pillars Cards */}
            <div className="grid grid-cols-3 gap-3 w-full">
              <div className="text-center p-3 rounded-xl bg-[#0A0A0A] border border-neutral-900">
                <p className="text-[#D4AF37]/80 text-[9px] font-mono uppercase tracking-[0.15em] mb-1.5">Brand Sentiment (40%)</p>
                <div className="flex items-baseline justify-center gap-1 font-mono">
                  <span className={`text-2xl md:text-3xl font-extrabold ${getCompanyColor(companyA)}`}>{metrics.sentiment.a}</span>
                  <span className="text-xs text-neutral-600">/ {metrics.sentiment.b}</span>
                </div>
                <p className="text-[9px] text-neutral-500 font-mono mt-1">Customer Love Proxy</p>
              </div>

              <div className="text-center p-3 rounded-xl bg-[#0A0A0A] border border-neutral-900">
                <p className="text-[#D4AF37]/80 text-[9px] font-mono uppercase tracking-[0.15em] mb-1.5">Growth Velocity (40%)</p>
                <div className="flex items-baseline justify-center gap-1 font-mono">
                  <span className={`text-2xl md:text-3xl font-extrabold ${getCompanyColor(companyA)}`}>{metrics.growth.a}</span>
                  <span className="text-xs text-neutral-600">/ {metrics.growth.b}</span>
                </div>
                <p className="text-[9px] text-neutral-500 font-mono mt-1">Volume Momentum</p>
              </div>

              <div className="text-center p-3 rounded-xl bg-[#0A0A0A] border border-neutral-900">
                <p className="text-[#D4AF37]/80 text-[9px] font-mono uppercase tracking-[0.15em] mb-1.5">Stability Index (20%)</p>
                <div className="flex items-baseline justify-center gap-1 font-mono">
                  <span className={`text-2xl md:text-3xl font-extrabold ${getCompanyColor(companyA)}`}>{stability_a.toFixed(2)}</span>
                  <span className="text-xs text-neutral-600">/ {stability_b.toFixed(2)}</span>
                </div>
                <p className="text-[9px] text-neutral-500 font-mono mt-1">1 - Anomaly Risk</p>
              </div>
            </div>

            {/* Three-Pillar Bar Chart */}
            <div className="w-full pt-4">
              <div className="flex items-end justify-around h-44 border-b border-neutral-850 pb-0 relative px-4">
                <div className="absolute -top-5 left-2 text-[10px] font-mono text-neutral-600">1.0</div>
                <div className="absolute -top-5 right-2 text-[10px] font-mono text-neutral-600">0.0</div>

                {/* Sentiment Bars */}
                <div className="flex gap-1.5 h-full items-end group relative w-16 justify-center">
                  <div className={`w-5 rounded-t transition-all duration-500 ${getBarColor(companyA)}`} style={{ height: `${sentH_A}%` }} />
                  <div className={`w-5 rounded-t transition-all duration-500 ${getBarColor(companyB)}`} style={{ height: `${sentH_B}%` }} />
                  <div className="absolute -bottom-6 whitespace-nowrap text-[9px] font-mono font-bold tracking-wider text-neutral-400 uppercase">Sentiment</div>
                </div>

                {/* Growth Bars */}
                <div className="flex gap-1.5 h-full items-end group relative w-16 justify-center">
                  <div className={`w-5 rounded-t transition-all duration-500 ${getBarColor(companyA)}`} style={{ height: `${growthH_A}%` }} />
                  <div className={`w-5 rounded-t transition-all duration-500 ${getBarColor(companyB)}`} style={{ height: `${growthH_B}%` }} />
                  <div className="absolute -bottom-6 whitespace-nowrap text-[9px] font-mono font-bold tracking-wider text-neutral-400 uppercase">Growth</div>
                </div>

                {/* Stability Bars */}
                <div className="flex gap-1.5 h-full items-end group relative w-16 justify-center">
                  <div className={`w-5 rounded-t transition-all duration-500 ${getBarColor(companyA)}`} style={{ height: `${stabH_A}%` }} />
                  <div className={`w-5 rounded-t transition-all duration-500 ${getBarColor(companyB)}`} style={{ height: `${stabH_B}%` }} />
                  <div className="absolute -bottom-6 whitespace-nowrap text-[9px] font-mono font-bold tracking-wider text-neutral-400 uppercase">Stability</div>
                </div>
              </div>

              {/* Legend */}
              <div className="flex justify-center gap-6 mt-10 text-xs font-mono">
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

            {/* Consulting Mathematical Audit Trail */}
            <div className="w-full bg-[#0A0A0A] border border-neutral-850 rounded-xl p-3.5 text-xs font-mono text-neutral-300">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#D4AF37] font-bold uppercase tracking-wider text-[10px]">Commercial Audit Trail • Score Breakdown</span>
                <span className="text-[9px] text-neutral-500 uppercase">Deterministic 40/40/20</span>
              </div>

              <div className="space-y-1 text-[11px] font-mono">
                <div className="flex justify-between items-center py-0.5 border-b border-neutral-900">
                  <span className={winner === companyA ? 'text-[#D4AF37] font-semibold' : 'text-neutral-400'}>{companyA}:</span>
                  <span className="text-neutral-300 text-[10px]">
                    ({metrics.sentiment.a} × 0.4) + ({metrics.growth.a} × 0.4) + ({stability_a.toFixed(2)} × 0.2) ={' '}
                    <strong className={winner === companyA ? 'text-[#D4AF37]' : 'text-white'}>{compPct_a}%</strong>
                  </span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span className={winner === companyB ? 'text-[#D4AF37] font-semibold' : 'text-neutral-400'}>{companyB}:</span>
                  <span className="text-neutral-300 text-[10px]">
                    ({metrics.sentiment.b} × 0.4) + ({metrics.growth.b} × 0.4) + ({stability_b.toFixed(2)} × 0.2) ={' '}
                    <strong className={winner === companyB ? 'text-[#D4AF37]' : 'text-white'}>{compPct_b}%</strong>
                  </span>
                </div>
              </div>

              {/* Data Integrity / Anomaly Warning */}
              {(metrics.risk.a >= 0.4 || metrics.risk.b >= 0.4) && (
                <div className="mt-2.5 pt-2 border-t border-neutral-900 flex items-start gap-2 text-[10px] text-amber-400/90 leading-tight">
                  <span className="shrink-0">⚠️</span>
                  <span>
                    <strong>Data Integrity Alert:</strong> {metrics.risk.a > metrics.risk.b ? companyA : companyB} received an anomaly risk score of{' '}
                    {Math.max(metrics.risk.a, metrics.risk.b).toFixed(2)}. This reduced its stability score to{' '}
                    {Math.min(stability_a, stability_b).toFixed(2)}, deciding the outcome in favor of {winner}.
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={scrollToStrategy}
              className="bg-[#0A0A0A] hover:bg-neutral-900 text-[#D4AF37] border border-[#D4AF37]/30 text-xs font-['Cinzel'] font-bold tracking-[0.15em] uppercase py-3 px-6 rounded-xl shadow-md transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 hover:border-[#D4AF37]/60"
            >
              <span>Examine Strategic Brief</span>
              <span>↓</span>
            </button>
          </div>

          {/* Right Column: Empirical Drivers & Audit */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:border-l lg:border-white/[0.08] lg:pl-8">
            <div>
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-neutral-900">
                <h3 className="font-['Cinzel'] text-xs uppercase tracking-[0.2em] font-bold text-[#D4AF37]">Empirical Drivers</h3>
                <span className="text-[10px] font-mono text-neutral-500 tracking-wider">SHAP ATTRIBUTION</span>
              </div>

              <ul className="space-y-3.5 mb-5">
                {reasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-neutral-300 text-xs md:text-sm leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>

              {insight && (
                <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-neutral-850 border-l-2 border-l-[#D4AF37] mb-5">
                  <p className="font-['Playfair_Display'] italic text-xs text-neutral-300 leading-relaxed">
                    "{insight}"
                  </p>
                </div>
              )}

              {data.audit && (
                <div className="p-3 rounded-xl bg-[#0A0A0A] border border-neutral-850 text-[10px] font-mono text-neutral-400 mb-5 space-y-1">
                  <span className="text-[#D4AF37] block font-bold uppercase tracking-wider">Ingestion & Audit Trail</span>
                  <div>{companyA}: mapped <span className="text-neutral-200 font-semibold">{data.audit.company_a.text_column}</span> ({data.audit.company_a.clean_rows} rows)</div>
                  <div>{companyB}: mapped <span className="text-neutral-200 font-semibold">{data.audit.company_b.text_column}</span> ({data.audit.company_b.clean_rows} rows)</div>
                </div>
              )}
            </div>

            <button
              onClick={onBack}
              className="flex items-center gap-2 text-neutral-500 hover:text-[#D4AF37] font-mono text-[11px] tracking-[0.2em] uppercase transition-colors cursor-pointer pt-2"
            >
              <span>←</span>
              <span>Benchmark Another Pair</span>
            </button>
          </div>
        </div>

        {/* Executive Scenario Engine */}
        <ScenarioEngine data={data} forwardRef={strategyRef} />
      </main>
    </div>
  );
};

export default Result;
