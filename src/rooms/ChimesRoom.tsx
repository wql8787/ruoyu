import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { museumAudio, type ChimeTimbre } from '../audio/museumAudio';

interface ChimesRoomProps {
  onBack: () => void;
}

interface WaterRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  hue: string;
}

const TIMBRES: Array<{ id: ChimeTimbre; label: string }> = [
  { id: 'glass', label: '清脆玻璃' },
  { id: 'wood', label: '温暖木琴' },
  { id: 'musicbox', label: '八音盒' },
];

// 16 tiles (4x4 on desktop, first 12 form 3x4 on mobile) mapped to soft pentatonic notes
const TILE_NOTES = [
  { label: 'C5', note: 0 },
  { label: 'D5', note: 1 },
  { label: 'E5', note: 2 },
  { label: 'G5', note: 3 },
  { label: 'A5', note: 4 },
  { label: 'C6', note: 5 },
  { label: 'D6', note: 6 },
  { label: 'E6', note: 7 },
  { label: 'G5', note: 3 },
  { label: 'A5', note: 4 },
  { label: 'C6', note: 5 },
  { label: 'D6', note: 6 },
  { label: 'E5', note: 2 },
  { label: 'G5', note: 3 },
  { label: 'A5', note: 4 },
  { label: 'E6', note: 7 },
] as const;

const DEFAULT_ACTIVE = new Set<number>([0, 3, 5, 9, 10, 14]);

/**
 * Exhibit #/chimes — Full-screen Water Ripple Glass Chime Matrix.
 * 4x4 (desktop) / 3x4 (mobile) translucent frosted glass tiles with
 * 3 switchable timbres and gentle automatic loop playback.
 */
export default function ChimesRoom({ onBack }: ChimesRoomProps) {
  const [timbre, setTimbre] = useState<ChimeTimbre>('glass');
  const [selectedTiles, setSelectedTiles] = useState<Set<number>>(() => new Set(DEFAULT_ACTIVE));
  const [playing, setPlaying] = useState<boolean>(true);
  const [playStep, setPlayStep] = useState<number>(0);
  const [litTile, setLitTile] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<WaterRipple[]>([]);
  const litTimerRef = useRef<number | null>(null);
  const selectedRef = useRef(selectedTiles);
  selectedRef.current = selectedTiles;
  const timbreRef = useRef(timbre);
  timbreRef.current = timbre;

  useEffect(() => {
    return () => {
      if (litTimerRef.current !== null) {
        window.clearTimeout(litTimerRef.current);
        litTimerRef.current = null;
      }
    };
  }, []);

  const spawnRipple = useCallback((xNorm: number, yNorm: number, warm = false) => {
    ripplesRef.current.push({
      x: xNorm,
      y: yNorm,
      r: 8,
      maxR: 160 + Math.random() * 80,
      alpha: 0.42,
      hue: warm ? '255, 226, 168' : '212, 240, 246',
    });
    if (ripplesRef.current.length > 36) ripplesRef.current.shift();
  }, []);

  // Water caustic background canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 800;
    let height = 600;
    let dpr = 1;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(100, rect.width);
      height = Math.max(100, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let tick = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      tick += 0.012;

      // Soft drifting underwater caustic light pools
      if (!prefersReduced) {
        for (let i = 0; i < 4; i++) {
          const cx = width * (0.2 + i * 0.22 + Math.sin(tick + i * 1.6) * 0.06);
          const cy = height * (0.35 + Math.cos(tick * 0.8 + i * 2.1) * 0.14);
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(width, height) * 0.28);
          grad.addColorStop(0, 'rgba(205, 236, 242, 0.09)');
          grad.addColorStop(0.6, 'rgba(246, 224, 178, 0.03)');
          grad.addColorStop(1, 'rgba(205, 236, 242, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }
      }

      const arr = ripplesRef.current;
      for (let i = arr.length - 1; i >= 0; i--) {
        const rp = arr[i];
        rp.r += prefersReduced ? 3 : 1.75;
        rp.alpha *= 0.972;
        if (rp.alpha < 0.015 || rp.r > rp.maxR) {
          arr.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${rp.hue}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rp.x * width, rp.y * height, rp.r, 0, Math.PI * 2);
        ctx.stroke();

        if (rp.r > 24) {
          ctx.strokeStyle = `rgba(${rp.hue}, ${(rp.alpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.arc(rp.x * width, rp.y * height, rp.r * 0.65, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Gentle auto-loop column/step sequencer
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPlayStep((prev) => {
        const next = (prev + 1) % 4;
        // Trigger any selected tiles in column `next`
        const cur = selectedRef.current;
        for (let row = 0; row < 4; row++) {
          const tileIdx = row * 4 + next;
          if (cur.has(tileIdx)) {
            museumAudio.playByTimbre(timbreRef.current, TILE_NOTES[tileIdx].note, 0.62);
            spawnRipple(0.24 + next * 0.17, 0.28 + row * 0.14, timbreRef.current === 'wood');
          }
        }
        return next;
      });
    }, 640);
    return () => window.clearInterval(id);
  }, [playing, spawnRipple]);

  const handleTileClick = (idx: number) => {
    museumAudio.unlockFromGesture();
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    museumAudio.playByTimbre(timbre, TILE_NOTES[idx].note, 0.78);
    spawnRipple(0.24 + col * 0.17, 0.28 + row * 0.14, timbre === 'wood');
    setLitTile(idx);
    if (litTimerRef.current !== null) window.clearTimeout(litTimerRef.current);
    litTimerRef.current = window.setTimeout(() => {
      setLitTile((cur) => (cur === idx ? null : cur));
      litTimerRef.current = null;
    }, 340);

    setSelectedTiles((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleRandomize = () => {
    const next = new Set<number>();
    for (let col = 0; col < 4; col++) {
      const r1 = Math.floor(Math.random() * 4);
      next.add(r1 * 4 + col);
      if (Math.random() > 0.55) {
        const r2 = Math.floor(Math.random() * 4);
        next.add(r2 * 4 + col);
      }
    }
    setSelectedTiles(next);
    museumAudio.playByTimbre(timbre, 4, 0.55);
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-gradient-to-b from-[#1a2628] via-[#223336] to-[#172224] text-[#eef4f3]">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-4 pr-14 sm:px-8 sm:pr-16">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onBack}
            data-testid="room-back-btn"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-xs tracking-[0.14em] text-[#eef5f4] backdrop-blur-md transition-colors hover:border-white/38 hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>返回展厅</span>
          </button>
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.26em] text-[#9eb9bc] uppercase">
              Exhibit 04 · Water Chimes
            </p>
            <h1 className="font-museum-serif text-lg tracking-[0.14em] text-[#f4faf9]">
              水波玻璃琴阵
            </h1>
          </div>
        </div>

        {/* 3 Timbre Switchers */}
        <div className="inline-flex rounded-full border border-white/16 bg-black/22 p-1 backdrop-blur-md">
          {TIMBRES.map((t) => (
            <button
              key={t.id}
              type="button"
              data-timbre={t.id}
              onClick={() => {
                museumAudio.unlockFromGesture();
                setTimbre(t.id);
                museumAudio.playByTimbre(t.id, 4, 0.65);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs tracking-[0.08em] transition-colors ${
                timbre === t.id
                  ? 'bg-[#e6f3f5] text-[#172426]'
                  : 'text-white/72 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Center floating frosted glass matrix */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-6 sm:px-8">
        <div
          className="grid w-full max-w-[540px] grid-cols-3 gap-3.5 sm:grid-cols-4 sm:gap-4"
          role="grid"
          aria-label="水波玻璃音块阵列"
        >
          {TILE_NOTES.map((tile, idx) => {
            const col = idx % 4;
            const active = selectedTiles.has(idx);
            const isCurrentCol = playing && col === playStep;
            const pulseNow = litTile === idx || (active && isCurrentCol);
            // On mobile (< sm), keep a clean 3x4 = 12-tile layout by hiding the last 4 tiles
            const hideOnMobile = idx >= 12 ? 'hidden sm:flex' : 'flex';

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleTileClick(idx)}
                data-chime-tile={idx}
                aria-pressed={active}
                className={`${hideOnMobile} group relative aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border backdrop-blur-md transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cde9ee] ${
                  pulseNow
                    ? 'scale-[0.98] border-[#f6e3ba]/85 bg-gradient-to-br from-white/38 via-[#c8ebef]/30 to-[#f5d89e]/26 shadow-[0_0_28px_rgba(205,240,245,0.34)]'
                    : active
                      ? 'border-white/42 bg-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                      : isCurrentCol
                        ? 'border-white/24 bg-white/10'
                        : 'border-white/14 bg-white/6 hover:border-white/30 hover:bg-white/12'
                }`}
              >
                {/* Glass inner bevel glint */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-2 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
                />
                <span className="font-mono text-xs tracking-[0.16em] text-white/80">
                  {tile.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`mt-2 h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                    pulseNow
                      ? 'scale-150 bg-[#f8e1ad] shadow-[0_0_8px_#f8e1ad]'
                      : active
                        ? 'bg-[#cdecf0]/85'
                        : 'bg-white/20'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Bottom quiet transport controls */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            data-testid="chimes-loop-btn"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/24 bg-white/12 px-5 py-2 text-xs tracking-[0.14em] text-[#f4faf9] backdrop-blur-md transition-colors hover:bg-white/20"
          >
            {playing ? (
              <>
                <Pause className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>暂停循环</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>循环轻奏</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/18 bg-white/6 px-4 py-2 text-xs tracking-[0.12em] text-white/80 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>随机音阵</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedTiles(new Set())}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/18 bg-white/6 px-4 py-2 text-xs tracking-[0.12em] text-white/75 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>清空</span>
          </button>
        </div>
      </main>
    </div>
  );
}
