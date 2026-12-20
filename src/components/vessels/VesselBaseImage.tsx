import { useMuseum } from '../../context/MuseumContext';

interface VesselBaseImageProps {
  src: string;
  alt: string;
  /** Optional extra CSS filter appended to inherent vessel lighting filter */
  extraFilter?: string;
  /** Multiplier for the silhouette-masked top-left baked highlight damper (default 1.0) */
  damperScale?: number;
  /** Optional warm night internal tint (e.g. amber bottle stays warmer inside at night) */
  nightWarmOverlayOpacity?: number;
  /** Subtle warm-white upward stone bounce light on vessel bottom rim (daytime white stone shelves) */
  stoneBounceOpacity?: number;
  className?: string;
}

/**
 * Inherent material layer for each transparent glass vessel WebP.
 * - Keeps CSS filter strictly omitted ('none') in neutral daytime so Chromium renders
 *   the transparent glass WebP through its crisp native high-DPI path (no offscreen FBO blur).
 * - Applies nightFactor-driven directional darkening & temperature shift ONLY when needed,
 *   and uses CSS mask-image matched to the exact vessel alpha silhouette to softly damp
 *   baked-in daytime window glares at night without creating rectangular edges.
 */
export function VesselBaseImage({
  src,
  alt,
  extraFilter,
  damperScale = 1,
  nightWarmOverlayOpacity = 0,
  stoneBounceOpacity = 0,
  className = '',
}: VesselBaseImageProps) {
  const { light } = useMuseum();
  const baseFilter = light.vesselBaseFilter === 'none' ? '' : light.vesselBaseFilter;
  const combinedFilter = [baseFilter, extraFilter].filter(Boolean).join(' ').trim();
  const damperOpacity = Math.min(0.9, light.bakedHighlightDamper * damperScale);
  const effectiveStoneBounce = stoneBounceOpacity * (1 - light.nightFactor * 0.85);

  return (
    <div className={`pointer-events-none relative z-10 w-full ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        decoding="sync"
        fetchPriority="high"
        className="vessel-crisp-img block h-auto w-full"
        style={combinedFilter ? { filter: combinedFilter } : undefined}
      />

      {/* Silhouette-masked upper-left baked daytime specular highlight damper */}
      {damperOpacity > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: damperOpacity,
            mixBlendMode: 'multiply',
            background:
              'linear-gradient(138deg, rgba(16, 26, 44, 0.86) 0%, rgba(20, 32, 52, 0.52) 42%, rgba(24, 34, 50, 0.2) 74%, rgba(24, 34, 50, 0.08) 100%)',
            maskImage: `url("${src}")`,
            maskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskImage: `url("${src}")`,
            WebkitMaskSize: '100% 100%',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      )}

      {/* Optional silhouette-masked warm glass subsurface tint (for amber bottle at night) */}
      {nightWarmOverlayOpacity > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: nightWarmOverlayOpacity,
            mixBlendMode: 'soft-light',
            background:
              'radial-gradient(ellipse 68% 58% at 50% 56%, rgba(255, 178, 72, 0.92) 0%, rgba(235, 134, 40, 0.42) 55%, rgba(28, 36, 52, 0) 100%)',
            maskImage: `url("${src}")`,
            maskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskImage: `url("${src}")`,
            WebkitMaskSize: '100% 100%',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      )}

      {/* Subtle warm-white upward bounce light from bright white stone plinths along base rim */}
      {effectiveStoneBounce > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: effectiveStoneBounce,
            mixBlendMode: 'screen',
            background:
              'linear-gradient(0deg, rgba(255, 250, 238, 0.72) 0%, rgba(255, 246, 228, 0.24) 7%, rgba(255, 246, 228, 0) 15%)',
            maskImage: `url("${src}")`,
            maskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskImage: `url("${src}")`,
            WebkitMaskSize: '100% 100%',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      )}
    </div>
  );
}
