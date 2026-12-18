import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AmbientBackground } from './components/AmbientBackground';
import { ContactCard } from './components/ContactCard';
import { DynamicIslandToast } from './components/DynamicIslandToast';
import { EcgMonitorCard } from './components/EcgMonitorCard';
import { FantasyOverlay } from './components/FantasyOverlay';
import { HitokotoCard } from './components/HitokotoCard';
import { ModeTogglePill, type PortalMode } from './components/ModeTogglePill';
import { MusicPlayerCard } from './components/MusicPlayerCard';
import { PetStatusCard } from './components/PetStatusCard';
import { ProfileCard } from './components/ProfileCard';
import { WarpGateCard } from './components/WarpGateCard';
import { AudioProvider } from './context/AudioContext';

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

export function App() {
  const [mode, setMode] = useState<PortalMode>('reality');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const handleCopiedEmail = useCallback(() => {
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  return (
    <AudioProvider>
      <AmbientBackground />
      <FantasyOverlay enabled={mode === 'fantasy'} />
      <ModeTogglePill mode={mode} onChange={setMode} />
      <DynamicIslandToast visible={toastVisible} message="已复制邮箱地址" />

      <div className="relative z-10 flex min-h-screen w-full items-center justify-center px-4 pt-16 pb-8 sm:px-6 md:py-5">
        {/* Compact One-Screen 4x3 Bento Grid */}
        <motion.main
          variants={gridContainerVariants}
          initial="hidden"
          animate="visible"
          className="bento-grid grid w-full max-w-[960px] grid-cols-1 gap-4 md:grid-cols-4 md:grid-rows-[160px_196px_142px]"
        >
          <ProfileCard />
          <EcgMonitorCard />
          <WarpGateCard />
          <MusicPlayerCard />
          <HitokotoCard />
          <ContactCard onCopied={handleCopiedEmail} />
          <PetStatusCard mode={mode} />
        </motion.main>
      </div>
    </AudioProvider>
  );
}

export default App;
