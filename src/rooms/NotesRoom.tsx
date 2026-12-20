import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Droplets, Sprout } from 'lucide-react';
import { useMuseum } from '../context/MuseumContext';
import { MUSEUM_OWNER } from '../data/museum';
import { SproutSvg } from '../components/hall/SproutSvg';

interface NotesRoomProps {
  onBack: () => void;
}

interface RemotePost {
  slug: string;
  title: string;
  date?: string;
  url?: string;
}

const STAGE_LABELS = ['初芽', '舒叶', '拔节', '展枝'] as const;

/**
 * Exhibit #/notes — Growth Log (Slow-Writing Notebook).
 * Left: honest local sprout growth stage & misting control.
 * Right: quiet article list from live blog.doki.top/posts.json if reachable,
 * or honest calm empty state ("发芽中 · 尚无新稿") — never fabricating placeholder posts.
 */
export default function NotesRoom({ onBack }: NotesRoomProps) {
  const { sprout, sproutDays, sproutStage, waterSprout } = useMuseum();
  const [misted, setMisted] = useState(false);
  const [posts, setPosts] = useState<RemotePost[]>([]);
  const [checkedRemote, setCheckedRemote] = useState(false);
  const mistTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (mistTimerRef.current !== null) {
        window.clearTimeout(mistTimerRef.current);
        mistTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocal) {
      setCheckedRemote(true);
      return;
    }

    const controller = new AbortController();
    const tid = window.setTimeout(() => controller.abort(), 3000);

    fetch(MUSEUM_OWNER.blogPostsUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) return;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        const data = (await res.json()) as unknown;
        if (Array.isArray(data)) {
          const clean = data
            .filter(
              (item): item is RemotePost =>
                typeof item === 'object' &&
                item !== null &&
                typeof (item as RemotePost).slug === 'string' &&
                typeof (item as RemotePost).title === 'string'
            )
            .slice(0, 8);
          setPosts(clean);
        }
      })
      .catch(() => {
        // Stay cleanly in empty state if offline or CORS blocked
      })
      .finally(() => {
        window.clearTimeout(tid);
        setCheckedRemote(true);
      });

    return () => {
      controller.abort();
      window.clearTimeout(tid);
    };
  }, []);

  const handleWater = () => {
    waterSprout();
    setMisted(true);
    if (mistTimerRef.current !== null) window.clearTimeout(mistTimerRef.current);
    mistTimerRef.current = window.setTimeout(() => {
      setMisted(false);
      mistTimerRef.current = null;
    }, 1100);
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-gradient-to-b from-[#e8e5dc] via-[#efece3] to-[#e4e1d7] text-[#282c25]">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-5 pb-5 pr-14 sm:px-8 sm:pr-16">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onBack}
            data-testid="room-back-btn"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#282c25]/15 bg-white/70 px-3.5 py-1.5 text-xs tracking-[0.14em] text-[#2c3129] backdrop-blur-md transition-colors hover:border-[#282c25]/32 hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>返回展厅</span>
          </button>
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.26em] text-[#757a6f] uppercase">
              Exhibit 07 · Growth Notes
            </p>
            <h1 className="font-museum-serif text-lg tracking-[0.14em] text-[#232721]">
              生长日志
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 pb-16 sm:px-8 md:grid-cols-12">
        {/* Left: Honest Sprout Specimen Card */}
        <section className="md:col-span-5">
          <div className="flex flex-col items-center rounded-2xl border border-[#d6d0c0] bg-[#f8f5ec] p-6 text-center shadow-[0_14px_40px_rgba(32,38,28,0.06)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5f7d3e]/20 bg-[#eff4e8] px-3 py-1 text-[11px] tracking-[0.16em] text-[#4c6930]">
              <Sprout className="h-3.5 w-3.5" strokeWidth={1.5} />
              阶段 · {STAGE_LABELS[sproutStage]}
            </span>

            <div className="relative mt-6 flex h-44 w-44 items-center justify-center rounded-full border border-[#dce0d2] bg-gradient-to-b from-[#f3f5ee] to-[#e4e9db]">
              <SproutSvg stage={sproutStage} misted={misted} className="h-32 w-32" />
            </div>

            <dl className="mt-6 grid w-full grid-cols-2 gap-3 border-t border-[#e5dfd0] pt-5 text-xs">
              <div className="rounded-xl bg-[#f1ede2] py-2.5">
                <dt className="text-[#7b8075]">本地照看天数</dt>
                <dd className="mt-1 font-mono text-base text-[#2d3329]">第 {sproutDays} 天</dd>
              </div>
              <div className="rounded-xl bg-[#f1ede2] py-2.5">
                <dt className="text-[#7b8075]">轻洒水雾</dt>
                <dd className="mt-1 font-mono text-base text-[#2d3329]">
                  {sprout.waterCount} 次
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleWater}
              className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#4e6d32]/28 bg-[#eef4e6] px-4 py-2 text-xs tracking-[0.12em] text-[#3a5422] transition-colors hover:bg-[#e3edd7]"
            >
              <Droplets className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>轻洒一点水雾</span>
            </button>
          </div>
        </section>

        {/* Right: Quiet Notebook / Articles List */}
        <section className="md:col-span-7">
          <div className="flex h-full flex-col rounded-2xl border border-[#d6d0c0] bg-[#f8f5ec] p-6 shadow-[0_14px_40px_rgba(32,38,28,0.06)]">
            <div className="flex items-baseline justify-between border-b border-[#e5dfd0] pb-3">
              <h2 className="font-museum-serif text-base tracking-[0.14em] text-[#282c25]">
                慢写笔记本
              </h2>
              <a
                href={MUSEUM_OWNER.blogUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#697063] transition-colors hover:text-[#282c25]"
              >
                <span>blog.doki.top</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            </div>

            {posts.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#e8e2d4]">
                {posts.map((post) => (
                  <li key={post.slug} className="py-3.5 first:pt-1">
                    <a
                      href={post.url || `${MUSEUM_OWNER.blogUrl}/posts/${post.slug}/`}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-baseline justify-between gap-4"
                    >
                      <span className="text-[14px] leading-6 text-[#2c3129] transition-colors group-hover:text-[#4e6b34]">
                        {post.title}
                      </span>
                      {post.date && (
                        <span className="shrink-0 font-mono text-[11px] text-[#84887d]">
                          {post.date}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                <Sprout className="h-7 w-7 text-[#8b9c7a]" strokeWidth={1.3} />
                <p className="font-museum-serif mt-4 text-base tracking-[0.16em] text-[#454a40]">
                  {checkedRemote ? '发芽中 · 尚无新稿' : '正在翻阅书架…'}
                </p>
                <p className="mt-2 max-w-xs text-xs leading-6 text-[#7d8277]">
                  文字不急着凑数。等慢慢写下值得留存的段落，再安放进这里。
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
