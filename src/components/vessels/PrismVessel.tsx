import React, { useState } from 'react';
import { prismUrl } from '../../assets/museum';
import { useMuseum } from '../../context/MuseumContext';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselGrounding } from './VesselGrounding';
import { VesselMicroTag } from './VesselMicroTag';

interface PrismVesselProps {
  onOpenGallery: () => void;
  isMobile?: boolean;
  tagActive?: boolean;
  onTagEnter?: () => void;
  onTagLeave?: () => void;
}

/**
 * Vessel 03 — 光学棱镜方砖（真实光学色散与棱面锚定）
 * - Daytime / Dusk: casts soft, deeply feathered, low-saturation atmospheric dispersion light
 *   strictly anchored inside the right crystal facet (tilts 1:1 with the prism, zero hard edges,
 *   never slapped like a triangle ruler in front of the white stone shelf).
 * - Nighttime: outer rainbow dispersion strictly extinguishes to 0 (no sunlight => zero dispersion).
 *   Left facet catches subtle warm-amber bounce from neighboring 02_amber_ecg; upper-right ridge
 *   catches a hairline cool silver-moonlight edge highlight.
 */
export function PrismVessel({
  onOpenGallery,
  isMobile = false,
  tagActive,
  onTagEnter,
  onTagLeave,
}: PrismVesselProps) {
  const { light } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sweep: 0 });

  const { prism, directSunStrength, nightFactor } = light;
  const hasDirectSun = directSunStrength > 0.05 && prism.beamOpacity > 0.005;
  const effectiveBeamOpacity = hasDirectSun
    ? Math.min(0.84, prism.beamOpacity * (hovered ? 1.18 : 0.96))
    : 0;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setTilt({
      rx: -ny * 3.8,
      ry: nx * 4.8,
      sweep: nx * 9,
    });
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, sweep: 0 });
  };

  const beamWidthPct = Math.round((hovered ? 215 : 190) * prism.lengthScale);
  const beamHeightPct = Math.round((hovered ? 92 : 78) * prism.widthScale);
  const beamRotateDeg = prism.beamAngleDeg + tilt.sweep * 0.45;
  const isTilting = hovered && (Math.abs(tilt.rx) > 0.05 || Math.abs(tilt.ry) > 0.05);

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onOpenGallery}
      role="button"
      tabIndex={0}
      aria-label="光学棱镜方砖：白天折射柔和彩虹色散，点击进入光与色画廊"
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
      {/* 3-layer physical grounding shadow under brass foot + clipped white stone micro-reflection */}
      <VesselGrounding
        src={prismUrl}
        surface="stone"
        material="brass"
        footprintLeftPct={36}
        footprintWidthPct={28}
        reflectionClipHeightPct={5.4}
        reflectionScaleY={0.34}
        isMobile={isMobile}
      />

      {/* Unified prism + anchored dispersion container: stays flat/crisp at rest, tilts smoothly on hover */}
      <div
        className="relative z-10 transition-transform duration-300 ease-out"
        style={
          isTilting
            ? {
                transform: `perspective(760px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
              }
            : undefined
        }
      >
        {/* Daytime/Dusk deeply feathered atmospheric optical dispersion — locked INSIDE right glass facet, z-0 behind glass */}
        {hasDirectSun && (
          <div
            aria-hidden="true"
            data-testid="prism-rainbow-beam"
            className="pointer-events-none absolute top-[26%] left-[52%] z-0 transition-all duration-300 ease-out"
            style={{
              width: `${beamWidthPct}%`,
              height: `${beamHeightPct}%`,
              transformOrigin: '8% 42%',
              transform: `rotate(${beamRotateDeg.toFixed(2)}deg)`,
              opacity: effectiveBeamOpacity,
              filter: `blur(16px) hue-rotate(${prism.hueShiftDeg.toFixed(1)}deg)`,
            }}
          >
            {/* Inner warm-white optical exit bloom welded inside the right crystal facet */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 28% 32% at 16% 44%, rgba(255, 252, 240, 0.62) 0%, rgba(255, 240, 204, 0.24) 55%, transparent 92%)',
              }}
            />
            {/* Upper warm coral-apricot spectral diffusion wash */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 56% 22% at 44% 33%, rgba(255, 164, 138, 0.44) 0%, rgba(255, 202, 134, 0.22) 52%, transparent 88%)',
              }}
            />
            {/* Mid sunlit champagne-mint spectral diffusion wash */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 62% 24% at 48% 47%, rgba(248, 232, 148, 0.38) 0%, rgba(158, 230, 192, 0.34) 54%, transparent 88%)',
              }}
            />
            {/* Lower tranquil sky-periwinkle spectral diffusion wash */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 58% 24% at 46% 61%, rgba(144, 206, 252, 0.42) 0%, rgba(188, 162, 246, 0.26) 54%, transparent 88%)',
              }}
            />
          </div>
        )}

        {/* Base crystal prism WebP (z-10) naturally occludes the dispersion origin inside the right glass facet */}
        <VesselBaseImage
          src={prismUrl}
          alt="光学棱镜方砖"
          damperScale={1.08}
          extraFilter={
            nightFactor > 0.2
              ? `saturate(${(1 - nightFactor * 0.55).toFixed(3)}) brightness(${(1 - nightFactor * 0.12).toFixed(3)})`
              : undefined
          }
        />

        {/* Daytime silhouette-masked internal right-facet refraction sparkle bridging glass to escaping diffusion */}
        {hasDirectSun && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            style={{
              opacity: effectiveBeamOpacity * (hovered ? 0.62 : 0.4),
              mixBlendMode: 'screen',
              background:
                'radial-gradient(ellipse 36% 40% at 74% 48%, rgba(255, 250, 235, 0.55) 0%, rgba(255, 214, 156, 0.22) 48%, rgba(164, 218, 252, 0.12) 76%, transparent 100%)',
              maskImage: `url("${prismUrl}")`,
              maskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskImage: `url("${prismUrl}")`,
              WebkitMaskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
            }}
          />
        )}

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
              maskImage: `url("${prismUrl}")`,
              maskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskImage: `url("${prismUrl}")`,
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
              maskImage: `url("${prismUrl}")`,
              maskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskImage: `url("${prismUrl}")`,
              WebkitMaskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
            }}
          />
        )}
      </div>

      {!isMobile && (
        <VesselMicroTag
          label="画廊"
          visible={Boolean(tagActive ?? hovered)}
          side="right"
          onClick={onOpenGallery}
          onPointerEnter={onTagEnter}
          onPointerLeave={onTagLeave}
          testId="micro-tag-prism"
          positionClass="top-[14%] -right-2 translate-x-full"
        />
      )}
    </div>
  );
}
