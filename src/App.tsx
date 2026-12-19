import { lazy, Suspense, useEffect, useState } from 'react';
import { DesktopHallStage } from './components/museum/DesktopHallStage';
import { MobileHallView } from './components/museum/MobileHallView';
import { MuseumHud } from './components/museum/MuseumHud';
import { AboutCardModal } from './components/museum/modals/AboutCardModal';
import { LetterModal } from './components/museum/modals/LetterModal';
import { MuseumProvider } from './context/MuseumContext';
import { useMuseumRoute } from './hooks/useMuseumRoute';

// Independent exhibit rooms strictly code-split via React.lazy()
const PulseRoom = lazy(() => import('./pages/PulseRoom'));
const GalleryRoom = lazy(() => import('./pages/GalleryRoom'));
const ChimesRoom = lazy(() => import('./pages/ChimesRoom'));
const RainRoom = lazy(() => import('./pages/RainRoom'));
const NotesRoom = lazy(() => import('./pages/NotesRoom'));

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

function ExhibitLoadingFallback() {
  return (
    <div className="museum-wall-backdrop flex min-h-dvh w-full items-center justify-center">
      <div className="rounded-full border border-white/20 bg-[#20241f]/45 px-5 py-2 text-xs tracking-[0.2em] text-[#f4efe5] backdrop-blur-md">
        展厅布置中…
      </div>
    </div>
  );
}

function MuseumAppShell() {
  const { route, navigate } = useMuseumRoute();
  const isDesktop = useIsDesktop();
  const isHall = route.page === 'hall';
  const backToHall = () => navigate('#/');

  return (
    <>
      {/* Persistent minimal top-right HUD: Sound toggle + Light preset cycle (on hall) */}
      <MuseumHud showLightButton={isHall} />

      {isHall &&
        (isDesktop ? (
          <DesktopHallStage onNavigate={navigate} />
        ) : (
          <MobileHallView onNavigate={navigate} />
        ))}

      {!isHall && (
        <Suspense fallback={<ExhibitLoadingFallback />}>
          {route.page === 'pulse' && <PulseRoom onBack={backToHall} />}
          {route.page === 'gallery' && <GalleryRoom onBack={backToHall} />}
          {route.page === 'chimes' && <ChimesRoom onBack={backToHall} />}
          {route.page === 'rain' && <RainRoom onBack={backToHall} />}
          {route.page === 'notes' && <NotesRoom onBack={backToHall} />}
        </Suspense>
      )}

      {/* Quiet Fold-Card & Cotton-Paper Modals */}
      <AboutCardModal
        open={route.modal === 'about'}
        onClose={backToHall}
        onNavigate={navigate}
      />
      <LetterModal open={route.modal === 'letter'} onClose={backToHall} />
    </>
  );
}

export function App() {
  return (
    <MuseumProvider>
      <MuseumAppShell />
    </MuseumProvider>
  );
}

export default App;
