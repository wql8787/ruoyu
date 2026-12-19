import { Palette, Sparkles, Stethoscope } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface ProfileCardProps {
  onNavigate: (hashHref: string) => void;
}

const TAGS = [
  {
    label: 'Nursing',
    href: '#/lab',
    icon: Stethoscope,
    accent: 'text-rose-500',
  },
  {
    label: 'Yuri · ACG',
    href: '#/gallery?tab=acg',
    icon: Sparkles,
    accent: 'text-pink-500',
  },
  {
    label: 'AI Art',
    href: '#/gallery?tab=art',
    icon: Palette,
    accent: 'text-sky-500',
  },
];

export function ProfileCard({ onNavigate }: ProfileCardProps) {
  return (
    <GlassCard className="col-span-1 flex flex-col justify-center px-6 py-6 md:col-span-2 md:row-span-2 md:px-7">
      <div className="flex items-center gap-4">
        <div className="shrink-0 rounded-full bg-white/70 p-1 shadow-[0_6px_18px_rgba(31,38,135,0.1)] ring-1 ring-white/85">
          <img
            src="./assets/avatar.jpg"
            alt="若愚头像"
            className="h-[78px] w-[78px] rounded-full object-cover"
          />
        </div>

        <h1 className="text-[2.15rem] leading-none font-bold tracking-tight text-[#1d1d1f]">
          若愚
        </h1>
      </div>

      <div className="mt-5">
        <p className="text-[16px] leading-relaxed font-semibold text-[#1d1d1f]">
          在 <span className="text-[#e11d48]">医疗现实</span> 与{' '}
          <span className="text-[#007aff]">数字幻想</span> 之间。
        </p>
        <p className="mt-1 text-sm font-medium tracking-wide text-[#3a3a3c]">
          Nursing Student &amp; Digital Creator.
        </p>
      </div>

      <div className="my-5 h-px w-full bg-white/60" />

      <div className="flex flex-wrap gap-2">
        {TAGS.map((tag) => {
          const Icon = tag.icon;
          return (
            <button
              key={tag.label}
              type="button"
              onClick={() => onNavigate(tag.href)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/80 bg-white/68 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#1d1d1f] shadow-[0_2px_10px_rgba(31,38,135,0.05),inset_0_1px_0_rgba(255,255,255,0.92)] transition-colors hover:border-white hover:bg-white/92"
            >
              <Icon className={`h-3.5 w-3.5 ${tag.accent}`} strokeWidth={1.85} />
              <span>{tag.label}</span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}
