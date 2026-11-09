import React, { useState } from 'react';
import Home from './pages/Home';
import Result from './pages/Result';
import SplashIntro from './components/SplashIntro';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const INTRO_SEEN_KEY = 'compensey_splash_seen';

function App() {
  useSmoothScroll();

  const [showSplash, setShowSplash] = useState(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('intro') === 'true') {
        return true;
      }
      return sessionStorage.getItem(INTRO_SEEN_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  const [view, setView] = useState('home'); // 'home' | 'result'
  const [data, setData] = useState(null);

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
  };

  const handleBack = () => {
    setView('home');
    setData(null);
  };

  return (
    <>
      {showSplash && <SplashIntro onComplete={handleSplashComplete} />}
      {view === 'home' ? (
        <Home onAnalyze={handleAnalyze} onReplayIntro={handleReplayIntro} />
      ) : (
        <Result data={data} onBack={handleBack} onReplayIntro={handleReplayIntro} />
      )}
    </>
  );
}

export default App;
