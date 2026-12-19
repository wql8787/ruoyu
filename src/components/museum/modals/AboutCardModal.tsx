import { useEffect } from 'react';
import { ArrowUpRight, BookOpen, Github, Mail, X } from 'lucide-react';
import { MUSEUM_OWNER } from '../../../data/museum';

interface AboutCardModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (hash: string) => void;
}

/**
 * Minimal fold-card museum placard for 「若愚」 (#/about).
 * Strictly calm, restrained copy with public alias only.
 */
export function AboutCardModal({ open, onClose, onNavigate }: AboutCardModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181b17]/58 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="馆藏名片 · 若愚"
      data-testid="about-modal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#d9d2c2]/70 bg-[#f6f2e9] text-[#282b26] shadow-[0_28px_80px_rgba(12,16,12,0.42)]"
      >
        {/* Subtle fold-card top brass accent rule */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#b89a64]/30 via-[#c8aa72] to-[#b89a64]/30" />

        <button
          type="button"
          onClick={onClose}
          aria-label="关闭名片"
          className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#282b26]/12 text-[#52574e] transition-colors hover:bg-[#282b26]/8 hover:text-[#1f221d]"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <div className="px-7 pt-8 pb-7">
          <p className="text-[10px] tracking-[0.28em] text-[#7a7d72] uppercase">
            Specimen No. 01 · Cloche
          </p>

          <div className="mt-5 flex items-center gap-4">
            <img
              src={MUSEUM_OWNER.avatar}
              alt={MUSEUM_OWNER.name}
              className="h-16 w-16 rounded-full border border-[#c8bc9f] object-cover shadow-xs"
            />
            <div>
              <h2 className="font-museum-serif text-2xl font-normal tracking-[0.16em] text-[#222520]">
                {MUSEUM_OWNER.name}
              </h2>
              <p className="mt-1 text-xs tracking-[0.18em] text-[#787c71]">
                {MUSEUM_OWNER.enName} · doki.top
              </p>
            </div>
          </div>

          <div className="my-6 h-px w-full bg-[#ded7c8]" />

          <div className="space-y-2.5 text-[14px] leading-7 text-[#40443d]">
            {MUSEUM_OWNER.bioLines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <a
              href={MUSEUM_OWNER.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#282b26]/16 bg-white/75 px-3.5 py-1.5 text-xs tracking-[0.08em] text-[#2e322c] transition-colors hover:border-[#282b26]/35 hover:bg-white"
            >
              <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" strokeWidth={1.5} />
            </a>

            <button
              type="button"
              onClick={() => onNavigate('#/letter')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#282b26]/16 bg-white/75 px-3.5 py-1.5 text-xs tracking-[0.08em] text-[#2e322c] transition-colors hover:border-[#282b26]/35 hover:bg-white"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>瓶中信</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('#/notes')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#282b26]/16 bg-white/75 px-3.5 py-1.5 text-xs tracking-[0.08em] text-[#2e322c] transition-colors hover:border-[#282b26]/35 hover:bg-white"
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>慢写日志</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
