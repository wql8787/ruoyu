import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_PIECES, type GalleryPiece } from '../data/museum';

interface GalleryRoomProps {
  onBack: () => void;
}

type GalleryFilter = 'all' | 'acg' | 'atmosphere';

/**
 * Extracts 3 balanced dominant colors from a loaded image via an offscreen canvas.
 * Falls back cleanly to curated palette if image pixels cannot be sampled.
 */
function extractDominantColors(
  src: string,
  fallback: [string, string, string]
): Promise<[string, string, string]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 28;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(fallback);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        // Quantize into 16-step buckets, favoring mid-to-vivid tones
        const buckets = new Map<string, { r: number; g: number; b: number; weight: number }>();
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum < 24 || lum > 242) continue;
          const sat = max === 0 ? 0 : (max - min) / max;
          if (sat < 0.09) continue;
          const key = `${Math.floor(r / 32)}-${Math.floor(g / 32)}-${Math.floor(b / 32)}`;
          const prev = buckets.get(key) ?? { r: 0, g: 0, b: 0, weight: 0 };
          const w = 1 + sat * sat * 6.5;
          prev.r += r * w;
          prev.g += g * w;
          prev.b += b * w;
          prev.weight += w;
          buckets.set(key, prev);
        }

        const sorted = [...buckets.values()]
          .sort((a, b) => b.weight - a.weight)
          .map((c) => ({
            r: Math.round(c.r / c.weight),
            g: Math.round(c.g / c.weight),
            b: Math.round(c.b / c.weight),
          }));

        const picked: Array<{ r: number; g: number; b: number }> = [];
        for (const c of sorted) {
          const distinct = picked.every(
            (p) => Math.hypot(p.r - c.r, p.g - c.g, p.b - c.b) > 58
          );
          if (distinct) picked.push(c);
          if (picked.length === 3) break;
        }

        const toHex = (c: { r: number; g: number; b: number }) =>
          `#${[c.r, c.g, c.b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;

        if (picked.length === 3) {
          resolve([toHex(picked[0]), toHex(picked[1]), toHex(picked[2])]);
        } else {
          const out = [...picked.map(toHex), ...fallback].slice(0, 3) as [string, string, string];
          resolve(out);
        }
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = src;
  });
}

/**
 * Exhibit #/gallery — Light & Color Darkroom Gallery.
 * Displays 10 local 5:7 ACG posters + atmosphere art & Chongqing twilight cleanly.
 * Opening a piece extracts 3 dominant color dots; clicking any dot bathes the
 * darkroom gallery backlight smoothly in that hue.
 */
export default function GalleryRoom({ onBack }: GalleryRoomProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [selected, setSelected] = useState<GalleryPiece | null>(null);
  const [palette, setPalette] = useState<[string, string, string]>(['#6BA7D6', '#F39DB6', '#334E68']);
  const [roomTint, setRoomTint] = useState<string>('#4a5b55');

  const visiblePieces = GALLERY_PIECES.filter((item) =>
    filter === 'all' ? true : item.group === filter
  );

  const stepSelected = useCallback(
    (delta: number) => {
      setSelected((cur) => {
        if (!cur || visiblePieces.length === 0) return cur;
        const idx = visiblePieces.findIndex((p) => p.id === cur.id);
        const nextIdx =
          idx === -1
            ? 0
            : ((idx + delta) % visiblePieces.length + visiblePieces.length) % visiblePieces.length;
        return visiblePieces[nextIdx];
      });
    },
    [visiblePieces]
  );

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setPalette(selected.fallbackPalette);
    setRoomTint(selected.fallbackPalette[0]);
    void extractDominantColors(selected.src, selected.fallbackPalette).then((colors) => {
      if (!cancelled) {
        setPalette(colors);
        setRoomTint(colors[0]);
      }
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
      else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepSelected(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSelected(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected, stepSelected]);

  return (
    <div
      className="relative min-h-dvh w-full overflow-x-hidden bg-[#121413] text-[#f3efe6] transition-colors duration-700"
      data-room-tint={roomTint}
    >
      {/* Dynamic darkroom ambient backlight tinted by selected color dot */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 75% 58% at 50% 18%, ${roomTint}44 0%, ${roomTint}16 48%, rgba(16, 18, 17, 0.96) 100%)`,
        }}
      />

      <div className="relative z-10">
        <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-5 pr-14 sm:px-8 sm:pr-16">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onBack}
              data-testid="room-back-btn"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/18 bg-white/8 px-3.5 py-1.5 text-xs tracking-[0.14em] text-[#f2ede3] backdrop-blur-md transition-colors hover:border-white/36 hover:bg-white/14"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>返回展厅</span>
            </button>
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.26em] text-white/55 uppercase">
                Exhibit 03 · Prism Gallery
              </p>
              <h1 className="font-museum-serif text-lg tracking-[0.14em] text-[#f8f4eb]">
                光与色画廊
              </h1>
            </div>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-black/28 p-1 backdrop-blur-md">
            {(
              [
                { id: 'all', label: '全部藏品' },
                { id: 'acg', label: '动画海报' },
                { id: 'atmosphere', label: '旅途与光影' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs tracking-[0.08em] transition-colors ${
                  filter === tab.id
                    ? 'bg-[#f4efe5] text-[#1a1d19]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-10 px-4 pb-16 sm:px-8">
          {/* 5:7 ACG Posters Grid */}
          {(filter === 'all' || filter === 'acg') && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-white/10 pb-2">
                <h2 className="font-museum-serif text-sm tracking-[0.18em] text-white/85">
                  海报陈列
                </h2>
                <span className="font-mono text-[11px] text-white/45">5:7 · 10 WORKS</span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                {visiblePieces
                  .filter((p) => p.group === 'acg')
                  .map((piece) => (
                    <button
                      key={piece.id}
                      type="button"
                      onClick={() => setSelected(piece)}
                      data-gallery-item={piece.id}
                      className="group cursor-pointer text-left focus:outline-none"
                    >
                      <div className="aspect-[5/7] w-full overflow-hidden rounded-xl border border-white/12 bg-white/5 shadow-[0_14px_34px_rgba(0,0,0,0.34)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-white/30">
                        <img
                          src={piece.src}
                          alt={piece.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="mt-2.5 flex items-baseline justify-between gap-2 px-0.5">
                        <span className="truncate text-[13px] tracking-[0.04em] text-[#f2ede4]">
                          {piece.title}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-white/45">
                          {piece.year}
                        </span>
                      </div>
                    </button>
                  ))}
              </div>
            </section>
          )}

          {/* Real Photography: 1 Portrait Hero (row-span-2) + 2x2 Landscapes + Full-Width Banner */}
          {(filter === 'all' || filter === 'atmosphere') && (
            <section data-testid="gallery-photo-wall">
              <div className="mb-4 flex items-baseline justify-between border-b border-white/10 pb-2">
                <h2 className="font-museum-serif text-sm tracking-[0.18em] text-white/85">
                  旅途与光影
                </h2>
                <span className="font-mono text-[11px] text-white/45">6 WORKS</span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.12fr_1fr_1fr] md:gap-4 lg:gap-5">
                {visiblePieces
                  .filter((p) => p.group === 'atmosphere')
                  .map((piece) => {
                    const isHero = piece.layoutSlot === 'portrait-hero';
                    const isBanner = piece.layoutSlot === 'banner';
                    const cardClass = isHero
                      ? 'group flex h-full cursor-pointer flex-col text-left focus:outline-none md:row-span-2'
                      : isBanner
                        ? 'group flex cursor-pointer flex-col text-left focus:outline-none md:col-span-3'
                        : 'group flex cursor-pointer flex-col text-left focus:outline-none';
                    const frameClass = isHero
                      ? 'aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/12 bg-white/5 shadow-[0_14px_34px_rgba(0,0,0,0.34)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-white/30 md:aspect-auto md:min-h-0 md:flex-1'
                      : isBanner
                        ? 'aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/12 bg-white/5 shadow-[0_14px_34px_rgba(0,0,0,0.34)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-white/30 md:aspect-[12/5]'
                        : 'aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/12 bg-white/5 shadow-[0_14px_34px_rgba(0,0,0,0.34)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-white/30';
                    const imgPosClass = isHero ? 'object-[50%_22%]' : 'object-center';

                    return (
                      <button
                        key={piece.id}
                        type="button"
                        onClick={() => setSelected(piece)}
                        data-gallery-item={piece.id}
                        className={cardClass}
                      >
                        <div className={frameClass}>
                          <img
                            src={piece.src}
                            alt={piece.title}
                            loading="lazy"
                            className={`h-full w-full object-cover ${imgPosClass} transition-transform duration-500 group-hover:scale-[1.03]`}
                          />
                        </div>
                        <div className="mt-2.5 flex shrink-0 items-baseline justify-between gap-2 px-0.5">
                          <span className="truncate text-[13px] tracking-[0.05em] text-[#f2ede4]">
                            {piece.title}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-white/45">
                            {piece.year}
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Darkroom Lightbox with 3 Extracted Color Swatch Dots */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 transition-colors duration-700 sm:p-8"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${roomTint}74 0%, ${roomTint}28 42%, rgba(12, 14, 14, 0.94) 80%)`,
            backdropFilter: 'blur(18px)',
          }}
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          data-testid="gallery-lightbox"
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="关闭灯箱"
            className="fixed top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/35 text-white/85 transition-colors hover:bg-black/55"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepSelected(-1);
            }}
            aria-label="上一张作品"
            data-testid="lightbox-prev"
            className="fixed top-1/2 left-3 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-black/38 text-white/85 backdrop-blur-md transition-colors hover:bg-black/60 sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepSelected(1);
            }}
            aria-label="下一张作品"
            data-testid="lightbox-next"
            className="fixed top-1/2 right-3 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-black/38 text-white/85 backdrop-blur-md transition-colors hover:bg-black/60 sm:right-6"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            data-selected-id={selected.id}
            className="flex max-h-[88dvh] max-w-4xl flex-col items-center"
          >
            <img
              src={selected.src}
              alt={selected.title}
              className="max-h-[68dvh] w-auto max-w-full rounded-xl border border-white/18 object-contain shadow-[0_30px_90px_rgba(0,0,0,0.6)]"
            />

            <div className="mt-5 flex flex-col items-center gap-3 text-center">
              <div>
                <h3 className="font-museum-serif text-lg tracking-[0.14em] text-[#faf6ed]">
                  {selected.title}
                </h3>
                <p className="mt-0.5 text-xs tracking-[0.12em] text-white/55">
                  {selected.subtitle ? `${selected.subtitle} · ` : ''}
                  {selected.year}
                </p>
              </div>

              {/* 3 Extracted Dominant Color Dots — clicking smoothly tints darkroom backlight */}
              <div
                className="flex items-center gap-3 rounded-full border border-white/15 bg-black/32 px-4 py-2 backdrop-blur-md"
                role="group"
                aria-label="点击主色圆点切换暗室背光"
              >
                <span className="text-[11px] tracking-[0.14em] text-white/60">染光</span>
                {palette.map((hex, i) => {
                  const active = roomTint.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={`${hex}-${i}`}
                      type="button"
                      onClick={() => setRoomTint(hex)}
                      data-color-dot={hex}
                      title={`切换暗室背光为 ${hex}`}
                      aria-label={`切换暗室背光颜色 ${hex}`}
                      className={`h-5 w-5 cursor-pointer rounded-full border transition-transform duration-200 hover:scale-110 ${
                        active
                          ? 'scale-110 border-white ring-2 ring-white/50'
                          : 'border-white/40'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
