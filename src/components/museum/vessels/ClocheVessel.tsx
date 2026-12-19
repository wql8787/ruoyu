import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselMicroTag } from './VesselMicroTag';

interface ClocheVesselProps {
  onOpenAbout: () => void;
  isMobile?: boolean;
}

/**
 * Vessel 01 — 「若愚」日光钟罩
 * - Semicircular brushed bronze sun arc + draggable bead with smooth lerp inertia damping.
 * - Daytime: warm golden sun pearl + subtle golden-angle prismatic arc.
 * - Nighttime: smoothly transforms into a cool silver-white moon pearl; name card rests
 *   quietly in dark tone while only the dome crown catches a delicate cool lunar rim light.
 * - Window-level pointerup/pointercancel/blur safeguards prevent stuck drag states.
 */
export function ClocheVessel({ onOpenAbout, isMobile = false }: ClocheVesselProps) {
  const uid = useId().replace(/:/g, '');
  const sunGlowId = `clocheSunGlow_${uid}`;
  const rainbowArcId = `clocheRainbowArc_${uid}`;
  const { sunProgress, light, setSunTarget } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [glintX, setGlintX] = useState(50);
  const arcRef = useRef<SVGSVGElement | null>(null);
  const draggedRef = useRef(false);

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
      draggedRef.current = true;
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

  const handleContainerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    setGlintX(Math.max(15, Math.min(85, xPct)));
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
      onPointerMove={handleContainerMove}
      onClick={() => {
        if (!draggedRef.current) onOpenAbout();
        draggedRef.current = false;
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
      {/* Dynamic directional contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[1.5%] left-[12%] h-[7%] w-[82%]"
        aria-hidden="true"
      />

      {/* Inherent glass cloche WebP with night darkening & top-left glare damper */}
      <VesselBaseImage src="./assets/museum/01_cloche.webp" alt="若愚日光钟罩" />

      {/* Nighttime subtle cool lunar rim-light strictly along dome crown (outside base filter) */}
      {nf > 0.08 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[6%] left-[17%] z-20 h-[28%] w-[66%] rounded-t-full"
          style={{
            opacity: nf * 0.52,
            mixBlendMode: 'screen',
            borderTop: '1.5px solid rgba(206, 226, 255, 0.62)',
            boxShadow: 'inset 0 8px 14px -8px rgba(176, 208, 255, 0.48)',
          }}
        />
      )}

      {/* Subtle glass specular shift on hover (softened in darkroom night) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[15%] top-[12%] bottom-[16%] z-20 overflow-hidden rounded-t-full transition-opacity duration-500"
        style={{
          opacity: (hovered || dragging ? 0.5 : 0.1) * (1 - nf * 0.55),
          mixBlendMode: 'screen',
        }}
      >
        <div
          className="h-full w-1/3"
          style={{
            transform: `translateX(${(glintX - 25) * 1.4}%)`,
            background:
              nf > 0.65
                ? 'linear-gradient(105deg, transparent 0%, rgba(196,220,255,0.34) 50%, transparent 100%)'
                : 'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)',
            transition: 'transform 0.25s ease-out',
          }}
        />
      </div>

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

      {/* Subtle micro-sway hint on the lower name-card zone when hovered */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12.5%] left-[33%] z-20 h-[11%] w-[34%] rounded-xs transition-transform duration-500"
        style={{
          transform: hovered ? 'rotate(-1.2deg) translateY(-1px)' : 'rotate(0deg)',
          boxShadow:
            hovered && nf < 0.7 ? '0 0 12px rgba(255, 232, 185, 0.22)' : 'none',
        }}
      />

      {!isMobile && (
        <VesselMicroTag
          label="若愚"
          visible={hovered || dragging}
          onClick={onOpenAbout}
          positionClass="top-[18%] -left-2 -translate-x-full"
        />
      )}
    </div>
  );
}
