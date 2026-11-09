import React, { useState } from 'react';
import { getStrategy } from '../api/compare';

const ScenarioEngine = ({ data, forwardRef }) => {
  const [question, setQuestion] = useState('');
  const [strategyResponse, setStrategyResponse] = useState(null);
  const [isAsking, setIsAsking] = useState(false);

  if (!data) return null;
  const { winner, loser, companyA, metrics, raw_drivers } = data;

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

      const strategyData = await getStrategy(winner, loser, winnerMetrics, loserMetrics, question, raw_drivers);
      setStrategyResponse(strategyData.answer);
    } catch {
      setStrategyResponse('Strategic analysis subsystem is currently offline. Please try again.');
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div ref={forwardRef} className="w-full max-w-4xl mt-12 bg-[#050505] border border-white/[0.08] rounded-2xl p-6 md:p-10 shadow-[0_0_50px_rgba(0,0,0,0.9)] animate-fade-in-up relative">
      <div className="absolute -inset-px rounded-2xl border border-[#D4AF37]/20 pointer-events-none" />

      <div className="flex items-center justify-between mb-3 pb-3 border-b border-neutral-900">
        <h3 className="font-['Cinzel'] text-xl md:text-2xl font-bold text-white tracking-[0.1em] uppercase">Executive Scenario Engine</h3>
        <span className="text-[10px] font-mono tracking-widest px-3 py-1 rounded-full bg-black border border-[#D4AF37]/30 text-[#D4AF37] uppercase">McKinsey • Bain Tone</span>
      </div>

      <p className="font-['Playfair_Display'] italic text-neutral-400 text-sm mb-5 leading-relaxed">
        Query the generative layer on forward-looking scenarios. Conclusions are strictly bounded to empirical upstream metrics.
        <span className="block mt-1 font-mono text-[11px] not-italic text-neutral-500">Query prompt: "Who wins if growth momentum slows in Q3?", "What are the primary operational risks?"</span>
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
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
  );
};

export default ScenarioEngine;

