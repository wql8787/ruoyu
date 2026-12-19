import React, { useId, useRef, useState } from 'react';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselMicroTag } from './VesselMicroTag';

interface ClocheVesselProps {
  onOpenAbout: () => void;
  isMobile?: boolean;
}

/**
 * Vessel 01 — 「若愚」日光钟罩
 * - Semicircular fine brass sun arc + draggable glowing sun bead inside the dome.
 * - Dragging updates global --sun-progress & sunbeam angle in real time.
 * - Faint prismatic rainbow arc appears at golden afternoon angles.
 */
export function ClocheVessel({ onOpenAbout, isMobile = false }: ClocheVesselProps) {
  const uid = useId().replace(/:/g, '');
  const sunGlowId = `clocheSunGlow_${uid}`;
  const rainbowArcId = `clocheRainbowArc_${uid}`;
  const { sunProgress, setSunProgress } = useMuseum();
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

  // Rainbow refraction strength peaks near golden angle (~0.45..0.64)
  const goldenDist = Math.abs(sunProgress - 0.54);
  const rainbowOpacity = Math.max(0, 1 - goldenDist / 0.19) * 0.62;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = arcRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * 200;
    const relY = ((clientY - rect.top) / rect.height) * 140;
    const dx = relX - cx;
    const dy = Math.max(2, cy - relY);
    const theta = Math.atan2(dy, dx); // 0 (right) .. PI (left)
    const nextProgress = 1 - Math.max(0.06, Math.min(Math.PI - 0.06, theta)) / Math.PI;
    setSunProgress(nextProgress);
  };

  const handleBeadPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    draggedRef.current = false;
    setDragging(true);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handleBeadPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    e.stopPropagation();
    draggedRef.current = true;
    updateFromPointer(e.clientX, e.clientY);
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
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    setGlintX(Math.max(15, Math.min(85, xPct)));
  };

  // Bead warm glow tone shifts with time of day — richer presence against clear glass
  const beadCore =
    sunProgress < 0.34 ? '#ffe9b2' : sunProgress < 0.72 ? '#ffcb62' : '#d2e4ff';
  const beadHalo =
    sunProgress < 0.34
      ? 'rgba(246, 198, 122, 0.88)'
      : sunProgress < 0.72
        ? 'rgba(242, 168, 54, 0.92)'
        : 'rgba(136, 186, 255, 0.84)';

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
    >
      {/* Elliptical contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[1.5%] left-[12%] h-[7%] w-[82%]"
        aria-hidden="true"
      />

      {/* Cloche base transparent asset */}
      <img
        src="./assets/museum/01_cloche.webp"
        alt="若愚日光钟罩"
        draggable={false}
        className="pointer-events-none relative z-10 block w-full h-auto"
      />

      {/* Subtle glass specular shift on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[15%] top-[12%] bottom-[16%] z-20 overflow-hidden rounded-t-full transition-opacity duration-500"
        style={{ opacity: hovered || dragging ? 0.55 : 0.12 }}
      >
        <div
          className="h-full w-1/3"
          style={{
            transform: `translateX(${(glintX - 25) * 1.4}%)`,
            background:
              'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)',
            transition: 'transform 0.25s ease-out',
          }}
        />
      </div>

      {/* Interactive brass sun arc & draggable glowing sun bead inside the dome */}
      <svg
        ref={arcRef}
        viewBox="0 0 200 140"
        className="absolute top-[22%] left-[11%] z-20 w-[78%] overflow-visible"
        aria-hidden="false"
      >
        <defs>
          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={beadCore} stopOpacity="1" />
            <stop offset="42%" stopColor={beadHalo} stopOpacity="0.65" />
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

        {/* Faint golden-angle rainbow refraction inside glass dome */}
        {rainbowOpacity > 0.02 && (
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

        {/* Brushed antique bronze semicircular scale arc (clear presence against bright glass) */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(136, 98, 42, 0.88)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(222, 186, 114, 0.68)"
          strokeWidth="0.9"
          strokeDasharray="3 3.5"
        />
        {/* Subtle bronze arc end-cap pins */}
        <circle cx={cx - r} cy={cy} r="2.2" fill="rgba(140, 102, 46, 0.9)" />
        <circle cx={cx + r} cy={cy} r="2.2" fill="rgba(140, 102, 46, 0.9)" />

        {/* Crisp brushed bronze tick marks (morning / noon / dusk) */}
        {[0.15, 0.32, 0.5, 0.68, 0.85].map((t) => {
          const a = Math.PI * (1 - t);
          const inner = t === 0.5 ? 5.2 : 4.0;
          const outer = t === 0.5 ? 5.2 : 4.0;
          const x1 = cx + (r - inner) * Math.cos(a);
          const y1 = cy - (r - inner) * Math.sin(a);
          const x2 = cx + (r + outer) * Math.cos(a);
          const y2 = cy - (r + outer) * Math.sin(a);
          return (
            <line
              key={t}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgba(130, 92, 38, 0.92)"
              strokeWidth={t === 0.5 ? '2.0' : '1.4'}
              strokeLinecap="round"
            />
          );
        })}

        {/* Draggable glowing sun bead with richer golden core & soft halo */}
        <g
          transform={`translate(${beadX.toFixed(2)}, ${beadY.toFixed(2)})`}
          onPointerDown={handleBeadPointerDown}
          onPointerMove={handleBeadPointerMove}
          onPointerUp={handleBeadPointerUp}
          onPointerCancel={handleBeadPointerUp}
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab active:cursor-grabbing"
          data-testid="sun-bead"
        >
          {/* Generous invisible hit circle for easy drag */}
          <circle r="20" fill="transparent" />
          {/* Warm luminous outer halo */}
          <circle r={dragging ? '20' : '16.5'} fill={`url(#${sunGlowId})`} />
          {/* Brushed bronze bezel + warm sun pearl */}
          <circle
            r="6.6"
            fill={beadCore}
            stroke="rgba(142, 96, 32, 0.95)"
            strokeWidth="1.5"
          />
          <circle r="3.4" fill="#fff7dd" opacity="0.88" />
          <circle cx="-2.0" cy="-2.0" r="1.6" fill="#ffffff" opacity="0.95" />
        </g>
      </svg>

      {/* Subtle micro-sway hint on the lower name-card zone when hovered */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12.5%] left-[33%] z-20 h-[11%] w-[34%] rounded-xs transition-transform duration-500"
        style={{
          transform: hovered ? 'rotate(-1.2deg) translateY(-1px)' : 'rotate(0deg)',
          boxShadow: hovered ? '0 0 12px rgba(255, 232, 185, 0.25)' : 'none',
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
