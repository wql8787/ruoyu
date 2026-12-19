import { AnimatePresence, motion } from 'framer-motion';
import { Award, Dices, Usb, X } from 'lucide-react';

interface UsbBsodModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Pure frontend, harmless BSOD-parody glass modal triggered by typing `usb` in ⌘K.
 */
export function UsbBsodModal({ open, onClose }: UsbBsodModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0044a8]/65 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="U盘丢失恶搞弹窗"
            className="w-full max-w-[520px] rounded-[28px] border border-white/35 bg-[#0a5bd3]/88 p-7 text-white shadow-[0_24px_64px_rgba(0,24,80,0.45)] backdrop-blur-xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="font-mono text-6xl leading-none font-light select-none">
                :(
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-2.5 py-1 font-mono text-[10.5px] text-white/90">
                <Usb className="h-3.5 w-3.5" />
                <span>纯前端恶搞</span>
              </span>
            </div>

            <h2 className="mt-5 text-lg leading-snug font-bold tracking-tight sm:text-xl">
              检测到你似乎拔掉了装机 U 盘：系统暂时失忆中（0x0000_U_PAN_MISSING）
            </h2>

            <p className="mt-3 text-xs leading-relaxed text-white/82 sm:text-[13px]">
              别慌，你的硬盘没坏，只是引导分区大概率跟着那根 16G 小铁块一块儿离开工位了。
              （好吧其实这只是个彩蛋弹窗，顺便纪念一下我第一次装台式机翻的车。）
            </p>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/20 pt-5">
              <span className="font-mono text-[10.5px] text-white/65">
                STOP CODE: EFI_LEFT_ON_FLASH_DRIVE
              </span>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 cursor-pointer rounded-full bg-white px-5 py-2 text-xs font-bold text-[#0a5bd3] shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                把 U 盘插回去
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface GachaNoticeModalProps {
  open: boolean;
  onClose: () => void;
  onGoToDecider: () => void;
}

export function GachaNoticeModal({
  open,
  onClose,
  onGoToDecider,
}: GachaNoticeModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/38 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="禁止抽卡提示"
            className="doki-paper w-full max-w-[400px] rounded-[26px] p-6 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ff4d79]/12 text-[#ff4d79]">
              <Dices className="h-6 w-6" />
            </div>
            <p className="mt-4 text-sm leading-relaxed font-semibold text-[#1d1d1f]">
              本店禁止抽卡二游，请出门左转；想抽请去「今日瞎抽机」。
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-[#1d1d1f]/12 bg-white/80 px-4 py-1.5 text-xs font-semibold text-[#3a3a3c] hover:bg-white"
              >
                行吧
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToDecider();
                }}
                className="cursor-pointer rounded-full bg-[#ff4d79] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#e11d48]"
              >
                去「今日瞎抽机」
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface PetAchievementModalProps {
  open: boolean;
  onClose: () => void;
  pokeCount: number;
}

export function PetAchievementModal({
  open,
  onClose,
  pokeCount,
}: PetAchievementModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/32 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="隐藏成就弹窗"
            className="doki-paper relative w-full max-w-[360px] rounded-[26px] border-[#fbbf24]/50 p-6 text-center"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭"
              className="absolute top-3.5 right-3.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#6e6e73] hover:bg-black/5 hover:text-[#1d1d1f]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-600">
              <Award className="h-6 w-6" />
            </div>

            <div className="mt-3 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-amber-600 uppercase">
              HIDDEN ACHIEVEMENT · LOCAL
            </div>
            <h2 className="mt-1 text-base font-bold text-[#1d1d1f]">
              解锁隐藏成就：比我还闲的访客
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6e6e73]">
              你已经在本机累计戳了它 <strong className="text-[#1d1d1f]">{pokeCount}</strong> 次。
              <br />
              （纯浏览器本地计数，放心，没有假的全网数字）
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 cursor-pointer rounded-full bg-[#1d1d1f] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#3a3a3c]"
            >
              收下贴纸
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
