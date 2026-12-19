import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Compass, TrainFront } from 'lucide-react';
import { buildConstellationHref, CONSTELLATION } from '../config/constellation';
import { GlassCard } from './GlassCard';
import type { PortalMode } from './ModeTogglePill';

interface StarParticle {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  alpha: number;
}

interface WarpGateCardProps {
  mode: PortalMode;
  onOpenStarMap: () => void;
}

export function WarpGateCard({ mode, onOpenStarMap }: WarpGateCardProps) {
  const galaxyRef = useRef<HTMLDivElement | null>(null);
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLAnchorElement | null>(null);

  const [hovered, setHovered] = useState(false);
  const [trainError, setTrainError] = useState(false);

  const hoveredRef = useRef(false);
  hoveredRef.current = hovered;

  useEffect(() => {
    const canvas = starCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const updateSize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const maxRadius = () => Math.hypot(width, height) * 0.55;
    const stars: StarParticle[] = Array.from({ length: 30 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: Math.random() * 130,
      speed: 0.4 + Math.random() * 0.85,
      size: 0.8 + Math.random() * 1.3,
      alpha: 0.35 + Math.random() * 0.65,
    }));

    let rotationDeg = 0;
    let angularSpeed = 6;
    let warpFactor = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetSpeed = hoveredRef.current ? 105 : 6;
      const targetWarp = hoveredRef.current ? 1 : 0;

      angularSpeed += (targetSpeed - angularSpeed) * Math.min(1, dt * 3.8);
      warpFactor += (targetWarp - warpFactor) * Math.min(1, dt * 4.5);

      rotationDeg = (rotationDeg + angularSpeed * dt) % 360;

      if (galaxyRef.current) {
        galaxyRef.current.style.transform = `translate(-50%, -50%) rotate(${rotationDeg.toFixed(3)}deg)`;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const limit = maxRadius();

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const radialStep = s.speed * (18 + warpFactor * 135) * dt;
        const prevDist = s.dist;
        s.dist += radialStep;

        if (s.dist > limit || s.dist < 2) {
          s.dist = 4 + Math.random() * 16;
          s.angle = Math.random() * Math.PI * 2;
        }

        const x = cx + Math.cos(s.angle) * s.dist;
        const y = cy + Math.sin(s.angle) * s.dist;
        const depthAlpha = Math.min(1, s.dist / 45) * s.alpha;

        if (warpFactor > 0.08) {
          const tailDist = Math.max(0, prevDist - warpFactor * 12 * s.speed);
          const tx = cx + Math.cos(s.angle) * tailDist;
          const ty = cy + Math.sin(s.angle) * tailDist;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.strokeStyle = `rgba(186, 230, 253, ${depthAlpha * 0.85})`;
          ctx.lineWidth = s.size;
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${depthAlpha * 0.72})`;
          ctx.beginPath();
          ctx.arc(x, y, s.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <GlassCard
      variant="dark"
      className="col-span-1 min-h-[188px] p-0 md:col-span-1 md:row-span-1 md:min-h-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onOpenStarMap();
        }}
        title="打开星群星图"
        aria-label="打开星群导航星图"
        className="absolute top-3 right-3 z-30 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-white/80 backdrop-blur-md transition-colors hover:border-cyan-300/50 hover:bg-black/55 hover:text-cyan-200"
      >
        <Compass className="h-3.5 w-3.5" strokeWidth={1.9} />
      </button>

      <a
        ref={containerRef}
        href={buildConstellationHref(CONSTELLATION.blog, mode)}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex h-full w-full items-center justify-center overflow-hidden"
        aria-label="前往若愚博客 Warp Gate"
      >
        {/* Smooth RAF-rotated galaxy texture blended over smoked glass */}
        <div
          ref={galaxyRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[280%] w-[280%] bg-cover bg-center transition-[filter,opacity] duration-700"
          style={{
            backgroundImage: "url('./assets/galaxy.jpg')",
            opacity: hovered ? 0.82 : 0.58,
            filter: hovered ? 'brightness(1.25) saturate(1.15)' : 'brightness(0.95)',
            transform: 'translate(-50%, -50%) rotate(0deg)',
          }}
        />

        {/* Soft smoked radial depth vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            background: hovered
              ? 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, rgba(15,18,26,0.45) 100%)'
              : 'radial-gradient(circle, rgba(15,18,26,0.58) 0%, rgba(15,18,26,0.28) 52%, rgba(15,18,26,0.12) 100%)',
          }}
        />

        {/* Depth stardust particles */}
        <canvas
          ref={starCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />

        {/* Galaxy Express Train emerging from depth blur */}
        <div
          className="pointer-events-none relative z-20 flex items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'scale(1.04)' : 'scale(0.18)',
            filter: hovered ? 'blur(0px)' : 'blur(10px)',
          }}
        >
          {!trainError ? (
            <img
              src="./assets/train.png"
              alt="Galaxy Express"
              onError={() => setTrainError(true)}
              className="h-auto w-28 drop-shadow-[0_0_20px_rgba(34,211,238,0.8)]"
            />
          ) : (
            <TrainFront
              className="h-11 w-11 text-cyan-300 drop-shadow-[0_0_16px_rgba(34,211,238,0.8)]"
              strokeWidth={1.5}
            />
          )}
        </div>

        {/* Minimal Footer Label */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex items-center justify-center">
          <span
            className={`inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] backdrop-blur-md transition-all duration-500 ${
              hovered
                ? 'border-cyan-300/45 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                : 'text-white/85'
            }`}
          >
            <span>WARP GATE · BLOG</span>
            <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
          </span>
        </div>
      </a>
    </GlassCard>
  );
}
