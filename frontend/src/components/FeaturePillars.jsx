import React from 'react';

/**
 * FeaturePillars
 * Three-pillar architectural overview displayed on the home landing view.
 */
const FeaturePillars = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl text-left">
      <div className="p-5 rounded-xl bg-[#050505] border border-white/[0.06] hover:border-[#D4AF37]/30 transition-colors">
        <div className="font-['Cinzel'] text-[#D4AF37] text-xs font-bold uppercase tracking-[0.2em] mb-2">
          I • Deterministic ML
        </div>
        <p className="text-xs text-neutral-400 leading-relaxed font-light">
          Scikit-Learn models compute hard numeric signals for sentiment, growth velocity, and anomaly frequency.
        </p>
      </div>

      <div className="p-5 rounded-xl bg-[#050505] border border-white/[0.06] hover:border-[#D4AF37]/30 transition-colors">
        <div className="font-['Cinzel'] text-[#D4AF37] text-xs font-bold uppercase tracking-[0.2em] mb-2">
          II • Explainable AI
        </div>
        <p className="text-xs text-neutral-400 leading-relaxed font-light">
          SHAP TreeExplainer calculates mathematical feature attributions to eliminate black-box guesswork.
        </p>
      </div>

      <div className="p-5 rounded-xl bg-[#050505] border border-white/[0.06] hover:border-[#D4AF37]/30 transition-colors">
        <div className="font-['Cinzel'] text-[#D4AF37] text-xs font-bold uppercase tracking-[0.2em] mb-2">
          III • Executive Memo
        </div>
        <p className="text-xs text-neutral-400 leading-relaxed font-light">
          Gemini translates computed signals into McKinsey/Bain strategic briefs with zero hallucinated figures.
        </p>
      </div>
    </div>
  );
};

export default FeaturePillars;

