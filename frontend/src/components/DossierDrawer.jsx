import React, { useEffect, useState } from 'react';
import { fetchDossiers } from '../api/dossiers';

const DossierDrawer = ({ isOpen, onClose, onSelectDossier, currentUser }) => {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all' | 'mine'

  const loadItems = async (activeFilter = filter) => {
    setLoading(true);
    try {
      const targetUserId = activeFilter === 'mine' && currentUser?.id ? currentUser.id : null;
      const items = await fetchDossiers(30, targetUserId);
      setDossiers(items);
    } catch (err) {
      console.error('[dossiers] Failed to load drawer items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadItems(filter);
    }
  }, [isOpen, filter]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopyLink = (id, e) => {
    e.stopPropagation();
    const url = `${window.location.origin}?dossier=${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity cursor-pointer animate-fadeIn"
      />

      {/* Drawer Container */}
      <aside className="relative w-full max-w-lg bg-[#0C0C0E] border-l border-white/[0.08] shadow-[0_0_50px_rgba(0,0,0,0.8)] z-10 flex flex-col h-full animate-slideLeft">
        {/* Header */}
        <header className="p-5 border-b border-white/[0.08] flex items-center justify-between bg-neutral-950/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.8)]"></span>
              <h2 className="font-['Cinzel'] text-white font-bold tracking-widest text-sm uppercase">
                Intelligence Dossiers
              </h2>
            </div>
            <p className="text-[11px] font-mono text-neutral-400 mt-1">
              Consulting archive with instant 50ms reload
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadItems}
              disabled={loading}
              className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-[#D4AF37] transition-colors cursor-pointer"
              title="Refresh repository"
            >
              <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              title="Close drawer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>

        {currentUser && (
          <div className="px-5 py-2.5 border-b border-white/[0.05] flex gap-2 bg-black/40">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded text-[11px] font-mono tracking-wider transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/50 font-semibold shadow-[0_0_10px_rgba(212,175,55,0.15)]'
                  : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
              }`}
            >
              All Analyses
            </button>
            <button
              onClick={() => setFilter('mine')}
              className={`px-3 py-1 rounded text-[11px] font-mono tracking-wider transition-all cursor-pointer ${
                filter === 'mine'
                  ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/50 font-semibold shadow-[0_0_10px_rgba(212,175,55,0.15)]'
                  : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
              }`}
            >
              My Workspace
            </button>
          </div>
        )}

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5 custom-scrollbar">
          {loading && dossiers.length === 0 ? (
            <div className="py-20 text-center font-mono text-xs text-neutral-400">
              Querying intelligence registry...
            </div>
          ) : dossiers.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-['Cinzel'] text-white text-sm">No Dossiers Recorded Yet</p>
              <p className="font-mono text-xs text-neutral-400 mt-2 max-w-xs mx-auto">
                Execute a competitor comparison to store a verified audit brief in the database.
              </p>
            </div>
          ) : (
            dossiers.map((item) => {
              const compA = item.company_a || 'Company A';
              const compB = item.company_b || 'Company B';
              const scoreA = item.composite_score_a != null ? (item.composite_score_a * 100).toFixed(1) : '—';
              const scoreB = item.composite_score_b != null ? (item.composite_score_b * 100).toFixed(1) : '—';
              const createdDate = item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent';
              const mode = item.mode || 'preset';

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectDossier(item)}
                  className="group relative p-4 rounded-lg bg-neutral-900/40 hover:bg-neutral-900/80 border border-neutral-800/80 hover:border-[#D4AF37]/50 transition-all cursor-pointer shadow-sm hover:shadow-[0_4px_20px_rgba(212,175,55,0.06)]"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-['Cinzel'] text-white font-bold text-sm tracking-wide group-hover:text-[#D4AF37] transition-colors">
                      {compA} vs {compB}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {item.user_id && item.user_id === currentUser?.id && (
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40">
                          Workspace
                        </span>
                      )}
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                        {mode}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono text-neutral-300 mb-3">
                    <span>Winner: <strong className="text-[#D4AF37]">{item.winner || 'Parity'}</strong></span>
                    <span className="text-neutral-500">•</span>
                    <span>{scoreA}% vs {scoreB}%</span>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.05] text-[11px] font-mono text-neutral-400">
                    <span>{createdDate}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handleCopyLink(item.id, e)}
                        className="px-2 py-0.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-[#D4AF37] transition-colors"
                        title="Copy direct link to dossier"
                      >
                        {copiedId === item.id ? 'Copied' : 'Share'}
                      </button>
                      <span className="text-neutral-600">|</span>
                      <span className="text-[#D4AF37] group-hover:underline">View Brief →</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <footer className="p-3.5 border-t border-white/[0.08] bg-neutral-950 text-center font-mono text-[10px] text-neutral-400">
          Supabase PostgREST sync active. In-memory resilience enabled.
        </footer>
      </aside>
    </div>
  );
};

export default DossierDrawer;

