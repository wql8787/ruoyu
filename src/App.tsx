import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AmbientBackground } from './components/AmbientBackground';
import { CommandPalette } from './components/CommandPalette';
import { ConstellationBar } from './components/ConstellationBar';
import { ContactCard } from './components/ContactCard';
import { DynamicIslandToast } from './components/DynamicIslandToast';
import {
  GachaNoticeModal,
  PetAchievementModal,
  UsbBsodModal,
} from './components/EasterEggModals';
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
  if (raw === 'ecg' || raw === 'focus' || raw === 'study') return raw;
  // Backward compatibility for legacy links
  if (raw === 'calc' || raw === 'cards') return 'study';
  return 'decider';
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

  // Modals & drawers
  const [commandOpen, setCommandOpen] = useState(false);
  const [starMapOpen, setStarMapOpen] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [resonanceQuote, setResonanceQuote] = useState<string | null>(null);
  const [nowOpen, setNowOpen] = useState(false);
  const [quickEcgOpen, setQuickEcgOpen] = useState(false);

  // Easter eggs
  const [usbOpen, setUsbOpen] = useState(false);
  const [gachaOpen, setGachaOpen] = useState(false);
  const [petAchievementCount, setPetAchievementCount] = useState<number | null>(null);
  const [sakuraBurstKey, setSakuraBurstKey] = useState(0);
  const sakuraBurstTimerRef = useRef<number | null>(null);

  // Heart-rate surge easter egg (95-112 BPM)
  const [pulseSurge, setPulseSurge] = useState(false);
  const [surgeBpm, setSurgeBpm] = useState(104);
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
    }, 2600);
  }, []);

  const handleModeChange = useCallback((nextMode: PortalMode) => {
    setMode(nextMode);
    try {
      const url = new URL(window.location.href);
      if (nextMode === 'fantasy') {
        url.searchParams.set('mode', 'fantasy');
      } else {
        url.searchParams.delete('mode');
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
    const bpm = 95 + Math.floor(Math.random() * 18); // 95..112
    setSurgeBpm(bpm);
    setPulseSurge(true);
    showToast(`心率飙到 ${bpm} BPM · 监测仪以为你在赶电梯`);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setPulseSurge(false);
      pulseTimerRef.current = null;
    }, 5500);
  }, [showToast]);

  const triggerSakuraBurst = useCallback(() => {
    setSakuraBurstKey((k) => k + 1);
    showToast('樱花暴风雪来袭（3 秒后消停）');
    if (sakuraBurstTimerRef.current !== null) {
      window.clearTimeout(sakuraBurstTimerRef.current);
    }
    sakuraBurstTimerRef.current = window.setTimeout(() => {
      setSakuraBurstKey(0);
      sakuraBurstTimerRef.current = null;
    }, 3000);
  }, [showToast]);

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
      <FantasyOverlay enabled={mode === 'fantasy'} burstKey={sakuraBurstKey} />

      {/* Homepage preserves ultra-minimal ModeTogglePill; sub-pages show ConstellationBar */}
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
              surgeBpm={surgeBpm}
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
            <PetStatusCard
              mode={mode}
              onOpenNow={() => setNowOpen(true)}
              onAchievementUnlocked={(count) => setPetAchievementCount(count)}
            />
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

      {/* Modals & Drawers */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        mode={mode}
        posts={posts}
        onNavigate={navigate}
        onTriggerSakuraBurst={triggerSakuraBurst}
        onTriggerPulse={() => {
          if (!isHome) navigate('#/');
          triggerPulseSurge();
        }}
        onTriggerUsb={() => setUsbOpen(true)}
        onTriggerGacha={() => setGachaOpen(true)}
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

      {/* Easter Egg Modals */}
      <UsbBsodModal open={usbOpen} onClose={() => setUsbOpen(false)} />
      <GachaNoticeModal
        open={gachaOpen}
        onClose={() => setGachaOpen(false)}
        onGoToDecider={() => navigate('#/lab?tab=decider')}
      />
      <PetAchievementModal
        open={petAchievementCount !== null}
        onClose={() => setPetAchievementCount(null)}
        pokeCount={petAchievementCount ?? 10}
      />
    </AudioProvider>
  );
}

export default App;
