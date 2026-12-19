import { useCallback, useState } from 'react';
import { Flower2, Quote, RefreshCw } from 'lucide-react';
import { RAMBLINGS } from '../data/ramblings';
import { GlassCard } from './GlassCard';

interface HitokotoCardProps {
  onOpenResonance: (quoteText: string) => void;
}

export function HitokotoCard({ onOpenResonance }: HitokotoCardProps) {
  const [index, setIndex] = useState<number>(() =>
    Math.floor(Math.random() * RAMBLINGS.length)
  );
  const [spinning, setSpinning] = useState(false);

  const current = RAMBLINGS[index % RAMBLINGS.length];

  const handleNext = useCallback(() => {
    setSpinning(true);
    setIndex((prev) => {
      if (RAMBLINGS.length <= 1) return prev;
      let next = prev;
      while (next === prev) {
        next = Math.floor(Math.random() * RAMBLINGS.length);
      }
      return next;
    });
    window.setTimeout(() => setSpinning(false), 260);
  }, []);

  return (
    <GlassCard className="col-span-1 flex min-h-[136px] flex-col justify-between px-6 py-4 md:col-span-2 md:row-span-1 md:min-h-0">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#3a3a3c]">
          <Quote className="h-3.5 w-3.5 text-[#ff2d55]" strokeWidth={1.9} />
          <span>碎碎念</span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenResonance(current.text)}
            title="点个在看 / 留句话"
            aria-label="打开留言与在看抽屉"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/55 text-[#ff4d79] transition-colors hover:bg-white/88 hover:text-[#e11d48]"
          >
            <Flower2 className="h-3.5 w-3.5" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            title="换一句碎碎念"
            aria-label="换一句碎碎念"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/55 text-[#3f3f46] transition-colors hover:bg-white/85 hover:text-[#1d1d1f]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 transition-transform duration-300 ${spinning ? 'rotate-180' : ''}`}
              strokeWidth={1.85}
            />
          </button>
        </div>
      </div>

      <blockquote className="line-clamp-2 text-[15px] leading-snug font-semibold tracking-tight text-[#1d1d1f] md:text-[16px]">
        “{current.text}”
      </blockquote>

      <div className="truncate text-right text-xs font-medium tracking-wide text-[#3a3a3c]">
        —— #{current.tag} · {(index % RAMBLINGS.length) + 1}/{RAMBLINGS.length}
      </div>
    </GlassCard>
  );
}
