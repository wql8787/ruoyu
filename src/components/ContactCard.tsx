import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { GlassCard } from './GlassCard';

const EMAIL_ADDRESS = SITE_CONFIG.email;

interface ContactCardProps {
  onCopied: () => void;
}

export function ContactCard({ onCopied }: ContactCardProps) {
  const [copiedRecently, setCopiedRecently] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = EMAIL_ADDRESS;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedRecently(true);
      onCopied();
      window.setTimeout(() => setCopiedRecently(false), 1800);
    } catch {
      onCopied();
    }
  };

  return (
    <GlassCard className="col-span-1 min-h-[136px] p-0 md:col-span-1 md:row-span-1 md:min-h-0">
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label={`点击复制邮箱 ${EMAIL_ADDRESS}`}
        className="group flex h-full w-full cursor-pointer flex-col items-center justify-center px-4 py-3.5 text-center focus:outline-none"
      >
        <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-white/80 bg-white/65 text-[#1d1d1f] shadow-[0_4px_12px_rgba(31,38,135,0.06),inset_0_1px_0_rgba(255,255,255,0.95)]">
          {copiedRecently ? (
            <Check className="h-4 w-4 text-emerald-500" strokeWidth={2.2} />
          ) : (
            <Mail className="h-4 w-4 text-[#007aff]" strokeWidth={1.85} />
          )}
        </div>

        <div className="text-xs leading-snug font-semibold tracking-tight text-[#1d1d1f] tabular-nums">
          383502661
          <br />
          @qq.com
        </div>

        <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-[#3a3a3c] transition-colors group-hover:text-[#007aff]">
          <Copy className="h-2.5 w-2.5" strokeWidth={2} />
          <span>{copiedRecently ? 'COPIED' : 'CLICK TO COPY'}</span>
        </div>
      </button>
    </GlassCard>
  );
}
