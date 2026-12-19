import { ArrowUpRight } from 'lucide-react';

interface VesselMicroTagProps {
  label: string;
  visible: boolean;
  onClick: (e: React.MouseEvent) => void;
  positionClass?: string;
  alwaysSubtle?: boolean;
}

/**
 * Quiet, minimal hairline pill that surfaces gently beside a vessel on hover/focus.
 * Zero boxy frames around the glass itself.
 */
export function VesselMicroTag({
  label,
  visible,
  onClick,
  positionClass = 'top-1/2 -right-3 -translate-y-1/2 translate-x-full',
  alwaysSubtle = false,
}: VesselMicroTagProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className={`vessel-micro-tag absolute z-30 flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-light tracking-[0.22em] whitespace-nowrap focus:outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#e6cfa3]/70 ${positionClass} ${
        visible
          ? 'pointer-events-auto opacity-100'
          : alwaysSubtle
            ? 'pointer-events-auto opacity-78'
            : 'pointer-events-none opacity-0'
      }`}
      aria-label={`进入 ${label}`}
    >
      <span className="font-museum-serif">{label}</span>
      <ArrowUpRight className="h-3 w-3 opacity-80" strokeWidth={1.5} />
    </button>
  );
}
