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
import { ACG_WORKS, OMNIVORE_CORNER_ITEMS, type AcgWorkItem } from '../data/acg';
import { FOOTPRINTS, type FootprintItem } from '../data/footprints';
import { AI_ARTWORKS, type ArtworkItem } from '../data/gallery';

export type GalleryTab = 'art' | 'acg' | 'footprints';

interface GalleryPageProps {
  initialTab: GalleryTab;
  mode: PortalMode;
  onTabChange: (tab: GalleryTab) => void;
}

const GALLERY_TABS: { id: GalleryTab; label: string; icon: typeof ImageIcon }[] = [
  { id: 'art', label: 'AI Art 画册', icon: Palette },
  { id: 'acg', label: 'Yuri · ACG', icon: Film },
  { id: 'footprints', label: '走过的地方', icon: MapPin },
];

export function GalleryPage({
  initialTab,
  mode,
  onTabChange,
}: GalleryPageProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>(initialTab);
  const [lightboxArt, setLightboxArt] = useState<ArtworkItem | null>(null);
  const [lightboxAcg, setLightboxAcg] = useState<AcgWorkItem | null>(null);
  const [lightboxFootprint, setLightboxFootprint] = useState<FootprintItem | null>(null);
  const [failedPosters, setFailedPosters] = useState<Record<string, boolean>>({});
  const [expandedNoteIds, setExpandedNoteIds] = useState<Record<string, boolean>>({});
  const [omnivoreOpen, setOmnivoreOpen] = useState(true);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!lightboxArt && !lightboxAcg && !lightboxFootprint) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxArt(null);
        setLightboxAcg(null);
        setLightboxFootprint(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxArt, lightboxAcg, lightboxFootprint]);

  const handleSelectTab = (tab: GalleryTab) => {
    setActiveTab(tab);
    onTabChange(tab);
  };

  const toggleNote = (id: string) => {
    setExpandedNoteIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="relative z-10 mx-auto w-full max-w-[1120px] px-4 pt-22 pb-16 sm:px-6">
      {/* Masthead */}
      <section className="doki-paper rounded-[28px] px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#ff4d79] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d79]" />
              <span>DOKI · COLLECTIONS</span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1d1d1f] sm:text-3xl">
              藏品架
            </h1>
            <p className="mt-1.5 text-sm text-[#3a3a3c]">
              随手攒的图、10 张本地官方海报（已诚实标注看完/待补），还有真去过的几个地方。
            </p>
          </div>

          <div
            role="tablist"
            aria-label="藏品架分类切换"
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
              const open = Boolean(expandedNoteIds[art.id]);
              return (
                <article
                  key={art.id}
                  className="doki-paper doki-lift overflow-hidden rounded-[24px]"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxArt(art)}
                    className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-slate-900/5 text-left"
                  >
                    <img
                      src={art.src}
                      alt={art.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-white/40 bg-black/50 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur-md">
                      <ImageIcon className="h-3 w-3" />
                      <span>大图灯箱</span>
                    </span>
                  </button>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#1d1d1f]">
                        {art.title}
                      </h2>
                      <div className="flex shrink-0 items-center gap-1.5">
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
                        onClick={() => toggleNote(art.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#6e6e73] transition-colors hover:text-[#ff4d79]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{open ? '收起碎念' : '展开配色碎念'}</span>
                        {open ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {open && (
                        <div className="mt-2.5 rounded-2xl border border-[#1d1d1f]/8 bg-white/85 p-3 text-xs leading-relaxed text-[#3a3a3c]">
                          {art.lightingNote}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="doki-glass rounded-2xl px-4 py-3 text-xs text-[#6e6e73]">
            画册维护：将图片转为 WebP 放入 <code className="font-mono text-[#1d1d1f]">public/assets/gallery/</code>，并在{' '}
            <code className="font-mono text-[#1d1d1f]">src/data/gallery.ts</code> 中增改一行配置即可更新。
          </div>
        </section>
      )}

      {/* TAB 2: YURI · ACG SCREENING ROOM (Symmetrical 5x2 Poster Wall) */}
      {activeTab === 'acg' && (
        <section className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
            {ACG_WORKS.map((work) => {
              const posterFailed = Boolean(failedPosters[work.id]);
              return (
                <article
                  key={work.id}
                  onClick={() => setLightboxAcg(work)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxAcg(work);
                    }
                  }}
                  aria-label={`查看《${work.title}》海报大图与短评`}
                  className="doki-paper doki-lift group flex cursor-pointer flex-col overflow-hidden rounded-[22px]"
                >
                  {/* Portrait Key Visual Poster (5:7 matches standard anime B2 poster ratio, object-top prevents head cropping) */}
                  <div
                    className="relative aspect-[5/7] w-full overflow-hidden"
                    style={{
                      background: `linear-gradient(145deg, ${work.colors[0]} 0%, ${work.colors[1]} 100%)`,
                    }}
                  >
                    {!posterFailed ? (
                      <img
                        src={work.poster}
                        alt={`${work.title} 官方主视觉海报`}
                        loading="lazy"
                        onError={() =>
                          setFailedPosters((prev) => ({ ...prev, [work.id]: true }))
                        }
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-end p-3.5">
                        <span className="text-sm font-bold text-white drop-shadow">
                          {work.title}
                        </span>
                      </div>
                    )}

                    {/* Subtle dark scrim only at top corners for legible year & zoom pill */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/45 to-transparent"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full border border-white/25 bg-black/55 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white backdrop-blur-sm">
                      {work.year}
                    </span>
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${
                        work.status === 'watched'
                          ? 'border-emerald-300/60 bg-emerald-600/82 text-white'
                          : 'border-white/35 bg-black/52 text-white/92'
                      }`}
                    >
                      {work.status === 'watched' ? '已看完' : '待刷/在看'}
                    </span>

                    {/* Dual-color hairline accent bar at bottom edge of poster */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px]"
                      style={{
                        background: `linear-gradient(90deg, ${work.colors[0]}, ${work.colors[1]})`,
                      }}
                    />
                  </div>

                  {/* High-Contrast Frosted Glass Info Panel */}
                  <div className="flex flex-1 flex-col justify-between bg-white/88 px-3.5 py-3">
                    <div>
                      <h2 className="line-clamp-1 text-[13.5px] font-bold tracking-tight text-[#1d1d1f] group-hover:text-[#e11d48]">
                        {work.title}
                      </h2>
                      <div className="mt-0.5 line-clamp-1 text-[10.5px] font-medium text-[#6e6e73]">
                        {work.subtitle}
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[#1d1d1f]/6 pt-2">
                      <div className="flex items-center gap-1" title={`${work.colors[0]} / ${work.colors[1]}`}>
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: work.colors[0] }}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: work.colors[1] }}
                        />
                      </div>

                      {work.blogSlug ? (
                        <a
                          href={buildBlogPostUrl(work.blogSlug, mode)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-0.5 rounded-full border border-[#ff4d79]/35 bg-[#ff4d79]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#e11d48] no-underline transition-colors hover:bg-[#ff4d79]/18"
                        >
                          <span>去杂物堆</span>
                          <ArrowUpRight className="h-2.5 w-2.5" />
                        </a>
                      ) : (
                        <span className="text-[10px] font-medium text-[#6e6e73]">
                          点开看看
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* 杂食角落（反差感小板块） */}
          <div className="doki-paper overflow-hidden rounded-[24px]">
            <button
              type="button"
              onClick={() => setOmnivoreOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-white/40 sm:px-6"
            >
              <div>
                <h2 className="text-sm font-bold text-[#1d1d1f]">
                  杂食角落（除了纯爱百合平时还干嘛）
                </h2>
                <p className="mt-0.5 text-xs text-[#6e6e73]">
                  不装清高了，电子榨菜和真实偏好全摊开。
                </p>
              </div>
              {omnivoreOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-[#6e6e73]" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-[#6e6e73]" />
              )}
            </button>

            {omnivoreOpen && (
              <div className="grid grid-cols-1 gap-3 border-t border-[#1d1d1f]/6 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
                {OMNIVORE_CORNER_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/85 bg-white/75 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1d1d1f]">
                        {item.title}
                      </span>
                    </div>
                    <span className="mt-1 inline-block rounded-full bg-[#ff4d79]/10 px-2 py-0.5 text-[10px] font-semibold text-[#e11d48]">
                      {item.tag}
                    </span>
                    <p className="mt-2 text-xs leading-relaxed text-[#3a3a3c]">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: FOOTPRINTS CITY POSTCARDS */}
      {activeTab === 'footprints' && (
        <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FOOTPRINTS.map((fp) => {
            const hasPhoto = Boolean(fp.photo);
            return (
              <article
                key={fp.id}
                className="doki-paper doki-lift flex flex-col justify-between overflow-hidden rounded-[24px]"
              >
                {/* Postcard Visual Header: Real WebP photo when configured, soft gradient fallback otherwise */}
                <div
                  onClick={() => hasPhoto && setLightboxFootprint(fp)}
                  role={hasPhoto ? 'button' : undefined}
                  tabIndex={hasPhoto ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (hasPhoto && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      setLightboxFootprint(fp);
                    }
                  }}
                  className={`relative flex h-[168px] flex-col justify-between overflow-hidden p-4 ${
                    hasPhoto ? 'cursor-zoom-in' : ''
                  }`}
                  style={{ background: fp.gradient }}
                >
                  {hasPhoto && (
                    <>
                      <img
                        src={fp.photo}
                        alt={`${fp.city} 城市明信片`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/72 via-slate-950/18 to-black/20"
                      />
                    </>
                  )}

                  <div className="relative z-10 flex items-start justify-between">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold backdrop-blur-sm ${
                        hasPhoto
                          ? 'border-white/30 bg-black/42 text-white'
                          : 'border-white/75 bg-white/72 text-[#1d1d1f]'
                      }`}
                    >
                      <Compass className="h-3 w-3" style={{ color: hasPhoto ? '#7dd3fc' : fp.accent }} />
                      <span>{fp.region}</span>
                    </span>

                    <span
                      className={`rounded-lg border border-dashed px-2 py-1 font-mono text-[9.5px] font-semibold tracking-wider backdrop-blur-sm ${
                        hasPhoto
                          ? 'border-white/40 bg-black/38 text-white/90'
                          : 'border-[#1d1d1f]/25 bg-white/60 text-[#3a3a3c]'
                      }`}
                    >
                      POSTCARD
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h2
                      className={`text-xl font-bold tracking-tight ${
                        hasPhoto
                          ? 'text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
                          : 'text-[#1d1d1f]'
                      }`}
                    >
                      {fp.city}
                    </h2>
                    <div
                      className={`mt-0.5 font-mono text-[10.5px] ${
                        hasPhoto ? 'text-white/88' : 'text-[#3a3a3c]/85'
                      }`}
                    >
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
                        <span>看暴走实录</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="font-mono text-[10px] text-[#6e6e73]">
                        TODO · 补图
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Lightbox 1: AI Art */}
      <AnimatePresence>
        {lightboxArt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxArt(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxArt(null)}
              aria-label="关闭灯箱"
              className="fixed top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-[960px] space-y-3 text-center"
            >
              <img
                src={lightboxArt.src}
                alt={lightboxArt.title}
                className="mx-auto max-h-[76vh] max-w-full rounded-2xl border border-white/20 object-contain shadow-2xl"
              />
              <div className="mx-auto inline-flex flex-col items-center rounded-2xl border border-white/15 bg-black/52 px-5 py-2.5 text-white backdrop-blur-md">
                <div className="text-sm font-bold">{lightboxArt.title}</div>
                <div className="mt-0.5 text-xs text-white/80">
                  {lightboxArt.compositionNote}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox 2: Yuri · ACG Poster & Personal Note */}
      <AnimatePresence>
        {lightboxAcg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxAcg(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxAcg(null)}
              aria-label="关闭海报预览"
              className="fixed top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="doki-paper grid w-full max-w-[760px] grid-cols-1 overflow-hidden rounded-[26px] sm:grid-cols-[290px_1fr]"
            >
              <div
                className="flex items-center justify-center p-3"
                style={{
                  background: `linear-gradient(145deg, ${lightboxAcg.colors[0]}35, ${lightboxAcg.colors[1]}35)`,
                }}
              >
                <img
                  src={lightboxAcg.poster}
                  alt={lightboxAcg.title}
                  className="max-h-[66vh] w-auto rounded-2xl object-contain shadow-lg"
                />
              </div>

              <div className="flex flex-col justify-between p-6">
                <div>
                  <span className="inline-flex items-center rounded-full border border-[#1d1d1f]/10 bg-white/85 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#3a3a3c]">
                    {lightboxAcg.year} · {lightboxAcg.status === 'watched' ? '已看完' : '待刷/在看'}
                  </span>
                  <h2 className="mt-3 text-xl font-bold tracking-tight text-[#1d1d1f]">
                    {lightboxAcg.title}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#6e6e73]">
                    {lightboxAcg.subtitle}
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    {lightboxAcg.colors.map((hex) => (
                      <span
                        key={hex}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#1d1d1f]/8 bg-white/85 px-2.5 py-1 font-mono text-[11px] text-[#3a3a3c]"
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/10"
                          style={{ backgroundColor: hex }}
                        />
                        <span>{hex}</span>
                      </span>
                    ))}
                  </div>

                  <p className="mt-4 rounded-2xl border border-[#1d1d1f]/6 bg-white/75 p-4 text-sm leading-relaxed text-[#2c2c2e]">
                    {lightboxAcg.impression}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#1d1d1f]/8 pt-4">
                  <span className="font-mono text-[10.5px] text-[#6e6e73]">
                    DOKI · YURI &amp; ACG
                  </span>
                  {lightboxAcg.blogSlug ? (
                    <a
                      href={buildBlogPostUrl(lightboxAcg.blogSlug, mode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#ff4d79] px-4 py-1.5 text-xs font-semibold text-white no-underline transition-colors hover:bg-[#e11d48]"
                    >
                      <span>去杂物堆看这篇文章</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLightboxAcg(null)}
                      className="cursor-pointer rounded-full border border-[#1d1d1f]/12 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3a3a3c] hover:text-[#1d1d1f]"
                    >
                      关闭
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox 3: Footprint Postcard Photo */}
      <AnimatePresence>
        {lightboxFootprint && lightboxFootprint.photo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxFootprint(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxFootprint(null)}
              aria-label="关闭明信片预览"
              className="fixed top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-[920px] space-y-3 text-center"
            >
              <img
                src={lightboxFootprint.photo}
                alt={lightboxFootprint.city}
                className="mx-auto max-h-[76vh] max-w-full rounded-2xl border border-white/20 object-contain shadow-2xl"
              />
              <div className="mx-auto inline-flex flex-col items-center rounded-2xl border border-white/15 bg-black/52 px-5 py-2.5 text-white backdrop-blur-md">
                <div className="text-sm font-bold">
                  {lightboxFootprint.city} · {lightboxFootprint.coords}
                </div>
                <div className="mt-0.5 text-xs text-white/80">
                  {lightboxFootprint.note}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
