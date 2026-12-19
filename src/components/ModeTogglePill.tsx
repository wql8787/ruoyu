import { motion } from 'framer-motion';
import { Compass, Sparkles } from 'lucide-react';

export type PortalMode = 'reality' | 'fantasy';

interface ModeTogglePillProps {
  mode: PortalMode;
  onChange: (mode: PortalMode) => void;
}

const OPTIONS: { id: PortalMode; label: string; icon: typeof Compass }[] = [
  { id: 'reality', label: '常规', icon: Compass },
  { id: 'fantasy', label: '撒花', icon: Sparkles },
];

export function ModeTogglePill({ mode, onChange }: ModeTogglePillProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="liquid-glass-card fixed top-5 right-6 z-30 inline-flex items-center gap-0.5 rounded-full p-1"
      role="tablist"
      aria-label="界面模式切换"
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide transition-colors duration-200 focus:outline-none ${
              active
                ? 'text-[#1d1d1f]'
                : 'text-[#3a3a3c] hover:text-[#1d1d1f]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="mode-pill-indicator"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-white/85 shadow-[0_2px_8px_rgba(31,38,135,0.08),inset_0_1px_0_rgba(255,255,255,1)]"
              />
            )}
            <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </motion.div>
  );
}
