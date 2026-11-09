import React, { useEffect, useState } from 'react';
import { signInWithOAuth, signInWithOtp } from '../api/auth';

const AuthModal = ({ isOpen, onClose, onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [loadingProvider, setLoadingProvider] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOAuth = async (provider) => {
    setLoadingProvider(provider);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await signInWithOAuth(provider);
    } catch (err) {
      setErrorMsg(err.message || `Failed to connect with ${provider}.`);
      setLoadingProvider(null);
    }
  };

  const handleMagicLink = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setLoadingProvider('email');
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await signInWithOtp(email);
      setStatusMsg('Magic link sent. Check your inbox to complete verification.');
      setEmail('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to dispatch magic link.');
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity cursor-pointer animate-fadeIn"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-[#0D0D10] border border-white/[0.1] rounded-xl shadow-[0_0_60px_rgba(0,0,0,0.9)] p-6 sm:p-8 z-10 animate-scaleUp">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
          title="Close modal"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-9 h-9 mx-auto mb-3 rounded border border-[#D4AF37]/50 bg-gradient-to-br from-[#1C1810] to-[#2A2312] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.2)]">
            <span className="font-['Cinzel'] text-[#D4AF37] font-bold text-base">C</span>
          </div>
          <h3 className="font-['Cinzel'] text-white text-base sm:text-lg font-bold tracking-[0.15em] uppercase">
            Executive Workspace
          </h3>
          <p className="text-[11px] font-mono text-neutral-400 mt-1 max-w-xs mx-auto">
            Sign in to archive private competitor intelligence and manage team workspaces.
          </p>
        </div>

        {/* Status / Error feedback */}
        {errorMsg && (
          <div className="mb-4 p-2.5 rounded bg-red-950/40 border border-red-800/60 text-red-300 text-xs font-mono text-center">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="mb-4 p-2.5 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs font-mono text-center">
            {statusMsg}
          </div>
        )}

        {/* OAuth Buttons */}
        <div className="space-y-2.5 mb-5">
          <button
            onClick={() => handleOAuth('google')}
            disabled={loadingProvider !== null}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-neutral-800 hover:border-[#D4AF37]/60 bg-neutral-900/60 hover:bg-neutral-900 text-neutral-200 hover:text-white transition-all text-xs font-mono tracking-wider cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z" />
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
              <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z" />
              <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z" />
            </svg>
            <span>{loadingProvider === 'google' ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          <button
            onClick={() => handleOAuth('github')}
            disabled={loadingProvider !== null}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-neutral-800 hover:border-[#D4AF37]/60 bg-neutral-900/60 hover:bg-neutral-900 text-neutral-200 hover:text-white transition-all text-xs font-mono tracking-wider cursor-pointer"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>{loadingProvider === 'github' ? 'Connecting...' : 'Continue with GitHub'}</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-white/[0.08] w-full" />
          <span className="bg-[#0D0D10] px-3 text-[10px] font-mono uppercase tracking-widest text-neutral-400">
            or magic link
          </span>
        </div>

        {/* Email Magic Link Form */}
        <form onSubmit={handleMagicLink} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="executive@firm.com"
            className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-neutral-800 focus:border-[#D4AF37] focus:outline-none text-xs text-white placeholder-neutral-400 font-mono transition-colors"
            required
          />
          <button
            type="submit"
            disabled={loadingProvider !== null}
            className="w-full py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#b89528] text-black font-semibold text-xs font-mono tracking-wider transition-colors cursor-pointer"
          >
            {loadingProvider === 'email' ? 'Dispatching...' : 'Send Magic Link'}
          </button>
        </form>

        <p className="mt-5 text-center text-[10px] font-mono text-neutral-400">
          Zero password required. Session secured via Supabase PostgREST.
        </p>
      </div>
    </div>
  );
};

export default AuthModal;

