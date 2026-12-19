import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  Headphones,
  Radio,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { getExamDaysRemaining, SITE_CONFIG } from '../config/site';

interface NowModalProps {
  open: boolean;
  onClose: () => void;
  onGoToFocus: () => void;
}

export function NowModal({ open, onClose, onGoToFocus }: NowModalProps) {
  const daysLeft = getExamDaysRemaining();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/38 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Now 近况卡"
            className="doki-paper w-full max-w-[440px] rounded-[26px] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-emerald-600 uppercase">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>NOW · {SITE_CONFIG.now.updatedAt}</span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-[#1d1d1f]">
                  {SITE_CONFIG.now.status}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭近况卡"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1d1d1f]/8 bg-white/80 text-[#3a3a3c] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* RN Exam Countdown */}
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#3b82f6]/25 bg-[#3b82f6]/[0.06] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <CalendarClock className="h-4 w-4 text-[#3b82f6]" />
                <div>
                  <div className="text-xs font-semibold text-[#1d1d1f]">
                    {SITE_CONFIG.exam.title}
                  </div>
                  <div className="font-mono text-[10.5px] text-[#6e6e73]">
                    {SITE_CONFIG.exam.targetDate}
                    {SITE_CONFIG.exam.estimated ? '（暂估）' : ''}
                  </div>
                </div>
              </div>
              <div className="font-mono text-base font-bold text-[#2563eb] tabular-nums">
                {SITE_CONFIG.exam.shortLabel} · D-{daysLeft}
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-[#3a3a3c]">
              <div className="flex items-start gap-2.5 rounded-xl bg-white/75 p-3">
                <Radio className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff4d79]" />
                <div>
                  <div className="font-semibold text-[#1d1d1f]">近期专注</div>
                  <p className="mt-0.5 leading-relaxed">{SITE_CONFIG.now.focus}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-white/75 p-3">
                <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3b82f6]" />
                <div>
                  <div className="font-semibold text-[#1d1d1f]">在读与在看</div>
                  <p className="mt-0.5">{SITE_CONFIG.now.reading}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-white/75 p-3">
                <Headphones className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-500" />
                <div>
                  <div className="font-semibold text-[#1d1d1f]">背景声景</div>
                  <p className="mt-0.5">{SITE_CONFIG.now.listening}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#1d1d1f]/8 pt-4">
              <span className="inline-flex items-center gap-1 text-[11px] text-[#6e6e73]">
                <Sparkles className="h-3 w-3 text-[#ff4d79]" />
                <span>心境：{SITE_CONFIG.now.mood}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToFocus();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1d1d1f] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3a3a3c]"
              >
                <Timer className="h-3.5 w-3.5" />
                <span>进入专注学习钟</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
