import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Repeat } from 'lucide-react';
import { waterBasinUrl } from '../../assets/museum';
import { museumAudio } from '../../audio/museumAudio';
import { useMuseum } from '../../context/MuseumContext';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselGrounding } from './VesselGrounding';
import { VesselMicroTag } from './VesselMicroTag';

interface WaterBasinVesselProps {
  onOpenChimes: () => void;
  isMobile?: boolean;
  tagActive?: boolean;
  onTagEnter?: () => void;
  onTagLeave?: () => void;
}

interface Ripple {
  x: number; // 0..1
  y: number; // 0..1
  r: number;
  maxR: number;
  alpha: number;
}

interface PendulumState {
  angle: number; // degrees
  vel: number; // deg/sec
  glow: number; // 0..1
}

// 8 staggered lengths with physically derived simple-pendulum frequency (omega ~ 1 / sqrt(L))
// Longer bars swing slower & heavier; shorter bars swing quicker & lighter.
const CHIME_BARS = [
  { note: 0, heightPct: 88, omega: 4.9, damping: 1.45 },
  { note: 1, heightPct: 76, omega: 5.5, damping: 1.6 },
  { note: 2, heightPct: 84, omega: 5.1, damping: 1.5 },
  { note: 3, heightPct: 68, omega: 6.0, damping: 1.75 },
  { note: 4, heightPct: 80, omega: 5.3, damping: 1.55 },
  { note: 5, heightPct: 62, omega: 6.5, damping: 1.9 },
  { note: 6, heightPct: 73, omega: 5.7, damping: 1.65 },
  { note: 7, heightPct: 58, omega: 6.9, damping: 2.05 },
] as const;

/**
 * Vessel 04 — 水波玻璃风铃钵
 * - Daytime: projects undulating golden underwater caustics onto the lower-left stone plinth
 *   shifting horizontally with -cos(sunAngle).
 * - Nighttime: golden caustics fade completely to 0; water surface shifts to tranquil cool
 *   silver-blue moonlight shimmer, and brushing chime bars spawns silver-white ripples.
 * - All 8 glass chime bars follow true length-dependent simple-pendulum damped oscillation.
 * - Sound triggers cleanly on BOTH pointerenter (sweep) AND click (never swallowed by debounce).
 */
export function WaterBasinVessel({
  onOpenChimes,
  isMobile = false,
  tagActive,
  onTagEnter,
  onTagLeave,
}: WaterBasinVesselProps) {
  const { lastMelody, recordChimeNote, light } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [replaying, setReplaying] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barElRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const replayTimersRef = useRef<number[]>([]);
  const lastHoverTriggerRef = useRef<Record<number, { ts: number; audible: boolean }>>({});
  const lastClickTriggerRef = useRef<Record<number, number>>({});

  // Light physics ref for live water canvas without recreating rAF loop
  const lightRef = useRef(light);
  lightRef.current = light;

  // Pendulum physics state for all 8 bars (driven via DOM style updates inside rAF -> 60fps zero React churn)
  const pendulumsRef = useRef<PendulumState[]>(
    CHIME_BARS.map(() => ({ angle: 0, vel: 0, glow: 0 }))
  );
  const pendRafRef = useRef<number>(0);
  const pendLastTsRef = useRef<number>(0);

  const applyBarVisual = useCallback((idx: number, state: PendulumState) => {
    const el = barElRefs.current[idx];
    if (!el) return;
    const nf = lightRef.current.nightFactor;
    const g = state.glow;
    el.style.transform = `rotate(${state.angle.toFixed(2)}deg)`;
    if (g > 0.03) {
      el.style.background =
        nf > 0.6
          ? `linear-gradient(180deg, rgba(232,244,255,${(0.45 + g * 0.45).toFixed(2)}) 0%, rgba(178,214,244,${(0.28 + g * 0.36).toFixed(2)}) 100%)`
          : `linear-gradient(180deg, rgba(255,253,242,${(0.45 + g * 0.42).toFixed(2)}) 0%, rgba(208,240,250,${(0.32 + g * 0.34).toFixed(2)}) 60%, rgba(255,232,182,${(0.22 + g * 0.34).toFixed(2)}) 100%)`;
      el.style.borderColor =
        nf > 0.6
          ? `rgba(218, 236, 255, ${(0.45 + g * 0.48).toFixed(2)})`
          : `rgba(255, 250, 232, ${(0.45 + g * 0.48).toFixed(2)})`;
      el.style.boxShadow =
        nf > 0.6
          ? `0 0 ${(11 * g).toFixed(1)}px rgba(196, 224, 255, ${(0.72 * g).toFixed(2)}), inset 1px 0 0 rgba(255,255,255,0.75)`
          : `0 0 ${(12 * g).toFixed(1)}px rgba(255, 236, 178, ${(0.78 * g).toFixed(2)}), inset 1px 0 0 rgba(255,255,255,0.85)`;
    } else {
      el.style.background =
        nf > 0.6
          ? 'linear-gradient(165deg, rgba(200,222,246,0.28) 0%, rgba(142,174,204,0.16) 58%, rgba(190,214,238,0.1) 100%)'
          : 'linear-gradient(165deg, rgba(255,255,255,0.44) 0%, rgba(214,235,242,0.28) 54%, rgba(255,255,255,0.18) 100%)';
      el.style.borderColor = nf > 0.6 ? 'rgba(186, 210, 236, 0.34)' : 'rgba(255, 255, 255, 0.42)';
      el.style.boxShadow =
        '0 2px 6px rgba(20, 32, 36, 0.14), inset 1px 0 0 rgba(255,255,255,0.52)';
    }
  }, []);

  const ensurePendulumLoop = useCallback(() => {
    if (pendRafRef.current) return;
    pendLastTsRef.current = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.035, Math.max(0.004, (now - pendLastTsRef.current) / 1000));
      pendLastTsRef.current = now;

      let anyMoving = false;
      const states = pendulumsRef.current;
      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        const bar = CHIME_BARS[i];
        // Simple pendulum damped ODE: a = -omega^2 * theta - 2 * zeta * vel
        const acc = -(bar.omega * bar.omega) * s.angle - bar.damping * s.vel;
        s.vel += acc * dt;
        s.angle += s.vel * dt;
        s.glow = Math.max(0, s.glow - dt * 1.45);

        if (Math.abs(s.angle) > 0.04 || Math.abs(s.vel) > 0.12 || s.glow > 0.01) {
          anyMoving = true;
        } else {
          s.angle = 0;
          s.vel = 0;
          s.glow = 0;
        }
        applyBarVisual(i, s);
      }

      if (anyMoving) {
        pendRafRef.current = window.requestAnimationFrame(step);
      } else {
        pendRafRef.current = 0;
      }
    };
    pendRafRef.current = window.requestAnimationFrame(step);
  }, [applyBarVisual]);

  // Refresh resting bar tint when nightFactor changes
  useEffect(() => {
    const states = pendulumsRef.current;
    for (let i = 0; i < states.length; i++) {
      applyBarVisual(i, states[i]);
    }
  }, [light.nightFactor, applyBarVisual]);

  const spawnRipple = useCallback((xNorm: number, yNorm = 0.45) => {
    ripplesRef.current.push({
      x: xNorm,
      y: yNorm,
      r: 3,
      maxR: 44 + Math.random() * 24,
      alpha: 0.76,
    });
    if (ripplesRef.current.length > 26) {
      ripplesRef.current.shift();
    }
  }, []);

  const strikeBar = useCallback(
    (index: number, source: 'hover' | 'click' | 'replay', shouldRecord = true) => {
      const now = performance.now();
      if (source === 'hover') {
        const prev = lastHoverTriggerRef.current[index];
        if (prev && now - prev.ts < 120) return;
      } else if (source === 'click') {
        const prevClick = lastClickTriggerRef.current[index] || 0;
        if (now - prevClick < 90) return;
        // Unlock AudioContext synchronously on click
        museumAudio.unlockFromGesture();
        // If hover JUST played an audible chime < 110ms ago while ctx was already running, avoid double ring
        const prevHover = lastHoverTriggerRef.current[index];
        if (prevHover && prevHover.audible && now - prevHover.ts < 110) {
          lastClickTriggerRef.current[index] = now;
          return;
        }
        lastClickTriggerRef.current[index] = now;
      }

      const audible = museumAudio.playChime(index, source === 'click' ? 0.78 : 0.72);
      if (source === 'hover') {
        lastHoverTriggerRef.current[index] = { ts: now, audible };
      }

      if (shouldRecord) recordChimeNote(index);
      spawnRipple(0.16 + (index / 7) * 0.68, 0.42 + (index % 2) * 0.12);

      // Impart realistic pendulum angular impulse (longer bar -> slightly heavier initial kick)
      const s = pendulumsRef.current[index];
      if (s) {
        const dir = index % 2 === 0 ? -1 : 1;
        const bar = CHIME_BARS[index];
        const impulse = (34 + (bar.heightPct - 58) * 0.4) * dir;
        s.vel = Math.max(-72, Math.min(72, s.vel + impulse));
        s.glow = 1;
        ensurePendulumLoop();
      }
    },
    [ensurePendulumLoop, recordChimeNote, spawnRipple]
  );

  // Water ripple & day/night caustic shimmer canvas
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
      tick += 0.024;

      const curLight = lightRef.current;
      const nf = curLight.nightFactor;
      const cs = curLight.causticStrength;

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(width * 0.5, height * 0.5, width * 0.47, height * 0.44, 0, 0, Math.PI * 2);
      ctx.clip();

      // Living water surface sheen: warm golden caustics in day, tranquil cool silver-blue shimmer at night
      if (!prefersReduced) {
        for (let i = 0; i < 3; i++) {
          const cx = width * (0.28 + i * 0.22 + Math.sin(tick + i * 1.9) * 0.04);
          const cy = height * (0.45 + Math.cos(tick * 0.8 + i) * 0.08);
          const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, width * 0.15);
          if (nf > 0.55) {
            const a = (0.14 + nf * 0.08).toFixed(3);
            grad.addColorStop(0, `rgba(188, 218, 250, ${a})`);
            grad.addColorStop(1, 'rgba(188, 218, 250, 0)');
          } else {
            const a = (0.12 + cs * 0.14).toFixed(3);
            grad.addColorStop(0, `rgba(255, 244, 210, ${a})`);
            grad.addColorStop(1, 'rgba(255, 244, 210, 0)');
          }
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }
      }

      // Expanding elliptical ripples (silvery-white luminescence at night!)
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
        ctx.strokeStyle =
          nf > 0.55
            ? `rgba(222, 238, 255, ${(rp.alpha * 0.92).toFixed(3)})`
            : `rgba(244, 252, 255, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.ellipse(rp.x * width, rp.y * height, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (rx > 8) {
          ctx.strokeStyle =
            nf > 0.55
              ? `rgba(186, 216, 252, ${(rp.alpha * 0.54).toFixed(3)})`
              : `rgba(255, 236, 186, ${(rp.alpha * 0.48).toFixed(3)})`;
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

  // Clean up all timers and pendulum rAF on unmount
  useEffect(() => {
    return () => {
      if (pendRafRef.current) {
        window.cancelAnimationFrame(pendRafRef.current);
        pendRafRef.current = 0;
      }
      replayTimersRef.current.forEach((id) => window.clearTimeout(id));
      replayTimersRef.current = [];
    };
  }, []);

  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation();
    museumAudio.unlockFromGesture();
    replayTimersRef.current.forEach((id) => window.clearTimeout(id));
    replayTimersRef.current = [];
    const sequence = lastMelody.length > 0 ? lastMelody : [0, 2, 4, 5, 7];
    setReplaying(true);
    sequence.forEach((note, idx) => {
      const tid = window.setTimeout(() => {
        strikeBar(note, 'replay', false);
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
    museumAudio.unlockFromGesture();
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
    const yNorm = Math.max(0.2, Math.min(0.8, (e.clientY - rect.top) / rect.height));
    spawnRipple(xNorm, yNorm);
    const note = Math.floor(xNorm * 8);
    museumAudio.playChime(note, 0.56);
    recordChimeNote(note);
  };

  const nf = light.nightFactor;

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      data-vessel="water-basin"
      data-caustic-strength={light.causticStrength.toFixed(3)}
    >
      {/* Daytime golden underwater caustic light pool projected onto front stone plinth (fades strictly to 0 at night) */}
      {light.causticStrength > 0.02 && (
        <div
          aria-hidden="true"
          data-testid="water-caustic-pool"
          className="pointer-events-none absolute -bottom-[8%] left-[10%] z-0 h-[16%] w-[82%] rounded-full transition-all duration-500"
          style={{
            opacity: light.causticStrength * 0.92,
            transform: `translateX(${light.causticShiftPct.toFixed(1)}%)`,
            mixBlendMode: 'screen',
            background:
              'radial-gradient(ellipse 66% 58% at 46% 50%, rgba(255, 226, 146, 0.54) 0%, rgba(255, 210, 124, 0.24) 44%, rgba(196, 234, 244, 0.12) 68%, transparent 86%)',
            filter: 'blur(9px)',
          }}
        />
      )}

      {/* Nighttime tranquil cool silver-blue lunar water reflection below rim */}
      {nf > 0.15 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[5%] left-[16%] z-0 h-[11%] w-[68%] rounded-full transition-opacity duration-500"
          style={{
            opacity: nf * 0.34,
            mixBlendMode: 'screen',
            background:
              'radial-gradient(ellipse at center, rgba(168, 206, 246, 0.42) 0%, transparent 76%)',
            filter: 'blur(10px)',
          }}
        />
      )}

      {/* 3-layer physical grounding shadow (cool-blue water shadow + golden caustic spots) + clipped white stone micro-reflection */}
      <VesselGrounding
        src={waterBasinUrl}
        surface="stone"
        material="water-glass"
        footprintLeftPct={25}
        footprintWidthPct={50}
        reflectionClipHeightPct={9.5}
        reflectionScaleY={0.36}
        isMobile={isMobile}
      />

      {/* Inherent water basin WebP with subtle warm-white stone bounce on lower rim */}
      <VesselBaseImage src={waterBasinUrl} alt="浅水玻璃风铃钵" stoneBounceOpacity={0.32} />

      {/* 8 suspended frosted-glass chime bars with true length-dependent pendulum physics */}
      <div
        className="absolute top-[5.2%] left-[16%] z-20 flex h-[39%] w-[68%] items-start justify-between px-[3%]"
        role="group"
        aria-label="八音玻璃风铃条，光标或手指划过可发声"
      >
        {CHIME_BARS.map((bar, idx) => (
          <button
            key={bar.note}
            type="button"
            onPointerDown={() => museumAudio.unlockFromGesture()}
            onPointerEnter={() => strikeBar(idx, 'hover')}
            onClick={(e) => {
              e.stopPropagation();
              strikeBar(idx, 'click');
            }}
            aria-label={`第 ${idx + 1} 根玻璃音条`}
            data-chime-bar={idx}
            className="relative flex h-full w-[9.5%] cursor-pointer flex-col items-center focus:outline-none"
          >
            {/* Hairline suspension thread */}
            <span
              aria-hidden="true"
              className="block w-[1px] shrink-0"
              style={{
                height: '14%',
                backgroundColor:
                  nf > 0.6 ? 'rgba(176, 198, 224, 0.54)' : 'rgba(212, 188, 140, 0.72)',
              }}
            />
            {/* Frosted crystal glass bar with live pendulum transform */}
            <span
              ref={(el) => {
                barElRefs.current[idx] = el;
              }}
              aria-hidden="true"
              className="relative block w-[74%] origin-top rounded-[4px] border will-change-transform"
              style={{
                height: `${bar.heightPct * 0.8}%`,
                background:
                  nf > 0.6
                    ? 'linear-gradient(165deg, rgba(200,222,246,0.28) 0%, rgba(142,174,204,0.16) 58%, rgba(190,214,238,0.1) 100%)'
                    : 'linear-gradient(165deg, rgba(255,255,255,0.44) 0%, rgba(214,235,242,0.28) 54%, rgba(255,255,255,0.18) 100%)',
                borderColor:
                  nf > 0.6 ? 'rgba(186, 210, 236, 0.34)' : 'rgba(255, 255, 255, 0.42)',
                boxShadow:
                  '0 2px 6px rgba(20, 32, 36, 0.14), inset 1px 0 0 rgba(255,255,255,0.52)',
                backdropFilter: 'blur(2.5px)',
              }}
            />
          </button>
        ))}
      </div>

      {/* Interactive water surface ripple overlay (emissive screen blend so ripples shine softly at night) */}
      <div
        onClick={handleWaterClick}
        className="absolute top-[43%] left-[5%] z-20 h-[36%] w-[90%] cursor-pointer rounded-[50%]"
        style={{ mixBlendMode: 'screen' }}
        aria-label="轻点水面荡开涟漪"
      >
        <canvas ref={canvasRef} className="pointer-events-none h-full w-full" />
      </div>

      {/* Subtle tiny Repeat dot */}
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
          visible={Boolean(tagActive ?? hovered)}
          side="left"
          onClick={onOpenChimes}
          onPointerEnter={onTagEnter}
          onPointerLeave={onTagLeave}
          testId="micro-tag-water-basin"
          positionClass="top-[12%] -left-1 -translate-x-full"
        />
      )}
    </div>
  );
}
