import React, { useState, useEffect, useRef } from 'react';

const MILESTONES = [
  { id: 1, label: 'INGEST', sub: 'Schema & Norm' },
  { id: 2, label: 'SENTIMENT', sub: 'Ridge NLP' },
  { id: 3, label: 'VELOCITY', sub: 'Growth & Risk' },
  { id: 4, label: 'SHAP', sub: 'Driver Model' },
  { id: 5, label: 'MEMO', sub: 'Brief Synthesis' },
];

const LoadingOverlay = ({ messages = ["Loading analysis..."], progressData }) => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [simulatedProgress, setSimulatedProgress] = useState(12);
  const [logs, setLogs] = useState([]);
  const logsEndRef = useRef(null);

  // Fallback ticker for cold start or initial network wait
  useEffect(() => {
    if (progressData) return;
    const msgInterval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2200);

    const progInterval = setInterval(() => {
      setSimulatedProgress((prev) => (prev >= 90 ? 90 : prev + 1.2));
    }, 500);

    return () => {
      clearInterval(msgInterval);
      clearInterval(progInterval);
    };
  }, [messages, progressData]);

  // Append streaming logs monotonically
  useEffect(() => {
    if (!progressData?.message) return;
    const elapsed = progressData.elapsed_ms != null
      ? `[+${(progressData.elapsed_ms / 1000).toFixed(2)}s]`
      : `[+${new Date().toISOString().substring(17, 23)}s]`;
    const entry = `${elapsed} ${progressData.message}`;

    setLogs((prev) => {
      if (prev.length > 0 && prev[prev.length - 1] === entry) return prev;
      const nextLogs = [...prev, entry];
      return nextLogs.slice(-6);
    });
  }, [progressData]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const activeMilestone = progressData?.milestone || Math.min(5, Math.max(1, Math.floor(simulatedProgress / 20) + 1));
  const displayProgress = progressData ? Math.max(progressData.progress, 10) : Math.round(simulatedProgress);
  const displayMessage = progressData?.message || messages[currentMessageIndex];
  const tel = progressData?.telemetry || {};

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[90] flex flex-col items-center justify-center px-4 transition-all duration-300">
      <div className="w-full max-w-2xl bg-[#050505] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 shadow-[0_0_60px_rgba(212,175,55,0.08)]">
        
        {/* Header telemetry badge */}
        <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.2em] text-[#D4AF37] mb-6 pb-3 border-b border-neutral-900">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4AF37]"></span>
            </span>
            <span className="font-['Cinzel'] font-bold text-xs">ANALYSIS PIPELINE TELEMETRY</span>
          </div>
          <span className="text-neutral-500 font-mono text-[10px]">
            {progressData?.elapsed_ms != null ? `ELAPSED ${(progressData.elapsed_ms / 1000).toFixed(1)}s` : 'WARMUP'}
          </span>
        </div>

        {/* 5 Sequential Milestone Pills */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mb-6">
          {MILESTONES.map((m) => {
            const isDone = m.id < activeMilestone;
            const isActive = m.id === activeMilestone;
            return (
              <div
                key={m.id}
                className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-all duration-300 ${
                  isDone
                    ? 'border-[#D4AF37]/40 bg-[#D4AF37]/5 text-neutral-300'
                    : isActive
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-white shadow-[0_0_12px_rgba(212,175,55,0.2)] animate-pulse'
                    : 'border-white/[0.05] bg-black text-neutral-600'
                }`}
              >
                <div className="flex items-center gap-1">
                  {isDone && <span className="text-[#D4AF37] text-[10px]">✓</span>}
                  <span className={`text-[10px] font-mono font-bold tracking-wider ${isActive ? 'text-[#D4AF37]' : ''}`}>
                    {m.label}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-neutral-500 hidden sm:block mt-0.5">{m.sub}</span>
              </div>
            );
          })}
        </div>

        {/* Editorial Active Status Callout */}
        <div className="mb-6 min-h-[3.2rem] flex flex-col items-center justify-center text-center px-2">
          <p className="font-['Playfair_Display'] italic text-lg sm:text-xl text-neutral-100 tracking-tight transition-all duration-300">
            "{displayMessage}"
          </p>
        </div>

        {/* Monotonic Progress Bar */}
        <div className="w-full h-1.5 bg-neutral-950 relative overflow-hidden rounded-full mb-3 border border-neutral-900">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#B38728] via-[#FBF5B7] to-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.6)] transition-all ease-out"
            style={{ width: `${displayProgress}%`, transitionDuration: '400ms' }}
          />
        </div>

        <div className="flex justify-between items-center text-xs font-mono mb-5">
          <span className="text-neutral-500 uppercase tracking-wider text-[10px]">Deterministic Pipeline</span>
          <span className="text-[#D4AF37] font-bold tracking-wider">{Math.round(displayProgress)}%</span>
        </div>

        {/* Live Data Quality Audit Card (if available) */}
        {(tel.rows_a || tel.rows || tel.audit_a) && (
          <div className="mb-4 p-3 bg-neutral-950/80 rounded-xl border border-white/[0.06] text-[11px] font-mono flex items-center justify-between text-neutral-300">
            <div className="flex items-center gap-2">
              <span className="text-[#D4AF37]">●</span>
              <span className="text-neutral-400">Records Ingested:</span>
              <span className="text-white font-semibold">
                {tel.rows_a ? `${tel.rows_a.toLocaleString()} vs ${tel.rows_b?.toLocaleString()}` : `${tel.rows?.toLocaleString()} rows`}
              </span>
            </div>
            {tel.audit_a && (
              <span className="text-[10px] text-neutral-400 bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
                Schema: {tel.audit_a.clean_rows?.toLocaleString()} / {tel.audit_b?.clean_rows?.toLocaleString()}
              </span>
            )}
          </div>
        )}

        {/* Real-time Streaming Terminal Log */}
        <div className="p-3 bg-black/90 rounded-xl border border-neutral-900 font-mono text-[10px] text-neutral-400 space-y-1 max-h-28 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="text-neutral-600 italic">Initializing execution telemetry stream...</div>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-1.5 leading-relaxed">
                <span className="text-neutral-600 select-none">&gt;</span>
                <span className={idx === logs.length - 1 ? 'text-[#D4AF37] font-medium' : 'text-neutral-400'}>
                  {log}
                </span>
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>

        {/* Provenance Footer */}
        <div className="mt-5 pt-3 border-t border-neutral-900 flex justify-between text-[9px] uppercase tracking-[0.2em] text-neutral-600 font-mono">
          <span>Compensey Core 1.0</span>
          <span>Scikit-Learn • SHAP • Gemini 2.5</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
