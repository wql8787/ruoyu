import { useCallback, useEffect, useState } from 'react';
import { Flower2, Quote, RefreshCw } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface HitokotoData {
  text: string;
  source: string;
}

const FALLBACK_QUOTES: HitokotoData[] = [
  {
    text: '在医疗现实的温度与数字幻想的微光之间，保持对世界的好奇与温柔。',
    source: '若愚 · Portal',
  },
  {
    text: '银河铁道穿过寂静夜空时，每一颗星尘都在回应尚未抵达的梦。',
    source: '若愚 · 笔记',
  },
  {
    text: '生命本身就是最精密的秩序，而艺术是它溢出边界的诗意。',
    source: 'Digital Sanctuary',
  },
];

interface HitokotoCardProps {
  onOpenResonance: (quoteText: string) => void;
}

export function HitokotoCard({ onOpenResonance }: HitokotoCardProps) {
  const [quote, setQuote] = useState<HitokotoData>(FALLBACK_QUOTES[0]);
  const [loading, setLoading] = useState(false);

  const fetchHitokoto = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const res = await fetch('https://v1.hitokoto.cn', { signal });
      if (!res.ok) throw new Error('Hitokoto request failed');
      const data = (await res.json()) as {
        hitokoto?: string;
        from?: string;
        from_who?: string | null;
      };
      if (data.hitokoto) {
        const who = data.from_who ? `${data.from_who} ` : '';
        const from = data.from ? `«${data.from}»` : '';
        setQuote({
          text: data.hitokoto,
          source: `${who}${from}`.trim() || '一言',
        });
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const randomFallback =
          FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
        setQuote(randomFallback);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchHitokoto(controller.signal);
    return () => controller.abort();
  }, [fetchHitokoto]);

  return (
    <GlassCard className="col-span-1 flex min-h-[136px] flex-col justify-between px-6 py-4 md:col-span-2 md:row-span-1 md:min-h-0">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#3a3a3c] uppercase">
          <Quote className="h-3.5 w-3.5 text-[#ff2d55]" strokeWidth={1.9} />
          <span>Hitokoto</span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenResonance(quote.text)}
            title="樱花共振与留言板"
            aria-label="打开樱花共振与留言抽屉"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/55 text-[#ff4d79] transition-colors hover:bg-white/88 hover:text-[#e11d48]"
          >
            <Flower2 className="h-3.5 w-3.5" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={() => void fetchHitokoto()}
            disabled={loading}
            aria-label="刷新一言"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/55 text-[#3f3f46] transition-colors hover:bg-white/85 hover:text-[#1d1d1f] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              strokeWidth={1.85}
            />
          </button>
        </div>
      </div>

      <blockquote className="line-clamp-2 text-[15px] leading-snug font-semibold tracking-tight text-[#1d1d1f] md:text-[16px]">
        “{quote.text}”
      </blockquote>

      <div className="truncate text-right text-xs font-medium tracking-wide text-[#3a3a3c]">
        —— {quote.source}
      </div>
    </GlassCard>
  );
}
