import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Compass,
  Dices,
  FileText,
  Film,
  FlaskConical,
  HeartPulse,
  Image as ImageIcon,
  MapPin,
  Search,
  Sparkles,
  Timer,
  Usb,
  X,
} from 'lucide-react';
import {
  buildBlogCategoryUrl,
  buildConstellationHref,
  CONSTELLATION,
} from '../config/constellation';
import type { BlogPostIndexItem } from '../hooks/useBlogPosts';
import type { PortalMode } from './ModeTogglePill';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  mode: PortalMode;
  posts: BlogPostIndexItem[];
  onNavigate: (hashHref: string) => void;
  onTriggerSakuraBurst: () => void;
  onTriggerPulse: () => void;
  onTriggerUsb: () => void;
  onTriggerGacha: () => void;
}

interface CommandItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  keywords: string;
  icon: typeof Compass;
  accent?: string;
  external?: boolean;
  hiddenByDefault?: boolean;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  mode,
  posts,
  onNavigate,
  onTriggerSakuraBurst,
  onTriggerPulse,
  onTriggerUsb,
  onTriggerGacha,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const qLower = query.trim().toLowerCase();

    const base: CommandItem[] = [
      {
        id: 'planet-portal',
        group: '导航',
        title: '首页 · doki.top',
        subtitle: '回到 4×3 樱花玻璃桌面',
        keywords: 'portal home doki 首页',
        icon: Compass,
        accent: 'text-[#ff4d79]',
        action: () => {
          onNavigate('#/');
          onClose();
        },
      },
      {
        id: 'planet-blog',
        group: '导航',
        title: '杂物堆 · blog.doki.top',
        subtitle: '装机翻车、追番碎念、游记和备考小抄',
        keywords: 'blog 杂物堆 博客 tinkering',
        icon: BookOpen,
        accent: 'text-[#ff4d79]',
        external: true,
        action: () => {
          window.open(
            buildConstellationHref(CONSTELLATION.blog, mode),
            '_blank',
            'noopener,noreferrer'
          );
          onClose();
        },
      },
      {
        id: 'planet-lab-decider',
        group: '小玩具',
        title: '今日瞎抽机（Decider）',
        subtitle: '晚饭/摸鱼/救命/乱来挑战，可自己塞选项',
        keywords: 'lab decider 抽签 转盘 瞎抽 晚饭',
        icon: Dices,
        accent: 'text-[#ff4d79]',
        action: () => {
          onNavigate('#/lab?tab=decider');
          onClose();
        },
      },
      {
        id: 'planet-lab-ecg',
        group: '小玩具',
        title: '心电玩具箱',
        subtitle: '四种心律走纸演示与滴答声开关',
        keywords: 'lab ecg 心电图 监护 护理',
        icon: Activity,
        accent: 'text-[#3b82f6]',
        action: () => {
          onNavigate('#/lab?tab=ecg');
          onClose();
        },
      },
      {
        id: 'planet-lab-focus',
        group: '小玩具',
        title: '强行专注钟',
        subtitle: '实在学不进去的时候按这里（含三路白噪音）',
        keywords: 'focus timer pomodoro 白噪音 番茄钟 rn 倒计时',
        icon: Timer,
        accent: 'text-[#3b82f6]',
        action: () => {
          onNavigate('#/lab?tab=focus');
          onClose();
        },
      },
      {
        id: 'planet-lab-study',
        group: '小玩具',
        title: '备考小抄（正经用）',
        subtitle: '输液滴速、BMI/血糖换算与护考翻卡',
        keywords: 'lab tools calc cards study 输液 滴速 bmi 血糖 闪卡 护考 小抄',
        icon: FlaskConical,
        accent: 'text-[#3b82f6]',
        action: () => {
          onNavigate('#/lab?tab=study');
          onClose();
        },
      },
      {
        id: 'planet-gallery-art',
        group: '藏品架',
        title: 'AI Art 画册',
        subtitle: '随手存的图和大图灯箱',
        keywords: 'gallery ai art 画册 插画',
        icon: ImageIcon,
        accent: 'text-[#ff4d79]',
        action: () => {
          onNavigate('#/gallery?tab=art');
          onClose();
        },
      },
      {
        id: 'planet-gallery-acg',
        group: '藏品架',
        title: 'Yuri · ACG 片单海报',
        subtitle: '10 张本地海报 + 杂食角落',
        keywords: 'gallery yuri acg 番剧 终将成为你 狄仁杰 藏品架',
        icon: Film,
        accent: 'text-pink-500',
        action: () => {
          onNavigate('#/gallery?tab=acg');
          onClose();
        },
      },
      {
        id: 'planet-gallery-footprints',
        group: '藏品架',
        title: '走过的地方',
        subtitle: '重庆、上海、运城、大同/五台山等短笔记',
        keywords: 'gallery footprints 旅行 重庆 上海 景德镇 长沙',
        icon: MapPin,
        accent: 'text-sky-500',
        action: () => {
          onNavigate('#/gallery?tab=footprints');
          onClose();
        },
      },
      {
        id: 'hidden-cv',
        group: '其他',
        title: '个人履历 · Printable CV',
        subtitle: 'A4 打印友好版（默认隐藏真实姓名）',
        keywords: 'cv resume 简历 履历 pdf',
        icon: FileText,
        accent: 'text-[#3a3a3c]',
        action: () => {
          onNavigate('#/cv');
          onClose();
        },
      },
    ];

    const blogItems: CommandItem[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      group: '杂物堆文章',
      title: post.title,
      subtitle: `${post.categoryLabel ?? post.category} · ${post.date} · ${post.readingTime}`,
      keywords: `${post.title} ${post.summary} ${post.category} ${post.tags.join(' ')}`,
      icon: BookOpen,
      accent: 'text-[#ff4d79]',
      external: true,
      action: () => {
        window.open(
          buildConstellationHref(post.url, mode),
          '_blank',
          'noopener,noreferrer'
        );
        onClose();
      },
    }));

    // Hidden secret codes — only revealed when typed in!
    const secretEggs: CommandItem[] = [
      {
        id: 'egg-usb',
        group: '隐藏暗号',
        title: 'usb',
        subtitle: '好像触发了装机噩梦……',
        keywords: 'usb u盘 失忆 蓝屏 引导',
        icon: Usb,
        accent: 'text-[#0a5bd3]',
        hiddenByDefault: true,
        action: () => {
          onClose();
          onTriggerUsb();
        },
      },
      {
        id: 'egg-gacha',
        group: '隐藏暗号',
        title: 'gacha',
        subtitle: '本店查禁事项',
        keywords: 'gacha 抽卡 二游 原神',
        icon: Dices,
        accent: 'text-[#ff4d79]',
        hiddenByDefault: true,
        action: () => {
          onClose();
          onTriggerGacha();
        },
      },
      {
        id: 'egg-sakura',
        group: '隐藏暗号',
        title: 'sakura',
        subtitle: '全屏樱花暴风雪 3 秒',
        keywords: 'sakura 樱花 撒花 暴风雪',
        icon: Sparkles,
        accent: 'text-[#ff4d79]',
        hiddenByDefault: true,
        action: () => {
          onClose();
          onTriggerSakuraBurst();
        },
      },
      {
        id: 'egg-pulse',
        group: '隐藏暗号',
        title: 'pulse',
        subtitle: '让首页监测仪以为你在赶电梯',
        keywords: 'pulse ecg 心跳 加速',
        icon: HeartPulse,
        accent: 'text-rose-500',
        hiddenByDefault: true,
        action: () => {
          onClose();
          onTriggerPulse();
        },
      },
    ];

    if (!qLower) {
      return [...base.slice(0, 9), ...blogItems.slice(0, 4)];
    }

    const all = [...secretEggs, ...blogItems, ...base];
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(qLower) ||
        item.subtitle.toLowerCase().includes(qLower) ||
        item.keywords.toLowerCase().includes(qLower)
    );
  }, [
    query,
    posts,
    mode,
    onNavigate,
    onClose,
    onTriggerSakuraBurst,
    onTriggerPulse,
    onTriggerUsb,
    onTriggerGacha,
  ]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          items.length ? (prev - 1 + items.length) % items.length : 0
        );
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        items[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/35 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="快捷命令面板"
            className="doki-paper w-full max-w-[580px] overflow-hidden rounded-[24px]"
          >
            <div className="flex items-center gap-3 border-b border-[#1d1d1f]/8 px-5 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#ff4d79]" strokeWidth={2} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜页面、小玩具、杂物堆文章，或者试试输点暗号..."
                className="w-full bg-transparent text-sm text-[#1d1d1f] placeholder-[#6e6e73] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭命令面板"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#6e6e73] transition-colors hover:bg-black/5 hover:text-[#1d1d1f]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[54vh] overflow-y-auto p-2.5">
              {items.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6e6e73]">
                  没搜到相关内容，换个词试试。
                </div>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={item.action}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
                        active ? 'bg-[#ff4d79]/[0.08]' : 'hover:bg-black/[0.03]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/90 bg-white/85 shadow-xs">
                          <Icon
                            className={`h-4 w-4 ${item.accent ?? 'text-[#3a3a3c]'}`}
                            strokeWidth={1.85}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-semibold text-[#1d1d1f]">
                            {item.title}
                          </div>
                          <div className="truncate text-[11.5px] text-[#6e6e73]">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded-full bg-black/[0.04] px-2 py-0.5 text-[10px] font-medium text-[#6e6e73] sm:inline">
                          {item.group}
                        </span>
                        {item.external && (
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#6e6e73]" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1d1d1f]/8 bg-white/50 px-5 py-2.5 text-[11px] text-[#6e6e73]">
              <div className="flex items-center gap-3">
                <span>↑↓ 选择</span>
                <span>↵ 打开</span>
                <span>ESC 关闭</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={buildBlogCategoryUrl('tinkering', mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff4d79]"
                >
                  折腾与翻车 ↗
                </a>
                <span>·</span>
                <a
                  href={buildBlogCategoryUrl('notes', mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#3b82f6]"
                >
                  备考小抄 ↗
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
