import React, { useState, useEffect } from 'react';

const LoadingOverlay = ({ messages = ["Loading..."], progressData }) => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [simulatedProgress, setSimulatedProgress] = useState(0);

  useEffect(() => {
    if (progressData) return;

    const messageInterval = setInterval(() => {
      setCurrentMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
    }, 1500);

    const progressInterval = setInterval(() => {
      setSimulatedProgress((prev) => {
        if (prev >= 95) return 95;
        const increment = (95 - prev) * 0.02;
        return prev + (increment > 0.1 ? increment : 0.1);
      });
    }, 500);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, [messages, progressData]);

  const displayProgress = progressData ? progressData.progress : simulatedProgress;
  const displayMessage = progressData ? progressData.message : messages[currentMessageIndex];

  return (
    <div className="fixed inset-0 bg-black/98 backdrop-blur-2xl z-50 flex flex-col items-center justify-center transition-all duration-500 px-6">
      <div className="w-full max-w-md bg-[#050505] border border-[#D4AF37]/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(212,175,55,0.08)]">
        <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.2em] text-[#D4AF37] mb-6 pb-3 border-b border-neutral-900">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-ping"></span>
            <span className="font-['Cinzel'] font-bold">ANALYSIS SUITE</span>
          </span>
          <span className="text-neutral-500">STAGE PROGRESS</span>
        </div>

        <div className="mb-6 min-h-[3.5rem] flex items-center justify-center text-center">
          <p className="font-['Playfair_Display'] italic text-xl text-neutral-100 tracking-tight animate-fade-in-up key={displayMessage}">
            "{displayMessage}"
          </p>
        </div>

        <div className="w-full h-1 bg-neutral-900 relative overflow-hidden rounded-full mb-3">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#E2C78A] via-[#D4AF37] to-[#A37B24] shadow-[0_0_12px_rgba(212,175,55,0.5)] transition-all ease-linear"
            style={{ width: `${displayProgress}%`, transitionDuration: '500ms' }}
          />
        </div>

        <div className="flex justify-between items-center text-xs font-mono mb-6">
          <span className="text-neutral-500 uppercase tracking-wider text-[11px]">Compiling Signals...</span>
          <span className="text-[#D4AF37] font-bold">{Math.round(displayProgress)}%</span>
        </div>

        {!progressData && (
          <div className="text-[11px] font-mono text-neutral-400 bg-[#0A0A0A] p-3.5 rounded-xl border border-neutral-800 leading-relaxed">
            <span className="text-[#D4AF37] font-semibold block mb-0.5 uppercase tracking-wider">Cloud Engine Warmup</span>
            Free-tier instances may require 1–2 minutes to initialize models on initial wake.
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-neutral-900 flex justify-between text-[9px] uppercase tracking-[0.25em] text-neutral-600 font-mono">
          <span>Compensey Intelligence</span>
          <span>Scikit-Learn • SHAP</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
