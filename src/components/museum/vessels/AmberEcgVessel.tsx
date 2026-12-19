import React, { useEffect, useRef, useState } from 'react';
import { museumAudio } from '../../../audio/museumAudio';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselMicroTag } from './VesselMicroTag';

interface AmberEcgVesselProps {
  onOpenPulse: () => void;
  isMobile?: boolean;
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
 * Vessel 02 — 琥珀茶瓶 · 脉搏仪
 * - Real-time glowing warm amber ECG light filament flowing inside the bottle belly.
 * - Brushing fast or pressing/holding accelerates BPM from 62 up to ~128 with gentle heartbeat sound.
 */
export function AmberEcgVessel({ onOpenPulse, isMobile = false }: AmberEcgVesselProps) {
  const { bpm, boostBpm } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [pulseGlow, setPulseGlow] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;

  const holdTimerRef = useRef<number | null>(null);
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
      const freqHz = curBpm / 60;
      if (!prefersReduced) {
        prevPhase = phase;
        phase = (phase + dt * freqHz) % 1;
        // Detect R-wave crossing around phase = 0.355
        if (prevPhase < 0.355 && phase >= 0.355) {
          setPulseGlow(1);
          if (curBpm > 70) {
            museumAudio.playHeartbeat(Math.min(1, (curBpm - 55) / 70));
          }
          window.setTimeout(() => setPulseGlow(0), 220);
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Horizontal fading mask via gradient stroke
      const baselineY = height * 0.62;
      const amp = height * 0.44;
      const cyclesAcross = 1.65;

      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, 'rgba(255, 224, 152, 0.03)');
      grad.addColorStop(0.18, 'rgba(255, 234, 180, 0.78)');
      grad.addColorStop(0.75, 'rgba(255, 246, 214, 0.98)');
      grad.addColorStop(0.92, 'rgba(255, 252, 238, 1)');
      grad.addColorStop(1, 'rgba(255, 224, 152, 0.1)');

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Restrained amber halo pass (sharper, less hazy)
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
      ctx.strokeStyle = 'rgba(245, 166, 56, 0.34)';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = 'rgba(255, 198, 92, 0.78)';
      ctx.shadowBlur = 5.5;
      ctx.stroke();

      // Razor-fine platinum-amber luminous core filament
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.25;
      ctx.shadowBlur = 2;
      ctx.stroke();

      // Crisp leading spark pinpoint
      const dotU = 0.88;
      const dotPhase = (((dotU * cyclesAcross - phase) % 1) + 1) % 1;
      const dotY = baselineY - sampleEcgCycle(dotPhase) * amp;
      ctx.fillStyle = '#fffdf2';
      ctx.shadowColor = '#ffd884';
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.arc(dotU * width, dotY, 1.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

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
    didHoldRef.current = false;
    boostBpm(14);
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
    >
      {/* Warm amber wall aura behind the bottle, breathing with each beat */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[18%] z-0 rounded-full transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(245, 168, 66, 0.36) 0%, rgba(217, 130, 43, 0.12) 48%, transparent 72%)',
          opacity: 0.42 + pulseGlow * 0.48 + (bpm - 62) / 140,
          filter: 'blur(14px)',
        }}
      />

      {/* Contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[2%] left-[20%] h-[8%] w-[64%]"
        aria-hidden="true"
      />

      {/* Amber bottle transparent asset */}
      <img
        src="./assets/museum/02_amber_ecg.webp"
        alt="琥珀茶瓶脉搏仪"
        draggable={false}
        className="pointer-events-none relative z-10 block h-auto w-full"
      />

      {/* Glowing amber ECG waveform filament inside the belly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[34%] left-[12%] z-20 h-[34%] w-[76%] overflow-hidden rounded-[42%]"
        style={{ mixBlendMode: 'screen' }}
      >
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>

      {/* Tiny quiet BPM readout only visible when hovered or elevated */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[22%] left-1/2 z-20 -translate-x-1/2 font-mono text-[10px] tracking-[0.16em] text-[#ffe8ba]/90 transition-opacity duration-300"
        style={{ opacity: hovered || bpm > 72 ? 0.92 : 0 }}
      >
        {bpm} BPM
      </div>

      {!isMobile && (
        <VesselMicroTag
          label="脉搏"
          visible={hovered}
          onClick={onOpenPulse}
          positionClass="top-[12%] -left-2 -translate-x-full"
        />
      )}
    </div>
  );
}
