import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Mail, MessageSquare, X } from 'lucide-react';
import { museumAudio } from '../../../audio/museumAudio';
import { MUSEUM_OWNER } from '../../../data/museum';

interface LetterModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Cotton-paper letter modal for Vessel 06 (#/letter).
 * Provides one-click mailto, copy email, GitHub link, and a clean reserved Giscus slot.
 */
export function LetterModal({ open, onClose }: LetterModalProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    museumAudio.unlockFromGesture();
    museumAudio.playStamp();
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(MUSEUM_OWNER.email);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = MUSEUM_OWNER.email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // Ignore restricted clipboard environment
      }
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181b17]/58 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="瓶中信"
      data-testid="letter-modal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#dcd3c0] bg-[#faf5ea] text-[#2b2d28] shadow-[0_28px_80px_rgba(12,16,12,0.42)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭信笺"
          className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#2b2d28]/12 text-[#5c6057] transition-colors hover:bg-[#2b2d28]/8"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <div className="px-7 pt-8 pb-7">
          <div className="flex items-center gap-2 text-[10px] tracking-[0.26em] text-[#898477] uppercase">
            <span>Specimen No. 06 · Letter</span>
          </div>

          <h2 className="font-museum-serif mt-3 text-2xl font-normal tracking-[0.14em] text-[#242622]">
            瓶中信
          </h2>
          <p className="mt-2 text-[13.5px] leading-6 text-[#595d54]">
            若有话想说，或想交换一份歌单与画片，随时来信。
          </p>

          {/* Direct mail box */}
          <div className="mt-6 rounded-xl border border-[#e3dac7] bg-white/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[13px] text-[#32362f]">{MUSEUM_OWNER.email}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#2b2d28]/15 bg-[#faf5ea] px-3 py-1 text-xs text-[#3b3e37] transition-colors hover:border-[#2b2d28]/35"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#8f3825]" strokeWidth={1.8} />
                    <span className="text-[#8f3825]">已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>复制</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2.5">
              <a
                href={`mailto:${MUSEUM_OWNER.email}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3a4037] px-4 py-1.5 text-xs tracking-[0.1em] text-[#faf5ea] transition-colors hover:bg-[#2c3129]"
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>写一封信</span>
              </a>

              <a
                href={MUSEUM_OWNER.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2b2d28]/16 bg-white px-3.5 py-1.5 text-xs tracking-[0.08em] text-[#353932] transition-colors hover:border-[#2b2d28]/35"
              >
                <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* Reserved quiet Giscus guestbook slot (zero fake comments) */}
          <div className="mt-5 rounded-xl border border-dashed border-[#d8ceba] bg-[#f4eee0]/65 px-4 py-3.5">
            <div className="flex items-center gap-2 text-xs text-[#6f7268]">
              <MessageSquare className="h-3.5 w-3.5 opacity-75" strokeWidth={1.5} />
              <span>留言簿插槽已预留（待接入 Giscus）</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
