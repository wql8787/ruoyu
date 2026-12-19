import React, { useState } from 'react';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselMicroTag } from './VesselMicroTag';

interface PrismVesselProps {
  onOpenGallery: () => void;
  isMobile?: boolean;
}

/**
 * Vessel 03 — 光学棱镜方砖（严格遵守光学规律）
 * - Daytime / Dusk: casts rainbow dispersion ONLY when directSunStrength > 0.05;
 *   emission angle, beam length, width, and dusk hue-shift continuously respond to sunProgress
 *   plus hover 3D micro-tilt sweeping.
 * - Nighttime: outer rainbow beam strictly extinguishes to 0 (no sunlight => zero dispersion!).
 *   The glass block settles into cool twilight glass while its left facet catches subtle
 *   warm-amber bounce light from neighboring 02_amber_ecg, and its upper-right ridge catches
 *   a hairline cool silver-moon highlight.
 */
export function PrismVessel({ onOpenGallery, isMobile = false }: PrismVesselProps) {
  const { light } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sweep: 0 });

  const { prism, directSunStrength, nightFactor } = light;
  const hasDirectSun = directSunStrength > 0.05 && prism.beamOpacity > 0.005;
  const effectiveBeamOpacity = hasDirectSun
    ? Math.min(1, prism.beamOpacity * (hovered ? 1.14 : 0.92))
    : 0;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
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

  const beamWidthPct = Math.round((hovered ? 245 : 210) * prism.lengthScale);
  const beamHeightPct = Math.round((hovered ? 86 : 66) * prism.widthScale);
  const beamRotateDeg = prism.beamAngleDeg + tilt.sweep * 0.48;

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
      aria-label="光学棱镜方砖：白天折射彩虹光谱，点击进入光与色画廊"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenGallery();
        }
      }}
      data-vessel="prism"
      data-prism-beam-opacity={effectiveBeamOpacity.toFixed(4)}
      data-direct-sun={directSunStrength.toFixed(4)}
    >
      {/* Daytime/Dusk optical rainbow dispersion — STRICTLY extinguished (opacity 0 / unmounted) at Night! */}
      {hasDirectSun && (
        <div
          aria-hidden="true"
          data-testid="prism-rainbow-beam"
          className="pointer-events-none absolute top-[45%] left-[54%] z-0 origin-top-left transition-all duration-300 ease-out"
          style={{
            width: `${beamWidthPct}%`,
            height: `${beamHeightPct}%`,
            transform: `rotate(${beamRotateDeg.toFixed(2)}deg) skewX(${hovered ? -12 : -6}deg)`,
            opacity: effectiveBeamOpacity,
            mixBlendMode: 'screen',
            filter: `blur(11px) hue-rotate(${prism.hueShiftDeg.toFixed(1)}deg) saturate(${(1.06 + light.afternoonFactor * 0.16 - light.morningFactor * 0.22).toFixed(2)})`,
            background:
              'linear-gradient(108deg, rgba(255,255,255,0.28) 0%, rgba(255,112,112,0.44) 17%, rgba(255,204,96,0.44) 33%, rgba(134,239,172,0.38) 50%, rgba(125,211,252,0.42) 64%, rgba(192,132,252,0.3) 76%, transparent 92%)',
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.8) 56%, transparent 96%)',
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.8) 56%, transparent 96%)',
            clipPath: 'polygon(0% 18%, 100% 0%, 100% 100%, 0% 48%)',
          }}
        />
      )}

      {/* Dynamic directional contact shadow under brass foot */}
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
        <VesselBaseImage
          src="./assets/museum/03_prism.webp"
          alt="光学棱镜方砖"
          damperScale={1.08}
          extraFilter={
            nightFactor > 0.2
              ? `saturate(${(1 - nightFactor * 0.55).toFixed(3)}) brightness(${(1 - nightFactor * 0.12).toFixed(3)})`
              : undefined
          }
        />

        {/* Nighttime warm-amber grazing reflection on LEFT facet borrowed from 02_amber_ecg */}
        {prism.amberBounceOpacity > 0.02 && (
          <div
            aria-hidden="true"
            data-testid="prism-amber-bounce"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
            style={{
              opacity: `calc(${prism.amberBounceOpacity.toFixed(3)} * (0.8 + var(--amber-pulse, 0) * 0.24))`,
              mixBlendMode: 'screen',
              background:
                'linear-gradient(94deg, rgba(255, 180, 82, 0.78) 0%, rgba(244, 148, 52, 0.38) 24%, rgba(230, 124, 38, 0.08) 46%, transparent 64%)',
              maskImage: 'url("./assets/museum/03_prism.webp")',
              maskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskImage: 'url("./assets/museum/03_prism.webp")',
              WebkitMaskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
            }}
          />
        )}

        {/* Nighttime subtle cool silver-moonlight edge highlight along upper-right ridge */}
        {prism.moonRimOpacity > 0.02 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              opacity: prism.moonRimOpacity * 0.65,
              mixBlendMode: 'screen',
              background:
                'linear-gradient(224deg, rgba(208, 228, 255, 0.56) 0%, rgba(176, 206, 246, 0.18) 18%, transparent 38%)',
              maskImage: 'url("./assets/museum/03_prism.webp")',
              maskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskImage: 'url("./assets/museum/03_prism.webp")',
              WebkitMaskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
            }}
          />
        )}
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
