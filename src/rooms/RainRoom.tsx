import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CloudRain,
  Disc3,
  Download,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  TrainFront,
} from 'lucide-react';
import { lightOverWaterUrl } from '../assets/gallery';
import { museumAudio } from '../audio/museumAudio';
import { useMuseum } from '../context/MuseumContext';
import { LOCAL_RAIN_WORK } from '../data/museum';

interface RainRoomProps {
  onBack: () => void;
}

interface Raindrop {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  streak: number;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Exhibit #/rain — Rainy Window Listening Room.
 * - Full 7-track local .mp3 player.
 * - Live condensation fog & coalescing raindrops Canvas: cursor/finger wipes fog
 *   clear to reveal the crisp view beneath, then slowly re-fogs over several seconds.
 * - Bottom 3-channel ambient mixer (Rain / Vinyl / Distant Rail) that smoothly fades out on leave.
 */
export default function RainRoom({ onBack }: RainRoomProps) {
  const {
    tracks,
    currentTrackIndex,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playTrack,
    nextTrack,
    prevTrack,
    seekTo,
    muted,
    toggleMute,
  } = useMuseum();

  const [rainLevel, setRainLevel] = useState(0.45);
  const [vinylLevel, setVinylLevel] = useState(0.2);
  const [trackLevel, setTrackLevel] = useState(0.15);

  const fogCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wipingRef = useRef(false);
  const lastWipeRef = useRef<{ x: number; y: number } | null>(null);

  // Sync 3-channel ambient mixer & fade out smoothly on unmount
  useEffect(() => {
    museumAudio.setAmbientLevels({
      rain: rainLevel,
      vinyl: vinylLevel,
      track: trackLevel,
    });
  }, [rainLevel, vinylLevel, trackLevel]);

  useEffect(() => {
    const resetWipe = () => {
      wipingRef.current = false;
      lastWipeRef.current = null;
    };
    window.addEventListener('pointerup', resetWipe);
    window.addEventListener('pointercancel', resetWipe);
    window.addEventListener('blur', resetWipe);
    return () => {
      window.removeEventListener('pointerup', resetWipe);
      window.removeEventListener('pointercancel', resetWipe);
      window.removeEventListener('blur', resetWipe);
      museumAudio.fadeOutAmbient(0.55);
    };
  }, []);

  // Condensation fog + falling raindrops dual-layer Canvas
  useEffect(() => {
    const fogCanvas = fogCanvasRef.current;
    const rainCanvas = rainCanvasRef.current;
    if (!fogCanvas || !rainCanvas) return;
    const fogCtx = fogCanvas.getContext('2d');
    const rainCtx = rainCanvas.getContext('2d');
    if (!fogCtx || !rainCtx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 1000;
    let height = 700;
    let dpr = 1;
    let rafId = 0;

    const drops: Raindrop[] = [];
    const DROP_COUNT = 54;

    const seedDrops = () => {
      drops.length = 0;
      for (let i = 0; i < DROP_COUNT; i++) {
        const r = 1.6 + Math.random() * 3.2;
        drops.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r,
          vy: 0.35 + r * 0.28 + Math.random() * 0.45,
          vx: (Math.random() - 0.5) * 0.14,
          streak: 6 + r * 4,
        });
      }
    };

    const fillInitialFog = () => {
      fogCtx.globalCompositeOperation = 'source-over';
      fogCtx.fillStyle = 'rgba(218, 227, 235, 0.30)';
      fogCtx.fillRect(0, 0, width, height);
    };

    const resize = () => {
      const rect = rainCanvas.getBoundingClientRect();
      width = Math.max(200, rect.width);
      height = Math.max(200, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      fogCanvas.width = Math.round(width * dpr);
      fogCanvas.height = Math.round(height * dpr);
      fogCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      rainCanvas.width = Math.round(width * dpr);
      rainCanvas.height = Math.round(height * dpr);
      rainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fillInitialFog();
      seedDrops();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(rainCanvas);

    let frame = 0;
    const render = () => {
      frame += 1;

      // Slowly re-condense mist back onto wiped regions every few frames
      if (!prefersReduced && frame % 3 === 0) {
        fogCtx.globalCompositeOperation = 'source-over';
        fogCtx.fillStyle = 'rgba(218, 227, 235, 0.0056)';
        fogCtx.fillRect(0, 0, width, height);
      }

      rainCtx.clearRect(0, 0, width, height);

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        if (!prefersReduced) {
          // Slight natural stick-slip gravity wobble
          const wobble = Math.sin(d.y * 0.03 + i) * 0.12;
          d.y += d.vy;
          d.x += d.vx + wobble;

          // Subtle raindrop coalescence with nearby drops
          if (i % 3 === 0) {
            for (let j = i + 1; j < drops.length; j++) {
              const other = drops[j];
              const dx = d.x - other.x;
              const dy = d.y - other.y;
              if (dx * dx + dy * dy < (d.r + other.r) * (d.r + other.r)) {
                d.r = Math.min(5.2, Math.hypot(d.r, other.r * 0.55));
                d.vy = Math.min(3.4, d.vy + 0.35);
                other.y = -12;
                other.x = Math.random() * width;
                other.r = 1.6 + Math.random() * 2.4;
                other.vy = 0.4 + other.r * 0.25;
              }
            }
          }

          // Carve delicate soft clear trail through condensation fog for larger sliding drops
          if (d.r > 3.6 && frame % 3 === 0) {
            fogCtx.save();
            fogCtx.globalCompositeOperation = 'destination-out';
            const g = fogCtx.createRadialGradient(d.x, d.y, 0.5, d.x, d.y, d.r * 1.4);
            g.addColorStop(0, 'rgba(0,0,0,0.09)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            fogCtx.fillStyle = g;
            fogCtx.beginPath();
            fogCtx.arc(d.x, d.y, d.r * 1.4, 0, Math.PI * 2);
            fogCtx.fill();
            fogCtx.restore();
          }

          if (d.y > height + 16) {
            d.y = -10 - Math.random() * 60;
            d.x = Math.random() * width;
            d.r = 1.6 + Math.random() * 2.8;
            d.vy = 0.35 + d.r * 0.28 + Math.random() * 0.45;
          }
        }

        // Draw whisper-thin refractive wet trail & glass raindrop bead
        const trailGrad = rainCtx.createLinearGradient(d.x, d.y - d.streak * 1.25, d.x, d.y);
        trailGrad.addColorStop(0, 'rgba(240, 248, 255, 0)');
        trailGrad.addColorStop(1, 'rgba(240, 248, 255, 0.24)');
        rainCtx.strokeStyle = trailGrad;
        rainCtx.lineWidth = Math.max(0.7, d.r * 0.42);
        rainCtx.beginPath();
        rainCtx.moveTo(d.x, d.y - d.streak * 1.25);
        rainCtx.lineTo(d.x, d.y);
        rainCtx.stroke();

        // Droplet body with soft luminous rim + specular highlight
        rainCtx.fillStyle = 'rgba(235, 245, 252, 0.22)';
        rainCtx.beginPath();
        rainCtx.ellipse(d.x, d.y, d.r * 0.82, d.r * 1.08, 0, 0, Math.PI * 2);
        rainCtx.fill();
        rainCtx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
        rainCtx.lineWidth = 0.6;
        rainCtx.stroke();

        rainCtx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        rainCtx.beginPath();
        rainCtx.arc(d.x - d.r * 0.22, d.y - d.r * 0.26, Math.max(0.55, d.r * 0.26), 0, Math.PI * 2);
        rainCtx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Organic multi-layered feathered condensation wipe brush (soft cloud edges + subtle micro-droplet drift)
  const wipeFogAt = (clientX: number, clientY: number) => {
    const fogCanvas = fogCanvasRef.current;
    if (!fogCanvas) return;
    const ctx = fogCanvas.getContext('2d');
    if (!ctx) return;
    const rect = fogCanvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';

    const eraseOrganicStamp = (cx: number, cy: number) => {
      // Gentle jitter so wipe trace feels hand-drawn rather than a rigid geometric capsule
      const jx = (Math.random() - 0.5) * 9;
      const jy = (Math.random() - 0.5) * 9;
      const px = cx + jx;
      const py = cy + jy;

      // Layer 1: Wide airy outer feather cloud
      const outerR = 64 + Math.random() * 14;
      const outerGrad = ctx.createRadialGradient(px, py, 2, px, py, outerR);
      outerGrad.addColorStop(0, 'rgba(0,0,0,0.22)');
      outerGrad.addColorStop(0.45, 'rgba(0,0,0,0.11)');
      outerGrad.addColorStop(0.78, 'rgba(0,0,0,0.035)');
      outerGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(px, py, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Layer 2: Soft offset fingertip core
      const coreR = 34 + Math.random() * 8;
      const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR);
      coreGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
      coreGrad.addColorStop(0.55, 'rgba(0,0,0,0.14)');
      coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Layer 3: Subtle scattered micro-droplet trails along edge of wipe
      for (let d = 0; d < 3; d++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 34;
        const dx = cx + Math.cos(ang) * dist;
        const dy = cy + Math.sin(ang) * dist + Math.random() * 10;
        const dr = 5 + Math.random() * 9;
        const dg = ctx.createRadialGradient(dx, dy, 0.5, dx, dy, dr);
        dg.addColorStop(0, 'rgba(0,0,0,0.16)');
        dg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (lastWipeRef.current) {
      const dx = x - lastWipeRef.current.x;
      const dy = y - lastWipeRef.current.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 16));
      for (let s = 1; s <= steps; s++) {
        eraseOrganicStamp(
          lastWipeRef.current.x + (dx * s) / steps,
          lastWipeRef.current.y + (dy * s) / steps
        );
      }
    } else {
      eraseOrganicStamp(x, y);
    }

    ctx.restore();
    lastWipeRef.current = { x, y };
  };

  const handleWindowPointerMove = (e: React.PointerEvent) => {
    // Allow wiping simply by hovering on desktop or dragging on touch
    if (e.pointerType === 'mouse' || wipingRef.current) {
      wipeFogAt(e.clientX, e.clientY);
    }
  };

  const handleSliderChange = (setter: (v: number) => void, value: number) => {
    museumAudio.unlockFromGesture();
    if (muted && value > 0) {
      toggleMute();
    }
    setter(value);
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#151d24] text-[#f3f0e9]"
      onPointerDown={(e) => {
        wipingRef.current = true;
        lastWipeRef.current = null;
        wipeFogAt(e.clientX, e.clientY);
      }}
      onPointerMove={handleWindowPointerMove}
      onPointerUp={() => {
        wipingRef.current = false;
        lastWipeRef.current = null;
      }}
      onPointerLeave={() => {
        wipingRef.current = false;
        lastWipeRef.current = null;
      }}
    >
      {/* Crisp enlarged real window scenery (light-over-water.webp) underneath fogged glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center scale-[1.03]"
        style={{
          backgroundImage: `url("${lightOverWaterUrl}")`,
          filter: 'brightness(0.84) saturate(1.04) contrast(1.04)',
        }}
      />

      {/* Condensation fog canvas (erasable by cursor/finger) */}
      <canvas
        ref={fogCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2] h-full w-full backdrop-blur-[2px]"
      />

      {/* Falling raindrops canvas */}
      <canvas
        ref={rainCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[3] h-full w-full"
      />

      {/* Top exhibit bar — comfortably padded adaptive frosted-glass capsule with generous breathing room */}
      <header
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-5 pb-4 pr-14 sm:px-8 sm:pr-16"
      >
        <div
          data-testid="rain-header-capsule"
          className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/24 bg-[#121a22]/74 px-3.5 py-2.5 pr-4 shadow-[0_10px_28px_rgba(8,12,18,0.38)] backdrop-blur-xl sm:gap-4 sm:rounded-full sm:px-4 sm:py-2.5 sm:pr-6"
        >
          <button
            type="button"
            onClick={onBack}
            data-testid="room-back-btn"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs tracking-[0.12em] text-[#f5f1e8] transition-colors hover:border-white/40 hover:bg-white/18"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>返回展厅</span>
          </button>
          <div className="flex min-w-0 flex-col justify-center gap-0.5 py-0.5">
            <p className="text-[10px] leading-none tracking-[0.22em] text-white/68 uppercase">
              Exhibit 05 · Rainy Window
            </p>
            <h1 className="font-museum-serif text-[15px] leading-snug tracking-[0.14em] text-[#faf6ee]">
              雨窗听音室
            </h1>
          </div>
        </div>
        <span className="hidden rounded-full border border-white/22 bg-[#121a22]/72 px-4 py-2 text-[11px] tracking-[0.12em] text-[#f2ede2] backdrop-blur-xl sm:inline-block">
          划过窗面可擦开雾气
        </span>
      </header>

      {/* Main Vinyl Player & 7-Track Playlist Card + Featured Work Card */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4 px-4 py-4 sm:px-8">
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className="grid w-full max-w-3xl grid-cols-1 gap-5 rounded-2xl border border-white/24 bg-[#121a22]/72 p-5 shadow-[0_28px_80px_rgba(8,12,18,0.56)] backdrop-blur-xl sm:p-6 md:grid-cols-12"
        >
          {/* Left: Now playing + progress + transport */}
          <div className="flex flex-col justify-between md:col-span-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.16em] text-[#e7d6b4]">
                <Disc3
                  className={`h-3.5 w-3.5 ${isPlaying ? 'museum-spin-slow' : ''}`}
                  strokeWidth={1.5}
                />
                TRACK 0{currentTrackIndex + 1} / 0{tracks.length}
              </span>

              <h2 className="font-museum-serif mt-4 text-xl leading-snug tracking-[0.06em] text-[#faf5ea]">
                {currentTrack.title}
              </h2>
              <p className="mt-1 text-xs tracking-[0.14em] text-white/55">
                {currentTrack.category}
              </p>
            </div>

            <div className="mt-6">
              {/* Progress bar */}
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.5}
                value={duration > 0 ? currentTime : 0}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="播放进度"
                className="museum-range w-full"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-white/55">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>

              {/* Transport controls */}
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="上一首"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/8 text-white/85 transition-colors hover:bg-white/18"
                >
                  <SkipBack className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  data-testid="rain-play-btn"
                  aria-label={isPlaying ? '暂停' : '播放'}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#f3ead8] text-[#172028] shadow-md transition-transform hover:scale-[1.03]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4" strokeWidth={1.8} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="下一首"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/8 text-white/85 transition-colors hover:bg-white/18"
                >
                  <SkipForward className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Complete 7-track playlist */}
          <div className="border-t border-white/12 pt-4 md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-5">
            <p className="mb-2.5 text-[11px] tracking-[0.2em] text-white/55">馆藏黑胶曲目</p>
            <ul className="space-y-1">
              {tracks.map((track, idx) => {
                const active = idx === currentTrackIndex;
                return (
                  <li key={track.id}>
                    <button
                      type="button"
                      onClick={() => playTrack(idx)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-white/16 text-[#faf3e4]'
                          : 'text-white/70 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span className="font-mono text-[10px] opacity-55">0{idx + 1}</span>
                        <span className="truncate">{track.title}</span>
                      </span>
                      {active && isPlaying && (
                        <span className="ml-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f0d192]" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Restrained Featured Work Card — Local Drizzle Beneath the Canopy */}
        <section
          aria-label={`馆藏作品 · ${LOCAL_RAIN_WORK.title}`}
          data-testid="rain-work-card"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className="w-full max-w-3xl rounded-2xl border border-white/22 bg-[#121a22]/72 p-4 shadow-[0_22px_64px_rgba(8,12,18,0.48)] backdrop-blur-xl sm:p-5"
        >
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12 sm:gap-5">
            <a
              href={LOCAL_RAIN_WORK.playUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`在线游玩《${LOCAL_RAIN_WORK.title}》`}
              className="group block aspect-video overflow-hidden rounded-xl border border-white/15 bg-black/20 sm:col-span-5"
            >
              <img
                src={LOCAL_RAIN_WORK.coverUrl}
                alt={`${LOCAL_RAIN_WORK.title} 封面`}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </a>

            <div className="flex min-w-0 flex-col justify-between gap-3 sm:col-span-7">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.16em] text-[#e7d6b4]">
                  <img
                    src={LOCAL_RAIN_WORK.iconUrl}
                    alt=""
                    aria-hidden="true"
                    className="h-4 w-4 rounded-[4px] object-cover"
                  />
                  VISUAL NOVEL · {LOCAL_RAIN_WORK.version}
                </span>

                <h2 className="font-museum-serif mt-2.5 text-lg leading-snug tracking-[0.1em] text-[#faf5ea]">
                  {LOCAL_RAIN_WORK.title}
                </h2>
                <p className="mt-0.5 text-[11px] tracking-[0.1em] text-white/52">
                  {LOCAL_RAIN_WORK.subtitle}
                </p>
                <p className="mt-2 text-xs leading-6 text-white/74">
                  {LOCAL_RAIN_WORK.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <a
                  href={LOCAL_RAIN_WORK.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="rain-work-play-link"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f3ead8] px-4 py-1.5 text-xs font-medium tracking-[0.08em] text-[#172028] shadow-sm transition-transform hover:scale-[1.02]"
                >
                  <span>在线游玩</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                </a>

                <a
                  href={LOCAL_RAIN_WORK.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="rain-work-download-link"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-xs tracking-[0.08em] text-[#f2ede2] transition-colors hover:border-white/38 hover:bg-white/16"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>客户端下载</span>
                </a>

                <span className="font-mono text-[10px] tracking-[0.06em] text-white/48">
                  {LOCAL_RAIN_WORK.platforms}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom floating 3-channel ambient mixer */}
      <footer
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        className="relative z-10 mx-auto w-full max-w-3xl px-4 pb-6 sm:px-8"
      >
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/22 bg-[#121a22]/74 px-5 py-3.5 backdrop-blur-xl sm:grid-cols-3">
          <label className="flex items-center gap-2.5 text-xs text-white/82">
            <CloudRain className="h-4 w-4 shrink-0 text-[#b7d6e6]" strokeWidth={1.5} />
            <span className="w-12 shrink-0">雨声</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={rainLevel}
              onChange={(e) => handleSliderChange(setRainLevel, Number(e.target.value))}
              data-testid="rain-slider"
              className="museum-range flex-1"
              aria-label="雨声音量"
            />
          </label>

          <label className="flex items-center gap-2.5 text-xs text-white/82">
            <Disc3 className="h-4 w-4 shrink-0 text-[#e4cfa2]" strokeWidth={1.5} />
            <span className="w-12 shrink-0">黑胶</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={vinylLevel}
              onChange={(e) => handleSliderChange(setVinylLevel, Number(e.target.value))}
              data-testid="vinyl-slider"
              className="museum-range flex-1"
              aria-label="黑胶底噪音音量"
            />
          </label>

          <label className="flex items-center gap-2.5 text-xs text-white/82">
            <TrainFront className="h-4 w-4 shrink-0 text-[#c5d4c0]" strokeWidth={1.5} />
            <span className="w-12 shrink-0">铁轨</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={trackLevel}
              onChange={(e) => handleSliderChange(setTrackLevel, Number(e.target.value))}
              data-testid="track-slider"
              className="museum-range flex-1"
              aria-label="远方铁轨音量"
            />
          </label>
        </div>
      </footer>
    </div>
  );
}
