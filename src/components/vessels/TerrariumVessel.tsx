import React, { useEffect, useRef, useState } from 'react';
import { terrariumUrl } from '../../assets/museum';
import { museumAudio } from '../../audio/museumAudio';
import { useMuseum } from '../../context/MuseumContext';
import { SproutSvg } from '../hall/SproutSvg';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselGrounding } from './VesselGrounding';
import { VesselMicroTag } from './VesselMicroTag';

interface TerrariumVesselProps {
  onOpenNotes: () => void;
  isMobile?: boolean;
  tagActive?: boolean;
  onTagEnter?: () => void;
  onTagLeave?: () => void;
}

const MIST_OFFSETS = [
  { left: '30%', delay: '0ms', size: 3.5 },
  { left: '42%', delay: '65ms', size: 2.8 },
  { left: '51%', delay: '30ms', size: 4.0 },
  { left: '60%', delay: '95ms', size: 3.0 },
  { left: '68%', delay: '45ms', size: 2.6 },
  { left: '37%', delay: '120ms', size: 2.5 },
  { left: '55%', delay: '140ms', size: 3.2 },
];

// Delicate nocturnal moonlight condensation dewdrop glints on inner glass wall
const NIGHT_DEWDROPS = [
  { left: '25%', top: '31%', size: 2.1, opacity: 0.72 },
  { left: '28%', top: '43%', size: 1.6, opacity: 0.56 },
  { left: '72%', top: '28%', size: 2.2, opacity: 0.76 },
  { left: '75%', top: '39%', size: 1.7, opacity: 0.6 },
  { left: '67%', top: '49%', size: 1.5, opacity: 0.52 },
  { left: '34%', top: '53%', size: 1.5, opacity: 0.48 },
] as const;

/**
 * Vessel 07 — 生态嫩芽罐
 * - Daytime phototropism: base lean follows sunAngle + hover gently tracks cursor.
 * - Nighttime nyctinasty: leaves slowly droop & fold into calm sleep posture, soil/moss
 *   cool & darken naturally, and faint silver-white moonlight dewdrops glint on the glass wall.
 * - Hovering or tapping to mist gently wakes & unfolds the sprout briefly before relaxing back.
 * - Rapid mist taps reset cleanly without accumulating DOM nodes or timers.
 */
export function TerrariumVessel({
  onOpenNotes,
  isMobile = false,
  tagActive,
  onTagEnter,
  onTagLeave,
}: TerrariumVesselProps) {
  const { sproutStage, waterSprout, light } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [hoverBendDeg, setHoverBendDeg] = useState(0);
  const [mistKey, setMistKey] = useState(0);
  const [misted, setMisted] = useState(false);
  const [awakeBoost, setAwakeBoost] = useState(false);
  const mistTimerRef = useRef<number | null>(null);
  const wakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (mistTimerRef.current !== null) window.clearTimeout(mistTimerRef.current);
      if (wakeTimerRef.current !== null) window.clearTimeout(wakeTimerRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    setHoverBendDeg(Math.max(-9.5, Math.min(9.5, nx * 9)));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setHoverBendDeg(0);
  };

  const handleMistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    museumAudio.unlockFromGesture();
    waterSprout();
    setMistKey((k) => k + 1);
    setMisted(true);
    setAwakeBoost(true);

    if (mistTimerRef.current !== null) window.clearTimeout(mistTimerRef.current);
    mistTimerRef.current = window.setTimeout(() => {
      setMisted(false);
      mistTimerRef.current = null;
    }, 1050);

    if (wakeTimerRef.current !== null) window.clearTimeout(wakeTimerRef.current);
    wakeTimerRef.current = window.setTimeout(() => {
      setAwakeBoost(false);
      wakeTimerRef.current = null;
    }, 2400);
  };

  const nf = light.nightFactor;
  // Combine daytime phototropic sun lean + cursor hover lean
  const totalBendDeg = Math.max(-13, Math.min(13, light.sproutSunBendDeg + hoverBendDeg));
  // Nyctinasty: sleeping at night, gently lifts/wakes when hovered or misted
  const wakeReduction = awakeBoost ? 0.86 : hovered ? 0.58 : 0;
  const effectiveSleepFactor = Math.max(0, light.sproutSleepFactor * (1 - wakeReduction));

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleMistClick}
      role="button"
      tabIndex={0}
      aria-label="生态苔藓嫩芽罐：轻点洒水雾，点击慢写进入生长日志"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleMistClick(e as unknown as React.MouseEvent);
        }
      }}
      data-vessel="terrarium"
      data-sprout-stage={sproutStage}
      data-sprout-sleep={effectiveSleepFactor.toFixed(2)}
    >
      {/* 3-layer physical grounding shadow + clipped smoked acrylic plinth micro-frosted reflection */}
      <VesselGrounding
        src={terrariumUrl}
        surface="acrylic"
        material="terrarium-glass"
        contactLeftPct={10.5}
        contactWidthPct={79.0}
        arcRisePct={4.6}
        frontShelfClearPct={2.25}
        reflectionScaleY={0.38}
        isMobile={isMobile}
      />

      {/* Inherent terrarium glass jar WebP */}
      <VesselBaseImage
        src={terrariumUrl}
        alt="生态苔藓嫩芽罐"
        extraFilter={misted ? 'brightness(1.07) saturate(1.1)' : undefined}
      />

      {/* Living SVG sprout with daytime phototropism & nighttime nyctinasty sleep posture */}
      <div className="pointer-events-none absolute top-[17%] left-[25%] z-20 h-[50%] w-[50%]">
        <SproutSvg
          stage={sproutStage}
          bendDeg={totalBendDeg}
          sleepFactor={effectiveSleepFactor}
          nightFactor={nf}
          misted={misted}
          className="h-full w-full"
        />
      </div>

      {/* Nighttime cool silver-white moonlight dewdrops glinting on inner glass wall (outside base filter) */}
      {nf > 0.22 && (
        <div
          aria-hidden="true"
          data-testid="terrarium-night-dewdrops"
          className="pointer-events-none absolute inset-0 z-[22] transition-opacity duration-700"
          style={{
            opacity: Math.min(1, (nf - 0.2) / 0.65),
            mixBlendMode: 'screen',
          }}
        >
          {NIGHT_DEWDROPS.map((d, idx) => (
            <span
              key={idx}
              className="absolute rounded-full"
              style={{
                left: d.left,
                top: d.top,
                width: `${d.size}px`,
                height: `${d.size * 1.25}px`,
                background:
                  'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.96) 0%, rgba(196,226,255,0.72) 55%, transparent 100%)',
                boxShadow: '0 0 4px rgba(186, 220, 255, 0.7)',
                opacity: misted ? Math.min(1, d.opacity + 0.22) : d.opacity,
              }}
            />
          ))}
        </div>
      )}

      {/* Falling fine mist droplets when watered */}
      {mistKey > 0 && (
        <div
          key={mistKey}
          data-testid="terrarium-mist"
          aria-hidden="true"
          className="pointer-events-none absolute top-[14%] left-[18%] z-25 h-[52%] w-[64%] overflow-hidden"
        >
          {MIST_OFFSETS.map((d, i) => (
            <span
              key={i}
              className="mist-drop absolute top-0 rounded-full bg-[#e9f8ff]/90 shadow-[0_0_5px_rgba(220,248,255,0.85)]"
              style={{
                left: d.left,
                width: `${d.size}px`,
                height: `${d.size * 1.45}px`,
                animationDelay: d.delay,
              }}
            />
          ))}
        </div>
      )}

      {!isMobile && (
        <VesselMicroTag
          label="慢写"
          visible={Boolean(tagActive ?? hovered) || misted}
          side="left"
          onClick={onOpenNotes}
          onPointerEnter={onTagEnter}
          onPointerLeave={onTagLeave}
          testId="micro-tag-terrarium"
          positionClass="top-[14%] -left-2 -translate-x-full"
        />
      )}
    </div>
  );
}
