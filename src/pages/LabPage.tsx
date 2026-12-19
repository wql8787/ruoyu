import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CalendarClock,
  CheckCircle2,
  CloudRain,
  Dices,
  Disc3,
  Droplets,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Stethoscope,
  Timer,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { DeciderPanel } from '../components/DeciderPanel';
import type { PortalMode } from '../components/ModeTogglePill';
import { buildBlogPostUrl } from '../config/constellation';
import { getExamDaysRemaining, SITE_CONFIG } from '../config/site';
import { NURSING_FLASHCARDS } from '../data/flashcards';
import { ambientEngine, type AmbientChannelId } from '../utils/ambientAudio';

export type LabTab = 'decider' | 'ecg' | 'focus' | 'study';

interface LabPageProps {
  initialTab: LabTab;
  mode: PortalMode;
  onTabChange: (tab: LabTab) => void;
}

type RhythmId = 'nsr' | 'tachy' | 'afib' | 'pvc';

interface RhythmSpec {
  id: RhythmId;
  name: string;
  en: string;
  bpmLabel: string;
  baseBpm: number;
  summary: string;
  keyPoints: string[];
  color: string;
}

const RHYTHMS: RhythmSpec[] = [
  {
    id: 'nsr',
    name: '正常窦性心律',
    en: 'Normal Sinus Rhythm',
    bpmLabel: '72 BPM',
    baseBpm: 72,
    summary: '老老实实的心跳。节律整齐，每个 QRS 前面都老实跟着一个圆钝直立的 P 波。',
    keyPoints: [
      '心率 60–100 次/分，间距匀齐',
      'II 导联 P 波圆钝直立，PR 间期 0.12–0.20 s',
      'QRS 窄而利落（< 0.12 s），T 波同向',
    ],
    color: '#34d399',
  },
  {
    id: 'tachy',
    name: '窦性心动过速',
    en: 'Sinus Tachycardia',
    bpmLabel: '124 BPM',
    baseBpm: 124,
    summary: '还是窦房结当班，只是猛踩油门超过了 100 次/分。跑完步、发烧或者紧张都常见。',
    keyPoints: [
      '心率 > 100 次/分，变快但依然规律',
      '每个 QRS 前面还是能找到 P 波',
      'QRS 本身正常，就是 T-P 段被挤短了',
    ],
    color: '#f59e0b',
  },
  {
    id: 'afib',
    name: '心房颤动',
    en: 'Atrial Fibrillation',
    bpmLabel: '~108 BPM · 不齐',
    baseBpm: 108,
    summary: '心房乱抖不听指挥。正常 P 波没了，换成细碎颤动波（f 波），间距完全没规律。',
    keyPoints: [
      '找不到像样的 P 波，基线抖成 f 波',
      'R-R 间期绝对不齐（做题第一眼看这个）',
      'QRS 通常还是窄波，但快慢随缘',
    ],
    color: '#fb7185',
  },
  {
    id: 'pvc',
    name: '室性期前收缩',
    en: 'Premature Ventricular Contraction',
    bpmLabel: '76 BPM · 偶发早搏',
    baseBpm: 76,
    summary: '心室自己抢跑了一次，波长得又宽又歪，跑完常常歇口气（代偿间歇）。',
    keyPoints: [
      '提前蹦出个宽大畸形的 QRS（≥ 0.12 s）',
      '前面没 P 波，T 波多半跟主波唱反调',
      '后面常跟着一段明显拉长的停顿',
    ],
    color: '#38bdf8',
  },
];

function gaussian(x: number, center: number, width: number, amp: number): number {
  const d = (x - center) / width;
  return amp * Math.exp(-0.5 * d * d);
}

function sampleNormalBeat(phase: number): number {
  return (
    gaussian(phase, 0.18, 0.032, 0.16) +
    gaussian(phase, 0.32, 0.011, -0.14) +
    gaussian(phase, 0.35, 0.014, 0.94) +
    gaussian(phase, 0.38, 0.013, -0.24) +
    gaussian(phase, 0.58, 0.048, 0.27)
  );
}

function sampleAfibBeat(phase: number, globalT: number): number {
  const fWave =
    0.042 * Math.sin(globalT * 39) +
    0.028 * Math.sin(globalT * 61 + 1.4) +
    0.02 * Math.cos(globalT * 83 + 0.5);
  const qrs =
    gaussian(phase, 0.32, 0.011, -0.12) +
    gaussian(phase, 0.35, 0.014, 0.92) +
    gaussian(phase, 0.38, 0.013, -0.22) +
    gaussian(phase, 0.58, 0.05, 0.22);
  return fWave + qrs;
}

function samplePvcBeat(phase: number): number {
  // Wide bizarre QRS + opposite discordant T wave (no preceding P wave)
  return (
    gaussian(phase, 0.26, 0.028, 0.24) +
    gaussian(phase, 0.33, 0.034, -0.88) +
    gaussian(phase, 0.41, 0.028, 0.42) +
    gaussian(phase, 0.62, 0.068, 0.34)
  );
}

/* ========================= TAB 1: ECG LAB ========================= */
function EcgLabPanel({ mode }: { mode: PortalMode }) {
  const [rhythm, setRhythm] = useState<RhythmId>('nsr');
  const [paperSpeed, setPaperSpeed] = useState<25 | 50>(25);
  const [frozen, setFrozen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [displayBpm, setDisplayBpm] = useState(72);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rhythmRef = useRef(rhythm);
  const speedRef = useRef(paperSpeed);
  const frozenRef = useRef(frozen);
  const soundRef = useRef(soundEnabled);

  rhythmRef.current = rhythm;
  speedRef.current = paperSpeed;
  frozenRef.current = frozen;
  soundRef.current = soundEnabled;

  const spec = RHYTHMS.find((r) => r.id === rhythm) ?? RHYTHMS[0];

  useEffect(() => {
    setDisplayBpm(spec.baseBpm);
  }, [spec.baseBpm]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const SAMPLES = 420;
    const buffer = new Float32Array(SAMPLES);
    let writeIdx = 0;
    let beatPhase = 0;
    let beatIndex = 0;
    let currentBeatDuration = 60 / 72;
    let currentIsPvc = false;
    let beepedInBeat = false;
    let globalTime = 0;
    let accum = 0;
    let lastNow = performance.now();
    let rafId = 0;

    const afibPattern = [0.44, 0.67, 0.51, 0.78, 0.42, 0.61, 0.72, 0.48];

    const startNextBeat = () => {
      beatIndex++;
      beepedInBeat = false;
      const activeR = rhythmRef.current;
      if (activeR === 'nsr') {
        currentBeatDuration = 60 / 72;
        currentIsPvc = false;
      } else if (activeR === 'tachy') {
        currentBeatDuration = 60 / 124;
        currentIsPvc = false;
      } else if (activeR === 'afib') {
        currentBeatDuration = afibPattern[beatIndex % afibPattern.length];
        currentIsPvc = false;
        setDisplayBpm(Math.round(60 / currentBeatDuration));
      } else {
        // PVC every 4th beat: premature (0.58s) followed by compensatory pause (1.08s)
        const mod = beatIndex % 4;
        if (mod === 3) {
          currentBeatDuration = 0.56;
          currentIsPvc = true;
        } else if (mod === 0) {
          currentBeatDuration = 1.08;
          currentIsPvc = false;
        } else {
          currentBeatDuration = 0.8;
          currentIsPvc = false;
        }
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!frozenRef.current) {
        globalTime += dt;
        const samplesPerSec = speedRef.current === 50 ? 185 : 96;
        accum += dt * samplesPerSec;
        const steps = Math.floor(accum);
        if (steps > 0) {
          accum -= steps;
          const stepDt = dt / steps;
          for (let s = 0; s < steps; s++) {
            beatPhase += stepDt / currentBeatDuration;
            if (beatPhase >= 1) {
              beatPhase -= 1;
              startNextBeat();
            }

            const activeR = rhythmRef.current;
            let val = 0;
            if (activeR === 'afib') {
              val = sampleAfibBeat(beatPhase, globalTime + s * stepDt);
            } else if (activeR === 'pvc' && currentIsPvc) {
              val = samplePvcBeat(beatPhase);
            } else {
              val = sampleNormalBeat(beatPhase);
            }

            if (!beepedInBeat && beatPhase >= 0.34) {
              beepedInBeat = true;
              if (soundRef.current) {
                ambientEngine.playEcgBeep(currentIsPvc ? 640 : 880);
              }
            }

            buffer[writeIdx] = val;
            writeIdx = (writeIdx + 1) % SAMPLES;
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Authentic medical millimeter oscilloscope grid (minor 8px, major 40px)
      ctx.save();
      const minor = 10;
      const major = 50;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += minor) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += minor) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      for (let x = 0; x < width; x += major) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += major) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      const activeSpec = RHYTHMS.find((r) => r.id === rhythmRef.current) ?? RHYTHMS[0];
      const padX = 18;
      const usableW = Math.max(1, width - padX * 2);
      const stepX = usableW / (SAMPLES - 1);
      const centerY = height * 0.56;
      const amp = height * 0.34;
      const gap = 12;

      for (let i = 1; i < SAMPLES; i++) {
        const age = (writeIdx - 1 - i + SAMPLES) % SAMPLES;
        if (age > SAMPLES - gap) continue;

        const life = 1 - age / (SAMPLES - gap);
        const alpha = Math.pow(life, 1.35) * 0.95;

        const x1 = padX + (i - 1) * stepX;
        const y1 = centerY - buffer[i - 1] * amp;
        const x2 = padX + i * stepX;
        const y2 = centerY - buffer[i] * amp;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = activeSpec.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = life > 0.88 ? 2.4 : 1.85;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      const head = (writeIdx - 1 + SAMPLES) % SAMPLES;
      const hx = padX + head * stepX;
      const hy = centerY - buffer[head] * amp;

      ctx.save();
      ctx.globalAlpha = 1;
      ctx.shadowColor = activeSpec.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx, hy, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="space-y-4">
      {/* High-DPI Smoked Glass Monitor Screen */}
      <div className="liquid-glass-dark overflow-hidden rounded-[24px] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 animate-pulse rounded-full"
              style={{
                backgroundColor: spec.color,
                boxShadow: `0 0 10px ${spec.color}`,
              }}
            />
            <div>
              <div className="font-mono text-xs font-semibold tracking-wider text-white">
                LEAD II · {spec.en.toUpperCase()}
              </div>
              <div className="font-mono text-[10.5px] text-white/55">
                {paperSpeed} mm/s · 10 mm/mV · {frozen ? 'FREEZE' : 'LIVE SWEEP'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-white/12 bg-white/[0.06] px-3 py-1 font-mono text-sm font-bold text-white tabular-nums">
              HR {displayBpm} <span className="text-[10px] font-normal text-white/60">BPM</span>
            </div>

            <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-0.5 font-mono text-[11px]">
              {([25, 50] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setPaperSpeed(sp)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
                    paperSpeed === sp
                      ? 'bg-white text-[#1d1d1f] font-semibold'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {sp} mm/s
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFrozen((f) => !f)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/16"
            >
              {frozen ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{frozen ? '恢复走纸' : '冻结波形'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-pressed={soundEnabled}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                soundEnabled
                  ? 'border-emerald-400/50 bg-emerald-400/20 text-emerald-200'
                  : 'border-white/15 bg-white/[0.08] text-white/75 hover:text-white'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>{soundEnabled ? '滴答声已开' : '滴答声静音'}</span>
            </button>
          </div>
        </div>

        <div
          ref={containerRef}
          className="relative h-[220px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#090d14]/85 sm:h-[260px]"
        >
          <canvas ref={canvasRef} className="block h-full w-full" />
        </div>

        {/* Rhythm Selector Pills */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RHYTHMS.map((item) => {
            const active = item.id === rhythm;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRhythm(item.id)}
                className={`cursor-pointer rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-white/40 bg-white/16 text-white'
                    : 'border-white/10 bg-white/[0.04] text-white/70 hover:border-white/25 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold">{item.name}</span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-white/55">
                  {item.bpmLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clinical Key Points Card */}
      <div className="doki-paper rounded-[24px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-[#3b82f6]" />
            <h3 className="text-sm font-bold text-[#1d1d1f]">
              {spec.name} · 大白话看图
            </h3>
          </div>
          <a
            href={buildBlogPostUrl('ecg-lead-ii-cheatsheet', mode)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#3b82f6]/25 bg-[#3b82f6]/10 px-3 py-1 text-xs font-semibold text-[#2563eb] no-underline hover:bg-[#3b82f6]/15"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>去杂物堆看 II 导联小抄</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#3a3a3c]">
          {spec.summary}
        </p>

        <ul className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {spec.keyPoints.map((pt) => (
            <li
              key={pt}
              className="rounded-2xl border border-[#1d1d1f]/6 bg-white/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#2c2c2e]"
            >
              {pt}
            </li>
          ))}
        </ul>

        <p className="mt-3 text-[11px] text-[#6e6e73]">
          免责声明：波形为数学函数合成的通用护理教学演示模型，仅供节律辨识学习，不作为临床诊断依据。
        </p>
      </div>
    </div>
  );
}

/* ========================= TAB 2: CALCULATORS ========================= */
function CalculatorsPanel() {
  // IV Drip Rate <-> Duration
  const [ivMode, setIvMode] = useState<'toRate' | 'toTime'>('toRate');
  const [volumeMl, setVolumeMl] = useState('500');
  const [dropFactor, setDropFactor] = useState<15 | 20 | 60>(20);
  const [hours, setHours] = useState('4');
  const [dropsPerMinInput, setDropsPerMinInput] = useState('42');

  // BMI
  const [heightCm, setHeightCm] = useState('165');
  const [weightKg, setWeightKg] = useState('54');

  // Glucose mmol/L <-> mg/dL
  const [mmol, setMmol] = useState('5.6');
  const [mgdl, setMgdl] = useState('100.9');

  const ivResult = useMemo(() => {
    const vol = parseFloat(volumeMl);
    if (!Number.isFinite(vol) || vol <= 0) return null;

    if (ivMode === 'toRate') {
      const h = parseFloat(hours);
      if (!Number.isFinite(h) || h <= 0) return null;
      const mins = h * 60;
      const gttMin = (vol * dropFactor) / mins;
      const mlHr = vol / h;
      return {
        primary: `${Math.round(gttMin)} 滴/分`,
        secondary: `精确 ${gttMin.toFixed(1)} gtt/min · 输液速度 ${mlHr.toFixed(1)} mL/h`,
      };
    }

    const rate = parseFloat(dropsPerMinInput);
    if (!Number.isFinite(rate) || rate <= 0) return null;
    const totalMins = (vol * dropFactor) / rate;
    const hPart = Math.floor(totalMins / 60);
    const mPart = Math.round(totalMins % 60);
    return {
      primary: `${hPart} 小时 ${mPart} 分钟`,
      secondary: `总计约 ${Math.round(totalMins)} 分钟 · ${(totalMins / 60).toFixed(2)} h`,
    };
  }, [ivMode, volumeMl, dropFactor, hours, dropsPerMinInput]);

  const bmiData = useMemo(() => {
    const h = parseFloat(heightCm) / 100;
    const w = parseFloat(weightKg);
    if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0 || w <= 0) return null;
    const val = w / (h * h);
    let label = '正常范围';
    let color = 'text-emerald-600 bg-emerald-500/12';
    if (val < 18.5) {
      label = '体重过轻 (< 18.5)';
      color = 'text-sky-600 bg-sky-500/12';
    } else if (val >= 28) {
      label = '肥胖参考 (≥ 28.0)';
      color = 'text-rose-600 bg-rose-500/12';
    } else if (val >= 24) {
      label = '超重参考 (24.0–27.9)';
      color = 'text-amber-600 bg-amber-500/12';
    }
    return { value: val.toFixed(1), label, color };
  }, [heightCm, weightKg]);

  const handleMmolChange = (val: string) => {
    setMmol(val);
    const n = parseFloat(val);
    if (Number.isFinite(n) && n >= 0) {
      setMgdl((n * 18.0182).toFixed(1));
    } else {
      setMgdl('');
    }
  };

  const handleMgdlChange = (val: string) => {
    setMgdl(val);
    const n = parseFloat(val);
    if (Number.isFinite(n) && n >= 0) {
      setMmol((n / 18.0182).toFixed(2));
    } else {
      setMmol('');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* IV Drip Rate / Duration Bidirectional Calculator */}
      <div className="doki-paper rounded-[24px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-[#3b82f6]" />
            <h3 className="text-sm font-bold text-[#1d1d1f]">输液滴速与时间双向换算</h3>
          </div>
          <div className="inline-flex rounded-full border border-[#1d1d1f]/8 bg-white/75 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setIvMode('toRate')}
              className={`cursor-pointer rounded-full px-2.5 py-1 font-semibold transition-colors ${
                ivMode === 'toRate' ? 'bg-[#3b82f6] text-white' : 'text-[#6e6e73]'
              }`}
            >
              求滴速
            </button>
            <button
              type="button"
              onClick={() => setIvMode('toTime')}
              className={`cursor-pointer rounded-full px-2.5 py-1 font-semibold transition-colors ${
                ivMode === 'toTime' ? 'bg-[#3b82f6] text-white' : 'text-[#6e6e73]'
              }`}
            >
              求时长
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="text-xs font-medium text-[#3a3a3c]">
              输液器滴系数（滴/mL）
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {([15, 20, 60] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setDropFactor(f)}
                  className={`cursor-pointer rounded-xl border py-2 font-mono text-xs font-semibold transition-colors ${
                    dropFactor === f
                      ? 'border-[#3b82f6]/45 bg-[#3b82f6]/12 text-[#2563eb]'
                      : 'border-[#1d1d1f]/8 bg-white/75 text-[#3a3a3c] hover:bg-white'
                  }`}
                >
                  {f} 滴/mL
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[#3a3a3c]">液体总量 (mL)</span>
              <input
                type="number"
                min={1}
                value={volumeMl}
                onChange={(e) => setVolumeMl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3 py-2 font-mono text-sm text-[#1d1d1f] focus:border-[#3b82f6] focus:outline-none"
              />
            </label>

            {ivMode === 'toRate' ? (
              <label className="block">
                <span className="text-xs font-medium text-[#3a3a3c]">计划时长 (小时)</span>
                <input
                  type="number"
                  min={0.1}
                  step={0.5}
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3 py-2 font-mono text-sm text-[#1d1d1f] focus:border-[#3b82f6] focus:outline-none"
                />
              </label>
            ) : (
              <label className="block">
                <span className="text-xs font-medium text-[#3a3a3c]">设定滴速 (滴/分)</span>
                <input
                  type="number"
                  min={1}
                  value={dropsPerMinInput}
                  onChange={(e) => setDropsPerMinInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3 py-2 font-mono text-sm text-[#1d1d1f] focus:border-[#3b82f6] focus:outline-none"
                />
              </label>
            )}
          </div>

          <div className="rounded-2xl border border-[#3b82f6]/20 bg-[#3b82f6]/[0.06] p-4">
            <div className="font-mono text-[10.5px] font-semibold tracking-wider text-[#2563eb] uppercase">
              CALCULATED RESULT
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#1d1d1f]">
              {ivResult ? ivResult.primary : '请输入有效数值'}
            </div>
            {ivResult && (
              <div className="mt-1 font-mono text-xs text-[#3a3a3c]">
                {ivResult.secondary}
              </div>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-[#6e6e73]">
            公式：滴速 = 液体量(mL) × 滴系数 ÷ 时间(min)。通用护理学习公式演练工具，不可替代临床医嘱与核对规范。
          </p>
        </div>
      </div>

      {/* BMI + Glucose Converter Stack */}
      <div className="space-y-4">
        <div className="doki-paper rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#ff4d79]" />
            <h3 className="text-sm font-bold text-[#1d1d1f]">BMI 体质指数速算</h3>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[#3a3a3c]">身高 (cm)</span>
              <input
                type="number"
                min={50}
                max={250}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3 py-2 font-mono text-sm text-[#1d1d1f] focus:border-[#ff4d79] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#3a3a3c]">体重 (kg)</span>
              <input
                type="number"
                min={10}
                max={300}
                step={0.5}
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3 py-2 font-mono text-sm text-[#1d1d1f] focus:border-[#ff4d79] focus:outline-none"
              />
            </label>
          </div>

          {bmiData && (
            <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-white/85 bg-white/80 px-4 py-3">
              <div>
                <div className="font-mono text-[10px] text-[#6e6e73]">BMI (kg/m²)</div>
                <div className="font-mono text-xl font-bold text-[#1d1d1f]">
                  {bmiData.value}
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${bmiData.color}`}>
                {bmiData.label}
              </span>
            </div>
          )}
        </div>

        <div className="doki-paper rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-[#3b82f6]" />
            <h3 className="text-sm font-bold text-[#1d1d1f]">血糖单位双向换算</h3>
          </div>
          <p className="mt-1 text-xs text-[#6e6e73]">
            换算系数：1 mmol/L ≈ 18.0182 mg/dL
          </p>

          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="font-mono text-xs font-medium text-[#3a3a3c]">
                mmol/L（国内常用）
              </span>
              <input
                type="number"
                step={0.1}
                value={mmol}
                onChange={(e) => handleMmolChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3 py-2 font-mono text-sm text-[#1d1d1f] focus:border-[#3b82f6] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="font-mono text-xs font-medium text-[#3a3a3c]">
                mg/dL（美标常用）
              </span>
              <input
                type="number"
                step={1}
                value={mgdl}
                onChange={(e) => handleMgdlChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1d1d1f]/10 bg-white/85 px-3 py-2 font-mono text-sm text-[#1d1d1f] focus:border-[#3b82f6] focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================= TAB 3: FLASHCARDS ========================= */
const MASTERY_KEY = 'doki_lab_flashcards_mastered_v1';

function FlashcardsPanel() {
  const [deck, setDeck] = useState(NURSING_FLASHCARDS);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(MASTERY_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });

  const current = deck[index] ?? deck[0];
  const isMastered = masteredIds.includes(current.id);
  const pct = Math.round((masteredIds.length / NURSING_FLASHCARDS.length) * 100);

  const toggleMastered = () => {
    setMasteredIds((prev) => {
      const next = prev.includes(current.id)
        ? prev.filter((id) => id !== current.id)
        : [...prev, current.id];
      try {
        localStorage.setItem(MASTERY_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const toggleShuffle = () => {
    setFlipped(false);
    setIndex(0);
    if (shuffled) {
      setDeck(NURSING_FLASHCARDS);
      setShuffled(false);
    } else {
      const copy = [...NURSING_FLASHCARDS];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      setDeck(copy);
      setShuffled(true);
    }
  };

  const goPrev = () => {
    setFlipped(false);
    setIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  const goNext = () => {
    setFlipped(false);
    setIndex((i) => (i + 1) % deck.length);
  };

  return (
    <div className="mx-auto max-w-[680px] space-y-4">
      {/* Progress Bar Card */}
      <div className="doki-paper flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-5 py-4">
        <div className="min-w-[180px] flex-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1d1d1f]">
            <span>已掌握进度</span>
            <span className="font-mono text-[#3b82f6]">
              {masteredIds.length} / {NURSING_FLASHCARDS.length} ({pct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1d1d1f]/8">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#ff4d79] transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={toggleShuffle}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            shuffled
              ? 'border-[#ff4d79]/40 bg-[#ff4d79]/12 text-[#e11d48]'
              : 'border-[#1d1d1f]/10 bg-white/80 text-[#3a3a3c] hover:bg-white'
          }`}
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>{shuffled ? '乱序已开启' : '乱序抽卡'}</span>
        </button>
      </div>

      {/* 3D Flip Card */}
      <div
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        aria-label="点击翻转闪卡查看解析"
        className="cursor-pointer [perspective:1200px]"
      >
        <div
          className="relative min-h-[280px] w-full transition-transform duration-500 [transform-style:preserve-3d]"
          style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* Front (Question) */}
          <div className="doki-paper absolute inset-0 flex flex-col justify-between rounded-[26px] p-6 [backface-visibility:hidden] sm:p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[#3b82f6]/25 bg-[#3b82f6]/10 px-3 py-0.5 text-xs font-semibold text-[#2563eb]">
                {current.category}
              </span>
              <span className="font-mono text-xs text-[#6e6e73]">
                {index + 1} / {deck.length}
              </span>
            </div>

            <div className="my-6 text-center">
              <div className="font-mono text-[10.5px] tracking-[0.16em] text-[#6e6e73] uppercase">
                QUESTION · 点击翻面
              </div>
              <h3 className="mt-3 text-lg leading-relaxed font-bold text-[#1d1d1f] sm:text-xl">
                {current.question}
              </h3>
            </div>

            <div className="text-center text-xs text-[#6e6e73]">
              轻点卡片任意区域翻转核对标准考点
            </div>
          </div>

          {/* Back (Answer) */}
          <div
            className="doki-paper absolute inset-0 flex flex-col justify-between rounded-[26px] border-[#3b82f6]/30 p-6 [backface-visibility:hidden] sm:p-8"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-emerald-600 uppercase">
                REFERENCE ANSWER
              </span>
              <span className="font-mono text-xs text-[#6e6e73]">
                {current.category}
              </span>
            </div>

            <div className="my-4 space-y-3">
              <p className="text-[15.5px] leading-relaxed font-semibold text-[#1d1d1f]">
                {current.answer}
              </p>
              <div className="rounded-2xl border border-[#3b82f6]/20 bg-[#3b82f6]/[0.06] px-4 py-2.5 text-xs leading-relaxed text-[#2c2c2e]">
                <strong className="text-[#2563eb]">记忆提示：</strong>
                {current.keyPoint}
              </div>
            </div>

            <div className="text-center text-xs text-[#6e6e73]">
              再次点击翻回题面
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goPrev}
          className="doki-glass cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-[#1d1d1f] hover:bg-white/80"
        >
          上一张
        </button>

        <button
          type="button"
          onClick={toggleMastered}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
            isMastered
              ? 'border-emerald-500/40 bg-emerald-500 text-white'
              : 'border-[#1d1d1f]/10 bg-white/85 text-[#1d1d1f] hover:border-emerald-500/40 hover:text-emerald-600'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{isMastered ? '已标记掌握' : '标记为已掌握'}</span>
        </button>

        <button
          type="button"
          onClick={goNext}
          className="doki-glass cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-[#1d1d1f] hover:bg-white/80"
        >
          下一张
        </button>
      </div>
    </div>
  );
}

/* ========================= TAB 4: FOCUS TIMER + WHITE NOISE ========================= */
const FOCUS_SESSIONS_KEY = 'doki_lab_focus_sessions_v1';

const NOISE_CHANNELS: {
  id: AmbientChannelId;
  label: string;
  desc: string;
  icon: typeof CloudRain;
}[] = [
  { id: 'rain', label: '雨声 Rain', desc: '柔焦粉红噪声与微风起伏', icon: CloudRain },
  { id: 'vinyl', label: '黑胶底噪 Vinyl', desc: '温暖唱针底韵与细碎颗粒', icon: Disc3 },
  { id: 'pulse', label: '轻柔脉冲 Pulse', desc: '低频柔和呼吸合成垫音', icon: Waves },
];

function FocusTimerPanel() {
  const daysLeft = getExamDaysRemaining();
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedCount, setCompletedCount] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem(FOCUS_SESSIONS_KEY));
      return Number.isFinite(n) && n >= 0 ? n : 0;
    } catch {
      return 0;
    }
  });

  const [noises, setNoises] = useState<
    Record<AmbientChannelId, { on: boolean; vol: number }>
  >({
    rain: { on: false, vol: 0.45 },
    vinyl: { on: false, vol: 0.35 },
    pulse: { on: false, vol: 0.4 },
  });

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          ambientEngine.playFocusChime();
          setCompletedCount((c) => {
            const next = c + 1;
            try {
              localStorage.setItem(FOCUS_SESSIONS_KEY, String(next));
            } catch {
              // Ignore
            }
            return next;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const applyPreset = (mins: number) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const toggleNoise = (id: AmbientChannelId) => {
    setNoises((prev) => {
      const nextOn = !prev[id].on;
      ambientEngine.setChannel(id, nextOn, prev[id].vol);
      return { ...prev, [id]: { ...prev[id], on: nextOn } };
    });
  };

  const setNoiseVol = (id: AmbientChannelId, vol: number) => {
    setNoises((prev) => {
      if (prev[id].on) {
        ambientEngine.setChannel(id, true, vol);
      }
      return { ...prev, [id]: { ...prev[id], vol } };
    });
  };

  const totalSecs = presetMinutes * 60;
  const progress = totalSecs > 0 ? 1 - secondsLeft / totalSecs : 0;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_0.85fr]">
      {/* Pomodoro + RN Countdown */}
      <div className="doki-paper flex flex-col justify-between rounded-[24px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3b82f6]/25 bg-[#3b82f6]/10 px-3 py-1 font-mono text-xs font-bold text-[#2563eb]">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>
              {SITE_CONFIG.exam.shortLabel} · D-{daysLeft}
            </span>
          </div>
          <span className="font-mono text-xs text-[#6e6e73]">
            已完成 {completedCount} 个专注周期
          </span>
        </div>

        {/* Circular Timer Ring */}
        <div className="my-6 flex flex-col items-center">
          <div className="relative flex h-[200px] w-[200px] items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="rgba(29,29,31,0.08)"
                strokeWidth="7"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="url(#focusGrad)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
                className="transition-[stroke-dashoffset] duration-300"
              />
              <defs>
                <linearGradient id="focusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff4d79" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-4xl font-bold tracking-tight text-[#1d1d1f] tabular-nums">
                {mm}:{ss}
              </span>
              <span className="mt-1 text-[11px] font-medium text-[#6e6e73]">
                {running ? '专注进行中' : '准备就绪'}
              </span>
            </div>
          </div>

          {/* Preset Pills */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {[
              { mins: 25, label: '25 分 · 番茄' },
              { mins: 50, label: '50 分 · 深度' },
              { mins: 5, label: '5 分 · 小憩' },
            ].map((p) => (
              <button
                key={p.mins}
                type="button"
                onClick={() => applyPreset(p.mins)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  presetMinutes === p.mins
                    ? 'border-[#ff4d79]/40 bg-[#ff4d79]/12 text-[#e11d48]'
                    : 'border-[#1d1d1f]/10 bg-white/80 text-[#3a3a3c] hover:bg-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom Minutes Slider */}
          <div className="mt-4 flex w-full max-w-[260px] items-center gap-2.5 text-xs text-[#6e6e73]">
            <span className="shrink-0">自定义</span>
            <input
              type="range"
              min={5}
              max={90}
              step={5}
              value={presetMinutes}
              onChange={(e) => applyPreset(Number(e.target.value))}
              aria-label="自定义专注分钟数"
              className="h-1.5 flex-1 cursor-pointer accent-[#ff4d79]"
            />
            <span className="w-10 text-right font-mono font-semibold text-[#1d1d1f]">
              {presetMinutes}m
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(presetMinutes * 60);
              setRunning((r) => !r);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1d1d1f] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3a3a3c]"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? '暂停计时' : '开始专注'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presetMinutes * 60);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1d1d1f]/10 bg-white/85 px-4 py-2.5 text-xs font-semibold text-[#3a3a3c] hover:bg-white hover:text-[#1d1d1f]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>重置</span>
          </button>
        </div>
      </div>

      {/* 3-Channel Web Audio Ambient Mixer */}
      <div className="doki-paper flex flex-col justify-between rounded-[24px] p-6">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1d1d1f]">
              环境白噪音合成台
            </h3>
            <span className="font-mono text-[10px] tracking-wider text-[#3b82f6] uppercase">
              WEB AUDIO · LIVE
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#6e6e73]">
            纯前端实时合成白噪音，不加载外部音频。实在学不进去的时候按这里。
          </p>

          <div className="mt-4 space-y-3">
            {NOISE_CHANNELS.map((ch) => {
              const Icon = ch.icon;
              const st = noises[ch.id];
              return (
                <div
                  key={ch.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    st.on
                      ? 'border-[#3b82f6]/35 bg-[#3b82f6]/[0.07]'
                      : 'border-white/85 bg-white/75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                          st.on
                            ? 'bg-[#3b82f6] text-white'
                            : 'bg-[#1d1d1f]/[0.05] text-[#3a3a3c]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#1d1d1f]">
                          {ch.label}
                        </div>
                        <div className="text-[11px] text-[#6e6e73]">{ch.desc}</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleNoise(ch.id)}
                      aria-pressed={st.on}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        st.on
                          ? 'bg-[#3b82f6] text-white'
                          : 'bg-[#1d1d1f]/[0.06] text-[#3a3a3c] hover:bg-[#1d1d1f]/12'
                      }`}
                    >
                      {st.on ? '运行中' : '开启'}
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="font-mono text-[10px] text-[#6e6e73]">GAIN</span>
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={st.vol}
                      onChange={(e) => setNoiseVol(ch.id, Number(e.target.value))}
                      aria-label={`${ch.label} 音量`}
                      className="h-1.5 flex-1 cursor-pointer accent-[#3b82f6]"
                    />
                    <span className="w-8 text-right font-mono text-[10.5px] text-[#3a3a3c]">
                      {Math.round(st.vol * 100)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            ambientEngine.stopAll();
            setNoises((prev) => ({
              rain: { ...prev.rain, on: false },
              vinyl: { ...prev.vinyl, on: false },
              pulse: { ...prev.pulse, on: false },
            }));
          }}
          className="mt-4 w-full cursor-pointer rounded-full border border-[#1d1d1f]/10 bg-white/80 py-2 text-xs font-semibold text-[#3a3a3c] transition-colors hover:bg-white hover:text-[#1d1d1f]"
        >
          全部静音
        </button>
      </div>
    </div>
  );
}

/* ========================= STUDY CHEATSHEET PANEL ========================= */
function StudyCheatsheetPanel() {
  const [sub, setSub] = useState<'calc' | 'cards'>('calc');
  return (
    <div className="space-y-4">
      <div className="doki-paper flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-5 py-3.5">
        <div className="text-xs text-[#3a3a3c]">
          正经备考用工具全塞这里了，不抢前面小玩具的风头。
        </div>
        <div className="inline-flex rounded-full border border-[#1d1d1f]/10 bg-white/80 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setSub('calc')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
              sub === 'calc' ? 'bg-[#3b82f6] text-white' : 'text-[#3a3a3c] hover:text-[#1d1d1f]'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>输液 / BMI / 血糖</span>
          </button>
          <button
            type="button"
            onClick={() => setSub('cards')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
              sub === 'cards' ? 'bg-[#3b82f6] text-white' : 'text-[#3a3a3c] hover:text-[#1d1d1f]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>3D 护考闪卡</span>
          </button>
        </div>
      </div>

      {sub === 'calc' ? <CalculatorsPanel /> : <FlashcardsPanel />}
    </div>
  );
}

/* ========================= LAB PAGE SHELL ========================= */
const LAB_TABS: { id: LabTab; label: string; icon: typeof Activity }[] = [
  { id: 'decider', label: '今日瞎抽机', icon: Dices },
  { id: 'ecg', label: '心电玩具箱', icon: Activity },
  { id: 'focus', label: '强行专注钟', icon: Timer },
  { id: 'study', label: '备考小抄（正经用）', icon: Calculator },
];

export function LabPage({ initialTab, mode, onTabChange }: LabPageProps) {
  const [activeTab, setActiveTab] = useState<LabTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleSelectTab = (tab: LabTab) => {
    setActiveTab(tab);
    onTabChange(tab);
  };

  return (
    <main className="relative z-10 mx-auto w-full max-w-[1020px] px-4 pt-22 pb-16 sm:px-6">
      {/* Masthead */}
      <section className="doki-paper rounded-[28px] px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#ff4d79] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d79]" />
              <span>DOKI · TOYS &amp; TOOLS</span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1d1d1f] sm:text-3xl">
              小玩具
            </h1>
            <p className="mt-1.5 text-sm text-[#3a3a3c]">
              平时瞎折腾的小玩意——好玩放前面，正经备考小抄塞最后。
            </p>
          </div>

          <div
            role="tablist"
            aria-label="小玩具切换"
            className="flex flex-wrap gap-1.5"
          >
            {LAB_TABS.map((t) => {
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
                      ? t.id === 'decider'
                        ? 'border-[#ff4d79]/40 bg-[#ff4d79]/12 text-[#e11d48]'
                        : 'border-[#3b82f6]/40 bg-[#3b82f6]/12 text-[#2563eb]'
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

      <section className="mt-5">
        {activeTab === 'decider' && <DeciderPanel />}
        {activeTab === 'ecg' && <EcgLabPanel mode={mode} />}
        {activeTab === 'focus' && <FocusTimerPanel />}
        {activeTab === 'study' && <StudyCheatsheetPanel />}
      </section>
    </main>
  );
}
