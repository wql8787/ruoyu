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
 * Expressive, clearly legible living SVG sprout rising decisively from the moss
 * even on Day 1 (Stage 0), with delicate leaf veins and warm backlit rim edge.
 */
export function SproutSvg({ stage, bendDeg = 0, misted = false, className = '' }: SproutSvgProps) {
  const uid = useId().replace(/:/g, '');
  const stemId = `sproutStem_${uid}`;
  const leftId = `sproutLeft_${uid}`;
  const rightId = `sproutRight_${uid}`;

  const safeStage = Math.max(0, Math.min(3, stage));
  // Even on Day 1 (stage 0), stem rises generously out of the moss (~30% of clear glass height)
  const tipY = [36, 28, 22, 16][safeStage];
  const cpX = 50 + bendDeg * 0.52;
  const tipX = 50 + bendDeg * 1.15;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      style={{
        filter: misted
          ? 'drop-shadow(0 0 7px rgba(196, 245, 148, 0.72)) drop-shadow(0 2px 3px rgba(16, 26, 10, 0.42))'
          : 'drop-shadow(0 2px 4px rgba(16, 28, 10, 0.42))',
        transition: 'filter 0.5s ease',
      }}
    >
      <defs>
        <linearGradient id={stemId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#3c6220" />
          <stop offset="48%" stopColor="#72ab38" />
          <stop offset="100%" stopColor="#c7ea78" />
        </linearGradient>
        <linearGradient id={leftId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2f79d" />
          <stop offset="48%" stopColor="#8bc745" />
          <stop offset="100%" stopColor="#467a22" />
        </linearGradient>
        <linearGradient id={rightId} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eafba8" />
          <stop offset="45%" stopColor="#94cf4c" />
          <stop offset="100%" stopColor="#4f8527" />
        </linearGradient>
      </defs>

      {/* Soft grounding shadow tucked into the moss surface */}
      <ellipse cx="50" cy="91" rx="13" ry="3.8" fill="rgba(14, 24, 9, 0.48)" />

      {/* Main graceful curved supple stem with subtle warm sunlit highlight */}
      <path
        d={`M 50 90 Q ${cpX.toFixed(1)} ${((90 + tipY) * 0.53).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`}
        fill="none"
        stroke={`url(#${stemId})`}
        strokeWidth="3.3"
        strokeLinecap="round"
        style={{ transition: 'd 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      <path
        d={`M 49.4 89 Q ${(cpX - 0.7).toFixed(1)} ${((90 + tipY) * 0.53).toFixed(1)} ${(tipX - 0.5).toFixed(1)} ${tipY.toFixed(1)}`}
        fill="none"
        stroke="rgba(244, 255, 206, 0.62)"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      {/* Primary twin cotyledon leaves — lively, legible silhouette even on Day 1 */}
      <g
        transform={`translate(${tipX.toFixed(1)}, ${(tipY + 2).toFixed(1)}) rotate(${(bendDeg * 0.78).toFixed(1)})`}
        style={{ transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {/* Left rounded sunlit leaf */}
        <path
          d="M 0 1 C -11 -16, -32 -12, -29 2 C -26 12, -9 10, 0 1 Z"
          fill={`url(#${leftId})`}
          stroke="rgba(246, 255, 210, 0.72)"
          strokeWidth="0.9"
        />
        {/* Delicate leaf vein & warm rim highlight */}
        <path
          d="M -2 0.5 Q -13 -3.5 -24 0.5"
          fill="none"
          stroke="rgba(248, 255, 222, 0.72)"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
        <path
          d="M -9 -1.2 Q -13 -5.5 -17 -5"
          fill="none"
          stroke="rgba(245, 255, 214, 0.45)"
          strokeWidth="0.6"
          strokeLinecap="round"
        />

        {/* Right slightly higher poised leaf */}
        <path
          d="M 0 1 C 10 -19, 34 -14, 30 0 C 26 11, 9 10, 0 1 Z"
          fill={`url(#${rightId})`}
          stroke="rgba(248, 255, 214, 0.78)"
          strokeWidth="0.95"
        />
        <path
          d="M 2 0 Q 14 -5 25 -1"
          fill="none"
          stroke="rgba(250, 255, 226, 0.76)"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
        <path
          d="M 10 -2.2 Q 15 -7 19 -6.5"
          fill="none"
          stroke="rgba(246, 255, 216, 0.45)"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
      </g>

      {/* Stage >= 1: emerging tender middle 3rd bud */}
      {safeStage >= 1 && (
        <g
          transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${(bendDeg * 0.92).toFixed(1)})`}
          style={{ transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          <path
            d="M 0 1 C -5 -11, -1 -20, 5 -22 C 8 -14, 6 -5, 0 1 Z"
            fill={`url(#${rightId})`}
            stroke="rgba(248, 255, 218, 0.72)"
            strokeWidth="0.8"
          />
        </g>
      )}

      {/* Stage >= 2: secondary lower leaf pair */}
      {safeStage >= 2 && (
        <g
          transform={`translate(${(50 + bendDeg * 0.55).toFixed(1)}, ${(tipY + 22).toFixed(1)}) rotate(${(bendDeg * 0.45).toFixed(1)})`}
        >
          <path
            d="M 0 0 C -9 -7, -21 -2, -18 5 C -15 10, -6 7, 0 0 Z"
            fill={`url(#${leftId})`}
            stroke="rgba(242, 255, 206, 0.55)"
            strokeWidth="0.7"
          />
          <path
            d="M 0 0 C 9 -8, 20 -3, 18 5 C 14 9, 6 7, 0 0 Z"
            fill={`url(#${rightId})`}
            stroke="rgba(242, 255, 206, 0.55)"
            strokeWidth="0.7"
          />
        </g>
      )}

      {/* Stage >= 3: delicate upper twin leaflet crown */}
      {safeStage >= 3 && (
        <g
          transform={`translate(${tipX.toFixed(1)}, ${(tipY - 7).toFixed(1)}) rotate(${(bendDeg * 1.05).toFixed(1)})`}
        >
          <path
            d="M 0 2 C -8 -7, -17 -10, -15 -1 C -12 5, -5 6, 0 2 Z"
            fill="#e2f7a0"
            stroke="rgba(250, 255, 224, 0.7)"
            strokeWidth="0.7"
          />
          <path
            d="M 0 2 C 8 -8, 17 -11, 16 -2 C 12 5, 5 6, 0 2 Z"
            fill="#d4f18e"
            stroke="rgba(250, 255, 224, 0.7)"
            strokeWidth="0.7"
          />
        </g>
      )}
    </svg>
  );
}
