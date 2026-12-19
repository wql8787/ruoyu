import { useState } from 'react';
import { Sparkles, Users } from 'lucide-react';
import { GlassCard } from './GlassCard';
import type { PortalMode } from './ModeTogglePill';

interface PetStatusCardProps {
  mode: PortalMode;
  onOpenNow: () => void;
}

export function PetStatusCard({ mode, onOpenNow }: PetStatusCardProps) {
  const [counterFailed, setCounterFailed] = useState(false);

  return (
    <GlassCard className="col-span-1 flex min-h-[136px] flex-col items-center justify-center gap-3 px-4 py-3.5 md:col-span-1 md:row-span-1 md:min-h-0">
      <img
        src="./assets/pet.gif"
        alt="Companion Pet"
        className="h-12 w-12 object-contain drop-shadow-[0_3px_6px_rgba(31,38,135,0.14)]"
      />

      {mode === 'fantasy' && !counterFailed ? (
        <button
          type="button"
          onClick={onOpenNow}
          title="查看 Now 近况卡"
          className="flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border border-white/80 bg-white/65 px-2.5 py-1 transition-colors hover:bg-white/90"
        >
          <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-[0.14em] text-[#3a3a3c] uppercase">
            <Sparkles className="h-2.5 w-2.5 text-pink-500" strokeWidth={2} />
            <span>VISITORS</span>
          </span>
          <img
            src="https://count.getloli.com/get/@wangqili-doki-final?theme=rule34"
            alt="Visitor Count"
            onError={() => setCounterFailed(true)}
            className="block h-6 w-auto"
            style={{ imageRendering: 'pixelated' }}
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenNow}
          title="查看 Now 近况卡"
          className="flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border border-white/80 bg-white/65 px-3 py-1 transition-colors hover:bg-white/90"
        >
          <span className="inline-flex items-center gap-1 text-[9px] font-semibold tracking-[0.14em] text-[#3a3a3c] uppercase">
            <Users className="h-2.5 w-2.5 text-[#007aff]" strokeWidth={1.9} />
            <span>VISITORS</span>
          </span>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-tight text-[#1d1d1f]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.75)]" />
            <span>PORTAL · ONLINE</span>
          </div>
        </button>
      )}
    </GlassCard>
  );
}
