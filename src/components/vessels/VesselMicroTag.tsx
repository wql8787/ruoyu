import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface VesselMicroTagProps {
  label: string;
  visible: boolean;
  onClick: (e: React.MouseEvent) => void;
  /** Which side of the vessel this tag sits on, used to project the invisible hover bridge inward */
  side?: 'left' | 'right';
  positionClass?: string;
  alwaysSubtle?: boolean;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  testId?: string;
}

/**
 * Quiet, minimal hairline pill that surfaces gently beside a vessel on hover/focus.
 * - Visual pill stays ultra-refined and unchanged in size.
 * - Outer transparent button provides a generous 12px invisible hit padding on all sides
 *   plus an inward invisible bridge corridor overlapping the vessel edge so slow diagonal
 *   pointer trajectories never lose hover or require pixel-perfect aiming.
 * - Stops both pointerDown and click propagation so clicking the tag never triggers
 *   vessel-body animations (mist, cork pop, clipboard copy, heartbeat boost, chimes).
 */
export function VesselMicroTag({
  label,
  visible,
  onClick,
  side = 'right',
  positionClass = 'top-1/2 -right-3 -translate-y-1/2 translate-x-full',
  alwaysSubtle = false,
  onPointerEnter,
  onPointerLeave,
  testId,
}: VesselMicroTagProps) {
  const interactive = visible || alwaysSubtle;
  // Project an invisible bridge inward toward the vessel + generous 12px clickable padding around pill
  const bridgePadClass =
    side === 'left'
      ? 'py-3.5 pl-3 pr-7 -mr-4'
      : 'py-3.5 pr-3 pl-7 -ml-4';

  return (
    <button
      type="button"
      data-testid={testId}
      data-tag-visible={visible ? 'true' : 'false'}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={(e) => {
        e.stopPropagation();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className={`group/tag absolute z-40 flex cursor-pointer items-center bg-transparent focus:outline-none ${bridgePadClass} ${positionClass} ${
        interactive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-label={`进入 ${label}`}
      tabIndex={interactive ? 0 : -1}
    >
      <span
        className={`vessel-micro-tag flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-light tracking-[0.22em] whitespace-nowrap group-focus-visible/tag:opacity-100 group-focus-visible/tag:ring-2 group-focus-visible/tag:ring-[#e6cfa3]/70 ${
          visible
            ? 'opacity-100'
            : alwaysSubtle
              ? 'opacity-78'
              : 'opacity-0'
        }`}
      >
        <span className="font-museum-serif">{label}</span>
        <ArrowUpRight className="h-3 w-3 opacity-80" strokeWidth={1.5} />
      </span>
    </button>
  );
}
