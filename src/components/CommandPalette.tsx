import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Compass,
  FileText,
  Film,
  FlaskConical,
  HeartPulse,
  Image as ImageIcon,
  MapPin,
  Search,
  Sparkles,
  Timer,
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
  onTriggerSakura: () => void;
  onTriggerPulse: () => void;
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
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  mode,
  posts,
  onNavigate,
  onTriggerSakura,
  onTriggerPulse,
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
        group: '星群星球',
        title: '星门 · doki.top 首页',
        subtitle: '返回 4×3 樱花玻璃主控台',
        keywords: 'portal home doki 星门 首页',
        icon: Compass,
        accent: 'text-[#ff4d79]',
        action: () => {
          onNavigate('#/');
          onClose();
        },
      },
      {
        id: 'planet-blog',
        group: '星群星球',
        title: '文字舱 · blog.doki.top',
        subtitle: '打开 Astro + MDX 樱窗纸感阅读器',
        keywords: 'blog 文字 博客 手记 essays',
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
        id: 'planet-lab-ecg',
        group: '实验舱 · Lab',
        title: 'ECG 波形实验室',
        subtitle: '窦性 / 心动过速 / 房颤 / 室早走纸与提示音',
        keywords: 'lab ecg 心电图 监护 护理 nursing',
        icon: Activity,
        accent: 'text-[#3b82f6]',
        action: () => {
          onNavigate('#/lab?tab=ecg');
          onClose();
        },
      },
      {
        id: 'planet-lab-calc',
        group: '实验舱 · Lab',
        title: '输液与指标速算 & 护考闪卡',
        subtitle: '滴速换算、BMI、血糖单位与 12 组高频翻卡',
        keywords: 'lab tools calc 输液 滴速 bmi 血糖 闪卡 护考',
        icon: FlaskConical,
        accent: 'text-[#3b82f6]',
        action: () => {
          onNavigate('#/lab?tab=calc');
          onClose();
        },
      },
      {
        id: 'planet-lab-focus',
        group: '实验舱 · Lab',
        title: '专注学习钟 · RN 倒计时 + 白噪音',
        subtitle: '番茄钟与雨声 / 黑胶 / 轻柔脉冲三路混音',
        keywords: 'focus timer pomodoro 白噪音 番茄钟 rn 倒计时',
        icon: Timer,
        accent: 'text-[#3b82f6]',
        action: () => {
          onNavigate('#/lab?tab=focus');
          onClose();
        },
      },
      {
        id: 'planet-gallery-art',
        group: '幻想馆 · Gallery',
        title: 'AI Art 画册',
        subtitle: '高清灯箱与构图思路 / Prompt 笔记',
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
        group: '幻想馆 · Gallery',
        title: 'Yuri · ACG 放映室',
        subtitle: '终将成为你、利兹与青鸟、异国日记等精选色板墙',
        keywords: 'gallery yuri acg 番剧 终将成为你 利兹与青鸟',
        icon: Film,
        accent: 'text-pink-500',
        action: () => {
          onNavigate('#/gallery?tab=acg');
          onClose();
        },
      },
      {
        id: 'planet-gallery-footprints',
        group: '幻想馆 · Gallery',
        title: 'Footprints 城市明信片',
        subtitle: '上海、运城、大同、重庆、景德镇、长沙足迹墙',
        keywords: 'gallery footprints 旅行 明信片 重庆 上海 景德镇',
        icon: MapPin,
        accent: 'text-sky-500',
        action: () => {
          onNavigate('#/gallery?tab=footprints');
          onClose();
        },
      },
      {
        id: 'hidden-cv',
        group: '其他入口',
        title: '个人履历 · Printable CV',
        subtitle: 'A4 打印友好版个人简介（默认隐藏真实姓名）',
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
      group: '博客手记 · blog.doki.top',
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

    const easterEggs: CommandItem[] = [
      {
        id: 'egg-sakura',
        group: '彩蛋指令',
        title: 'sakura · 切换樱花幻想氛围',
        subtitle: '即时开启或切换幻想模式樱花飘瓣',
        keywords: 'sakura 樱花 fantasy 幻想 彩蛋',
        icon: Sparkles,
        accent: 'text-[#ff4d79]',
        action: () => {
          onTriggerSakura();
          onClose();
        },
      },
      {
        id: 'egg-pulse',
        group: '彩蛋指令',
        title: 'pulse · 触发心电监护心跳飙升',
        subtitle: '令首页 ECG 波形瞬时飙升至 132 BPM',
        keywords: 'pulse ecg 心跳 加速 彩蛋',
        icon: HeartPulse,
        accent: 'text-rose-500',
        action: () => {
          onTriggerPulse();
          onClose();
        },
      },
    ];

    const all = [...easterEggs, ...blogItems, ...base];
    if (!qLower) {
      return [...base.slice(0, 8), ...blogItems.slice(0, 4), ...easterEggs];
    }

    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(qLower) ||
        item.subtitle.toLowerCase().includes(qLower) ||
        item.keywords.toLowerCase().includes(qLower)
    );
  }, [query, posts, mode, onNavigate, onClose, onTriggerSakura, onTriggerPulse]);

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
            aria-label="星群命令面板"
            className="doki-paper w-full max-w-[580px] overflow-hidden rounded-[24px]"
          >
            <div className="flex items-center gap-3 border-b border-[#1d1d1f]/8 px-5 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#ff4d79]" strokeWidth={2} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索星球、实验工具、博客文章，或输入 sakura / pulse ..."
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
                  未找到匹配结果，试试输入 <code className="font-mono">ecg</code>、
                  <code className="font-mono">sakura</code> 或{' '}
                  <code className="font-mono">pulse</code>。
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
                <span>↵ 跃迁</span>
                <span>ESC 关闭</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={buildBlogCategoryUrl('clinical', mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#3b82f6]"
                >
                  护理笔记 ↗
                </a>
                <span>·</span>
                <a
                  href={buildBlogCategoryUrl('screening', mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff4d79]"
                >
                  观影手记 ↗
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
