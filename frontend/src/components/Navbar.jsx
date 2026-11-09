import React, { useEffect, useState } from 'react';

const Navbar = ({ onReplayIntro, onOpenDossiers, currentUser, onOpenAuth, onSignOut }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`w-full flex justify-between items-center px-6 md:px-12 sticky top-0 z-40 transition-all duration-300 ease-in-out ${
        isScrolled
          ? 'py-3.5 bg-black/35 backdrop-blur-md border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
          : 'py-5 bg-transparent border-b border-white/[0.04]'
      }`}
    >
      <div
        id="navbar-brand"
        onClick={onReplayIntro}
        className={`flex items-center gap-3.5 ${
          onReplayIntro ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''
        }`}
        title={onReplayIntro ? 'Replay Brand Intro' : undefined}
      >
        <div className="w-8 h-8 rounded border border-[#D4AF37]/60 bg-gradient-to-br from-[#1C1810] via-black to-[#2A2312] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.15)]">
          <span className="font-['Cinzel'] text-[#D4AF37] font-bold text-sm tracking-wider">
            C
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-['Cinzel'] text-white text-lg font-bold tracking-[0.25em] uppercase">
            Compensey
          </span>
          <span className="text-[#D4AF37] text-[10px] font-mono font-semibold tracking-widest uppercase">
            Intelligence
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        {onOpenDossiers && (
          <button
            onClick={onOpenDossiers}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D4AF37]/30 hover:border-[#D4AF37] bg-black/40 hover:bg-[#D4AF37]/10 text-neutral-300 hover:text-[#D4AF37] transition-all text-[11px] font-mono tracking-wider cursor-pointer"
            title="View saved competitor intelligence dossiers"
          >
            <svg className="w-3.5 h-3.5 text-[#D4AF37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span>Dossiers</span>
          </button>
        )}

        {currentUser ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-neutral-900/80 border border-[#D4AF37]/40 text-[11px] font-mono text-neutral-200">
              <span className="w-4 h-4 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center text-[9px] font-bold">
                {(currentUser.email || 'U')[0].toUpperCase()}
              </span>
              <span className="max-w-[110px] truncate">{currentUser.email?.split('@')[0]}</span>
            </div>
            <button
              onClick={onSignOut}
              className="text-[10px] font-mono text-neutral-400 hover:text-red-400 transition-colors cursor-pointer px-1 py-0.5"
              title="Sign out of workspace"
            >
              Exit
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-800 hover:border-[#D4AF37]/50 bg-neutral-900/60 hover:bg-[#D4AF37]/10 text-neutral-300 hover:text-white transition-all text-[11px] font-mono tracking-wider cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>Sign In</span>
          </button>
        )}

        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-950 border border-neutral-800 text-[10px] font-mono tracking-widest text-neutral-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"></span>
          <span className="text-neutral-400 uppercase">Deterministic ML Suite</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
