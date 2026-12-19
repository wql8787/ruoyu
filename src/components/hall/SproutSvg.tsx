import { useId } from 'react';

interface SproutSvgProps {
  /** Growth stage 0..3 derived from localStorage first-visit days & care */
  stage: number;
  /** Combined phototropic + cursor bend angle in degrees (-13..13) */
  bendDeg?: number;
  /** Nyctinasty sleep posture factor 0 (awake/open) -> 1 (nighttime gently drooped/folded) */
  sleepFactor?: number;
  /** Night atmosphere factor 0..1 for serene cool-dimmed botanical tone */
  nightFactor?: number;
  /** Brief sheen boost right after misting */
  misted?: boolean;
  className?: string;
}

/** Rotate and horizontally scale a local offset (dx, dy) around welded anchor (ox, oy) */
function pt(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  deg: number,
  scaleX = 1
): string {
  const rad = (deg * Math.PI) / 180;
  const sx = dx * scaleX;
  const rx = sx * Math.cos(rad) - dy * Math.sin(rad);
  const ry = sx * Math.sin(rad) + dy * Math.cos(rad);
  return `${(ox + rx).toFixed(2)} ${(oy + ry).toFixed(2)}`;
}

/**
 * Photorealistic botanical seedling with a single unified root-anchored rig:
 * - Stem, stem highlight, left/right leaves, veins, shoot node, and growth-stage buds
 *   are ALL enclosed inside ONE <g> with ONE transformOrigin at the moss crevice root (50px 91.5px).
 * - Driven by ONE spring rotation angle (`bendDeg`) with zero separate transforms or mismatched
 *   transition delays between stem and leaves, guaranteeing zero detachment at any angle.
 */
export function SproutSvg({
  stage,
  bendDeg = 0,
  sleepFactor = 0,
  nightFactor = 0,
  misted = false,
  className = '',
}: SproutSvgProps) {
  const uid = useId().replace(/:/g, '');
  const stemId = `sproutStem_${uid}`;
  const leftId = `sproutLeft_${uid}`;
  const rightId = `sproutRight_${uid}`;
  const rootShadeId = `sproutRoot_${uid}`;

  const safeStage = Math.max(0, Math.min(3, stage));
  const sf = Math.max(0, Math.min(1, sleepFactor));
  const nf = Math.max(0, Math.min(1, nightFactor));

  // Fixed root crevice at (50, 91.5); natural stem crown rises to (50, tipY)
  const rootX = 50;
  const rootY = 91.5;
  const baseTipY = [41, 33, 26, 20][safeStage];
  const tipY = baseTipY + sf * 5.2;
  const midY = (rootY + tipY) * 0.54;
  // Welded junction coordinate where stem crown meets both cotyledons
  const jx = 50;
  const jy = tipY + 0.8;

  // Nyctinasty leaf folding folded cleanly around welded junction (jx, jy)
  const leftDeg = -(sf * 30);
  const rightDeg = sf * 32;
  const leafScaleX = 1 - sf * 0.16;

  // Botanical lighting filter (skipped when neutral daytime for crispest SVG rendering)
  const needsToneFilter = nf > 0.04 || misted;
  const nightBrightness = (1 - nf * 0.36 + (misted ? 0.1 : 0)).toFixed(3);
  const nightSaturate = (1 - nf * 0.24 + (misted ? 0.12 : 0)).toFixed(3);
  const svgFilter = misted
    ? `brightness(${nightBrightness}) saturate(${nightSaturate}) drop-shadow(0 0 5px rgba(178, 212, 134, 0.42)) drop-shadow(0 3px 4px rgba(14, 22, 9, 0.42))`
    : needsToneFilter
      ? `brightness(${nightBrightness}) saturate(${nightSaturate}) drop-shadow(0 3px 4px rgba(14, 22, 9, 0.36))`
      : 'drop-shadow(0 3px 4px rgba(14, 22, 9, 0.34))';

  // Helper bound to welded junction (jx, jy)
  const L = (dx: number, dy: number) => pt(jx, jy, dx, dy, leftDeg, leafScaleX);
  const R = (dx: number, dy: number) => pt(jx, jy, dx, dy, rightDeg, leafScaleX);

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      data-sleep-factor={sf.toFixed(2)}
      data-bend-deg={bendDeg.toFixed(2)}
      style={{
        filter: svgFilter,
        transition: 'filter 0.55s ease',
      }}
    >
      <defs>
        <radialGradient id={rootShadeId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(16, 24, 10, 0.72)" />
          <stop offset="65%" stopColor="rgba(22, 34, 14, 0.36)" />
          <stop offset="100%" stopColor="rgba(22, 34, 14, 0)" />
        </radialGradient>
        <linearGradient id={stemId} x1="0" y1="1" x2="0.2" y2="0">
          <stop offset="0%" stopColor="#2b3f1a" />
          <stop offset="32%" stopColor="#466528" />
          <stop offset="72%" stopColor="#6c8f3d" />
          <stop offset="100%" stopColor="#89ab50" />
        </linearGradient>
        <linearGradient id={leftId} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#9ab960" />
          <stop offset="46%" stopColor="#6c913b" />
          <stop offset="100%" stopColor="#3e5b21" />
        </linearGradient>
        <linearGradient id={rightId} x1="0.85" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor="#a7c46a" />
          <stop offset="48%" stopColor="#749840" />
          <stop offset="100%" stopColor="#426124" />
        </linearGradient>
      </defs>

      {/* Static moss soil crevice shadow anchoring the root in place */}
      <ellipse cx={rootX} cy={rootY} rx="14" ry="4.6" fill={`url(#${rootShadeId})`} />

      {/* SINGLE UNIFIED BOTANICAL RIG: stem + leaves + veins + buds rotate together around root (50, 91.5) */}
      <g
        data-testid="sprout-rig"
        style={{
          transformOrigin: `${rootX}px ${rootY}px`,
          transform: `rotate(${bendDeg.toFixed(2)}deg)`,
          transition: 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Tapered organic stem rising from moss root (50, 92) cleanly into leaf junction (50, tipY) */}
        <path
          d={`M 47.6 92.2 Q 48.2 ${midY.toFixed(1)} 48.7 ${(tipY - 0.6).toFixed(1)} L 51.3 ${(tipY - 0.4).toFixed(1)} Q 51.8 ${midY.toFixed(1)} 52.4 92.2 Z`}
          fill={`url(#${stemId})`}
          stroke="rgba(32, 48, 18, 0.32)"
          strokeWidth="0.45"
        />
        {/* Sunlit/moonlit side highlight along left face of stem */}
        <path
          d={`M 49.0 88.5 Q 49.3 ${midY.toFixed(1)} 49.6 ${(tipY + 1.8).toFixed(1)}`}
          fill="none"
          stroke={nf > 0.6 ? 'rgba(186, 212, 232, 0.26)' : 'rgba(218, 232, 174, 0.34)'}
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* Left cotyledon leaf + shading + veins welded directly to (jx, jy) */}
        <path
          d={`M ${L(0.4, 0.8)} C ${L(-9, -11.5)}, ${L(-24, -11.5)}, ${L(-28.5, -0.8)} C ${L(-24, 7.2)}, ${L(-10.5, 7.8)}, ${L(0.4, 0.8)} Z`}
          fill={`url(#${leftId})`}
          stroke="rgba(42, 62, 22, 0.36)"
          strokeWidth="0.5"
        />
        <path
          d={`M ${L(-1.5, 1.2)} C ${L(-10, 5.2)}, ${L(-21, 5.0)}, ${L(-27, -0.6)} C ${L(-21, 2.0)}, ${L(-11, 2.4)}, ${L(-1.5, 1.2)} Z`}
          fill="rgba(34, 52, 18, 0.28)"
        />
        <path
          d={`M ${L(-0.8, 0.6)} Q ${L(-13, -3.5)} ${L(-24.5, -1.0)}`}
          fill="none"
          stroke="rgba(218, 234, 174, 0.42)"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
        <path
          d={`M ${L(-9, -1.4)} Q ${L(-13, -5.2)} ${L(-17.5, -4.8)}`}
          fill="none"
          stroke="rgba(214, 230, 168, 0.24)"
          strokeWidth="0.5"
          strokeLinecap="round"
        />

        {/* Right cotyledon leaf + shading + veins welded directly to (jx, jy) */}
        <path
          d={`M ${R(-0.4, 0.8)} C ${R(7.5, -16.8)}, ${R(23.5, -18.8)}, ${R(27.5, -7.8)} C ${R(24.5, 1.5)}, ${R(11, 4.2)}, ${R(-0.4, 0.8)} Z`}
          fill={`url(#${rightId})`}
          stroke="rgba(42, 62, 22, 0.36)"
          strokeWidth="0.5"
        />
        <path
          d={`M ${R(1.6, 1.0)} C ${R(10.5, 2.2)}, ${R(21.5, 0.2)}, ${R(26.2, -7.4)} C ${R(21, -3.0)}, ${R(11.5, -0.8)}, ${R(1.6, 1.0)} Z`}
          fill="rgba(34, 52, 18, 0.25)"
        />
        <path
          d={`M ${R(0.8, 0.2)} Q ${R(13, -7.6)} ${R(24, -7.8)}`}
          fill="none"
          stroke="rgba(224, 238, 182, 0.44)"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
        <path
          d={`M ${R(9.5, -4.4)} Q ${R(13.5, -9.4)} ${R(18, -9.7)}`}
          fill="none"
          stroke="rgba(218, 234, 174, 0.24)"
          strokeWidth="0.5"
          strokeLinecap="round"
        />

        {/* Organic central shoot node welding stem and both petioles together */}
        <circle cx={jx} cy={jy + 0.2} r="1.7" fill="#5e7f33" />

        {/* Stage >= 1: emerging tender middle 3rd bud welded at (jx, jy) */}
        {safeStage >= 1 && (
          <path
            d={`M ${pt(jx, jy, 0, 0.6, sf * 8, 1 - sf * 0.1)} C ${pt(jx, jy, -4, -10, sf * 8, 1 - sf * 0.1)}, ${pt(jx, jy, 0, -18, sf * 8, 1 - sf * 0.1)}, ${pt(jx, jy, 5.5, -20, sf * 8, 1 - sf * 0.1)} C ${pt(jx, jy, 7.5, -12.5, sf * 8, 1 - sf * 0.1)}, ${pt(jx, jy, 5.5, -4, sf * 8, 1 - sf * 0.1)}, ${pt(jx, jy, 0, 0.6, sf * 8, 1 - sf * 0.1)} Z`}
            fill={`url(#${rightId})`}
            stroke="rgba(42, 62, 22, 0.35)"
            strokeWidth="0.45"
          />
        )}

        {/* Stage >= 2: secondary lower leaf pair welded onto stem at (50, tipY + 21) */}
        {safeStage >= 2 && (
          <>
            <path
              d={`M ${pt(50, tipY + 21, -0.4, 0, -sf * 16)} C ${pt(50, tipY + 21, -9, -6, -sf * 16)}, ${pt(50, tipY + 21, -19, -2, -sf * 16)}, ${pt(50, tipY + 21, -16, 4.5, -sf * 16)} C ${pt(50, tipY + 21, -13, 9, -sf * 16)}, ${pt(50, tipY + 21, -5, 6.5, -sf * 16)}, ${pt(50, tipY + 21, -0.4, 0, -sf * 16)} Z`}
              fill={`url(#${leftId})`}
              stroke="rgba(42, 62, 22, 0.3)"
              strokeWidth="0.45"
            />
            <path
              d={`M ${pt(50, tipY + 21, 0.4, 0, sf * 16)} C ${pt(50, tipY + 21, 8, -7.5, sf * 16)}, ${pt(50, tipY + 21, 18, -3.5, sf * 16)}, ${pt(50, tipY + 21, 16, 3.5, sf * 16)} C ${pt(50, tipY + 21, 13, 8, sf * 16)}, ${pt(50, tipY + 21, 5, 6, sf * 16)}, ${pt(50, tipY + 21, 0.4, 0, sf * 16)} Z`}
              fill={`url(#${rightId})`}
              stroke="rgba(42, 62, 22, 0.3)"
              strokeWidth="0.45"
            />
          </>
        )}

        {/* Stage >= 3: delicate upper twin leaflet crown welded directly above shoot node */}
        {safeStage >= 3 && (
          <>
            <path
              d={`M ${pt(jx, jy - 5, 0, 2, -sf * 18)} C ${pt(jx, jy - 5, -7.5, -6.5, -sf * 18)}, ${pt(jx, jy - 5, -16, -9, -sf * 18)}, ${pt(jx, jy - 5, -13.5, -1, -sf * 18)} C ${pt(jx, jy - 5, -11, 4.5, -sf * 18)}, ${pt(jx, jy - 5, -4.5, 5.5, -sf * 18)}, ${pt(jx, jy - 5, 0, 2, -sf * 18)} Z`}
              fill="#9cb962"
              stroke="rgba(42, 62, 22, 0.32)"
              strokeWidth="0.45"
            />
            <path
              d={`M ${pt(jx, jy - 5, 0, 2, sf * 18)} C ${pt(jx, jy - 5, 7.5, -7.5, sf * 18)}, ${pt(jx, jy - 5, 16, -10, sf * 18)}, ${pt(jx, jy - 5, 14.5, -1.5, sf * 18)} C ${pt(jx, jy - 5, 11, 4.5, sf * 18)}, ${pt(jx, jy - 5, 4.5, 5.5, sf * 18)}, ${pt(jx, jy - 5, 0, 2, sf * 18)} Z`}
              fill="#8cab52"
              stroke="rgba(42, 62, 22, 0.32)"
              strokeWidth="0.45"
            />
          </>
        )}
      </g>
    </svg>
  );
}
