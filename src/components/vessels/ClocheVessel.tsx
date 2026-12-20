import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { clocheUrl } from '../../assets/museum';
import { useMuseum } from '../../context/MuseumContext';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselGrounding } from './VesselGrounding';
import { VesselMicroTag } from './VesselMicroTag';

interface ClocheVesselProps {
  onOpenAbout: () => void;
  isMobile?: boolean;
  tagActive?: boolean;
  onTagEnter?: () => void;
  onTagLeave?: () => void;
}

/**
 * Vessel 01 — 「若愚」日光钟罩
 * - Semicircular brushed bronze sun arc + draggable bead with smooth lerp inertia damping.
 * - Daytime: warm golden sun pearl + subtle golden-angle prismatic arc.
 * - Nighttime: smoothly transforms into a cool silver-white moon pearl; name card rests
 *   quietly in dark tone while only the dome crown catches a delicate cool lunar rim light.
 * - Window-level pointerup/pointercancel/blur safeguards prevent stuck drag states.
 */
export function ClocheVessel({
  onOpenAbout,
  isMobile = false,
  tagActive,
  onTagEnter,
  onTagLeave,
}: ClocheVesselProps) {
  const uid = useId().replace(/:/g, '');
  const sunGlowId = `clocheSunGlow_${uid}`;
  const rainbowArcId = `clocheRainbowArc_${uid}`;
  const { sunProgress, light, setSunTarget } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const arcRef = useRef<SVGSVGElement | null>(null);
  const draggedRef = useRef(false);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);

  // Map sunProgress (0..1) to angle along semicircle: PI (left) -> 0 (right)
  const angle = Math.PI * (1 - sunProgress);
  const cx = 100;
  const cy = 112;
  const r = 64;
  const beadX = cx + r * Math.cos(angle);
  const beadY = cy - r * Math.sin(angle);

  // Prismatic refraction inside dome only appears when direct sunlight is strong around golden angle
  const goldenDist = Math.abs(sunProgress - 0.5);
  const rainbowOpacity =
    light.directSunStrength > 0.05
      ? Math.max(0, 1 - goldenDist / 0.22) * 0.56 * light.directSunStrength
      : 0;

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = arcRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const relX = ((clientX - rect.left) / rect.width) * 200;
      const relY = ((clientY - rect.top) / rect.height) * 140;
      const dx = relX - cx;
      const dy = Math.max(2, cy - relY);
      const theta = Math.atan2(dy, dx); // 0 (right) .. PI (left)
      const nextProgress = 1 - Math.max(0.04, Math.min(Math.PI - 0.04, theta)) / Math.PI;
      // Uses smooth lerp inertia target instead of harsh snap
      setSunTarget(nextProgress);
    },
    [setSunTarget]
  );

  // Window-level pointer safeguards so dragging outside viewport/element never gets stuck
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      if (downPosRef.current) {
        const dist = Math.hypot(
          e.clientX - downPosRef.current.x,
          e.clientY - downPosRef.current.y
        );
        if (dist >= 5) draggedRef.current = true;
      } else {
        draggedRef.current = true;
      }
      updateFromPointer(e.clientX, e.clientY);
    };
    const onEnd = () => {
      setDragging(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('blur', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('blur', onEnd);
    };
  }, [dragging, updateFromPointer]);

  const handleBeadPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    draggedRef.current = false;
    downPosRef.current = { x: e.clientX, y: e.clientY };
    setDragging(true);
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      // Window listeners act as fallback
    }
  };

  const handleBeadPointerUp = (e: React.PointerEvent) => {
    if (!dragging) return;
    e.stopPropagation();
    setDragging(false);
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  // Smooth sun-to-moon bead transformation
  const nf = light.nightFactor;
  const df = light.duskFactor;
  const beadCore =
    nf > 0.65
      ? '#eaf3ff'
      : df > 0.35
        ? '#ffae66'
        : sunProgress < 0.28
          ? '#ffebb8'
          : '#ffcb62';
  const beadInner = nf > 0.65 ? '#ffffff' : '#fff7dd';
  const beadHalo =
    nf > 0.65
      ? 'rgba(182, 212, 255, 0.78)'
      : df > 0.35
        ? 'rgba(248, 134, 68, 0.86)'
        : sunProgress < 0.28
          ? 'rgba(248, 204, 132, 0.84)'
          : 'rgba(242, 168, 54, 0.9)';
  const bezelStroke = nf > 0.65 ? 'rgba(154, 178, 212, 0.85)' : 'rgba(142, 96, 32, 0.92)';
  const arcStrokePrimary =
    nf > 0.65 ? 'rgba(148, 164, 190, 0.56)' : 'rgba(136, 98, 42, 0.86)';
  const arcStrokeDash =
    nf > 0.65 ? 'rgba(202, 218, 242, 0.42)' : 'rgba(222, 186, 114, 0.66)';

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={(e) => {
        draggedRef.current = false;
        downPosRef.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        const dist = downPosRef.current
          ? Math.hypot(e.clientX - downPosRef.current.x, e.clientY - downPosRef.current.y)
          : 0;
        if (!draggedRef.current && dist < 5) onOpenAbout();
        draggedRef.current = false;
        downPosRef.current = null;
      }}
      role="button"
      tabIndex={0}
      aria-label="若愚日光钟罩：拖拽太阳珠调节光温，点击打开馆藏名片"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenAbout();
        }
      }}
      data-vessel="cloche"
      data-dragging={dragging ? 'true' : 'false'}
      data-celestial={nf > 0.65 ? 'moon' : 'sun'}
    >
      {/* 3-layer physical grounding shadow + clipped walnut top micro-reflection */}
      <VesselGrounding
        src={clocheUrl}
        surface="walnut"
        material="wood"
        contactLeftPct={1.2}
        contactWidthPct={97.6}
        arcRisePct={3.4}
        frontShelfClearPct={0.85}
        reflectionScaleY={0.34}
        isMobile={isMobile}
      />

      {/* Inherent glass cloche WebP with night darkening & top-left glare damper */}
      <VesselBaseImage src={clocheUrl} alt="若愚日光钟罩" />

      {/* Nighttime subtle cool lunar rim-light strictly silhouette-masked to dome crown */}
      {nf > 0.08 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-500"
          style={{
            opacity: nf * 0.48,
            mixBlendMode: 'screen',
            background:
              'radial-gradient(ellipse 56% 24% at 50% 18%, rgba(206, 226, 255, 0.56) 0%, rgba(176, 208, 255, 0.16) 58%, transparent 88%)',
            maskImage: `url("${clocheUrl}")`,
            maskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskImage: `url("${clocheUrl}")`,
            WebkitMaskSize: '100% 100%',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      )}

      {/* Restrained silhouette-masked ambient glass sheen on hover (zero rectangular sweep bar) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-500 ease-out"
        style={{
          opacity: hovered || dragging ? 0.16 * (1 - nf * 0.55) : 0,
          mixBlendMode: 'screen',
          background:
            nf > 0.65
              ? 'radial-gradient(ellipse 64% 56% at 44% 38%, rgba(208, 228, 255, 0.72) 0%, rgba(186, 212, 248, 0.22) 52%, transparent 86%)'
              : 'radial-gradient(ellipse 64% 56% at 44% 38%, rgba(255, 252, 242, 0.76) 0%, rgba(255, 244, 218, 0.22) 52%, transparent 86%)',
          maskImage: `url("${clocheUrl}")`,
          maskSize: '100% 100%',
          maskRepeat: 'no-repeat',
          WebkitMaskImage: `url("${clocheUrl}")`,
          WebkitMaskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
        }}
      />

      {/* Emissive layer (outside base filter): Bronze sun/moon arc & draggable celestial pearl */}
      <svg
        ref={arcRef}
        viewBox="0 0 200 140"
        className="absolute top-[22%] left-[11%] z-20 w-[78%] overflow-visible"
        aria-hidden="false"
      >
        <defs>
          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={beadCore} stopOpacity="1" />
            <stop offset="44%" stopColor={beadHalo} stopOpacity="0.68" />
            <stop offset="100%" stopColor={beadHalo} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={rainbowArcId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fca5a5" stopOpacity="0" />
            <stop offset="28%" stopColor="#fde68a" stopOpacity="0.6" />
            <stop offset="52%" stopColor="#86efac" stopOpacity="0.45" />
            <stop offset="76%" stopColor="#93c5fd" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Faint golden-angle rainbow refraction inside glass dome (strictly daytime) */}
        {rainbowOpacity > 0.015 && (
          <path
            d="M 28 112 A 72 72 0 0 1 172 112"
            fill="none"
            stroke={`url(#${rainbowArcId})`}
            strokeWidth="4.5"
            strokeLinecap="round"
            style={{
              opacity: rainbowOpacity,
              filter: 'blur(2.5px)',
              mixBlendMode: 'screen',
            }}
          />
        )}

        {/* Brushed antique bronze semicircular scale arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={arcStrokePrimary}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={arcStrokeDash}
          strokeWidth="0.9"
          strokeDasharray="3 3.5"
        />
        <circle cx={cx - r} cy={cy} r="2.1" fill={arcStrokePrimary} />
        <circle cx={cx + r} cy={cy} r="2.1" fill={arcStrokePrimary} />

        {/* Scale tick marks */}
        {[0.15, 0.32, 0.5, 0.68, 0.85].map((t) => {
          const a = Math.PI * (1 - t);
          const span = t === 0.5 ? 5.0 : 3.8;
          const x1 = cx + (r - span) * Math.cos(a);
          const y1 = cy - (r - span) * Math.sin(a);
          const x2 = cx + (r + span) * Math.cos(a);
          const y2 = cy - (r + span) * Math.sin(a);
          return (
            <line
              key={t}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={arcStrokePrimary}
              strokeWidth={t === 0.5 ? '1.9' : '1.3'}
              strokeLinecap="round"
            />
          );
        })}

        {/* Draggable glowing Sun / Silver Moon bead */}
        <g
          transform={`translate(${beadX.toFixed(2)}, ${beadY.toFixed(2)})`}
          onPointerDown={handleBeadPointerDown}
          onPointerUp={handleBeadPointerUp}
          onPointerCancel={handleBeadPointerUp}
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab active:cursor-grabbing"
          data-testid="sun-bead"
        >
          {/* Generous invisible hit circle for easy drag */}
          <circle r="21" fill="transparent" />
          {/* Luminous outer halo */}
          <circle
            r={dragging ? '21' : nf > 0.65 ? '18.5' : '16.5'}
            fill={`url(#${sunGlowId})`}
            style={{ mixBlendMode: 'screen' }}
          />
          {/* Pearl body */}
          <circle r="6.5" fill={beadCore} stroke={bezelStroke} strokeWidth="1.4" />
          {/* Subtle cool crescent shadow at night for refined lunar texture */}
          {nf > 0.55 && (
            <circle
              cx="2.2"
              cy="-0.8"
              r="4.2"
              fill="rgba(72, 102, 148, 0.32)"
              opacity={nf * 0.9}
            />
          )}
          <circle r="3.2" fill={beadInner} opacity="0.9" />
          <circle cx="-2.0" cy="-2.0" r="1.5" fill="#ffffff" opacity="0.96" />
        </g>
      </svg>

      {!isMobile && (
        <VesselMicroTag
          label="若愚"
          visible={Boolean(tagActive ?? hovered) || dragging}
          side="left"
          onClick={onOpenAbout}
          onPointerEnter={onTagEnter}
          onPointerLeave={onTagLeave}
          testId="micro-tag-cloche"
          positionClass="top-[18%] -left-2 -translate-x-full"
        />
      )}
    </div>
  );
}
