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
 * Delicate living SVG sprout that grows taller and unfurls new leaves
 * over days and bends softly toward the visitor's cursor.
 */
export function SproutSvg({ stage, bendDeg = 0, misted = false, className = '' }: SproutSvgProps) {
  const uid = useId().replace(/:/g, '');
  const stemId = `sproutStem_${uid}`;
  const leftId = `sproutLeft_${uid}`;
  const rightId = `sproutRight_${uid}`;

  const safeStage = Math.max(0, Math.min(3, stage));
  // Stem height rises gently with stage
  const tipY = [54, 42, 31, 22][safeStage];
  const cpX = 50 + bendDeg * 0.45;
  const tipX = 50 + bendDeg * 1.1;

  return (
    <svg
      viewBox="0 0 100 96"
      className={className}
      aria-hidden="true"
      style={{
        filter: misted
          ? 'drop-shadow(0 0 5px rgba(176, 232, 146, 0.55))'
          : 'drop-shadow(0 2px 3px rgba(18, 28, 12, 0.34))',
        transition: 'filter 0.5s ease',
      }}
    >
      <defs>
        <linearGradient id={stemId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#4f742b" />
          <stop offset="55%" stopColor="#7ca644" />
          <stop offset="100%" stopColor="#b0d46b" />
        </linearGradient>
        <linearGradient id={leftId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c5e683" />
          <stop offset="100%" stopColor="#5e8d32" />
        </linearGradient>
        <linearGradient id={rightId} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d2ef94" />
          <stop offset="100%" stopColor="#699938" />
        </linearGradient>
      </defs>

      {/* Natural soft contact shadow on the moss soil */}
      <ellipse cx="50" cy="86" rx="11" ry="3.2" fill="rgba(16, 24, 10, 0.42)" />

      {/* Main supple stem */}
      <path
        d={`M 50 85 Q ${cpX.toFixed(1)} ${((85 + tipY) * 0.52).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`}
        fill="none"
        stroke={`url(#${stemId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        style={{ transition: 'd 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />

      {/* Lower cotyledon pair (always present) */}
      <g
        transform={`translate(${tipX.toFixed(1)}, ${(tipY + 3).toFixed(1)}) rotate(${(bendDeg * 0.75).toFixed(1)})`}
        style={{ transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {/* Left rounded leaf */}
        <path
          d="M 0 0 C -9 -10, -22 -7, -20 2 C -17 9, -6 7, 0 0 Z"
          fill={`url(#${leftId})`}
        />
        <path
          d="M -1 0 Q -10 -2 -16 1"
          fill="none"
          stroke="rgba(235, 248, 198, 0.55)"
          strokeWidth="0.7"
          strokeLinecap="round"
        />

        {/* Right rounded leaf */}
        <path
          d="M 0 0 C 8 -12, 23 -9, 21 1 C 18 8, 6 7, 0 0 Z"
          fill={`url(#${rightId})`}
        />
        <path
          d="M 1 0 Q 10 -3 17 0"
          fill="none"
          stroke="rgba(242, 252, 210, 0.6)"
          strokeWidth="0.7"
          strokeLinecap="round"
        />
      </g>

      {/* Stage >= 1: emerging tender middle bud */}
      {safeStage >= 1 && (
        <g
          transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${(bendDeg * 0.9).toFixed(1)})`}
          style={{ transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          <path
            d="M 0 1 C -4 -9, -1 -16, 4 -18 C 6 -12, 5 -4, 0 1 Z"
            fill={`url(#${rightId})`}
            opacity="0.95"
          />
        </g>
      )}

      {/* Stage >= 2: secondary lower leaf pair */}
      {safeStage >= 2 && (
        <g
          transform={`translate(${(50 + bendDeg * 0.55).toFixed(1)}, ${(tipY + 18).toFixed(1)}) rotate(${(bendDeg * 0.45).toFixed(1)})`}
        >
          <path
            d="M 0 0 C -8 -6, -18 -2, -16 4 C -13 9, -5 6, 0 0 Z"
            fill={`url(#${leftId})`}
            opacity="0.92"
          />
          <path
            d="M 0 0 C 8 -7, 17 -3, 15 4 C 12 8, 5 6, 0 0 Z"
            fill={`url(#${rightId})`}
            opacity="0.92"
          />
        </g>
      )}

      {/* Stage >= 3: delicate upper twin leaflet crown */}
      {safeStage >= 3 && (
        <g
          transform={`translate(${tipX.toFixed(1)}, ${(tipY - 5).toFixed(1)}) rotate(${(bendDeg * 1.05).toFixed(1)})`}
        >
          <path
            d="M 0 2 C -7 -6, -15 -9, -13 -1 C -11 4, -4 5, 0 2 Z"
            fill="#d9f2a0"
          />
          <path
            d="M 0 2 C 7 -7, 15 -10, 14 -2 C 11 4, 4 5, 0 2 Z"
            fill="#cce98e"
          />
        </g>
      )}
    </svg>
  );
}
