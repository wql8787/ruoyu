import { useMuseum } from '../../context/MuseumContext';

export type GroundingSurface = 'acrylic' | 'stone' | 'walnut';
export type GroundingMaterial =
  | 'wood'
  | 'brass'
  | 'amber-glass'
  | 'water-glass'
  | 'clear-glass'
  | 'terrarium-glass';

interface VesselGroundingProps {
  /** Hashed WebP URL of the vessel, used for the clipped micro-frosted countertop reflection */
  src: string;
  surface: GroundingSurface;
  material: GroundingMaterial;
  /** Exact left% of the vessel's bottom contact footprint (measured from alpha bounds) */
  footprintLeftPct: number;
  /** Exact width% of the vessel's bottom contact footprint */
  footprintWidthPct: number;
  /** Vertical offset from bottom of vessel wrapper to exact contact tangent (usually 0..1%) */
  contactBottomPct?: number;
  /** Maximum reflection clip height in % of vessel height (strictly bounded inside shelf top!) */
  reflectionClipHeightPct: number;
  /** Vertical compression for flipped reflection (0.32..0.42) */
  reflectionScaleY?: number;
  isMobile?: boolean;
}

/**
 * Physically coupled 3-Layer Grounding Shadow + Clipped Countertop Micro-Frosted Reflection.
 *
 * Layers (all strictly below VesselBaseImage):
 *   1. Clipped Micro-Frosted Countertop Reflection (scaleY(-0.32..-0.42), linear fade mask,
 *      surface-calibrated blur & opacity, strictly clipped inside shelf top surface)
 *   2. Wide Soft Ambient Base Shadow (volume grounding, smooth night transition)
 *   3. Material-Specific Directional Cast Shadow (follows sunAngle & directSunStrength:
 *      warm-grey for wood/brass, amber-transmitted core for 02_amber_ecg, cool-blue water +
 *      animated golden caustic spots for 04_water_basin, delicate glass rim shadow for bottle/jar)
 *   4. Razor-Tight Contact AO Line (3.5-5px tall, 1.5-2.2px blur, 0.54-0.66 daytime density)
 */
export function VesselGrounding({
  src,
  surface,
  material,
  footprintLeftPct,
  footprintWidthPct,
  contactBottomPct = 0.2,
  reflectionClipHeightPct,
  reflectionScaleY = 0.36,
  isMobile = false,
}: VesselGroundingProps) {
  const { light } = useMuseum();
  const { directSunStrength: ds, nightFactor: nf, duskFactor: df, sunAngle } = light;

  // Directional geometry from upper-left museum window -> right-down cast
  const dirCos = Math.cos(sunAngle); // ~0.98 low sun, ~0.50 high sun
  const castShiftX = (isMobile ? 4 : 8) + dirCos * (isMobile ? 8 : 22) + df * (isMobile ? 2 : 6);
  const castShiftY = isMobile ? 1.5 : 3.2 + (1 - dirCos) * 2.2;
  const castScaleX = 1.06 + dirCos * 0.42 + df * 0.14;
  const castOpacity = Math.max(0, ds * (1 - nf * 0.92));

  // Contact AO density: 0.56..0.66 in daytime, softens gracefully to 0.36 at night
  const aoOpacity =
    (surface === 'acrylic' ? 0.64 : 0.58) * (1 - nf * 0.38) + (1 - nf) * ds * 0.04;

  // Wide ambient shadow opacity
  const ambientOpacity = (surface === 'acrylic' ? 0.38 : 0.34) * (1 - nf * 0.22);

  // Surface-calibrated countertop micro-frosted reflection
  const isAcrylic = surface === 'acrylic';
  const refOpacity = isMobile
    ? (isAcrylic ? 0.17 : 0.12) * (1 - nf * 0.42)
    : (isAcrylic ? 0.27 : surface === 'stone' ? 0.14 : 0.12) * (1 - nf * 0.42);
  const refBlurPx = isMobile ? 2.6 : isAcrylic ? 2.6 : 3.5;

  // Material-specific directional cast shadow gradient
  const getCastShadowStyle = () => {
    if (material === 'amber-glass') {
      // Dark outer shadow rim with warm golden-amber optical transmission in center
      return {
        background:
          'radial-gradient(ellipse 68% 54% at 48% 50%, rgba(244, 168, 56, 0.52) 0%, rgba(226, 134, 38, 0.28) 34%, rgba(44, 34, 22, 0.40) 64%, rgba(28, 24, 18, 0.14) 84%, transparent 100%)',
        filter: 'blur(5.5px)',
      };
    }
    if (material === 'water-glass') {
      // Soft cool-blue translucent water shadow on bright white stone plinth
      return {
        background:
          'radial-gradient(ellipse 72% 56% at 50% 50%, rgba(92, 152, 178, 0.34) 0%, rgba(56, 98, 118, 0.28) 46%, rgba(28, 38, 42, 0.26) 72%, transparent 96%)',
        filter: 'blur(6.5px)',
      };
    }
    if (material === 'clear-glass' || material === 'terrarium-glass') {
      // Delicate glass base rim shadow with faint refracted light core
      return {
        background:
          'radial-gradient(ellipse 70% 56% at 50% 50%, rgba(46, 52, 44, 0.24) 0%, rgba(20, 24, 19, 0.42) 56%, rgba(20, 24, 19, 0.14) 80%, transparent 100%)',
        filter: 'blur(5px)',
      };
    }
    // Wood / brass opaque cast shadow (warm grey)
    return {
      background:
        'radial-gradient(ellipse 72% 58% at 50% 50%, rgba(24, 25, 20, 0.48) 0%, rgba(28, 29, 23, 0.28) 54%, rgba(28, 29, 23, 0.08) 80%, transparent 100%)',
      filter: 'blur(5.5px)',
    };
  };

  const castStyle = getCastShadowStyle();
  const clipHeight = isMobile ? Math.min(8, reflectionClipHeightPct) : reflectionClipHeightPct;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2]"
      data-grounding-surface={surface}
      data-grounding-material={material}
    >
      {/* 1. Clipped Micro-Frosted Countertop Reflection (strictly inside shelf top surface) */}
      <div
        data-testid="vessel-reflection"
        className="pointer-events-none absolute left-0 w-full overflow-hidden"
        style={{
          top: `${(100 - contactBottomPct - 0.6).toFixed(2)}%`,
          height: `${clipHeight.toFixed(2)}%`,
          maxHeight: isMobile ? '11px' : undefined,
          maskImage:
            'linear-gradient(to bottom, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.48) 42%, rgba(0, 0, 0, 0.12) 76%, rgba(0, 0, 0, 0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.48) 42%, rgba(0, 0, 0, 0.12) 76%, rgba(0, 0, 0, 0) 100%)',
        }}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full left-0 block h-auto w-full select-none"
          style={{
            transformOrigin: 'center bottom',
            transform: `scaleY(${(-reflectionScaleY).toFixed(3)})`,
            opacity: refOpacity,
            filter: `blur(${refBlurPx}px) saturate(${isAcrylic ? '0.92' : '0.82'}) brightness(${nf > 0.5 ? '0.62' : '0.94'})`,
          }}
        />
      </div>

      {/* 2. Layer 3 Shadow: Wide Soft Ambient Base Shadow */}
      <div
        data-testid="shadow-ambient"
        className="pointer-events-none absolute rounded-full transition-opacity duration-300"
        style={{
          left: `${(footprintLeftPct - 6).toFixed(2)}%`,
          width: `${(footprintWidthPct + 12).toFixed(2)}%`,
          bottom: `${(contactBottomPct - 2.2).toFixed(2)}%`,
          height: isMobile ? '9px' : '13px',
          background:
            'radial-gradient(ellipse at center, rgba(16, 18, 14, 0.48) 0%, rgba(18, 20, 15, 0.22) 52%, transparent 82%)',
          filter: 'blur(9px)',
          opacity: ambientOpacity,
        }}
      />

      {/* 3. Layer 2 Shadow: Material-Specific Directional Cast Shadow (sunAngle-coupled) */}
      {castOpacity > 0.02 && (
        <div
          data-testid="shadow-directional"
          className="pointer-events-none absolute rounded-full transition-transform duration-300 ease-out"
          style={{
            left: `${footprintLeftPct.toFixed(2)}%`,
            width: `${footprintWidthPct.toFixed(2)}%`,
            bottom: `${(contactBottomPct - 1.4).toFixed(2)}%`,
            height: isMobile ? '7px' : '11px',
            transformOrigin: 'left center',
            transform: `translate(${castShiftX.toFixed(1)}px, ${castShiftY.toFixed(1)}px) scaleX(${castScaleX.toFixed(3)})`,
            opacity: castOpacity,
            ...castStyle,
          }}
        />
      )}

      {/* 3b. Dynamic Golden Caustic Bright Spots for 04_water_basin on white stone plinth */}
      {material === 'water-glass' && light.causticStrength > 0.02 && (
        <div
          data-testid="water-caustic-spots"
          className="water-caustic-shimmer pointer-events-none absolute rounded-full"
          style={{
            left: `${(footprintLeftPct + 6).toFixed(2)}%`,
            width: `${(footprintWidthPct * 0.92).toFixed(2)}%`,
            bottom: `${(contactBottomPct - 2.4).toFixed(2)}%`,
            height: isMobile ? '9px' : '14px',
            transform: `translate(${(castShiftX * 0.95).toFixed(1)}px, ${(castShiftY + 1.5).toFixed(1)}px) scaleX(${(castScaleX * 0.92).toFixed(3)})`,
            opacity: light.causticStrength * 0.95,
            mixBlendMode: 'screen',
            background:
              'radial-gradient(ellipse 24% 48% at 32% 48%, rgba(255, 240, 178, 0.92) 0%, rgba(255, 214, 118, 0.36) 55%, transparent 100%), radial-gradient(ellipse 30% 44% at 62% 54%, rgba(255, 232, 152, 0.86) 0%, rgba(255, 204, 108, 0.32) 58%, transparent 100%), radial-gradient(ellipse 18% 36% at 80% 42%, rgba(255, 245, 198, 0.72) 0%, transparent 100%)',
            filter: 'blur(2.8px)',
          }}
        />
      )}

      {/* 4. Layer 1 Shadow: Razor-Tight Contact AO Occlusion Line (eliminates floating gap) */}
      <div
        data-testid="shadow-contact-ao"
        className="pointer-events-none absolute rounded-full transition-opacity duration-300"
        style={{
          left: `${(footprintLeftPct + 1).toFixed(2)}%`,
          width: `${(footprintWidthPct - 2).toFixed(2)}%`,
          bottom: `${(contactBottomPct - 0.35).toFixed(2)}%`,
          height: isMobile ? '3.5px' : '4.5px',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(10, 12, 9, 0.86) 14%, rgba(8, 10, 8, 0.96) 50%, rgba(10, 12, 9, 0.86) 86%, transparent 100%)',
          filter: 'blur(1.8px)',
          opacity: aoOpacity,
        }}
      />
    </div>
  );
}
