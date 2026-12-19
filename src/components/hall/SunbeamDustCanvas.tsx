import React, { useEffect, useRef } from 'react';
import type { LightPhysicsState } from '../../physics/lightPhysics';

interface SunbeamDustCanvasProps {
  light: LightPhysicsState;
  pointerRef: React.RefObject<{ x: number; y: number; active: boolean }>;
}

interface DustMote {
  nx: number; // normalized 0..1 so resize never bunches motes
  ny: number;
  vx: number;
  vy: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
}

/**
 * DPR-aware Canvas rendering:
 * 1. Daytime slanted sunbeam shaft driven by physical sunAngle & directSunStrength
 *    (strictly fades to 0 at night — zero daytime sunbeam in night mode).
 * 2. Gentle drifting dust motes that softly part around the visitor's cursor.
 * 3. Ultra-restrained nighttime darkroom cursor micro-refraction glow (opacity <= 0.065)
 *    for subtle museum glass proximity sensation without any harsh flashlight disc.
 */
export function SunbeamDustCanvas({ light, pointerRef }: SunbeamDustCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightRef = useRef(light);
  lightRef.current = light;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;

    // Smoothly smoothed night cursor proximity position
    let smoothPtrX = 0.5;
    let smoothPtrY = 0.5;
    let smoothPtrAlpha = 0;

    const motes: DustMote[] = [];
    const MOTE_COUNT = 36;

    const initMotes = () => {
      motes.length = 0;
      for (let i = 0; i < MOTE_COUNT; i++) {
        const t = Math.random();
        motes.push({
          nx: Math.max(0.02, Math.min(0.98, 0.1 + t * 0.78 + (Math.random() - 0.5) * 0.24)),
          ny: Math.max(0.02, Math.min(0.98, 0.04 + t * 0.72 + (Math.random() - 0.5) * 0.3)),
          vx: (Math.random() - 0.3) * 0.00012,
          vy: (Math.random() - 0.45) * 0.00011,
          r: 0.75 + Math.random() * 1.4,
          baseAlpha: 0.16 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.013,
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
      const cur = lightRef.current;
      const { directSunStrength, nightFactor, duskFactor, sunAngle, beamRgb } = cur;

      // 1. Slanted daytime sunbeam shaft — strictly fades to 0 when directSunStrength === 0
      if (directSunStrength > 0.015) {
        const beamStrength =
          directSunStrength * (0.145 + cur.afternoonFactor * 0.03 + duskFactor * 0.02);
        // Angle-driven slant: lower sun casts a longer diagonal sweep toward right
        const slantCos = Math.cos(sunAngle); // higher at low morning/dusk sun
        const topLeftX = width * (0.12 + (1 - slantCos) * 0.12);
        const topRightX = topLeftX + width * (0.22 + cur.afternoonFactor * 0.04);
        const botRightX = topRightX + width * (0.34 + slantCos * 0.24);
        const botLeftX = topLeftX + width * (0.28 + slantCos * 0.18);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.filter = 'blur(26px)';
        const beamGrad = ctx.createLinearGradient(
          (topLeftX + topRightX) * 0.5,
          0,
          (botLeftX + botRightX) * 0.5,
          height * 0.9
        );
        beamGrad.addColorStop(
          0,
          `rgba(${beamRgb.r}, ${beamRgb.g}, ${beamRgb.b}, ${(beamStrength * 0.9).toFixed(3)})`
        );
        beamGrad.addColorStop(
          0.52,
          `rgba(${beamRgb.r}, ${beamRgb.g}, ${beamRgb.b}, ${(beamStrength * 0.36).toFixed(3)})`
        );
        beamGrad.addColorStop(1, `rgba(${beamRgb.r}, ${beamRgb.g}, ${beamRgb.b}, 0)`);

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(topLeftX, -20);
        ctx.lineTo(topRightX, -20);
        ctx.lineTo(botRightX, height * 0.94);
        ctx.lineTo(botLeftX, height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Drifting dust motes (warm sunlit motes by day; ultra-delicate lunar/amber motes by night)
      const ptr = pointerRef.current;
      const ptrActive = Boolean(ptr && ptr.active);
      const px = ptrActive && ptr ? ptr.x * width : -9999;
      const py = ptrActive && ptr ? ptr.y * height : -9999;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        let mx = m.nx * width;
        let my = m.ny * height;

        if (!prefersReduced) {
          m.phase += m.speed;
          const dx = mx - px;
          const dy = my - py;
          const distSq = dx * dx + dy * dy;
          const repelRadius = Math.max(72, width * 0.072);
          if (distSq < repelRadius * repelRadius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((repelRadius - dist) / repelRadius) * 0.00038;
            m.vx += (dx / dist) * force;
            m.vy += (dy / dist) * force;
          }

          m.vx = m.vx * 0.96 + Math.cos(m.phase + time * 0.002) * 0.000007;
          m.vy = m.vy * 0.96 + Math.sin(m.phase * 0.8) * 0.000007 - 0.0000025;
          m.nx += m.vx;
          m.ny += m.vy;

          if (m.nx < -0.02) m.nx = 1.01;
          if (m.nx > 1.02) m.nx = -0.01;
          if (m.ny < -0.02) m.ny = 1.01;
          if (m.ny > 1.02) m.ny = -0.01;
          mx = m.nx * width;
          my = m.ny * height;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(m.phase);
        // At night, dust motes near the amber tea bottle (0.586, 0.38) catch warm amber glint
        const distAmber = Math.hypot(m.nx - 0.586, m.ny - 0.36);
        const nearAmber = nightFactor > 0.3 ? Math.max(0, 1 - distAmber / 0.24) : 0;

        const mr = Math.round(
          beamRgb.r * (1 - nearAmber) + 255 * nearAmber
        );
        const mg = Math.round(
          beamRgb.g * (1 - nearAmber) + 198 * nearAmber
        );
        const mb = Math.round(
          beamRgb.b * (1 - nearAmber) + 112 * nearAmber
        );

        const nightDim = 1 - nightFactor * 0.64 + nearAmber * 0.36;
        const alpha = m.baseAlpha * twinkle * Math.max(0.18, nightDim);
        ctx.fillStyle = `rgba(${mr}, ${mg}, ${mb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Nighttime ultra-restrained cursor proximity refraction (never a bright flashlight circle)
      const targetPtrAlpha = nightFactor > 0.25 && ptrActive ? Math.min(1, (nightFactor - 0.2) / 0.6) : 0;
      smoothPtrAlpha += (targetPtrAlpha - smoothPtrAlpha) * 0.08;
      if (ptrActive && ptr) {
        smoothPtrX += (ptr.x - smoothPtrX) * 0.14;
        smoothPtrY += (ptr.y - smoothPtrY) * 0.14;
      }
      if (smoothPtrAlpha > 0.015) {
        const cx = smoothPtrX * width;
        const cy = smoothPtrY * height;
        const rad = Math.max(150, width * 0.17);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        const a0 = (0.062 * smoothPtrAlpha).toFixed(4);
        const a1 = (0.022 * smoothPtrAlpha).toFixed(4);
        g.addColorStop(0, `rgba(246, 238, 224, ${a0})`);
        g.addColorStop(0.48, `rgba(222, 232, 246, ${a1})`);
        g.addColorStop(1, 'rgba(222, 232, 246, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
        ctx.restore();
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
