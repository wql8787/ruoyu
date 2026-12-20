import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowLeft, BookOpen, ChevronRight, Gauge, Volume2, VolumeX } from 'lucide-react';
import { museumAudio } from '../audio/museumAudio';

interface PulseRoomProps {
  onBack: () => void;
}

type RhythmId = 'sinus' | 'tachy' | 'brady' | 'pvc';

interface RhythmSpec {
  id: RhythmId;
  name: string;
  en: string;
  defaultBpm: number;
  summary: string;
}

const RHYTHMS: RhythmSpec[] = [
  {
    id: 'sinus',
    name: '窦性心律',
    en: 'Normal Sinus Rhythm',
    defaultBpm: 72,
    summary: 'P 波规律出现，PR 间期 0.12–0.20s，QRS 窄且整齐，节律平稳。',
  },
  {
    id: 'tachy',
    name: '窦性心动过速',
    en: 'Sinus Tachycardia',
    defaultBpm: 118,
    summary: '仍由窦房结起搏，形态正常，但心率 > 100 次/分，RR 间距缩短。',
  },
  {
    id: 'brady',
    name: '窦性心动过缓',
    en: 'Sinus Bradycardia',
    defaultBpm: 48,
    summary: 'P-QRS-T 顺序完整，心率 < 60 次/分，RR 间距明显拉宽。',
  },
  {
    id: 'pvc',
    name: '室性早搏',
    en: 'Premature Ventricular Contraction',
    defaultBpm: 76,
    summary: '偶发提前出现的宽大畸形 QRS 波，前无相关 P 波，常伴完全性代偿间歇。',
  },
];

function sampleRhythm(rhythm: RhythmId, phase: number, beatIndex: number): number {
  const g = (c: number, w: number, a: number) => {
    const d = (phase - c) / w;
    return a * Math.exp(-0.5 * d * d);
  };

  // Every 4th beat on PVC renders a premature wide bizarre QRS + inverted T
  if (rhythm === 'pvc' && beatIndex % 4 === 2) {
    return (
      g(0.24, 0.032, 0.92) + // Wide premature R
      g(0.32, 0.036, -0.68) + // Deep wide S
      g(0.56, 0.072, -0.34) // Discordant inverted T
    );
  }

  return (
    g(0.18, 0.026, 0.15) +
    g(0.315, 0.01, -0.14) +
    g(0.35, 0.012, 1.0) +
    g(0.388, 0.012, -0.26) +
    g(0.61, 0.054, 0.28)
  );
}

/**
 * Exhibit #/pulse — Smoked warm tea-amber oscilloscope table + Lead II textbook cheat sheet.
 */
export default function PulseRoom({ onBack }: PulseRoomProps) {
  const [rhythm, setRhythm] = useState<RhythmId>('sinus');
  const [paperSpeed, setPaperSpeed] = useState<25 | 50>(25);
  const [bpm, setBpm] = useState<number>(72);
  const [sheetOpen, setSheetOpen] = useState<boolean>(true);
  const [beatSoundOn, setBeatSoundOn] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ rhythm, paperSpeed, bpm, beatSoundOn });
  stateRef.current = { rhythm, paperSpeed, bpm, beatSoundOn };

  const selectRhythm = (next: RhythmSpec) => {
    museumAudio.unlockFromGesture();
    setRhythm(next.id);
    setBpm(next.defaultBpm);
    if (beatSoundOn) museumAudio.playHeartbeat(0.6);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 800;
    let height = 360;
    let dpr = 1;
    let rafId = 0;

    // Ring buffer of y-samples across screen width
    let buffer = new Float32Array(900);
    let cursorX = 0;
    let phase = 0;
    let beatIndex = 0;
    let lastTs = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(180, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buffer = new Float32Array(width);
      // Pre-fill initial waveform cleanly so first frame is never blank
      const { rhythm: rId, paperSpeed: spd, bpm: curBpm } = stateRef.current;
      const pxPerSec = spd === 50 ? 220 : 125;
      const beatsPerPx = (curBpm / 60) / pxPerSec;
      for (let x = 0; x < width; x++) {
        const totalBeats = x * beatsPerPx;
        buffer[x] = sampleRhythm(rId, totalBeats % 1, Math.floor(totalBeats));
      }
      cursorX = Math.floor(width * 0.78);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drawGrid = () => {
      const minor = 16;
      const major = minor * 5;
      ctx.save();
      ctx.lineWidth = 1;

      ctx.strokeStyle = 'rgba(218, 162, 82, 0.07)';
      ctx.beginPath();
      for (let x = 0; x <= width; x += minor) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += minor) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(232, 174, 88, 0.16)';
      ctx.beginPath();
      for (let x = 0; x <= width; x += major) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += major) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const { rhythm: rId, paperSpeed: spd, bpm: curBpm, beatSoundOn: audioCue } = stateRef.current;
      const pxPerSec = spd === 50 ? 220 : 125;
      const advancePx = prefersReduced ? 0 : Math.max(1, Math.round(dt * pxPerSec));
      const beatPerSec = curBpm / 60;

      for (let step = 0; step < advancePx; step++) {
        const stepDt = dt / advancePx;
        const prevP = phase;
        phase += stepDt * beatPerSec;
        if (phase >= 1) {
          phase -= 1;
          beatIndex += 1;
        }
        if (audioCue && prevP < 0.35 && phase >= 0.35) {
          museumAudio.playHeartbeat(0.55);
        }
        cursorX = (cursorX + 1) % width;
        buffer[cursorX] = sampleRhythm(rId, phase, beatIndex);
      }

      // Smoked warm amber oscilloscope screen background
      ctx.fillStyle = '#17120d';
      ctx.fillRect(0, 0, width, height);
      drawGrid();

      const baselineY = height * 0.58;
      const amp = height * 0.32;
      const gapWidth = 22;

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      const drawSegment = (startX: number, endX: number) => {
        if (endX <= startX + 1) return;
        ctx.beginPath();
        for (let x = startX; x < endX; x++) {
          const y = baselineY - buffer[x] * amp;
          if (x === startX) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(245, 168, 56, 0.36)';
        ctx.lineWidth = 5;
        ctx.shadowColor = 'rgba(255, 196, 86, 0.72)';
        ctx.shadowBlur = 10;
        ctx.stroke();

        ctx.strokeStyle = '#ffdf9a';
        ctx.lineWidth = 1.75;
        ctx.shadowBlur = 4;
        ctx.stroke();
      };

      const eraseEnd = (cursorX + gapWidth) % width;
      if (eraseEnd > cursorX) {
        drawSegment(0, cursorX);
        drawSegment(eraseEnd, width);
      } else {
        drawSegment(eraseEnd, cursorX);
      }

      // Glowing phosphor sweep head
      const headY = baselineY - buffer[cursorX] * amp;
      ctx.fillStyle = '#fff9e6';
      ctx.shadowColor = '#ffd074';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(cursorX, headY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const currentSpec = RHYTHMS.find((r) => r.id === rhythm) ?? RHYTHMS[0];

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-gradient-to-b from-[#16110d] via-[#1c1610] to-[#130f0b] text-[#f4ecdf]">
      {/* Quiet museum exhibit header */}
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-5 pb-4 pr-14 sm:px-8 sm:pr-16">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onBack}
            data-testid="room-back-btn"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e6c88c]/22 bg-[#261e16]/75 px-3.5 py-1.5 text-xs tracking-[0.14em] text-[#ede1cb] backdrop-blur-md transition-colors hover:border-[#e6c88c]/45 hover:bg-[#31261c]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>返回展厅</span>
          </button>
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.26em] text-[#b99e74] uppercase">
              Exhibit 02 · Amber Oscilloscope
            </p>
            <h1 className="font-museum-serif text-lg tracking-[0.14em] text-[#f7eedc]">
              琥珀脉搏示波台
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSheetOpen((v) => !v)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e6c88c]/25 bg-[#2a2118]/75 px-3.5 py-1.5 text-xs tracking-[0.1em] text-[#ecdcb9] transition-colors hover:border-[#e6c88c]/50"
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          <span>{sheetOpen ? '收起小抄' : 'II 导联小抄'}</span>
        </button>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 pb-12 sm:px-8 lg:grid-cols-12">
        {/* Oscilloscope bench */}
        <section className={sheetOpen ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <div className="overflow-hidden rounded-2xl border border-[#dfb878]/20 bg-[#17120d] shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
            {/* Monitor telemetry bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfb878]/14 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6a947]/15 px-2.5 py-0.5 font-mono text-[11px] tracking-[0.12em] text-[#f5cb78]">
                  <Activity className="h-3.5 w-3.5" strokeWidth={1.6} />
                  LEAD II
                </span>
                <span className="text-xs tracking-[0.08em] text-[#c7b79d]">
                  {currentSpec.name} · {currentSpec.en}
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-mono text-2xl font-light tracking-wider text-[#ffdf9a]">
                  {bpm}
                </span>
                <span className="font-mono text-[11px] tracking-[0.16em] text-[#b49b74]">BPM</span>
              </div>
            </div>

            {/* Live Canvas */}
            <div className="relative h-[280px] w-full sm:h-[340px]">
              <canvas ref={canvasRef} className="block h-full w-full" />
              <div className="pointer-events-none absolute right-4 bottom-3 font-mono text-[11px] tracking-[0.14em] text-[#b89d73]/80">
                {paperSpeed} mm/s · 10 mm/mV
              </div>
            </div>

            {/* Control Deck */}
            <div className="space-y-5 border-t border-[#dfb878]/14 bg-[#1c1610]/90 p-5">
              {/* 4 Waveform presets */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {RHYTHMS.map((item) => {
                  const active = item.id === rhythm;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectRhythm(item)}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-all ${
                        active
                          ? 'border-[#e8b96a]/65 bg-[#e8b96a]/16 text-[#fff0cf]'
                          : 'border-[#e6c88c]/14 bg-[#221b14]/65 text-[#c7b8a0] hover:border-[#e6c88c]/32'
                      }`}
                    >
                      <div className="text-xs font-medium tracking-[0.06em]">{item.name}</div>
                      <div className="mt-0.5 font-mono text-[10px] opacity-70">
                        {item.defaultBpm} BPM
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Paper speed + BPM fine control */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-[#c8a870]" strokeWidth={1.5} />
                  <span className="text-xs text-[#bba98c]">走纸速度</span>
                  <div className="ml-1 inline-flex rounded-full border border-[#e6c88c]/20 bg-[#14100b] p-0.5">
                    {([25, 50] as const).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setPaperSpeed(spd)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                          paperSpeed === spd
                            ? 'bg-[#e2b262] text-[#1c150e]'
                            : 'text-[#c2b298] hover:text-[#f5e7cc]'
                        }`}
                      >
                        {spd} mm/s
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-3 text-xs text-[#bba98c]">
                  <span>心率微调</span>
                  <input
                    type="range"
                    min={42}
                    max={140}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="museum-range w-32 sm:w-40"
                    aria-label="调节模拟心率"
                  />
                  <span className="w-10 font-mono text-[#f5d590]">{bpm}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    museumAudio.unlockFromGesture();
                    setBeatSoundOn((v) => !v);
                  }}
                  data-testid="pulse-sound-toggle"
                  aria-pressed={beatSoundOn}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                    beatSoundOn
                      ? 'border-[#e8b96a]/55 bg-[#e8b96a]/18 text-[#ffebc2]'
                      : 'border-[#e6c88c]/18 bg-[#14100b] text-[#9b8b72] hover:text-[#dfd0b8]'
                  }`}
                >
                  {beatSoundOn ? (
                    <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )}
                  <span>心音提示</span>
                </button>
              </div>

              <p className="text-xs leading-6 text-[#b9a98f]">{currentSpec.summary}</p>
            </div>
          </div>
        </section>

        {/* Collapsible Lead II Textbook Cheat Sheet (pure general reference, zero personal/case data) */}
        {sheetOpen && (
          <aside
            className="lg:col-span-4"
            aria-label="II 导联看图小抄"
            data-testid="ecg-cheatsheet"
          >
            <div className="rounded-2xl border border-[#e6c88c]/18 bg-[#211a13]/88 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-[#e6c88c]/14 pb-3">
                <h2 className="font-museum-serif text-base tracking-[0.12em] text-[#f5e7cc]">
                  II 导联看图小抄
                </h2>
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#a79272]">
                  TEXTBOOK REF
                </span>
              </div>

              <div className="mt-4 space-y-4 text-xs leading-6 text-[#d2c3aa]">
                <div>
                  <h3 className="flex items-center gap-1 font-medium text-[#f2d492]">
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    走纸标尺（25 mm/s）
                  </h3>
                  <ul className="mt-1.5 space-y-1 pl-4 text-[#bfb097]">
                    <li>1 小格 = 0.04 s（横向）/ 0.1 mV（纵向）</li>
                    <li>1 大格（5 小格）= 0.20 s / 0.5 mV</li>
                    <li>规则心律速算：300 ÷ RR 大格数</li>
                  </ul>
                </div>

                <div>
                  <h3 className="flex items-center gap-1 font-medium text-[#f2d492]">
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    正常参考间期
                  </h3>
                  <ul className="mt-1.5 space-y-1 pl-4 text-[#bfb097]">
                    <li>P 波：II 导联直立圆钝，&lt; 0.12 s</li>
                    <li>PR 间期：0.12 – 0.20 s（3–5 小格）</li>
                    <li>QRS 时限：0.06 – 0.10 s（窄而锐利）</li>
                    <li>ST 段：多贴近等电位线，T 波直立</li>
                  </ul>
                </div>

                <div>
                  <h3 className="flex items-center gap-1 font-medium text-[#f2d492]">
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    四步快读顺序
                  </h3>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[#bfb097]">
                    <li>看节律齐不齐（RR 间距是否一致）</li>
                    <li>估心率快慢（60–100 次/分）</li>
                    <li>找 P 波及 P 与 QRS 的对应关系</li>
                    <li>辨 QRS 宽窄（宽大畸形警惕室性）</li>
                  </ol>
                </div>

                <p className="border-t border-[#e6c88c]/12 pt-3 text-[11px] text-[#95846a]">
                  注：以上为通用教材读图规律演示，仅供学习记忆参考。
                </p>
              </div>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}
