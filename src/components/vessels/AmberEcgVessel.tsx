import React, { useEffect, useRef, useState } from 'react';
import { amberEcgUrl } from '../../assets/museum';
import { museumAudio } from '../../audio/museumAudio';
import { useMuseum } from '../../context/MuseumContext';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselGrounding } from './VesselGrounding';
import { VesselMicroTag } from './VesselMicroTag';

interface AmberEcgVesselProps {
  onOpenPulse: () => void;
  isMobile?: boolean;
  tagActive?: boolean;
  onTagEnter?: () => void;
  onTagLeave?: () => void;
}

/** Synthesizes one normalized P-QRS-T cardiac cycle sample for phase in [0, 1) */
export function sampleEcgCycle(phase: number): number {
  const g = (c: number, w: number, a: number) => {
    const d = (phase - c) / w;
    return a * Math.exp(-0.5 * d * d);
  };
  return (
    g(0.18, 0.028, 0.14) + // P wave
    g(0.32, 0.011, -0.14) + // Q dip
    g(0.355, 0.013, 1.0) + // R spike
    g(0.39, 0.013, -0.26) + // S dip
    g(0.62, 0.055, 0.28) // T wave
  );
}

/**
 * Vessel 02 — 琥珀茶瓶 · 脉搏仪（夜间主光源）
 * - Daytime: crisp translucent amber glass & clean restrained ECG filament.
 * - Nighttime: upgrades into a warm heartbeat night-lamp whose filament brightens and
 *   radiates layered amber light onto its shelf, wall, neighboring prism, and bottle below,
 *   breathing in exact sync with live heart rate & R-wave peaks.
 */
export function AmberEcgVessel({
  onOpenPulse,
  isMobile = false,
  tagActive,
  onTagEnter,
  onTagLeave,
}: AmberEcgVesselProps) {
  const { bpm, boostBpm, light, emitHeartPulse } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [pulseGlow, setPulseGlow] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;
  const nightRef = useRef(light.amberNightLampStrength);
  nightRef.current = light.amberNightLampStrength;
  const emitHeartPulseRef = useRef(emitHeartPulse);
  emitHeartPulseRef.current = emitHeartPulse;

  const holdTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const lastMoveRef = useRef<{ x: number; t: number }>({ x: 0, t: 0 });
  const didHoldRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 180;
    let height = 74;
    let dpr = 1;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(60, rect.width);
      height = Math.max(30, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let phase = 0;
    let lastTs = performance.now();
    let prevPhase = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const curBpm = bpmRef.current;
      const lampStrength = nightRef.current; // 0.12 day -> 1.0 night
      const freqHz = curBpm / 60;
      if (!prefersReduced) {
        prevPhase = phase;
        phase = (phase + dt * freqHz) % 1;
        // Detect R-wave crossing around phase = 0.355
        if (prevPhase < 0.355 && phase >= 0.355) {
          setPulseGlow(1);
          emitHeartPulseRef.current(Math.min(1, 0.72 + (curBpm - 62) / 110));
          if (curBpm > 70) {
            museumAudio.playHeartbeat(Math.min(1, (curBpm - 55) / 70));
          }
          if (pulseTimerRef.current !== null) {
            window.clearTimeout(pulseTimerRef.current);
          }
          const decayMs = Math.max(120, Math.round((60 / curBpm) * 240));
          pulseTimerRef.current = window.setTimeout(() => {
            setPulseGlow(0);
            pulseTimerRef.current = null;
          }, decayMs);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const baselineY = height * 0.62;
      const amp = height * 0.44;
      const cyclesAcross = 1.65;

      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, `rgba(255, 214, 132, ${(0.04 + lampStrength * 0.08).toFixed(3)})`);
      grad.addColorStop(0.18, `rgba(255, 226, 162, ${(0.76 + lampStrength * 0.2).toFixed(3)})`);
      grad.addColorStop(0.75, 'rgba(255, 244, 206, 0.99)');
      grad.addColorStop(0.92, 'rgba(255, 252, 238, 1)');
      grad.addColorStop(1, `rgba(255, 214, 132, ${(0.12 + lampStrength * 0.14).toFixed(3)})`);

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Build ECG path
      ctx.beginPath();
      const steps = 136;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * width;
        const samplePhase = (((u * cyclesAcross - phase) % 1) + 1) % 1;
        const y = baselineY - sampleEcgCycle(samplePhase) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      // Warm amber outer filament halo (richer & warmer at night)
      ctx.strokeStyle = `rgba(248, 162, 52, ${(0.3 + lampStrength * 0.44).toFixed(3)})`;
      ctx.lineWidth = 2.6 + lampStrength * 2.1;
      ctx.shadowColor = `rgba(255, 186, 76, ${(0.7 + lampStrength * 0.28).toFixed(3)})`;
      ctx.shadowBlur = 5 + lampStrength * 9;
      ctx.stroke();

      // Razor-fine incandescent platinum-amber core filament
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.2 + lampStrength * 0.5;
      ctx.shadowBlur = 2 + lampStrength * 3;
      ctx.stroke();

      // Crisp leading spark pinpoint
      const dotU = 0.88;
      const dotPhase = (((dotU * cyclesAcross - phase) % 1) + 1) % 1;
      const dotY = baselineY - sampleEcgCycle(dotPhase) * amp;
      ctx.fillStyle = '#fffdf2';
      ctx.shadowColor = '#ffc864';
      ctx.shadowBlur = 5 + lampStrength * 7;
      ctx.beginPath();
      ctx.arc(dotU * width, dotY, 1.85 + lampStrength * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = null;
      }
      ro.disconnect();
    };
  }, []);

  const stopHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => stopHold, []);

  const handlePointerMove = (e: React.PointerEvent) => {
    const now = performance.now();
    const dt = now - lastMoveRef.current.t;
    if (dt > 50) {
      const speed = Math.abs(e.clientX - lastMoveRef.current.x) / Math.max(16, dt);
      if (speed > 0.35) {
        boostBpm(Math.min(18, speed * 14));
      }
      lastMoveRef.current = { x: e.clientX, t: now };
    }
  };

  const handlePointerDown = () => {
    museumAudio.unlockFromGesture();
    didHoldRef.current = false;
    boostBpm(14);
    emitHeartPulse(1);
    museumAudio.playHeartbeat(0.72);
    stopHold();
    holdTimerRef.current = window.setInterval(() => {
      didHoldRef.current = true;
      boostBpm(12);
    }, 280);
  };

  const handlePointerUp = () => {
    stopHold();
  };

  const nf = light.nightFactor;
  const lamp = light.amberNightLampStrength;
  const bpmBoost = Math.min(0.32, Math.max(0, (bpm - 62) / 160));
  const outerAuraOpacity = Math.min(
    1,
    0.16 + lamp * 0.68 + pulseGlow * (0.18 + nf * 0.16) + bpmBoost
  );
  const innerLampOpacity = Math.min(1, lamp * 0.82 + pulseGlow * 0.22);

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => {
        setHovered(true);
        boostBpm(8);
      }}
      onPointerLeave={() => {
        setHovered(false);
        stopHold();
      }}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={() => {
        if (!didHoldRef.current) onOpenPulse();
        didHoldRef.current = false;
      }}
      role="button"
      tabIndex={0}
      aria-label={`琥珀茶瓶脉搏仪，当前 ${bpm} BPM，长按或快速擦过加速，点击进入示波台`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenPulse();
        }
      }}
      data-vessel="amber-ecg"
      data-bpm={bpm}
      data-lamp-strength={lamp.toFixed(2)}
    >
      {/* Multi-layer warm amber night-lamp halo spilling onto wall & stone shelf (emissive layer) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[44%] z-0 rounded-full transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(ellipse 56% 52% at 50% 54%, rgba(255, 178, 72, 0.56) 0%, rgba(235, 134, 42, 0.26) 38%, rgba(206, 102, 28, 0.08) 64%, transparent 82%)',
          opacity: outerAuraOpacity,
          mixBlendMode: 'screen',
          filter: 'blur(18px)',
        }}
      />

      {/* Downward warm stone-plinth splash directly beneath the bottle at night */}
      {lamp > 0.2 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[12%] -left-[22%] z-[2] h-[24%] w-[144%] rounded-full transition-opacity duration-200"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255, 184, 84, 0.58) 0%, rgba(235, 138, 46, 0.24) 48%, transparent 78%)',
            opacity: (lamp - 0.15) * (0.78 + pulseGlow * 0.22),
            mixBlendMode: 'screen',
            filter: 'blur(11px)',
          }}
        />
      )}

      {/* 3-layer physical grounding shadow (with warm amber transmission core) + clipped white stone micro-reflection */}
      <VesselGrounding
        src={amberEcgUrl}
        surface="stone"
        material="amber-glass"
        contactLeftPct={30.5}
        contactWidthPct={39.0}
        arcRisePct={2.4}
        frontShelfClearPct={1.25}
        reflectionScaleY={0.35}
        isMobile={isMobile}
      />

      {/* Inherent amber glass WebP — keeps warm amber glass luminance slightly warmer at night */}
      <VesselBaseImage
        src={amberEcgUrl}
        alt="琥珀茶瓶脉搏仪"
        damperScale={0.72}
        nightWarmOverlayOpacity={nf * 0.85}
        stoneBounceOpacity={0.28}
        extraFilter={nf > 0.2 ? `brightness(${(1 + nf * 0.24).toFixed(3)}) saturate(${(1 + nf * 0.35).toFixed(3)})` : undefined}
      />

      {/* Inner amber glass warm core luminescence (outside filter layer, screen blend) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[26%] left-[12%] z-[18] h-[54%] w-[76%] rounded-[46%] transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(255, 206, 114, 0.56) 0%, rgba(244, 152, 52, 0.24) 55%, transparent 88%)',
          opacity: innerLampOpacity * 0.85,
          mixBlendMode: 'screen',
          filter: 'blur(8px)',
        }}
      />

      {/* Emissive glowing amber ECG waveform filament inside the belly (outside filter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[34%] left-[12%] z-20 h-[34%] w-[76%] overflow-hidden rounded-[42%]"
        style={{ mixBlendMode: 'screen' }}
      >
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>

      {/* Tiny quiet BPM readout visible when hovered or elevated */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[22%] left-1/2 z-20 -translate-x-1/2 font-mono text-[10px] tracking-[0.16em] text-[#ffe8ba]/92 transition-opacity duration-300"
        style={{ opacity: hovered || bpm > 72 ? 0.92 : 0 }}
      >
        {bpm} BPM
      </div>

      {!isMobile && (
        <VesselMicroTag
          label="脉搏"
          visible={Boolean(tagActive ?? hovered)}
          side="left"
          onClick={onOpenPulse}
          onPointerEnter={onTagEnter}
          onPointerLeave={onTagLeave}
          testId="micro-tag-amber-ecg"
          positionClass="top-[12%] -left-2 -translate-x-full"
        />
      )}
    </div>
  );
}
