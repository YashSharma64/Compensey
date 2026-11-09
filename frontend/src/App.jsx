import React, { useEffect, useState } from 'react';
import Home from './pages/Home';
import Result from './pages/Result';
import SplashIntro from './components/SplashIntro';
import DossierDrawer from './components/DossierDrawer';
import AuthModal from './components/AuthModal';
import { fetchDossierById, mapDossierToResult } from './api/dossiers';
import { getCurrentUser, handleAuthCallback, signOut } from './api/auth';

const INTRO_SEEN_KEY = 'compensey_splash_seen';

function App() {
  const [showSplash, setShowSplash] = useState(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('intro') === 'true') return true;
      if (urlParams.get('dossier')) return false;
      return sessionStorage.getItem(INTRO_SEEN_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  const [view, setView] = useState('home'); // 'home' | 'result'
  const [data, setData] = useState(null);
  const [isDossiersOpen, setIsDossiersOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  useEffect(() => {
    // Process OAuth callback if present in URL hash
    handleAuthCallback().then((user) => {
      if (user) setCurrentUser(user);
    });

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const dossierId = urlParams.get('dossier');
      if (dossierId) {
        fetchDossierById(dossierId).then((raw) => {
          if (raw) {
            const mapped = mapDossierToResult(raw);
            if (mapped) {
              setData(mapped);
              setView('result');
              setShowSplash(false);
            }
          }
        });
      }
    } catch (err) {
      console.warn('[app] URL dossier parsing error:', err);
    }
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {}
  };

  const handleReplayIntro = () => {
    setShowSplash(true);
  };

  const handleAnalyze = (resultData) => {
    setData(resultData);
    setView('result');
    if (resultData?.id) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('dossier', resultData.id);
        window.history.pushState({}, '', url.toString());
      } catch {}
    }
  };

  const handleBack = () => {
    setView('home');
    setData(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('dossier');
      window.history.pushState({}, '', url.pathname);
    } catch {}
  };

  const handleSelectDossier = (dossier) => {
    const mapped = mapDossierToResult(dossier);
    if (mapped) {
      setData(mapped);
      setView('result');
      setIsDossiersOpen(false);
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('dossier', dossier.id);
        window.history.pushState({}, '', url.toString());
      } catch {}
    }
  };

  const handleSignOut = () => {
    signOut();
    setCurrentUser(null);
  };

  return (
    <>
      {showSplash && <SplashIntro onComplete={handleSplashComplete} />}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setIsAuthOpen(false);
        }}
      />
      <DossierDrawer
        isOpen={isDossiersOpen}
        onClose={() => setIsDossiersOpen(false)}
        onSelectDossier={handleSelectDossier}
        currentUser={currentUser}
      />
      {view === 'home' ? (
        <Home
          onAnalyze={handleAnalyze}
          onReplayIntro={handleReplayIntro}
          onOpenDossiers={() => setIsDossiersOpen(true)}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthOpen(true)}
          onSignOut={handleSignOut}
        />
      ) : (
        <Result
          data={data}
          onBack={handleBack}
          onReplayIntro={handleReplayIntro}
          onOpenDossiers={() => setIsDossiersOpen(true)}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthOpen(true)}
          onSignOut={handleSignOut}
        />
      )}
    </>
  );
}

export default App;
