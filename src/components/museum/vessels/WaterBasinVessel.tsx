import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Repeat } from 'lucide-react';
import { museumAudio } from '../../../audio/museumAudio';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselMicroTag } from './VesselMicroTag';

interface WaterBasinVesselProps {
  onOpenChimes: () => void;
  isMobile?: boolean;
}

interface Ripple {
  x: number; // 0..1
  y: number; // 0..1
  r: number;
  maxR: number;
  alpha: number;
}

// 8 staggered lengths (percentage of hanging zone height)
const CHIME_BARS = [
  { note: 0, heightPct: 88, tint: 'rgba(222, 241, 248, 0.56)' },
  { note: 1, heightPct: 76, tint: 'rgba(232, 244, 247, 0.52)' },
  { note: 2, heightPct: 84, tint: 'rgba(220, 239, 246, 0.55)' },
  { note: 3, heightPct: 68, tint: 'rgba(235, 246, 250, 0.54)' },
  { note: 4, heightPct: 80, tint: 'rgba(224, 241, 247, 0.52)' },
  { note: 5, heightPct: 62, tint: 'rgba(236, 247, 251, 0.56)' },
  { note: 6, heightPct: 73, tint: 'rgba(226, 242, 248, 0.53)' },
  { note: 7, heightPct: 58, tint: 'rgba(238, 248, 252, 0.58)' },
] as const;

/**
 * Vessel 04 — 水波玻璃风铃钵
 * - 8 staggered translucent frosted-glass chime bars suspended under the brass bow.
 * - Brushing across bars lights/sways them, plays pentatonic glass chimes, and triggers
 *   expanding caustic ripples on the water surface canvas.
 * - Tiny Repeat dot on the right rim gently replays the last brushed melody.
 */
export function WaterBasinVessel({ onOpenChimes, isMobile = false }: WaterBasinVesselProps) {
  const { lastMelody, recordChimeNote } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [activeBars, setActiveBars] = useState<Record<number, boolean>>({});
  const [replaying, setReplaying] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const barTimersRef = useRef<Record<number, number>>({});
  const replayTimersRef = useRef<number[]>([]);
  const lastTriggeredRef = useRef<Record<number, number>>({});

  const spawnRipple = useCallback((xNorm: number, yNorm = 0.45) => {
    ripplesRef.current.push({
      x: xNorm,
      y: yNorm,
      r: 3,
      maxR: 44 + Math.random() * 24,
      alpha: 0.72,
    });
    if (ripplesRef.current.length > 26) {
      ripplesRef.current.shift();
    }
  }, []);

  const strikeBar = useCallback(
    (index: number, shouldRecord = true) => {
      const now = performance.now();
      if (shouldRecord && now - (lastTriggeredRef.current[index] || 0) < 110) {
        return;
      }
      lastTriggeredRef.current[index] = now;

      museumAudio.playChime(index, 0.72);
      if (shouldRecord) recordChimeNote(index);
      spawnRipple(0.16 + (index / 7) * 0.68, 0.42 + (index % 2) * 0.12);

      setActiveBars((prev) => ({ ...prev, [index]: true }));
      if (barTimersRef.current[index]) {
        window.clearTimeout(barTimersRef.current[index]);
      }
      barTimersRef.current[index] = window.setTimeout(() => {
        setActiveBars((prev) => ({ ...prev, [index]: false }));
      }, 520);
    },
    [recordChimeNote, spawnRipple]
  );

  // Water ripple & subtle caustic shimmer canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 280;
    let height = 96;
    let dpr = 1;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(80, rect.width);
      height = Math.max(36, rect.height);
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
      tick += 0.025;

      // Subtle living water surface sheen
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(width * 0.5, height * 0.5, width * 0.47, height * 0.44, 0, 0, Math.PI * 2);
      ctx.clip();

      // Gentle ambient caustic wave glints
      if (!prefersReduced) {
        for (let i = 0; i < 3; i++) {
          const cx = width * (0.28 + i * 0.22 + Math.sin(tick + i * 1.9) * 0.04);
          const cy = height * (0.45 + Math.cos(tick * 0.8 + i) * 0.08);
          const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, width * 0.14);
          grad.addColorStop(0, 'rgba(255, 248, 224, 0.2)');
          grad.addColorStop(1, 'rgba(255, 248, 224, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }
      }

      // Draw expanding elliptical ripples
      const arr = ripplesRef.current;
      for (let i = arr.length - 1; i >= 0; i--) {
        const rp = arr[i];
        if (!prefersReduced) {
          rp.r += 0.9;
          rp.alpha *= 0.962;
        } else {
          rp.alpha -= 0.04;
        }
        if (rp.alpha <= 0.02 || rp.r >= rp.maxR) {
          arr.splice(i, 1);
          continue;
        }
        const rx = rp.r * (width / 190);
        const ry = rx * 0.34;
        ctx.strokeStyle = `rgba(244, 252, 255, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.ellipse(rp.x * width, rp.y * height, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Faint secondary inner ring
        if (rx > 8) {
          ctx.strokeStyle = `rgba(255, 236, 186, ${(rp.alpha * 0.48).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.ellipse(rp.x * width, rp.y * height, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const timers = barTimersRef.current;
    return () => {
      Object.values(timers).forEach((id) => window.clearTimeout(id));
      replayTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation();
    replayTimersRef.current.forEach((id) => window.clearTimeout(id));
    replayTimersRef.current = [];
    const sequence = lastMelody.length > 0 ? lastMelody : [0, 2, 4, 5, 7];
    setReplaying(true);
    sequence.forEach((note, idx) => {
      const tid = window.setTimeout(() => {
        strikeBar(note, false);
        if (idx === sequence.length - 1) {
          const endId = window.setTimeout(() => setReplaying(false), 500);
          replayTimersRef.current.push(endId);
        }
      }, idx * 290);
      replayTimersRef.current.push(tid);
    });
  };

  const handleWaterClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
    const yNorm = Math.max(0.2, Math.min(0.8, (e.clientY - rect.top) / rect.height));
    spawnRipple(xNorm, yNorm);
    const note = Math.floor(xNorm * 8);
    museumAudio.playChime(note, 0.56);
    recordChimeNote(note);
  };

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      data-vessel="water-basin"
    >
      {/* Faint golden underwater caustic glow cast onto front stone plinth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[7%] left-[12%] z-0 h-[14%] w-[78%] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 224, 152, 0.36) 0%, rgba(196, 232, 240, 0.16) 52%, transparent 78%)',
          filter: 'blur(9px)',
        }}
      />

      {/* Contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[1.5%] left-[14%] h-[6.5%] w-[74%]"
        aria-hidden="true"
      />

      {/* Water basin transparent asset */}
      <img
        src="./assets/museum/04_water_basin.webp"
        alt="浅水玻璃风铃钵"
        draggable={false}
        className="pointer-events-none relative z-10 block h-auto w-full"
      />

      {/* 8 suspended frosted-glass chime bars hanging from the brass arch */}
      <div
        className="absolute top-[5.2%] left-[16%] z-20 flex h-[39%] w-[68%] items-start justify-between px-[3%]"
        role="group"
        aria-label="八音玻璃风铃条，光标或手指划过可发声"
      >
        {CHIME_BARS.map((bar, idx) => {
          const lit = Boolean(activeBars[idx]);
          return (
            <button
              key={bar.note}
              type="button"
              onPointerEnter={() => strikeBar(idx)}
              onClick={(e) => {
                e.stopPropagation();
                strikeBar(idx);
              }}
              aria-label={`第 ${idx + 1} 根玻璃音条`}
              data-chime-bar={idx}
              className="relative flex h-full w-[9.5%] cursor-pointer flex-col items-center focus:outline-none"
            >
              {/* Hairline suspension thread */}
              <span
                aria-hidden="true"
                className="block w-[1px] shrink-0 bg-[#d4bc8c]/70"
                style={{ height: '14%' }}
              />
              {/* Frosted crystal glass bar with delicate edge highlight */}
              <span
                aria-hidden="true"
                className="relative block w-[74%] origin-top rounded-[4px] border transition-all duration-300"
                style={{
                  height: `${bar.heightPct * 0.8}%`,
                  background: lit
                    ? 'linear-gradient(180deg, rgba(255,253,242,0.82) 0%, rgba(208,240,250,0.62) 60%, rgba(255,232,182,0.52) 100%)'
                    : 'linear-gradient(165deg, rgba(255,255,255,0.44) 0%, rgba(214,235,242,0.28) 54%, rgba(255,255,255,0.18) 100%)',
                  borderColor: lit ? 'rgba(255, 250, 232, 0.9)' : 'rgba(255, 255, 255, 0.42)',
                  boxShadow: lit
                    ? '0 0 12px rgba(255, 236, 178, 0.78), inset 1px 0 0 rgba(255,255,255,0.85)'
                    : '0 2px 6px rgba(20, 32, 36, 0.12), inset 1px 0 0 rgba(255,255,255,0.58)',
                  transform: lit
                    ? `rotate(${idx % 2 === 0 ? -4.5 : 4.5}deg) translateY(1px)`
                    : 'rotate(0deg)',
                  backdropFilter: 'blur(2.5px)',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Interactive water surface ripple overlay */}
      <div
        onClick={handleWaterClick}
        className="absolute top-[43%] left-[5%] z-20 h-[36%] w-[90%] cursor-pointer rounded-[50%]"
        aria-label="轻点水面荡开涟漪"
      >
        <canvas ref={canvasRef} className="pointer-events-none h-full w-full" />
      </div>

      {/* Subtle tiny Repeat dot — right rim on desktop, left outer rim on mobile to stay clear of top-right HUD */}
      <button
        type="button"
        onClick={handleReplay}
        title="循环回放刚扫过的旋律"
        aria-label="回放刚刚扫过的风铃旋律"
        data-testid="chime-replay"
        className={`absolute z-30 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-[#202624]/52 text-[#f4efe4] backdrop-blur-md transition-all duration-300 hover:border-white/60 hover:bg-[#202624]/72 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6cfa3]/70 ${
          isMobile ? 'top-[31%] left-[2%]' : 'top-[29%] right-[2.5%]'
        } ${hovered || replaying || isMobile ? 'opacity-95' : 'opacity-45'}`}
      >
        <Repeat
          className={`h-3 w-3 ${replaying ? 'animate-spin text-[#f3dba8]' : ''}`}
          strokeWidth={1.6}
        />
      </button>

      {!isMobile && (
        <VesselMicroTag
          label="水琴"
          visible={hovered}
          onClick={onOpenChimes}
          positionClass="top-[12%] -left-1 -translate-x-full"
        />
      )}
    </div>
  );
}
