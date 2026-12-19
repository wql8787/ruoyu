import { useEffect, useRef } from 'react';
import { Activity, AudioLines } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { GlassCard } from './GlassCard';

/**
 * Generates an authentic medical P-QRS-T sinus rhythm deflection in [-0.3, 1.0]
 * for a normalized cardiac cycle phase t in [0, 1).
 */
function sampleSinusECG(phase: number): number {
  const gaussian = (center: number, width: number, amp: number) => {
    const d = (phase - center) / width;
    return amp * Math.exp(-0.5 * d * d);
  };

  const p = gaussian(0.18, 0.032, 0.16);
  const q = gaussian(0.32, 0.011, -0.14);
  const r = gaussian(0.35, 0.014, 0.92);
  const s = gaussian(0.38, 0.013, -0.24);
  const t = gaussian(0.58, 0.048, 0.26);
  return p + q + r + s + t;
}

/**
 * Draws a smooth quadratic Bezier spline passing through midpoints of points.
 */
function traceSmoothSpline(
  ctx: CanvasRenderingContext2D,
  xs: Float32Array,
  ys: Float32Array,
  count: number
) {
  if (count < 2) return;
  ctx.beginPath();
  ctx.moveTo(xs[0], ys[0]);
  for (let i = 1; i < count - 1; i++) {
    const midX = (xs[i] + xs[i + 1]) * 0.5;
    const midY = (ys[i] + ys[i + 1]) * 0.5;
    ctx.quadraticCurveTo(xs[i], ys[i], midX, midY);
  }
  ctx.lineTo(xs[count - 1], ys[count - 1]);
}

interface EcgMonitorCardProps {
  pulseSurge?: boolean;
  surgeBpm?: number;
  onOpenQuickLab: () => void;
}

export function EcgMonitorCard({
  pulseSurge = false,
  surgeBpm = 104,
  onOpenQuickLab,
}: EcgMonitorCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isPlaying, currentTrack, analyserRef } = useAudioPlayer();

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const pulseSurgeRef = useRef(pulseSurge);
  pulseSurgeRef.current = pulseSurge;

  const surgeBpmRef = useRef(surgeBpm);
  surgeBpmRef.current = surgeBpm;

  useEffect(() => {
    const canvas = canvasRef.current;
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

    // 1. Idle P-QRS-T phosphor sweep buffer
    const SWEEP_SAMPLES = 220;
    const ecgHistory = new Float32Array(SWEEP_SAMPLES);
    let writeIndex = 0;
    let cardiacTime = 0;
    let sweepAccum = 0;

    // 2. Smooth fluid Bezier audio pulse control points (low count + heavy lerp)
    const AUDIO_POINTS = 28;
    const smoothedWave = new Float32Array(AUDIO_POINTS);
    const secondaryWave = new Float32Array(AUDIO_POINTS);
    const xs = new Float32Array(AUDIO_POINTS);
    const ysPrimary = new Float32Array(AUDIO_POINTS);
    const ysSecondary = new Float32Array(AUDIO_POINTS);
    let freqData: Uint8Array<ArrayBuffer> | null = null;

    let blend = 0; // 0 = sinus ECG, 1 = fluid audio spline
    let phaseTime = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      phaseTime += dt;

      const playing = isPlayingRef.current;
      const targetBlend = playing ? 1 : 0;
      blend += (targetBlend - blend) * Math.min(1, dt * 5);

      // Strict vertical safe zone: 28% top & bottom padding so text is never touched
      const safeTop = height * 0.29;
      const safeBottom = height * 0.71;
      const centerY = (safeTop + safeBottom) * 0.5;
      const maxAmp = (safeBottom - safeTop) * 0.46;

      const clampY = (y: number) => Math.max(safeTop, Math.min(safeBottom, y));

      // Advance idle sinus rhythm (68 BPM normal, 95–112 BPM during easter egg surge)
      const activeBpm = pulseSurgeRef.current ? surgeBpmRef.current : 68;
      cardiacTime += dt * (activeBpm / 60);
      sweepAccum += dt * (pulseSurgeRef.current ? 88 : 76);
      const steps = Math.floor(sweepAccum);
      if (steps > 0) {
        sweepAccum -= steps;
        for (let s = 0; s < steps; s++) {
          const subPhase = (cardiacTime - (steps - 1 - s) * 0.012) % 1;
          ecgHistory[writeIndex] = sampleSinusECG(
            subPhase < 0 ? subPhase + 1 : subPhase
          );
          writeIndex = (writeIndex + 1) % SWEEP_SAMPLES;
        }
      }

      // Update smoothed audio control points
      const analyser = analyserRef.current;
      if (analyser && blend > 0.01) {
        if (!freqData || freqData.length !== analyser.frequencyBinCount) {
          freqData = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(freqData);

        const lerpRate = Math.min(1, dt * 9.5);
        const lerpSlow = Math.min(1, dt * 5.5);

        for (let i = 0; i < AUDIO_POINTS; i++) {
          const t = i / (AUDIO_POINTS - 1);
          // Smooth Hanning window tapers edges cleanly to center baseline
          const envelope = Math.pow(Math.sin(Math.PI * t), 1.35);

          // Sample low-to-mid musical frequency band with gentle symmetrical mapping
          const symT = 1 - Math.abs(t * 2 - 1);
          const binIndex = Math.min(
            freqData.length - 1,
            2 + Math.floor((1 - symT) * 34)
          );
          const prevBin = Math.max(0, binIndex - 1);
          const nextBin = Math.min(freqData.length - 1, binIndex + 1);
          const rawMag =
            (freqData[prevBin] + freqData[binIndex] * 2 + freqData[nextBin]) /
            (4 * 255);

          // Fluid traveling carrier wave modulated by audio magnitude
          const carrierPrimary = Math.sin(t * Math.PI * 5.5 - phaseTime * 4.2);
          const carrierSecondary = Math.sin(
            t * Math.PI * 4.0 + phaseTime * 2.8 + 1.1
          );

          const targetPrimary =
            carrierPrimary * envelope * (0.14 + Math.pow(rawMag, 1.15) * 0.88);
          const targetSecondary =
            carrierSecondary * envelope * (0.1 + Math.pow(rawMag, 1.2) * 0.62);

          smoothedWave[i] += (targetPrimary - smoothedWave[i]) * lerpRate;
          secondaryWave[i] += (targetSecondary - secondaryWave[i]) * lerpSlow;
        }
      } else {
        const decay = Math.min(1, dt * 8);
        for (let i = 0; i < AUDIO_POINTS; i++) {
          smoothedWave[i] *= 1 - decay;
          secondaryWave[i] *= 1 - decay;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle oscilloscope grid
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      const gridStep = 22;
      for (let x = 0; x < width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Layer A: Idle Sinus Rhythm ECG (fades out cleanly as audio plays)
      if (1 - blend > 0.02) {
        const ecgAlpha = 1 - blend;
        const padX = 16;
        const usableW = Math.max(1, width - padX * 2);
        const stepX = usableW / (SWEEP_SAMPLES - 1);
        const gapWidth = 8;

        for (let i = 1; i < SWEEP_SAMPLES; i++) {
          const age = (writeIndex - 1 - i + SWEEP_SAMPLES) % SWEEP_SAMPLES;
          if (age > SWEEP_SAMPLES - gapWidth) continue;

          const x1 = padX + (i - 1) * stepX;
          const y1 = clampY(centerY - ecgHistory[i - 1] * maxAmp);
          const x2 = padX + i * stepX;
          const y2 = clampY(centerY - ecgHistory[i] * maxAmp);

          const life = 1 - age / (SWEEP_SAMPLES - gapWidth);
          const alpha = Math.pow(life, 1.5) * 0.92 * ecgAlpha;

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = pulseSurgeRef.current
            ? `rgba(255, 77, 121, ${alpha})`
            : `rgba(52, 211, 153, ${alpha})`;
          ctx.lineWidth = life > 0.85 ? 2.1 : 1.65;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        const headIdx = (writeIndex - 1 + SWEEP_SAMPLES) % SWEEP_SAMPLES;
        const headX = padX + headIdx * stepX;
        const headY = clampY(centerY - ecgHistory[headIdx] * maxAmp);

        ctx.save();
        ctx.globalAlpha = ecgAlpha;
        ctx.shadowColor = pulseSurgeRef.current
          ? 'rgba(255, 77, 121, 0.95)'
          : 'rgba(52, 211, 153, 0.95)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(headX, headY, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Layer B: Smooth Fluid Bezier Audio Pulse Ribbon (fades in cleanly while playing)
      if (blend > 0.02) {
        const padX = 18;
        const usableW = Math.max(1, width - padX * 2);

        for (let i = 0; i < AUDIO_POINTS; i++) {
          const t = i / (AUDIO_POINTS - 1);
          xs[i] = padX + t * usableW;
          ysPrimary[i] = clampY(centerY - smoothedWave[i] * maxAmp);
          ysSecondary[i] = clampY(centerY - secondaryWave[i] * maxAmp);
        }

        // Secondary ambient harmonic ribbon
        ctx.save();
        ctx.globalAlpha = blend * 0.36;
        traceSmoothSpline(ctx, xs, ysSecondary, AUDIO_POINTS);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();

        // Primary precision luminous gradient spline
        ctx.save();
        ctx.globalAlpha = blend * 0.95;
        const grad = ctx.createLinearGradient(padX, 0, width - padX, 0);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
        grad.addColorStop(0.28, 'rgba(244, 114, 182, 0.95)');
        grad.addColorStop(0.55, 'rgba(255, 77, 121, 1)');
        grad.addColorStop(0.82, 'rgba(244, 114, 182, 0.95)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.45)');

        traceSmoothSpline(ctx, xs, ysPrimary, AUDIO_POINTS);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(255, 77, 121, 0.65)';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [analyserRef]);

  return (
    <GlassCard
      variant="dark"
      allowOverflow
      onClick={onOpenQuickLab}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenQuickLab();
        }
      }}
      aria-label="打开心电速览"
      className="relative col-span-1 flex min-h-[156px] cursor-pointer flex-col justify-between p-0 md:col-span-2 md:row-span-1 md:min-h-0"
    >
      {pulseSurge && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute -top-9 right-4 z-40 rounded-2xl border border-white/95 bg-white/94 px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-[#e11d48] shadow-[0_8px_24px_rgba(225,29,72,0.2)] backdrop-blur-md"
        >
          手速不错，监测仪以为你在赶电梯
        </div>
      )}
      <div ref={containerRef} className="relative h-full w-full flex-1 overflow-hidden rounded-[inherit]">
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Top Telemetry Bar */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-3.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 backdrop-blur-md">
            <span
              className={`h-2 w-2 rounded-full ${
                isPlaying || pulseSurge
                  ? 'animate-pulse bg-[#ff4d79] shadow-[0_0_8px_#ff4d79]'
                  : 'animate-pulse bg-emerald-400 shadow-[0_0_8px_#34d399]'
              }`}
            />
            <span className="font-mono text-[11px] font-semibold tracking-wider text-white/92">
              {isPlaying
                ? 'AUDIO SYNC · LIVE'
                : pulseSurge
                  ? `PULSE SURGE · ${surgeBpm} BPM`
                  : 'SINUS RHYTHM · 68 BPM'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-white/75">
            {isPlaying ? (
              <AudioLines className="h-3.5 w-3.5 text-sky-400" strokeWidth={1.85} />
            ) : (
              <Activity className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.85} />
            )}
            <span>LEAD II</span>
          </div>
        </div>

        {/* Bottom Telemetry Footer */}
        <div className="pointer-events-none absolute right-5 bottom-3 left-5 z-10 flex items-center justify-between font-mono text-[10px] tracking-widest text-white/[0.72] uppercase">
          <span>Heart-Rate &amp; Audio Monitor</span>
          <span className="max-w-[46%] truncate text-right text-white/85">
            {isPlaying ? currentTrack.title : 'STANDBY'}
          </span>
        </div>
      </div>
    </GlassCard>
  );
}
