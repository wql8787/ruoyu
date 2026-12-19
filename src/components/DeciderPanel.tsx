import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Dices, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';

type PoolId = 'slack' | 'rescue' | 'chaos';

interface DefaultPoolOption {
  label: string;
  shortLabel: string;
}

interface PoolConfig {
  id: PoolId;
  name: string;
  heading: string;
  accent: string;
  defaultItems: DefaultPoolOption[];
}

const STORAGE_KEY = 'doki_decider_pools_v1';

const POOLS: PoolConfig[] = [
  {
    id: 'slack',
    name: '摸鱼 / 晚饭',
    heading: '晚上到底干嘛',
    accent: '#ff4d79',
    defaultItems: [
      { label: '自调米酒+橙汁+百香果', shortLabel: '米酒橙汁' },
      { label: '看一集狄仁杰下饭', shortLabel: '看狄仁杰' },
      { label: '去杜比厅看场电影', shortLabel: '杜比厅电影' },
      { label: '骑电瓶车漫无目的兜风', shortLabel: '电瓶车兜风' },
      { label: '早点洗洗睡', shortLabel: '早点睡' },
      { label: '随便点个外卖', shortLabel: '点外卖' },
    ],
  },
  {
    id: 'rescue',
    name: '正经救命',
    heading: '良心痛了按这里',
    accent: '#3b82f6',
    defaultItems: [
      { label: '刷 20 道护考题', shortLabel: '刷20道题' },
      { label: '去健身房坡度快走 30 分钟', shortLabel: '快走30分' },
      { label: '打开杂物堆写半篇草稿', shortLabel: '写半篇稿' },
      { label: '清理桌面垃圾文件', shortLabel: '清桌面' },
    ],
  },
  {
    id: 'chaos',
    name: '乱来挑战',
    heading: '没用但挺爽的小事',
    accent: '#a855f7',
    defaultItems: [
      { label: '整理收藏夹里吃灰的 3 个链接', shortLabel: '清收藏夹' },
      { label: '给没发过的老照片挑一张出来', shortLabel: '挑老照片' },
      { label: '关掉手机发呆 10 分钟', shortLabel: '发呆10分' },
    ],
  },
];

const SHORT_LABEL_MAP: Record<string, string> = Object.fromEntries(
  POOLS.flatMap((pool) => pool.defaultItems.map((it) => [it.label, it.shortLabel]))
);

const SLICE_PALETTE = [
  '#ff85a2',
  '#60a5fa',
  '#f472b6',
  '#38bdf8',
  '#fb7185',
  '#a78bfa',
  '#fbbf24',
  '#34d399',
];

const SNARKY_REMARKS = [
  '签都抽出来了，别赖账。',
  '行，今天就听这破转盘的。',
  '如果不满意，说明你心里其实早有答案了。',
  '本机随机算法不负任何生活责任。',
  '比在群里问「吃什么」高效一点。',
  '再抽一次我也不会拦着你。',
  '命运齿轮（其实就几行 Math.random）已经开始转动了。',
];

type PoolsState = Record<PoolId, string[]>;

function getDefaultPools(): PoolsState {
  return {
    slack: POOLS[0].defaultItems.map((it) => it.label),
    rescue: POOLS[1].defaultItems.map((it) => it.label),
    chaos: POOLS[2].defaultItems.map((it) => it.label),
  };
}

function loadPools(): PoolsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPools();
    const parsed = JSON.parse(raw) as Partial<PoolsState>;
    const defaults = getDefaultPools();
    (['slack', 'rescue', 'chaos'] as PoolId[]).forEach((id) => {
      const list = parsed[id];
      if (Array.isArray(list)) {
        const cleaned = list
          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
          .slice(0, 18);
        if (cleaned.length > 0) defaults[id] = cleaned;
      }
    });
    return defaults;
  } catch {
    return getDefaultPools();
  }
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

function shortenLabel(text: string, maxLen = 7): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1)}…`;
}

export function DeciderPanel() {
  const [poolId, setPoolId] = useState<PoolId>('slack');
  const [pools, setPools] = useState<PoolsState>(() => loadPools());
  const [newOption, setNewOption] = useState('');
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [tickerText, setTickerText] = useState('?');
  const [winner, setWinner] = useState<string | null>(null);
  const [remark, setRemark] = useState<string | null>(null);
  const [drawCount, setDrawCount] = useState(0);

  const timerRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);

  const activePool = POOLS.find((p) => p.id === poolId) ?? POOLS[0];
  const items = pools[poolId];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pools));
    } catch {
      // Ignore storage quota errors
    }
  }, [pools]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (tickRef.current !== null) window.clearInterval(tickRef.current);
    };
  }, []);

  const handleSelectPool = (id: PoolId) => {
    if (spinning) return;
    setPoolId(id);
    setWinner(null);
    setRemark(null);
    setTickerText('?');
  };

  const handleSpin = () => {
    if (spinning || items.length === 0) return;
    setSpinning(true);
    setWinner(null);
    setRemark(null);

    const chosenIndex = Math.floor(Math.random() * items.length);
    const chosenText = items[chosenIndex];
    const sliceAngle = 360 / items.length;
    const centerAngle = (chosenIndex + 0.5) * sliceAngle;

    // Land chosen slice center right under the top 12-o'clock pointer
    const targetMod = (360 - (centerAngle % 360)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const spins = 4 + Math.floor(Math.random() * 2);
    setRotation((prev) => prev + spins * 360 + delta);

    // Classic destiny-card ticker flicker while wheel spins
    let step = 0;
    tickRef.current = window.setInterval(() => {
      step++;
      setTickerText(items[step % items.length]);
    }, 90);

    timerRef.current = window.setTimeout(() => {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
      setSpinning(false);
      setTickerText(chosenText);
      setWinner(chosenText);
      setRemark(SNARKY_REMARKS[Math.floor(Math.random() * SNARKY_REMARKS.length)]);
      setDrawCount((c) => c + 1);
      timerRef.current = null;
    }, 2250);
  };

  const handleAddOption = () => {
    const val = newOption.trim();
    if (!val) return;
    setPools((prev) => {
      if (prev[poolId].includes(val) || prev[poolId].length >= 16) return prev;
      return {
        ...prev,
        [poolId]: [...prev[poolId], val],
      };
    });
    setNewOption('');
  };

  const handleDeleteOption = (idx: number) => {
    if (items.length <= 2) return;
    setPools((prev) => ({
      ...prev,
      [poolId]: prev[poolId].filter((_, i) => i !== idx),
    }));
    setWinner(null);
  };

  const handleResetPool = () => {
    if (spinning) return;
    setPools((prev) => ({
      ...prev,
      [poolId]: activePool.defaultItems.map((it) => it.label),
    }));
    setWinner(null);
    setRemark(null);
    setTickerText('?');
  };

  const wheelSlices = useMemo(() => {
    const count = Math.max(1, items.length);
    const angle = 360 / count;
    return items.map((label, idx) => {
      const start = idx * angle;
      const end = start + angle;
      const mid = start + angle * 0.5;
      const textPos = polarToCartesian(130, 130, 82, mid);
      const color = SLICE_PALETTE[idx % SLICE_PALETTE.length];
      return {
        key: `${idx}-${label}`,
        label,
        path: count === 1 ? '' : describeSlice(130, 130, 124, start, end),
        color,
        textPos,
        mid,
      };
    });
  }, [items]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.08fr_0.92fr]">
      {/* Left: Sakura Glass Spin Wheel */}
      <div className="doki-paper flex flex-col items-center justify-between rounded-[26px] p-5 sm:p-6">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#ff4d79] uppercase">
              DECIDER · 命运瞎转盘
            </div>
            <h2 className="mt-0.5 text-base font-bold text-[#1d1d1f]">
              {activePool.heading}
            </h2>
          </div>
          {drawCount > 0 && (
            <span className="rounded-full border border-[#1d1d1f]/8 bg-white/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#3a3a3c]">
              本轮已抽 {drawCount} 次
            </span>
          )}
        </div>

        {/* Pool Switcher */}
        <div
          role="tablist"
          aria-label="抽签池切换"
          className="mt-4 flex w-full flex-wrap gap-1.5"
        >
          {POOLS.map((p) => {
            const active = p.id === poolId;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={spinning}
                onClick={() => handleSelectPool(p.id)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                  active
                    ? 'border-[#ff4d79]/40 bg-[#ff4d79]/12 text-[#e11d48]'
                    : 'border-[#1d1d1f]/8 bg-white/75 text-[#3a3a3c] hover:bg-white hover:text-[#1d1d1f]'
                }`}
              >
                {p.name}
                <span className="ml-1 font-mono text-[10px] opacity-65">
                  ({pools[p.id].length})
                </span>
              </button>
            );
          })}
        </div>

        {/* Wheel Stage */}
        <div className="relative my-5 flex h-[276px] w-[276px] items-center justify-center sm:h-[290px] sm:w-[290px]">
          {/* Pointer needle at 12 o'clock */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_3px_6px_rgba(225,29,72,0.35)]"
          >
            <svg width="26" height="28" viewBox="0 0 26 28">
              <path
                d="M13 26L2.5 5.5A3.5 3.5 0 0 1 5.6 0.5h14.8a3.5 3.5 0 0 1 3.1 5L13 26Z"
                fill="#ff4d79"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </svg>
          </div>

          <div className="relative h-[268px] w-[268px] rounded-full border border-white/90 bg-white/70 p-1 shadow-[0_12px_32px_rgba(31,38,135,0.12),inset_0_1px_0_rgba(255,255,255,1)]">
            <motion.svg
              viewBox="0 0 260 260"
              className="h-full w-full"
              animate={{ rotate: rotation }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.28, 1] }}
            >
              {wheelSlices.map((slice) => (
                <g key={slice.key}>
                  <path
                    d={slice.path}
                    fill={slice.color}
                    fillOpacity={0.86}
                    stroke="#ffffff"
                    strokeWidth="2.2"
                  />
                  <text
                    x={slice.textPos.x}
                    y={slice.textPos.y}
                    fill="#ffffff"
                    fontSize={items.length > 8 ? '9.5' : '10.5'}
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${slice.mid > 180 ? slice.mid + 90 : slice.mid - 90}, ${slice.textPos.x}, ${slice.textPos.y})`}
                    style={{
                      textShadow: '0 1px 3px rgba(0,0,0,0.34)',
                      pointerEvents: 'none',
                    }}
                  >
                    {SHORT_LABEL_MAP[slice.label] ?? shortenLabel(slice.label, items.length > 8 ? 5 : 6)}
                  </text>
                </g>
              ))}
              <circle cx="130" cy="130" r="24" fill="#ffffff" stroke="#ffe4e6" strokeWidth="3" />
            </motion.svg>

            {/* Center draw trigger button */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning}
              aria-label="开转抽签"
              className="absolute top-1/2 left-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#1d1d1f] text-white shadow-[0_6px_16px_rgba(29,29,31,0.28)] transition-transform hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-75"
            >
              <Dices className={`h-5 w-5 ${spinning ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Result Card */}
        <div className="w-full">
          <div
            className={`min-h-[82px] rounded-2xl border px-4 py-3 text-center transition-colors ${
              winner
                ? 'border-[#ff4d79]/35 bg-[#ff4d79]/[0.07]'
                : 'border-[#1d1d1f]/8 bg-white/75'
            }`}
          >
            <div className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#6e6e73] uppercase">
              {spinning ? 'ROLLING...' : winner ? '今天就决定是它了' : '点中间骰子或下面按钮开抽'}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={winner ?? tickerText}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="mt-1 text-base font-bold text-[#1d1d1f] sm:text-lg"
              >
                {winner ?? (spinning ? tickerText : '？')}
              </motion.div>
            </AnimatePresence>

            {remark && !spinning && (
              <div className="mt-1 text-xs text-[#e11d48]">{remark}</div>
            )}
          </div>

          <button
            type="button"
            onClick={handleSpin}
            disabled={spinning}
            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#ff4d79] py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(255,77,121,0.28)] transition-colors hover:bg-[#e11d48] disabled:cursor-wait disabled:opacity-70"
          >
            <Sparkles className="h-4 w-4" />
            <span>{spinning ? '转盘狂飙中...' : winner ? '不服，再来一次' : '替我瞎决定'}</span>
          </button>
        </div>
      </div>

      {/* Right: Custom Option Manager */}
      <div className="doki-paper flex flex-col justify-between rounded-[26px] p-5 sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1d1d1f]">
                当前签筒（{items.length} 项）
              </h3>
              <p className="mt-0.5 text-xs text-[#6e6e73]">
                随便往里塞你自己的选项，只保存在你当前浏览器里。
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetPool}
              disabled={spinning}
              title="恢复这个池子的默认选项"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#1d1d1f]/10 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#3a3a3c] transition-colors hover:bg-white hover:text-[#1d1d1f] disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              <span>恢复默认</span>
            </button>
          </div>

          {/* Add Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddOption();
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              maxLength={24}
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              placeholder="比如：去楼下买串烤冷面"
              className="flex-1 rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3.5 py-2 text-xs text-[#1d1d1f] placeholder-[#6e6e73] focus:border-[#ff4d79] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newOption.trim() || items.length >= 16}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#1d1d1f] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3a3a3c] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>塞进去</span>
            </button>
          </form>

          {/* Items List */}
          <ul className="mt-4 max-h-[310px] space-y-2 overflow-y-auto pr-1">
            {items.map((opt, idx) => {
              const isChosen = winner === opt && !spinning;
              const dotColor = SLICE_PALETTE[idx % SLICE_PALETTE.length];
              return (
                <li
                  key={`${opt}-${idx}`}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs transition-colors ${
                    isChosen
                      ? 'border-[#ff4d79]/45 bg-[#ff4d79]/[0.08] font-bold text-[#1d1d1f]'
                      : 'border-white/85 bg-white/75 text-[#2c2c2e]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: dotColor }}
                    />
                    <span className="truncate">{opt}</span>
                    {isChosen && (
                      <span className="shrink-0 rounded-full bg-[#ff4d79] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        中签
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={items.length <= 2 || spinning}
                    onClick={() => handleDeleteOption(idx)}
                    aria-label={`删除选项 ${opt}`}
                    title={items.length <= 2 ? '至少保留 2 个选项' : '删掉这项'}
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6e6e73] transition-colors hover:bg-rose-500/10 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-4 rounded-2xl border border-[#1d1d1f]/6 bg-white/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#6e6e73]">
          灵感来自旧版 blog.doki.top 里那个中二到极点的《命运星盘》——把黑紫星空和“揭示指引”拆掉，换成能自己塞夜宵的樱花玻璃转盘。
        </div>
      </div>
    </div>
  );
}
