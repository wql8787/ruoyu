import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Film,
  Image as ImageIcon,
  MapPin,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import type { PortalMode } from '../components/ModeTogglePill';
import { buildBlogPostUrl } from '../config/constellation';
import {
  ACG_WORKS,
  AI_ARTWORKS,
  FOOTPRINTS,
  type ArtworkItem,
} from '../data/gallery';

export type GalleryTab = 'art' | 'acg' | 'footprints';

interface GalleryPageProps {
  initialTab: GalleryTab;
  mode: PortalMode;
  onTabChange: (tab: GalleryTab) => void;
}

const GALLERY_TABS: { id: GalleryTab; label: string; icon: typeof ImageIcon }[] = [
  { id: 'art', label: 'AI Art 画册', icon: Palette },
  { id: 'acg', label: 'Yuri · ACG 放映室', icon: Film },
  { id: 'footprints', label: 'Footprints 城市明信片', icon: MapPin },
];

export function GalleryPage({
  initialTab,
  mode,
  onTabChange,
}: GalleryPageProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>(initialTab);
  const [lightboxItem, setLightboxItem] = useState<ArtworkItem | null>(null);
  const [expandedPromptIds, setExpandedPromptIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  const handleSelectTab = (tab: GalleryTab) => {
    setActiveTab(tab);
    onTabChange(tab);
  };

  const togglePrompt = (id: string) => {
    setExpandedPromptIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="relative z-10 mx-auto w-full max-w-[1020px] px-4 pt-22 pb-16 sm:px-6">
      {/* Masthead */}
      <section className="doki-paper rounded-[28px] px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#ff4d79] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d79]" />
              <span>DOKI · CURATED GALLERY</span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1d1d1f] sm:text-3xl">
              幻想馆
            </h1>
            <p className="mt-1.5 text-sm text-[#3a3a3c]">
              收纳数字光影实验、心仪番剧的双色情绪板，以及走过城市的玻璃明信片。
            </p>
          </div>

          <div
            role="tablist"
            aria-label="幻想馆策展板块切换"
            className="flex flex-wrap gap-1.5"
          >
            {GALLERY_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectTab(t.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#ff4d79]/40 bg-[#ff4d79]/12 text-[#e11d48]'
                      : 'border-[#1d1d1f]/8 bg-white/75 text-[#3a3a3c] hover:bg-white hover:text-[#1d1d1f]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* TAB 1: AI ART */}
      {activeTab === 'art' && (
        <section className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {AI_ARTWORKS.map((art) => {
              const open = Boolean(expandedPromptIds[art.id]);
              return (
                <article
                  key={art.id}
                  className="doki-paper doki-lift overflow-hidden rounded-[24px]"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem(art)}
                    className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-slate-900/5 text-left"
                  >
                    <img
                      src={art.src}
                      alt={art.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-white/40 bg-black/45 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur-md">
                      <ImageIcon className="h-3 w-3" />
                      <span>大图灯箱</span>
                    </span>
                  </button>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#1d1d1f]">
                        {art.title}
                      </h2>
                      <div className="flex items-center gap-1.5">
                        {art.palette.map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                        <span className="ml-1 font-mono text-[11px] text-[#6e6e73]">
                          {art.createdAt}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#3a3a3c]">
                      {art.compositionNote}
                    </p>

                    <div className="mt-3.5 border-t border-[#1d1d1f]/8 pt-3">
                      <button
                        type="button"
                        onClick={() => togglePrompt(art.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#6e6e73] transition-colors hover:text-[#ff4d79]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{open ? '收起构图 Prompt 笔记' : '展开构图 Prompt 笔记'}</span>
                        {open ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {open && (
                        <div className="mt-2.5 rounded-2xl border border-[#1d1d1f]/8 bg-white/80 p-3 font-mono text-[11.5px] leading-relaxed text-[#3a3a3c]">
                          {art.promptNote}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="doki-glass rounded-2xl px-4 py-3 text-xs text-[#6e6e73]">
            新增作品说明：将新图片放入 <code className="font-mono text-[#1d1d1f]">public/assets/</code> 后，在{' '}
            <code className="font-mono text-[#1d1d1f]">src/data/gallery.ts</code> 的{' '}
            <code className="font-mono">AI_ARTWORKS</code> 中追加一行配置即可自动收录。
          </div>
        </section>
      )}

      {/* TAB 2: YURI · ACG SCREENING ROOM */}
      {activeTab === 'acg' && (
        <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACG_WORKS.map((work) => (
            <article
              key={work.id}
              className="doki-paper doki-lift flex flex-col justify-between overflow-hidden rounded-[24px]"
            >
              {/* Dual-Tone Aesthetic Poster Band */}
              <div
                className="relative flex h-[116px] flex-col justify-between p-4"
                style={{
                  background: `linear-gradient(135deg, ${work.colors[0]} 0%, ${work.colors[1]} 100%)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-black/22 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white backdrop-blur-sm">
                    {work.year}
                  </span>
                  <div className="flex items-center gap-1 rounded-full bg-white/25 px-2 py-0.5 backdrop-blur-sm">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/70"
                      style={{ backgroundColor: work.colors[0] }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/70"
                      style={{ backgroundColor: work.colors[1] }}
                    />
                  </div>
                </div>

                <div>
                  <h2 className="text-lg leading-tight font-bold text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.22)]">
                    {work.title}
                  </h2>
                  <div className="mt-0.5 truncate text-[11px] font-medium text-white/85">
                    {work.subtitle}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <p className="text-xs leading-relaxed text-[#3a3a3c]">
                  {work.impression}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#1d1d1f]/6 pt-3">
                  <div className="font-mono text-[10px] text-[#6e6e73]">
                    {work.colors[0]} · {work.colors[1]}
                  </div>

                  {work.blogSlug ? (
                    <a
                      href={buildBlogPostUrl(work.blogSlug, mode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#ff4d79]/30 bg-[#ff4d79]/10 px-2.5 py-1 text-[11px] font-semibold text-[#e11d48] no-underline transition-colors hover:bg-[#ff4d79]/18"
                    >
                      <span>阅读手记</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="font-mono text-[10px] text-[#6e6e73]">
                      SCREENING ARCHIVE
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* TAB 3: FOOTPRINTS CITY POSTCARDS */}
      {activeTab === 'footprints' && (
        <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FOOTPRINTS.map((fp) => (
            <article
              key={fp.id}
              className="doki-paper doki-lift flex flex-col justify-between overflow-hidden rounded-[24px]"
            >
              {/* Atmospheric Postcard Canvas (Zero 404 fallback) */}
              <div
                className="relative flex h-[132px] flex-col justify-between p-4"
                style={{ background: fp.gradient }}
              >
                <div className="flex items-start justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/70 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1d1d1f] backdrop-blur-sm">
                    <Compass className="h-3 w-3" style={{ color: fp.accent }} />
                    <span>{fp.region}</span>
                  </span>

                  <span className="rounded-lg border border-dashed border-[#1d1d1f]/25 bg-white/55 px-2 py-1 font-mono text-[9.5px] font-semibold tracking-wider text-[#3a3a3c]">
                    POSTCARD
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-bold tracking-tight text-[#1d1d1f]">
                    {fp.city}
                  </h2>
                  <div className="mt-0.5 font-mono text-[10.5px] text-[#3a3a3c]/85">
                    {fp.coords}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <p className="text-xs leading-relaxed text-[#3a3a3c]">
                  {fp.note}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#1d1d1f]/6 pt-3">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#6e6e73]">
                    <MapPin className="h-3 w-3" style={{ color: fp.accent }} />
                    <span>足迹留档</span>
                  </span>

                  {fp.blogSlug ? (
                    <a
                      href={buildBlogPostUrl(fp.blogSlug, mode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#0ea5e9]/30 bg-[#0ea5e9]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0284c7] no-underline transition-colors hover:bg-[#0ea5e9]/18"
                    >
                      <span>阅读游记</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="font-mono text-[10px] text-[#6e6e73]">
                      IMPRESSION
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* AI Art Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="关闭灯箱"
              className="fixed top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-[920px] space-y-3 text-center"
            >
              <img
                src={lightboxItem.src}
                alt={lightboxItem.title}
                className="mx-auto max-h-[76vh] max-w-full rounded-2xl border border-white/20 object-contain shadow-2xl"
              />
              <div className="mx-auto inline-flex flex-col items-center rounded-2xl border border-white/15 bg-black/45 px-5 py-2.5 text-white backdrop-blur-md">
                <div className="text-sm font-bold">{lightboxItem.title}</div>
                <div className="mt-0.5 text-xs text-white/75">
                  {lightboxItem.compositionNote}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
