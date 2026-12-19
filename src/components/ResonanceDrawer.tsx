import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flower2, MessageSquareHeart, Sparkles, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

interface ResonanceDrawerProps {
  open: boolean;
  onClose: () => void;
  currentQuote: string;
}

const STORAGE_KEY = 'doki_sakura_resonance_count';

export function ResonanceDrawer({
  open,
  onClose,
  currentQuote,
}: ResonanceDrawerProps) {
  const [count, setCount] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      return Number.isFinite(saved) && saved > 0 ? saved : 128;
    } catch {
      return 128;
    }
  });
  const [pulsed, setPulsed] = useState(false);
  const giscusRef = useRef<HTMLDivElement | null>(null);

  const giscusReady = Boolean(
    SITE_CONFIG.giscus.repo &&
      SITE_CONFIG.giscus.repoId &&
      SITE_CONFIG.giscus.categoryId
  );

  useEffect(() => {
    if (!open || !giscusReady || !giscusRef.current) return;
    if (giscusRef.current.querySelector('script')) return;

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', SITE_CONFIG.giscus.repo);
    script.setAttribute('data-repo-id', SITE_CONFIG.giscus.repoId);
    script.setAttribute('data-category', SITE_CONFIG.giscus.category);
    script.setAttribute('data-category-id', SITE_CONFIG.giscus.categoryId);
    script.setAttribute('data-mapping', 'pathname');
    script.setAttribute('data-theme', 'light');
    script.setAttribute('data-lang', 'zh-CN');
    giscusRef.current.appendChild(script);
  }, [open, giscusReady]);

  const handleResonate = () => {
    setCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    setPulsed(true);
    window.setTimeout(() => setPulsed(false), 600);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="樱花共振与留言抽屉"
            className="doki-paper flex h-full w-full max-w-[400px] flex-col rounded-l-[28px] p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flower2 className="h-4 w-4 text-[#ff4d79]" strokeWidth={1.9} />
                <h2 className="text-base font-bold text-[#1d1d1f]">樱花共振与留声</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭抽屉"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1d1d1f]/8 bg-white/80 text-[#3a3a3c] hover:bg-white hover:text-[#1d1d1f]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Current Quote + Sakura Resonance Action */}
            <div className="mt-5 rounded-2xl border border-[#ff4d79]/22 bg-[#ff4d79]/[0.05] p-4">
              <p className="text-sm leading-relaxed font-medium text-[#1d1d1f]">
                “{currentQuote}”
              </p>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-mono text-xs text-[#6e6e73]">
                  共鸣次数 · <strong className="text-[#e11d48]">{count}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleResonate}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    pulsed
                      ? 'border-[#ff4d79] bg-[#ff4d79] text-white'
                      : 'border-[#ff4d79]/35 bg-white/90 text-[#e11d48] hover:bg-[#ff4d79]/10'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{pulsed ? '已收到共振' : '轻点共振'}</span>
                </button>
              </div>
            </div>

            {/* Giscus Section */}
            <div className="mt-5 flex-1 overflow-y-auto">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-[#3a3a3c]">
                <MessageSquareHeart className="h-3.5 w-3.5 text-[#3b82f6]" />
                <span>Giscus 访客留声板</span>
              </div>

              {giscusReady ? (
                <div ref={giscusRef} className="min-h-[200px]" />
              ) : (
                <div className="rounded-2xl border border-[#1d1d1f]/8 bg-white/75 p-4 text-xs leading-relaxed text-[#6e6e73]">
                  <p className="font-semibold text-[#1d1d1f]">留言板已就绪（静默占位）</p>
                  <p className="mt-1.5">
                    在 <code className="font-mono text-[#e11d48]">src/config/site.ts</code> 中填入 GitHub Discussions 的{' '}
                    <code className="font-mono">repo / repoId / categoryId</code> 后，此处将自动挂载 Giscus 评论组件，未配置前零报错。
                  </p>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
