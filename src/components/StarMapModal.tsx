import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FileText,
  FlaskConical,
  Github,
  Image as ImageIcon,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  buildBlogCategoryUrl,
  buildConstellationHref,
  CONSTELLATION,
} from '../config/constellation';
import type { BlogPostIndexItem } from '../hooks/useBlogPosts';
import type { PortalMode } from './ModeTogglePill';

interface StarMapModalProps {
  open: boolean;
  onClose: () => void;
  mode: PortalMode;
  posts: BlogPostIndexItem[];
  onNavigate: (hashHref: string) => void;
  onOpenCommand: () => void;
}

export function StarMapModal({
  open,
  onClose,
  mode,
  posts,
  onNavigate,
  onOpenCommand,
}: StarMapModalProps) {
  const latestPosts = posts.slice(0, 2);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/42 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="doki.top 星群导航星图"
            className="doki-paper w-full max-w-[660px] overflow-hidden rounded-[28px] p-6 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#6e6e73] uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-[#ff4d79]" />
                  <span>DOKI.TOP CONSTELLATION MAP</span>
                </div>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1d1d1f]">
                  星群跃迁图
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCommand();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1d1d1f]/10 bg-white/80 px-3 py-1.5 text-xs font-medium text-[#3a3a3c] transition-colors hover:bg-white hover:text-[#1d1d1f]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span className="font-mono text-[11px]">⌘K</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="关闭星图"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1d1d1f]/8 bg-white/80 text-[#3a3a3c] transition-colors hover:bg-white hover:text-[#1d1d1f]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 4 Core Planets */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onNavigate('#/');
                  onClose();
                }}
                className="doki-lift flex cursor-pointer items-center justify-between rounded-2xl border border-[#ff4d79]/25 bg-[#ff4d79]/[0.06] p-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#ff4d79] shadow-xs">
                    <Compass className="h-5 w-5" strokeWidth={1.85} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1d1d1f]">星门 · Portal</div>
                    <div className="text-xs text-[#6e6e73]">doki.top 樱花玻璃主控台</div>
                  </div>
                </div>
                <span className="rounded-full bg-white/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#ff4d79]">
                  当前
                </span>
              </button>

              <a
                href={buildConstellationHref(CONSTELLATION.blog, mode)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="doki-lift flex items-center justify-between rounded-2xl border border-white/90 bg-white/80 p-4 text-left no-underline"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff4d79]/10 text-[#ff4d79]">
                    <BookOpen className="h-5 w-5" strokeWidth={1.85} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1d1d1f]">文字 · Blog</div>
                    <div className="text-xs text-[#6e6e73]">blog.doki.top 杂志阅读器</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#6e6e73]" />
              </a>

              <button
                type="button"
                onClick={() => {
                  onNavigate('#/lab');
                  onClose();
                }}
                className="doki-lift flex cursor-pointer items-center justify-between rounded-2xl border border-white/90 bg-white/80 p-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3b82f6]/10 text-[#3b82f6]">
                    <FlaskConical className="h-5 w-5" strokeWidth={1.85} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1d1d1f]">实验 · Lab</div>
                    <div className="text-xs text-[#6e6e73]">ECG / 输液速算 / 闪卡 / 专注钟</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#6e6e73]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigate('#/gallery');
                  onClose();
                }}
                className="doki-lift flex cursor-pointer items-center justify-between rounded-2xl border border-white/90 bg-white/80 p-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-pink-500">
                    <ImageIcon className="h-5 w-5" strokeWidth={1.85} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1d1d1f]">展厅 · Gallery</div>
                    <div className="text-xs text-[#6e6e73]">AI Art / Yuri · ACG / 城市足迹</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#6e6e73]" />
              </button>
            </div>

            {/* Quick Blog Category Anchors */}
            <div className="mt-5 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10.5px] font-semibold tracking-wider text-[#6e6e73] uppercase">
                博客分类直达:
              </span>
              {BLOG_CATEGORIES.map((cat) => (
                <a
                  key={cat.id}
                  href={buildBlogCategoryUrl(cat.id, mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#1d1d1f]/8 bg-white/75 px-2.5 py-1 text-[11px] font-medium text-[#3a3a3c] no-underline transition-colors hover:border-[#ff4d79]/40 hover:text-[#1d1d1f]"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span>{cat.label}</span>
                </a>
              ))}
            </div>

            {/* Latest 2 Blog Posts */}
            <div className="mt-5 border-t border-[#1d1d1f]/8 pt-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[#6e6e73] uppercase">
                  最新手记 · LATEST FROM BLOG
                </span>
                <a
                  href={buildConstellationHref(CONSTELLATION.blog, mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#ff4d79] no-underline hover:underline"
                >
                  <span>全部文章</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {latestPosts.map((post) => (
                  <a
                    key={post.slug}
                    href={buildConstellationHref(post.url, mode)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="doki-lift group block rounded-2xl border border-white/85 bg-white/75 p-3.5 no-underline"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#6e6e73]">
                      <span style={{ color: post.accentColor }}>
                        {post.categoryLabel ?? post.category}
                      </span>
                      <span>{post.date}</span>
                    </div>
                    <div className="mt-1 line-clamp-1 text-[13px] font-semibold text-[#1d1d1f] group-hover:text-[#e11d48]">
                      {post.title}
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#6e6e73]">
                      {post.summary}
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Subtle Footer Links */}
            <div className="mt-5 flex items-center justify-between border-t border-[#1d1d1f]/8 pt-3.5 text-xs text-[#6e6e73]">
              <a
                href={CONSTELLATION.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#3a3a3c] no-underline hover:text-[#1d1d1f]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub · wql8787</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  onNavigate(CONSTELLATION.cv);
                  onClose();
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-[#6e6e73] transition-colors hover:text-[#1d1d1f]"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>CV 履历</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
