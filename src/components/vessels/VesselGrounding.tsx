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
  /** Left % of the curved base contact ellipse */
  contactLeftPct: number;
  /** Width % of the curved base contact ellipse */
  contactWidthPct: number;
  /** Perspective vertical rise (% of vessel height) from y=100% tangent to left/right base arc */
  arcRisePct: number;
  /** Exact max % of vessel height below y=100% before reaching the countertop front bevel */
  frontShelfClearPct: number;
  /** Vertical compression for flipped reflection (0.32..0.42) */
  reflectionScaleY?: number;
  isMobile?: boolean;
}

/**
 * Perspective-Matched 3-Layer Grounding Shadow + Zero-Gap Clipped Countertop Reflection.
 *
 * All layers sit strictly at z-[2] behind VesselBaseImage (z-10) so the vessel's own
 * opaque bottom alpha contour naturally occludes the upward overlap, producing a
 * razor-tight 0px contact weld across the entire curved 3D base arc.
 */
export function VesselGrounding({
  src,
  surface,
  material,
  contactLeftPct,
  contactWidthPct,
  arcRisePct,
  frontShelfClearPct,
  reflectionScaleY = 0.36,
  isMobile = false,
}: VesselGroundingProps) {
  const { light } = useMuseum();
  const { directSunStrength: ds, nightFactor: nf, duskFactor: df, sunAngle } = light;

  // Directional solar geometry from upper-left museum window -> right-down cast
  const dirCos = Math.cos(sunAngle);
  const castShiftX = (isMobile ? 3 : 6) + dirCos * (isMobile ? 7 : 18) + df * (isMobile ? 2 : 5);
  const castShiftY = isMobile ? 1.0 : 2.2 + (1 - dirCos) * 1.6;
  const castScaleX = 1.05 + dirCos * 0.36 + df * 0.12;
  const castOpacity = Math.max(0, ds * (1 - nf * 0.92));

  // Layer 1 Contact AO density: 0.68..0.76 daytime, softens gracefully to ~0.44 at night
  const aoOpacity =
    (surface === 'acrylic' ? 0.72 : 0.68) * (1 - nf * 0.36) + (1 - nf) * ds * 0.04;

  // Surface-calibrated countertop micro-frosted reflection
  const isAcrylic = surface === 'acrylic';
  const effectiveClearPct = isMobile ? Math.min(3.5, frontShelfClearPct) : frontShelfClearPct;
  const clipTotalPct = arcRisePct + effectiveClearPct;
  const pivotBottomPct = ((effectiveClearPct + arcRisePct * 0.45) / clipTotalPct) * 100;

  const refOpacity = isMobile
    ? (isAcrylic ? 0.16 : 0.11) * (1 - nf * 0.42)
    : (isAcrylic ? 0.28 : surface === 'stone' ? 0.14 : 0.13) * (1 - nf * (isAcrylic ? 0.42 : 0.45));
  const refBlurPx = isMobile ? 2.2 : isAcrylic ? 2.2 : surface === 'stone' ? 3.2 : 3.0;

  // Layer 3 ambient base shadow (extra-clean on bright white stone under water basin)
  const isWater = material === 'water-glass';
  const ambientOpacity = isWater
    ? 0.55 * (1 - nf * 0.25)
    : (surface === 'acrylic' ? 0.36 : 0.30) * (1 - nf * 0.22);
  const ambientBg = isWater
    ? 'radial-gradient(ellipse at center, rgba(48, 54, 46, 0.22) 0%, rgba(48, 54, 46, 0.08) 48%, transparent 78%)'
    : 'radial-gradient(ellipse at center, rgba(16, 18, 14, 0.42) 0%, rgba(18, 20, 15, 0.18) 56%, transparent 86%)';
  const ambientBlur = isWater ? 'blur(7px)' : 'blur(8px)';

  // Layer 2 material-specific directional cast shadow
  const getCastShadowStyle = () => {
    if (material === 'amber-glass') {
      return {
        background:
          'radial-gradient(ellipse 68% 54% at 48% 50%, rgba(246, 170, 54, 0.58) 0%, rgba(228, 138, 38, 0.30) 36%, rgba(46, 34, 20, 0.36) 66%, rgba(28, 24, 18, 0.12) 86%, transparent 100%)',
        filter: 'blur(4.8px)',
      };
    }
    if (material === 'water-glass') {
      return {
        background:
          'radial-gradient(ellipse 72% 58% at 52% 52%, rgba(126, 192, 210, 0.28) 0%, rgba(96, 158, 178, 0.20) 52%, rgba(64, 96, 106, 0.10) 78%, transparent 96%)',
        filter: 'blur(5px)',
      };
    }
    if (material === 'clear-glass' || material === 'terrarium-glass') {
      return {
        background:
          'radial-gradient(ellipse 70% 56% at 50% 50%, rgba(210, 220, 208, 0.14) 0%, rgba(20, 24, 19, 0.36) 54%, rgba(20, 24, 19, 0.12) 82%, transparent 100%)',
        filter: 'blur(4.5px)',
      };
    }
    return {
      background:
        'radial-gradient(ellipse 72% 58% at 50% 50%, rgba(22, 24, 19, 0.44) 0%, rgba(26, 28, 22, 0.22) 54%, rgba(26, 28, 22, 0.06) 82%, transparent 100%)',
      filter: 'blur(4.8px)',
    };
  };

  const castStyle = getCastShadowStyle();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2]"
      data-grounding-surface={surface}
      data-grounding-material={material}
    >
      {/* 1. Zero-Gap Clipped Micro-Frosted Countertop Reflection */}
      <div
        data-testid="vessel-reflection"
        className="pointer-events-none absolute left-0 w-full overflow-hidden"
        style={{
          top: `${(100 - arcRisePct).toFixed(2)}%`,
          height: `${clipTotalPct.toFixed(2)}%`,
          maxHeight: isMobile ? '10px' : undefined,
          maskImage:
            'linear-gradient(to bottom, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.68) 38%, rgba(0, 0, 0, 0.22) 74%, rgba(0, 0, 0, 0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.68) 38%, rgba(0, 0, 0, 0.22) 74%, rgba(0, 0, 0, 0) 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute left-0 w-full"
          style={{ bottom: `${pivotBottomPct.toFixed(2)}%` }}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            aria-hidden="true"
            className="pointer-events-none block h-auto w-full select-none"
            style={{
              transformOrigin: 'center bottom',
              transform: `scaleY(${(-reflectionScaleY).toFixed(3)})`,
              opacity: refOpacity,
              filter: `blur(${refBlurPx}px) saturate(${isAcrylic ? '0.92' : '0.82'}) brightness(${nf > 0.5 ? '0.62' : '0.95'})`,
            }}
          />
        </div>
      </div>

      {/* 2. Layer 3 Shadow: Wide Soft Ambient Base Shadow */}
      <div
        data-testid="shadow-ambient"
        className="pointer-events-none absolute rounded-[50%] transition-opacity duration-300"
        style={{
          left: `${(contactLeftPct - 5).toFixed(2)}%`,
          width: `${(contactWidthPct + 10).toFixed(2)}%`,
          bottom: '-1.8%',
          height: `calc(${(arcRisePct * 1.4).toFixed(2)}% + ${isMobile ? 6 : 9}px)`,
          background: ambientBg,
          filter: ambientBlur,
          opacity: ambientOpacity,
        }}
      />

      {/* 3. Layer 2 Shadow: Material-Specific Directional Cast Shadow */}
      {castOpacity > 0.02 && (
        <div
          data-testid="shadow-directional"
          className="pointer-events-none absolute rounded-[50%] transition-transform duration-300 ease-out"
          style={{
            left: `${contactLeftPct.toFixed(2)}%`,
            width: `${contactWidthPct.toFixed(2)}%`,
            bottom: '-1.0%',
            height: `calc(${(arcRisePct * 1.5).toFixed(2)}% + ${isMobile ? 5 : 8}px)`,
            transformOrigin: '25% 50%',
            transform: `translate(${castShiftX.toFixed(1)}px, ${castShiftY.toFixed(1)}px) scaleX(${castScaleX.toFixed(3)})`,
            opacity: castOpacity,
            ...castStyle,
          }}
        />
      )}

      {/* 3b. Crisp Focused Golden Caustic Arcs for 04_water_basin on white stone plinth */}
      {isWater && light.causticStrength > 0.02 && (
        <div
          data-testid="water-caustic-spots"
          className="water-caustic-shimmer pointer-events-none absolute rounded-full"
          style={{
            left: `${(contactLeftPct + 8).toFixed(2)}%`,
            width: `${(contactWidthPct * 0.88).toFixed(2)}%`,
            bottom: '-1.6%',
            height: isMobile ? '8px' : '13px',
            transform: `translate(${(castShiftX * 0.92).toFixed(1)}px, ${(castShiftY + 1.0).toFixed(1)}px) scaleX(${(castScaleX * 0.92).toFixed(3)})`,
            opacity: light.causticStrength * 0.92,
            background:
              'radial-gradient(ellipse 22% 52% at 28% 52%, rgba(255, 248, 214, 0.82) 0%, rgba(248, 192, 72, 0.52) 48%, transparent 100%), radial-gradient(ellipse 28% 48% at 58% 54%, rgba(255, 248, 214, 0.78) 0%, rgba(248, 192, 72, 0.46) 52%, transparent 100%), radial-gradient(ellipse 18% 40% at 82% 46%, rgba(255, 246, 206, 0.68) 0%, rgba(246, 188, 68, 0.34) 55%, transparent 100%)',
            filter: 'blur(2.2px)',
          }}
        />
      )}

      {/* 4. Layer 1 Shadow: Contour-Hugging Elliptical Contact AO */}
      <div
        data-testid="shadow-contact-ao"
        className="pointer-events-none absolute rounded-[50%] transition-opacity duration-300"
        style={{
          left: `${(contactLeftPct + 0.4).toFixed(2)}%`,
          width: `${(contactWidthPct - 0.8).toFixed(2)}%`,
          bottom: isMobile ? '-1.5px' : '-2.2px',
          height: `calc(${(arcRisePct * 1.9).toFixed(2)}% + ${isMobile ? '2.5px' : '3.5px'})`,
          background:
            'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(8, 10, 8, 0.96) 72%, rgba(10, 12, 9, 0.78) 89%, rgba(10, 12, 9, 0) 100%)',
          filter: 'blur(1.15px)',
          opacity: aoOpacity,
        }}
      />
    </div>
  );
}
