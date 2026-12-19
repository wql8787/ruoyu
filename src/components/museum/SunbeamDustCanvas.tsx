import React, { useEffect, useRef } from 'react';

interface SunbeamDustCanvasProps {
  sunProgress: number; // 0..1
  pointerRef: React.RefObject<{ x: number; y: number; active: boolean }>;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
}

/**
 * Low-overhead DPR-aware Canvas rendering a delicate diagonal sunbeam shaft
 * and drifting sunlit dust motes that gently part around the visitor's cursor.
 */
export function SunbeamDustCanvas({ sunProgress, pointerRef }: SunbeamDustCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sunRef = useRef(sunProgress);
  sunRef.current = sunProgress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const motes: DustMote[] = [];
    const MOTE_COUNT = 38;

    const initMotes = () => {
      motes.length = 0;
      for (let i = 0; i < MOTE_COUNT; i++) {
        // Concentrate motes softly in the diagonal sunlit region
        const t = Math.random();
        motes.push({
          x: (0.1 + t * 0.78 + (Math.random() - 0.5) * 0.25) * width,
          y: (0.04 + t * 0.72 + (Math.random() - 0.5) * 0.32) * height,
          vx: (Math.random() - 0.3) * 0.14,
          vy: (Math.random() - 0.45) * 0.1,
          r: 0.75 + Math.random() * 1.45,
          baseAlpha: 0.18 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.014,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (motes.length === 0) initMotes();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let time = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const sp = sunRef.current;

      // Beam warmth & intensity shift smoothly with sunProgress
      // Morning (0.16): soft pale ivory-peach
      // Golden afternoon (0.52): warm honey gold
      // Blue night (0.88): faint cool moonlit mist
      let beamR = 255;
      let beamG = 236;
      let beamB = 198;
      let beamStrength = 0.15;

      if (sp < 0.34) {
        const k = sp / 0.34;
        beamR = 255;
        beamG = Math.round(244 - k * 10);
        beamB = Math.round(226 - k * 28);
        beamStrength = 0.11 + k * 0.05;
      } else if (sp < 0.72) {
        const k = (sp - 0.34) / 0.38;
        beamR = 255;
        beamG = Math.round(234 - k * 24);
        beamB = Math.round(198 - k * 34);
        beamStrength = 0.16 - Math.abs(k - 0.45) * 0.04;
      } else {
        const k = (sp - 0.72) / 0.28;
        beamR = Math.round(215 - k * 45);
        beamG = Math.round(224 - k * 24);
        beamB = Math.round(248);
        beamStrength = 0.065 * (1 - k * 0.35);
      }

      // Soft feathered diagonal sunbeam shaft shifting gently with sunProgress
      const shiftX = (sp - 0.5) * width * 0.16;
      ctx.save();
      ctx.filter = 'blur(26px)';
      const beamGrad = ctx.createLinearGradient(
        width * 0.18 + shiftX,
        0,
        width * 0.72 + shiftX,
        height * 0.85
      );
      beamGrad.addColorStop(0, `rgba(${beamR}, ${beamG}, ${beamB}, ${(beamStrength * 0.88).toFixed(3)})`);
      beamGrad.addColorStop(0.5, `rgba(${beamR}, ${beamG}, ${beamB}, ${(beamStrength * 0.36).toFixed(3)})`);
      beamGrad.addColorStop(1, `rgba(${beamR}, ${beamG}, ${beamB}, 0)`);

      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(width * 0.18 + shiftX, -20);
      ctx.lineTo(width * 0.41 + shiftX, -20);
      ctx.lineTo(width * 0.88 + shiftX, height * 0.92);
      ctx.lineTo(width * 0.52 + shiftX, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Update & draw dust motes
      const ptr = pointerRef.current;
      const px = ptr && ptr.active ? ptr.x * width : -9999;
      const py = ptr && ptr.active ? ptr.y * height : -9999;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!prefersReduced) {
          m.phase += m.speed;
          const dx = m.x - px;
          const dy = m.y - py;
          const distSq = dx * dx + dy * dy;
          const repelRadius = Math.max(76, width * 0.075);
          if (distSq < repelRadius * repelRadius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((repelRadius - dist) / repelRadius) * 0.42;
            m.vx += (dx / dist) * force;
            m.vy += (dy / dist) * force;
          }

          // Gentle ambient drift + damping
          m.vx = m.vx * 0.965 + Math.cos(m.phase + time * 0.002) * 0.006;
          m.vy = m.vy * 0.965 + Math.sin(m.phase * 0.8) * 0.005 - 0.002;
          m.x += m.vx;
          m.y += m.vy;

          if (m.x < -12) m.x = width + 10;
          if (m.x > width + 12) m.x = -10;
          if (m.y < -12) m.y = height + 10;
          if (m.y > height + 12) m.y = -10;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(m.phase);
        const alpha = m.baseAlpha * twinkle * (sp > 0.78 ? 0.52 : 0.95);
        ctx.fillStyle = `rgba(${beamR}, ${beamG}, ${beamB}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      time += 1;
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
