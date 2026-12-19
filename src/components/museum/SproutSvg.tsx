import { useId } from 'react';

interface SproutSvgProps {
  /** Growth stage 0..3 derived from localStorage first-visit days & care */
  stage: number;
  /** Phototropic bend angle in degrees (-14..14) */
  bendDeg?: number;
  /** Brief sheen boost right after misting */
  misted?: boolean;
  className?: string;
}

/**
 * Photorealistic botanical seedling tuned to blend seamlessly into the real
 * terrarium moss lighting: organic olive-emerald gradients, clearly rooted
 * tapered stem emerging from the moss crevice, asymmetric natural leaf posture,
 * and zero neon/sticker white outlines.
 */
export function SproutSvg({ stage, bendDeg = 0, misted = false, className = '' }: SproutSvgProps) {
  const uid = useId().replace(/:/g, '');
  const stemId = `sproutStem_${uid}`;
  const leftId = `sproutLeft_${uid}`;
  const rightId = `sproutRight_${uid}`;
  const rootShadeId = `sproutRoot_${uid}`;

  const safeStage = Math.max(0, Math.min(3, stage));
  // Natural rising stem height across growth stages (Day 1 sits naturally ~28% into clear glass)
  const tipY = [40, 32, 25, 19][safeStage];
  const bend = bendDeg;
  // Natural slight S-curve even at rest so it feels grown, not stamped
  const midX = 48.5 + bend * 0.45;
  const midY = (91 + tipY) * 0.54;
  const tipX = 51.2 + bend * 1.1;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      style={{
        filter: misted
          ? 'drop-shadow(0 0 5px rgba(178, 212, 134, 0.42)) drop-shadow(0 3px 4px rgba(14, 22, 9, 0.42))'
          : 'drop-shadow(0 3px 4px rgba(14, 22, 9, 0.36))',
        transition: 'filter 0.5s ease',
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

      {/* Soft dark moss crevice shadow rooting the stem firmly into the soil */}
      <ellipse cx="50" cy="91.5" rx="14" ry="4.6" fill={`url(#${rootShadeId})`} />

      {/* Clearly visible, naturally curved tapered stem rising out of the moss */}
      <path
        d={`M 47.6 92 Q ${(midX - 1.6).toFixed(1)} ${midY.toFixed(1)} ${(tipX - 1.1).toFixed(1)} ${tipY.toFixed(1)} L ${(tipX + 1.2).toFixed(1)} ${(tipY + 0.4).toFixed(1)} Q ${(midX + 1.9).toFixed(1)} ${midY.toFixed(1)} 52.4 92 Z`}
        fill={`url(#${stemId})`}
        stroke="rgba(32, 48, 18, 0.32)"
        strokeWidth="0.45"
        style={{ transition: 'd 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      {/* Soft natural sunlit side highlight along left face of stem */}
      <path
        d={`M 49 88 Q ${(midX - 0.6).toFixed(1)} ${midY.toFixed(1)} ${(tipX - 0.3).toFixed(1)} ${(tipY + 2).toFixed(1)}`}
        fill="none"
        stroke="rgba(218, 232, 174, 0.34)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Natural asymmetric pair of unfurling botanical cotyledons */}
      <g
        transform={`translate(${tipX.toFixed(1)}, ${(tipY + 1).toFixed(1)}) rotate(${(bend * 0.72).toFixed(1)})`}
        style={{ transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {/* Left leaf: lower, gently arched outward with relaxed droop at the tip */}
        <path
          d="M -0.5 1.5 C -9 -11, -24 -11, -28.5 -0.5 C -24 7.5, -10.5 8, -0.5 1.5 Z"
          fill={`url(#${leftId})`}
          stroke="rgba(42, 62, 22, 0.36)"
          strokeWidth="0.5"
        />
        {/* Subtle organic leaf underside shading */}
        <path
          d="M -2 1.8 C -10 5.5, -21 5.2, -27 -0.4 C -21 2.2, -11 2.6, -2 1.8 Z"
          fill="rgba(34, 52, 18, 0.28)"
        />
        {/* Delicate midrib & lateral veins */}
        <path
          d="M -1.5 1 Q -13 -3.2 -24.5 -0.8"
          fill="none"
          stroke="rgba(218, 234, 174, 0.42)"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
        <path
          d="M -9 -1.2 Q -13 -5 -17.5 -4.6"
          fill="none"
          stroke="rgba(214, 230, 168, 0.24)"
          strokeWidth="0.5"
          strokeLinecap="round"
        />

        {/* Right leaf: slightly taller, gracefully lifted toward the upper-left light */}
        <path
          d="M 0.5 1.2 C 7.5 -16.5, 23.5 -18.5, 27.5 -7.5 C 24.5 1.8, 11 4.5, 0.5 1.2 Z"
          fill={`url(#${rightId})`}
          stroke="rgba(42, 62, 22, 0.36)"
          strokeWidth="0.5"
        />
        <path
          d="M 2 1.4 C 10.5 2.5, 21.5 0.5, 26.2 -7.2 C 21 -2.8, 11.5 -0.5, 2 1.4 Z"
          fill="rgba(34, 52, 18, 0.25)"
        />
        <path
          d="M 1.5 0.4 Q 13 -7.5 24 -7.6"
          fill="none"
          stroke="rgba(224, 238, 182, 0.44)"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
        <path
          d="M 9.5 -4.2 Q 13.5 -9.2 18 -9.5"
          fill="none"
          stroke="rgba(218, 234, 174, 0.24)"
          strokeWidth="0.5"
          strokeLinecap="round"
        />

        {/* Tiny organic central shoot node */}
        <circle cx="0" cy="0.8" r="1.4" fill="#5e7f33" />
      </g>

      {/* Stage >= 1: emerging tender middle 3rd bud */}
      {safeStage >= 1 && (
        <g
          transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${(bend * 0.88).toFixed(1)})`}
          style={{ transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          <path
            d="M 0 1 C -4 -10, 0 -18, 5.5 -20 C 7.5 -12.5, 5.5 -4, 0 1 Z"
            fill={`url(#${rightId})`}
            stroke="rgba(42, 62, 22, 0.35)"
            strokeWidth="0.45"
          />
        </g>
      )}

      {/* Stage >= 2: secondary lower leaf pair */}
      {safeStage >= 2 && (
        <g
          transform={`translate(${(midX + 0.5).toFixed(1)}, ${(tipY + 21).toFixed(1)}) rotate(${(bend * 0.42).toFixed(1)})`}
        >
          <path
            d="M -1 0 C -9 -6, -19 -2, -16 4.5 C -13 9, -5 6.5, -1 0 Z"
            fill={`url(#${leftId})`}
            stroke="rgba(42, 62, 22, 0.3)"
            strokeWidth="0.45"
          />
          <path
            d="M 1 0 C 8 -7.5, 18 -3.5, 16 3.5 C 13 8, 5 6, 1 0 Z"
            fill={`url(#${rightId})`}
            stroke="rgba(42, 62, 22, 0.3)"
            strokeWidth="0.45"
          />
        </g>
      )}

      {/* Stage >= 3: delicate upper twin leaflet crown */}
      {safeStage >= 3 && (
        <g
          transform={`translate(${tipX.toFixed(1)}, ${(tipY - 7).toFixed(1)}) rotate(${(bend * 1.02).toFixed(1)})`}
        >
          <path
            d="M 0 2 C -7.5 -6.5, -16 -9, -13.5 -1 C -11 4.5, -4.5 5.5, 0 2 Z"
            fill="#9cb962"
            stroke="rgba(42, 62, 22, 0.32)"
            strokeWidth="0.45"
          />
          <path
            d="M 0 2 C 7.5 -7.5, 16 -10, 14.5 -1.5 C 11 4.5, 4.5 5.5, 0 2 Z"
            fill="#8cab52"
            stroke="rgba(42, 62, 22, 0.32)"
            strokeWidth="0.45"
          />
        </g>
      )}
    </svg>
  );
}
