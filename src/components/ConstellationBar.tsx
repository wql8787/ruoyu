import {
  BookOpen,
  Compass,
  FlaskConical,
  Image as ImageIcon,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  buildConstellationHref,
  CONSTELLATION,
  isExternalUrl,
} from '../config/constellation';
import type { PortalMode } from './ModeTogglePill';

export type ActivePlanet = 'portal' | 'blog' | 'lab' | 'gallery' | 'cv';

interface ConstellationBarProps {
  active: ActivePlanet;
  mode: PortalMode;
  onModeChange: (mode: PortalMode) => void;
  onNavigate: (hashHref: string) => void;
  onOpenCommand: () => void;
}

export function ConstellationBar({
  active,
  mode,
  onModeChange,
  onNavigate,
  onOpenCommand,
}: ConstellationBarProps) {
  const items: {
    id: 'portal' | 'blog' | 'lab' | 'gallery';
    label: string;
    href: string;
    icon: typeof Compass;
  }[] = [
    { id: 'portal', label: '首页', href: '#/', icon: Compass },
    {
      id: 'blog',
      label: '杂物堆',
      href: buildConstellationHref(CONSTELLATION.blog, mode),
      icon: BookOpen,
    },
    {
      id: 'lab',
      label: '小玩具',
      href: buildConstellationHref(CONSTELLATION.lab, mode),
      icon: FlaskConical,
    },
    {
      id: 'gallery',
      label: '藏品架',
      href: buildConstellationHref(CONSTELLATION.gallery, mode),
      icon: ImageIcon,
    },
  ];

  return (
    <header className="print:hidden fixed top-4 left-1/2 z-40 -translate-x-1/2 px-2.5 max-sm:top-0 max-sm:w-full max-sm:bg-gradient-to-b max-sm:from-[#fdfbfc] max-sm:via-[#fdfbfc]/95 max-sm:to-transparent max-sm:pt-3 max-sm:pb-2.5 sm:px-3">
      <nav
        aria-label="doki.top 杂货铺导航"
        className="doki-capsule mx-auto flex w-fit max-w-full items-center gap-0.5 rounded-full p-1"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          const external = isExternalUrl(item.href);

          if (external) {
            return (
              <a
                key={item.id}
                href={item.href}
                className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1.5 text-[11.5px] font-semibold tracking-wide whitespace-nowrap text-[#3a3a3c] transition-colors duration-200 hover:bg-white/55 hover:text-[#1d1d1f] sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <Icon className="h-3.5 w-3.5 text-[#6e6e73]" strokeWidth={1.85} />
                <span>{item.label}</span>
              </a>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.href)}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1.5 text-[11.5px] font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 sm:gap-1.5 sm:px-3 sm:text-xs ${
                isActive
                  ? 'bg-white/92 text-[#1d1d1f] shadow-[0_2px_8px_rgba(31,38,135,0.08),inset_0_1px_0_rgba(255,255,255,1)]'
                  : 'text-[#3a3a3c] hover:bg-white/55 hover:text-[#1d1d1f]'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${
                  isActive
                    ? item.id === 'lab'
                      ? 'text-[#3b82f6]'
                      : 'text-[#ff4d79]'
                    : 'text-[#6e6e73]'
                }`}
                strokeWidth={1.85}
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        <span className="mx-0.5 h-4 w-px shrink-0 bg-[#1d1d1f]/10 sm:mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenCommand}
          title="打开命令面板 (⌘K)"
          aria-label="打开命令面板"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-1.5 py-1.5 text-xs font-medium text-[#3a3a3c] transition-colors hover:bg-white/60 hover:text-[#1d1d1f] sm:px-2"
        >
          <Search className="h-3.5 w-3.5" strokeWidth={1.85} />
          <kbd className="hidden font-mono text-[10px] text-[#6e6e73] sm:inline">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={() => onModeChange(mode === 'fantasy' ? 'reality' : 'fantasy')}
          aria-pressed={mode === 'fantasy'}
          title={mode === 'fantasy' ? '当前：撒花模式（点击切回常规）' : '当前：常规模式（点击开启撒花）'}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-1.5 py-1.5 text-xs font-semibold transition-colors duration-200 sm:px-2.5 ${
            mode === 'fantasy'
              ? 'bg-[#ff4d79]/12 text-[#ff4d79]'
              : 'text-[#3a3a3c] hover:bg-white/60 hover:text-[#1d1d1f]'
          }`}
        >
          {mode === 'fantasy' ? (
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.9} />
          ) : (
            <Sun className="h-3.5 w-3.5" strokeWidth={1.9} />
          )}
          <span className="hidden sm:inline">
            {mode === 'fantasy' ? '撒花' : '常规'}
          </span>
        </button>
      </nav>
    </header>
  );
}
