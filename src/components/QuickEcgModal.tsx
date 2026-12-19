import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ArrowUpRight, FlaskConical, X } from 'lucide-react';

interface QuickEcgModalProps {
  open: boolean;
  onClose: () => void;
  onOpenFullLab: () => void;
}

const RHYTHM_CHIPS = [
  { name: '正常窦性心律 (NSR)', bpm: '60–100 BPM', note: 'P 波规律直立，R-R 间期匀齐' },
  { name: '窦性心动过速', bpm: '> 100 BPM', note: '窦房结节律加快，QRS 仍窄' },
  { name: '心房颤动 (AF)', bpm: '绝对不齐', note: 'P 波消失代之以 f 波，R-R 不规则' },
  { name: '室性期前收缩 (PVC)', bpm: '宽大畸形', note: '提前宽 QRS，多伴完全代偿间歇' },
];

export function QuickEcgModal({
  open,
  onClose,
  onOpenFullLab,
}: QuickEcgModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/42 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="ECG 快捷实验室"
            className="doki-paper w-full max-w-[480px] rounded-[26px] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3b82f6]/12 text-[#3b82f6]">
                  <Activity className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#3b82f6] uppercase">
                    LEAD II · QUICK MONITOR
                  </div>
                  <h2 className="text-base font-bold text-[#1d1d1f]">
                    心电波形速览
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1d1d1f]/8 bg-white/80 text-[#3a3a3c] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {RHYTHM_CHIPS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-white/85 bg-white/75 p-3"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#1d1d1f]">
                      {item.name}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10.5px] font-semibold text-[#3b82f6]">
                    {item.bpm}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#6e6e73]">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#1d1d1f]/8 pt-4">
              <span className="text-[11px] text-[#6e6e73]">
                完整走纸速度切换与合成滴答声请进入实验舱
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullLab();
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#3b82f6] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2563eb]"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                <span>打开完全体 ECG</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
