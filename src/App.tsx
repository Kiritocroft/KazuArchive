import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ArchiveProvider, useArchive } from './context/ArchiveContext';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useLenisGsap } from './hooks/useLenisGsap';
import { Header } from './components/Header';
import { CustomCursor } from './components/CustomCursor';
import { CursorParticleTrail } from './components/CursorParticleTrail';
import { ScrollAtmosphereBackdrop } from './components/ScrollAtmosphereBackdrop';
import { PrimerPreloader } from './components/PrimerPreloader';
import { WorldTransitionOverlay } from './components/WorldTransitionOverlay';
import { DirectorDialogs } from './components/DirectorDialogs';
import { HomePage } from './pages/HomePage';
import { WorldDetailPage } from './pages/WorldDetailPage';

function AppShell() {
  const { motionPaused, preloaderDone, finishPreloader } = useArchive();
  const reducedMotion = useReducedMotion();

  useLenisGsap(reducedMotion || motionPaused);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {!preloaderDone && <PrimerPreloader onComplete={finishPreloader} />}
      <WorldTransitionOverlay />
      <ScrollAtmosphereBackdrop />
      <CursorParticleTrail disabled={motionPaused} />
      <CustomCursor disabled={motionPaused} />

      <Header />

      <main id="main-content" className="flex-1 min-w-0">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/world/:slug" element={<WorldDetailPage />} />
          <Route path="*" element={<WorldDetailPage />} />
        </Routes>
      </main>

      <DirectorDialogs />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ArchiveProvider>
        <AppShell />
      </ArchiveProvider>
    </BrowserRouter>
  );
}
