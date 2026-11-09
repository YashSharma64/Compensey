import React, { useState, useEffect, useRef } from 'react';

const INTRO_SEEN_KEY = 'compensey_splash_seen';

const SplashIntro = ({ onComplete }) => {
  // Stages: 'box' -> 'expand' -> 'subtitle' -> 'docking' -> 'done'
  const [stage, setStage] = useState('box');
  const [backdropFading, setBackdropFading] = useState(false);
  const [targetCoords, setTargetCoords] = useState(null);
  const brandRef = useRef(null);

  // Measure target Navbar brand position
  useEffect(() => {
    const measureTarget = () => {
      const target = document.getElementById('navbar-brand');
      if (target) {
        const rect = target.getBoundingClientRect();
        setTargetCoords({
          top: rect.top,
          left: rect.left,
          width: rect.width || 210,
          height: rect.height || 32,
        });
      } else {
        const isMd = window.innerWidth >= 768;
        setTargetCoords({
          top: 20,
          left: isMd ? 48 : 24,
          width: 210,
          height: 32,
        });
      }
    };

    measureTarget();
    window.addEventListener('resize', measureTarget);
    return () => window.removeEventListener('resize', measureTarget);
  }, []);

  // Sequence choreography
  useEffect(() => {
    const t1 = setTimeout(() => setStage('expand'), 900);
    const t2 = setTimeout(() => setStage('subtitle'), 1900);
    const t3 = setTimeout(() => setStage('docking'), 2900);
    const t4 = setTimeout(() => setBackdropFading(true), 3900);
    const t5 = setTimeout(() => {
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
      } catch {}
      if (onComplete) onComplete();
    }, 4600);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setBackdropFading(true);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {}
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 200);
  };

  // Coordinate computation for GPU transforms
  const isDocking = stage === 'docking';
  const showText = stage === 'expand' || stage === 'subtitle' || isDocking;
  const showSubtitle = stage === 'subtitle';

  const isMd = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
  const centerScale = isMd ? 2.0 : 1.7;

  let transformStyle = {};
  if (targetCoords) {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    if (isDocking) {
      transformStyle = {
        transform: 'translate3d(0px, 0px, 0px) scale(1)',
        transition: 'transform 1100ms cubic-bezier(0.16, 1, 0.3, 1)',
      };
    } else if (stage === 'box') {
      const boxSize = 32 * centerScale;
      const targetCenterX = vw / 2 - boxSize / 2;
      const targetCenterY = vh / 2 - boxSize / 2;
      const deltaX = targetCenterX - targetCoords.left;
      const deltaY = targetCenterY - targetCoords.top;
      transformStyle = {
        transform: `translate3d(${deltaX}px, ${deltaY}px, 0px) scale(${centerScale})`,
        transition: 'transform 800ms cubic-bezier(0.16, 1, 0.3, 1)',
      };
    } else {
      const fullWidth = (targetCoords.width || 210) * centerScale;
      const fullHeight = 32 * centerScale;
      const targetCenterX = vw / 2 - fullWidth / 2;
      const targetCenterY = vh / 2 - fullHeight / 2;
      const deltaX = targetCenterX - targetCoords.left;
      const deltaY = targetCenterY - targetCoords.top;
      transformStyle = {
        transform: `translate3d(${deltaX}px, ${deltaY}px, 0px) scale(${centerScale})`,
        transition: 'transform 800ms cubic-bezier(0.16, 1, 0.3, 1)',
      };
    }
  }

  return (
    <div
      className={`fixed inset-0 z-[100] bg-black flex items-center justify-center transition-opacity duration-700 pointer-events-auto select-none overflow-hidden ${
        backdropFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient gold radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_70%)] pointer-events-none" />

      {/* Moving Brand Container — Exact clone of Navbar brand */}
      {targetCoords && (
        <div
          ref={brandRef}
          style={{
            position: 'fixed',
            top: `${targetCoords.top}px`,
            left: `${targetCoords.left}px`,
            transformOrigin: '0 0',
            ...transformStyle,
          }}
          className="flex items-center gap-3.5 pointer-events-none select-none z-[101] will-change-transform"
        >
          {/* [ C ] Logo Box */}
          <div
            className={`w-8 h-8 rounded border border-[#D4AF37]/60 bg-gradient-to-br from-[#1C1810] via-black to-[#2A2312] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.2)] shrink-0 ${
              stage === 'box' ? 'animate-gold-pulse' : ''
            }`}
          >
            <span className="font-['Cinzel'] text-[#D4AF37] font-bold text-sm tracking-wider">
              C
            </span>
          </div>

          {/* Expanding "COMPENSEY" wordmark */}
          <div
            className={`overflow-hidden transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-baseline gap-2 whitespace-nowrap ${
              showText ? 'max-w-[400px] opacity-100' : 'max-w-0 opacity-0'
            }`}
          >
            <span className="font-['Cinzel'] text-white text-lg font-bold tracking-[0.25em] uppercase drop-shadow-[0_2px_12px_rgba(255,255,255,0.2)]">
              Compensey
            </span>
            <span className="text-[#D4AF37] text-[10px] font-mono font-semibold tracking-widest uppercase">
              Intelligence
            </span>
          </div>
        </div>
      )}

      {/* Subtitle hairline (centered during intro, fades on docking) */}
      <div
        className={`absolute transition-all duration-500 flex flex-col items-center pointer-events-none ${
          showSubtitle && !isDocking
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2'
        }`}
        style={{
          top: 'calc(50% + 55px)',
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <div className="w-56 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent mb-2" />
        <p className="text-[10px] sm:text-[11px] font-mono text-neutral-400 tracking-[0.3em] uppercase text-center">
          Deterministic Machine Learning • Strategic AI
        </p>
      </div>

      {/* Skip button in bottom-right */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 right-8 px-4 py-1.5 rounded-full bg-neutral-950/80 hover:bg-neutral-900 border border-neutral-800 hover:border-[#D4AF37]/50 text-neutral-400 hover:text-[#D4AF37] text-[10px] font-mono uppercase tracking-widest transition-all cursor-pointer backdrop-blur-md shadow-lg"
      >
        Skip Intro ↵
      </button>
    </div>
  );
};

export default SplashIntro;
