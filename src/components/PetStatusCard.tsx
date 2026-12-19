import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock3 } from 'lucide-react';
import { GlassCard } from './GlassCard';
import type { PortalMode } from './ModeTogglePill';

const POKE_STORAGE_KEY = 'doki_pet_poke_count_v1';

const PET_LINES = [
  '别戳了，题刷了吗？',
  '刚吹完 40 分钟电瓶车风，耳朵还是凉的',
  'U 盘插稳了吗？',
  '今天不许抽卡',
  '米酒配橙汁百香果，居然能喝',
  '刚被白板黑砖头吓过一回',
  '下饭还是得看狄仁杰',
  '困了，先发呆三分钟',
  '其实点旁边空白处连点五下有惊喜',
];

interface PetStatusCardProps {
  mode: PortalMode;
  onOpenNow: () => void;
  onAchievementUnlocked: (pokeCount: number) => void;
}

export function PetStatusCard({
  mode,
  onOpenNow,
  onAchievementUnlocked,
}: PetStatusCardProps) {
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [bounceKey, setBounceKey] = useState(0);
  const [lineIdx, setLineIdx] = useState(0);
  const [pokeCount, setPokeCount] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(POKE_STORAGE_KEY));
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handlePoke = () => {
    const nextCount = pokeCount + 1;
    setPokeCount(nextCount);
    try {
      localStorage.setItem(POKE_STORAGE_KEY, String(nextCount));
    } catch {
      // Ignore storage error
    }

    const line = PET_LINES[lineIdx % PET_LINES.length];
    setLineIdx((i) => (i + 1) % PET_LINES.length);
    setBubbleText(line);
    setBounceKey((k) => k + 1);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setBubbleText(null);
      timerRef.current = null;
    }, 3000);

    if (nextCount === 10) {
      onAchievementUnlocked(nextCount);
    }
  };

  return (
    <GlassCard
      allowOverflow
      className="relative col-span-1 flex min-h-[136px] flex-col items-center justify-center gap-2.5 px-4 py-3.5 md:col-span-1 md:row-span-1 md:min-h-0"
    >
      {/* Floating glass speech bubble (below card on desktop to avoid overlapping MusicPlayerCard play button) */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            key={`${bounceKey}-${bubbleText}`}
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute -top-9 left-1/2 z-40 w-max max-w-[215px] -translate-x-1/2 rounded-2xl border border-white/95 bg-white/94 px-3 py-1.5 text-center text-[11px] leading-snug font-semibold text-[#1d1d1f] shadow-[0_8px_24px_rgba(31,38,135,0.16)] backdrop-blur-md md:top-[calc(100%+10px)] md:bottom-auto"
          >
            <span>{bubbleText}</span>
            <span
              aria-hidden="true"
              className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-r border-b border-white/95 bg-white/94 md:-top-1 md:bottom-auto md:border-t md:border-r-0 md:border-b-0 md:border-l"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        key={bounceKey}
        type="button"
        onClick={handlePoke}
        initial={bounceKey > 0 ? { y: 0, scale: 1 } : false}
        animate={
          bounceKey > 0
            ? { y: [0, -10, 0, -4, 0], scale: [1, 1.08, 0.96, 1.02, 1] }
            : { y: 0, scale: 1 }
        }
        transition={{ duration: 0.42 }}
        title="点我戳一下"
        aria-label="戳一下小宠物"
        className="cursor-pointer rounded-full focus:outline-none"
      >
        <img
          src="./assets/pet.gif"
          alt="赛博杂货铺值班宠物"
          className="h-12 w-12 object-contain drop-shadow-[0_3px_6px_rgba(31,38,135,0.14)]"
        />
      </motion.button>

      <button
        type="button"
        onClick={onOpenNow}
        title="查看近况卡"
        className="flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border border-white/80 bg-white/65 px-3 py-1 transition-colors hover:bg-white/90"
      >
        <span className="inline-flex items-center gap-1 text-[9px] font-semibold tracking-[0.12em] text-[#3a3a3c] uppercase">
          <Clock3
            className={`h-2.5 w-2.5 ${mode === 'fantasy' ? 'text-[#ff4d79]' : 'text-[#007aff]'}`}
            strokeWidth={1.9}
          />
          <span>{pokeCount > 0 ? `已戳 ${pokeCount} 次` : '近况 · NOW'}</span>
        </span>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-tight text-[#1d1d1f]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.75)]" />
          <span>营业中 · 别急</span>
        </div>
      </button>
    </GlassCard>
  );
}
