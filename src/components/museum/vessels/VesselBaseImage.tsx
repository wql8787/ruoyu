import { useMuseum } from '../../../context/MuseumContext';

interface VesselBaseImageProps {
  src: string;
  alt: string;
  /** Optional extra CSS filter appended to inherent vessel lighting filter */
  extraFilter?: string;
  /** Multiplier for the silhouette-masked top-left baked highlight damper (default 1.0) */
  damperScale?: number;
  /** Optional warm night internal tint (e.g. amber bottle stays warmer inside at night) */
  nightWarmOverlayOpacity?: number;
  className?: string;
}

/**
 * Inherent material layer for each transparent glass vessel WebP.
 * - Applies nightFactor-driven directional darkening & temperature shift ONLY to the WebP base.
 * - Uses CSS mask-image matched to the exact vessel alpha silhouette to softly damp baked-in
 *   daytime upper-left hard window reflections at night without creating rectangular edges.
 * - All self-luminous overlays (amber filament, moon bead, LED pilot, dewdrops, ripples)
 *   are rendered OUTSIDE this component with screen/plus-lighter blending.
 */
export function VesselBaseImage({
  src,
  alt,
  extraFilter,
  damperScale = 1,
  nightWarmOverlayOpacity = 0,
  className = '',
}: VesselBaseImageProps) {
  const { light } = useMuseum();
  const combinedFilter = extraFilter
    ? `${light.vesselBaseFilter} ${extraFilter}`
    : light.vesselBaseFilter;
  const damperOpacity = Math.min(0.9, light.bakedHighlightDamper * damperScale);

  return (
    <div className={`pointer-events-none relative z-10 w-full ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="block h-auto w-full transition-[filter] duration-500 ease-out"
        style={{ filter: combinedFilter }}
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
    </div>
  );
}
