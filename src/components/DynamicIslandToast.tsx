import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface DynamicIslandToastProps {
  visible: boolean;
  message: string;
}

export function DynamicIslandToast({
  visible,
  message,
}: DynamicIslandToastProps) {
  return (
    <div className="pointer-events-none fixed top-5 left-1/2 z-50 -translate-x-1/2">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.85 }}
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 26,
              mass: 0.75,
            }}
            className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#121318]/92 px-4 py-2 text-xs font-medium tracking-wide text-white shadow-[0_16px_38px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/90 text-white">
              <Check className="h-2.5 w-2.5" strokeWidth={2.8} />
            </span>
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
