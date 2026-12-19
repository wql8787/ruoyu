import React, { useState } from 'react';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselMicroTag } from './VesselMicroTag';

interface PrismVesselProps {
  onOpenGallery: () => void;
  isMobile?: boolean;
}

/**
 * Vessel 03 — 光学棱镜方砖
 * - Casts a feathered translucent rainbow dispersion beam onto the lower-right wall.
 * - Hover triggers gentle 3D micro-tilt and sweeps/widens the spectral dispersion.
 */
export function PrismVessel({ onOpenGallery, isMobile = false }: PrismVesselProps) {
  const { sunProgress } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sweep: 0 });

  // Rainbow intensity responds to sunProgress (strongest in morning/golden afternoon, softer at night)
  const sunFactor =
    sunProgress < 0.72
      ? 0.72 + Math.sin(sunProgress * Math.PI) * 0.35
      : Math.max(0.22, 0.72 - (sunProgress - 0.72) * 1.9);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setTilt({
      rx: -ny * 4.2,
      ry: nx * 5.2,
      sweep: nx * 12,
    });
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, sweep: 0 });
  };

  return (
    <div
      className="group relative w-full select-none"
      style={{ perspective: '700px' }}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onOpenGallery}
      role="button"
      tabIndex={0}
      aria-label="光学棱镜方砖：悬停折射彩虹光谱，点击进入光与色画廊"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenGallery();
        }
      }}
      data-vessel="prism"
    >
      {/* Realistic feathered translucent rainbow dispersion cast toward lower-right wall (softly visible at rest, widens on hover) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[45%] left-[55%] z-0 origin-top-left transition-all duration-500 ease-out"
        style={{
          width: hovered ? '240%' : '205%',
          height: hovered ? '88%' : '68%',
          transform: `rotate(${24 + tilt.sweep * 0.45}deg) skewX(${hovered ? -12 : -6}deg)`,
          opacity: (hovered ? 0.98 : 0.8) * sunFactor,
          mixBlendMode: 'screen',
          filter: 'blur(12px)',
          background:
            'linear-gradient(108deg, rgba(255,255,255,0.28) 0%, rgba(255,118,118,0.4) 18%, rgba(255,208,104,0.4) 34%, rgba(134,239,172,0.36) 50%, rgba(125,211,252,0.4) 64%, rgba(192,132,252,0.28) 76%, transparent 92%)',
          maskImage: 'linear-gradient(90deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.8) 58%, transparent 96%)',
          WebkitMaskImage:
            'linear-gradient(90deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.8) 58%, transparent 96%)',
          clipPath: 'polygon(0% 18%, 100% 0%, 100% 100%, 0% 48%)',
        }}
      />

      {/* Elliptical contact shadow under brass foot */}
      <div
        className="vessel-contact-shadow absolute -bottom-[2%] left-[34%] h-[6%] w-[36%]"
        aria-hidden="true"
      />

      {/* Prism glass block with gentle 3D micro-tilt */}
      <div
        className="relative z-10 transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
        }}
      >
        <img
          src="./assets/museum/03_prism.webp"
          alt="光学棱镜方砖"
          draggable={false}
          className="pointer-events-none block h-auto w-full"
        />
      </div>

      {!isMobile && (
        <VesselMicroTag
          label="画廊"
          visible={hovered}
          onClick={onOpenGallery}
          positionClass="top-[14%] -right-2 translate-x-full"
        />
      )}
    </div>
  );
}
