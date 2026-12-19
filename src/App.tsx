import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AmbientBackground } from './components/AmbientBackground';
import { CommandPalette } from './components/CommandPalette';
import { ConstellationBar } from './components/ConstellationBar';
import { ContactCard } from './components/ContactCard';
import { DynamicIslandToast } from './components/DynamicIslandToast';
import { EcgMonitorCard } from './components/EcgMonitorCard';
import { FantasyOverlay } from './components/FantasyOverlay';
import { HitokotoCard } from './components/HitokotoCard';
import { ModeTogglePill, type PortalMode } from './components/ModeTogglePill';
import { MusicPlayerCard } from './components/MusicPlayerCard';
import { NowModal } from './components/NowModal';
import { PetStatusCard } from './components/PetStatusCard';
import { PlaylistDrawer } from './components/PlaylistDrawer';
import { ProfileCard } from './components/ProfileCard';
import { QuickEcgModal } from './components/QuickEcgModal';
import { ResonanceDrawer } from './components/ResonanceDrawer';
import { StarMapModal } from './components/StarMapModal';
import { WarpGateCard } from './components/WarpGateCard';
import { AudioProvider } from './context/AudioContext';
import { useBlogPosts } from './hooks/useBlogPosts';
import { getInitialPortalMode, useHashRoute } from './hooks/useHashRoute';
import { CvPage } from './pages/CvPage';
import { GalleryPage, type GalleryTab } from './pages/GalleryPage';
import { LabPage, type LabTab } from './pages/LabPage';

const gridContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
};

function parseLabTab(raw: string | null): LabTab {
  if (raw === 'calc' || raw === 'cards' || raw === 'focus') return raw;
  return 'ecg';
}

function parseGalleryTab(raw: string | null): GalleryTab {
  if (raw === 'acg' || raw === 'footprints') return raw;
  return 'art';
}

export function App() {
  const { route, navigate } = useHashRoute();
  const { posts } = useBlogPosts();

  const [mode, setMode] = useState<PortalMode>(() => getInitialPortalMode());
  const [toast, setToast] = useState<{ visible: boolean; message: string }>({
    visible: false,
    message: '',
  });

  // Iceberg modals & drawers
  const [commandOpen, setCommandOpen] = useState(false);
  const [starMapOpen, setStarMapOpen] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [resonanceQuote, setResonanceQuote] = useState<string | null>(null);
  const [nowOpen, setNowOpen] = useState(false);
  const [quickEcgOpen, setQuickEcgOpen] = useState(false);

  // Heart-rate surge easter egg
  const [pulseSurge, setPulseSurge] = useState(false);
  const pulseTimerRef = useRef<number | null>(null);
  const blankClicksRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast({ visible: true, message });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const handleModeChange = useCallback((nextMode: PortalMode) => {
    setMode(nextMode);
    try {
      const url = new URL(window.location.href);
      if (nextMode === 'fantasy') {
        url.searchParams.set('mode', 'fantasy');
      } else {
        url.searchParams.delete('mode');
        // Also strip mode=fantasy if it ever appeared inside hash query
        if (url.hash.includes('?')) {
          const [hPath, hQuery = ''] = url.hash.split('?');
          const hp = new URLSearchParams(hQuery);
          if (hp.has('mode')) {
            hp.delete('mode');
            const qs = hp.toString();
            url.hash = qs ? `${hPath}?${qs}` : hPath;
          }
        }
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore URL history errors
    }
  }, []);

  const triggerPulseSurge = useCallback(() => {
    setPulseSurge(true);
    showToast('心跳加速 · 132 BPM');
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setPulseSurge(false);
      pulseTimerRef.current = null;
    }, 6500);
  }, [showToast]);

  const triggerSakuraEgg = useCallback(() => {
    const next = mode === 'fantasy' ? 'reality' : 'fantasy';
    handleModeChange(next);
    showToast(next === 'fantasy' ? '樱花幻想已开启' : '已切回现实模式');
  }, [mode, handleModeChange, showToast]);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Blank-area rapid 5 clicks within 3s -> Heart-Rate Surge easter egg
  const handleHomeBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const now = Date.now();
    const recent = blankClicksRef.current.filter((ts) => now - ts <= 3000);
    recent.push(now);
    blankClicksRef.current = recent;
    if (recent.length >= 5) {
      blankClicksRef.current = [];
      triggerPulseSurge();
    }
  };

  const isHome = route.page === 'home';

  return (
    <AudioProvider>
      <AmbientBackground softened={!isHome} />
      <FantasyOverlay enabled={mode === 'fantasy'} />

      {/* Homepage preserves ultra-minimal ModeTogglePill (NO top nav bar); sub-spaces show ConstellationBar */}
      {route.page === 'home' ? (
        <ModeTogglePill mode={mode} onChange={handleModeChange} />
      ) : (
        <ConstellationBar
          active={route.page}
          mode={mode}
          onModeChange={handleModeChange}
          onNavigate={navigate}
          onOpenCommand={() => setCommandOpen(true)}
        />
      )}

      <DynamicIslandToast visible={toast.visible} message={toast.message} />

      {route.page === 'home' && (
        <div
          onClick={handleHomeBackdropClick}
          className="relative z-10 flex min-h-screen w-full items-center justify-center px-4 pt-16 pb-8 sm:px-6 md:py-5"
        >
          {/* Compact One-Screen 4x3 Bento Grid */}
          <motion.main
            variants={gridContainerVariants}
            initial="hidden"
            animate="visible"
            className="bento-grid grid w-full max-w-[960px] grid-cols-1 gap-4 md:grid-cols-4 md:grid-rows-[160px_196px_142px]"
          >
            <ProfileCard onNavigate={navigate} />
            <EcgMonitorCard
              pulseSurge={pulseSurge}
              onOpenQuickLab={() => setQuickEcgOpen(true)}
            />
            <WarpGateCard
              mode={mode}
              onOpenStarMap={() => setStarMapOpen(true)}
            />
            <MusicPlayerCard onOpenDrawer={() => setPlaylistOpen(true)} />
            <HitokotoCard
              onOpenResonance={(text) => setResonanceQuote(text)}
            />
            <ContactCard onCopied={() => showToast('已复制邮箱地址')} />
            <PetStatusCard mode={mode} onOpenNow={() => setNowOpen(true)} />
          </motion.main>
        </div>
      )}

      {route.page === 'lab' && (
        <LabPage
          initialTab={parseLabTab(route.params.get('tab'))}
          mode={mode}
          onTabChange={(tab) => navigate(`#/lab?tab=${tab}`)}
        />
      )}

      {route.page === 'gallery' && (
        <GalleryPage
          initialTab={parseGalleryTab(route.params.get('tab'))}
          mode={mode}
          onTabChange={(tab) => navigate(`#/gallery?tab=${tab}`)}
        />
      )}

      {route.page === 'cv' && <CvPage onBackHome={() => navigate('#/')} />}

      {/* Iceberg Modals & Drawers */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        mode={mode}
        posts={posts}
        onNavigate={navigate}
        onTriggerSakura={triggerSakuraEgg}
        onTriggerPulse={() => {
          if (!isHome) navigate('#/');
          triggerPulseSurge();
        }}
      />

      <StarMapModal
        open={starMapOpen}
        onClose={() => setStarMapOpen(false)}
        mode={mode}
        posts={posts}
        onNavigate={navigate}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <PlaylistDrawer
        open={playlistOpen}
        onClose={() => setPlaylistOpen(false)}
      />

      <ResonanceDrawer
        open={resonanceQuote !== null}
        onClose={() => setResonanceQuote(null)}
        currentQuote={resonanceQuote ?? ''}
      />

      <NowModal
        open={nowOpen}
        onClose={() => setNowOpen(false)}
        onGoToFocus={() => navigate('#/lab?tab=focus')}
      />

      <QuickEcgModal
        open={quickEcgOpen}
        onClose={() => setQuickEcgOpen(false)}
        onOpenFullLab={() => navigate('#/lab?tab=ecg')}
      />
    </AudioProvider>
  );
}

export default App;
