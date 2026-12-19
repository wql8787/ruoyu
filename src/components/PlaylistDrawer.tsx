import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AudioLines,
  CloudRain,
  Disc3,
  ListMusic,
  Pause,
  Play,
  Radio,
  Waves,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { PLAYLIST } from '../data/playlist';
import { ambientEngine, type AmbientChannelId } from '../utils/ambientAudio';

interface PlaylistDrawerProps {
  open: boolean;
  onClose: () => void;
}

const AMBIENT_META: {
  id: AmbientChannelId;
  label: string;
  desc: string;
  icon: typeof CloudRain;
}[] = [
  { id: 'rain', label: '窗外微雨', desc: '低通粉红噪声轻柔雨幕', icon: CloudRain },
  { id: 'vinyl', label: '黑胶底噪', desc: '暖调唱针沙沙底韵', icon: Disc3 },
  { id: 'pulse', label: '轻柔脉冲', desc: '舒缓低频呼吸律动', icon: Waves },
];

export function PlaylistDrawer({ open, onClose }: PlaylistDrawerProps) {
  const {
    currentTrack,
    currentTrackIndex,
    isPlaying,
    togglePlay,
    selectTrack,
  } = useAudioPlayer();

  const [tab, setTab] = useState<'tracks' | 'notes' | 'ambient'>('tracks');
  const [ambientState, setAmbientState] = useState<
    Record<AmbientChannelId, { on: boolean; vol: number }>
  >({
    rain: { on: false, vol: 0.45 },
    vinyl: { on: false, vol: 0.35 },
    pulse: { on: false, vol: 0.4 },
  });

  const toggleAmbient = (id: AmbientChannelId) => {
    setAmbientState((prev) => {
      const nextOn = !prev[id].on;
      ambientEngine.setChannel(id, nextOn, prev[id].vol);
      return { ...prev, [id]: { ...prev[id], on: nextOn } };
    });
  };

  const changeAmbientVol = (id: AmbientChannelId, vol: number) => {
    setAmbientState((prev) => {
      if (prev[id].on) {
        ambientEngine.setChannel(id, true, vol);
      }
      return { ...prev, [id]: { ...prev[id], vol } };
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="歌单与白噪音抽屉"
            className="doki-paper flex h-full w-full max-w-[390px] flex-col rounded-l-[28px] p-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListMusic className="h-4 w-4 text-[#ff4d79]" strokeWidth={1.9} />
                <h2 className="text-base font-bold text-[#1d1d1f]">声景与歌单</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭抽屉"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1d1d1f]/8 bg-white/80 text-[#3a3a3c] hover:bg-white hover:text-[#1d1d1f]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Segment Switcher */}
            <div className="mt-4 grid grid-cols-3 gap-1 rounded-full border border-[#1d1d1f]/8 bg-white/60 p-1">
              {[
                { id: 'tracks', label: '7 首歌单' },
                { id: 'notes', label: '曲目手记' },
                { id: 'ambient', label: '白噪音' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as 'tracks' | 'notes' | 'ambient')}
                  className={`cursor-pointer rounded-full py-1.5 text-xs font-semibold transition-colors ${
                    tab === t.id
                      ? 'bg-white text-[#1d1d1f] shadow-xs'
                      : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              {tab === 'tracks' && (
                <div className="space-y-1.5">
                  {PLAYLIST.map((track, idx) => {
                    const active = idx === currentTrackIndex;
                    return (
                      <button
                        key={track.filename}
                        type="button"
                        onClick={() =>
                          active ? togglePlay() : selectTrack(idx)
                        }
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#ff4d79]/35 bg-[#ff4d79]/[0.08]'
                            : 'border-white/70 bg-white/60 hover:bg-white/90'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="font-mono text-[11px] font-semibold text-[#6e6e73]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`truncate text-xs font-semibold ${
                                active ? 'text-[#e11d48]' : 'text-[#1d1d1f]'
                              }`}
                            >
                              {track.title}
                            </div>
                            <div className="text-[10.5px] text-[#6e6e73]">
                              {track.author} · 256kbps MP3
                            </div>
                          </div>
                        </div>

                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#1d1d1f] shadow-xs">
                          {active && isPlaying ? (
                            <Pause className="h-3 w-3 fill-current" />
                          ) : (
                            <Play className="ml-0.5 h-3 w-3 fill-current" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {tab === 'notes' && (
                <div className="rounded-2xl border border-white/85 bg-white/75 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-wider text-[#ff4d79] uppercase">
                    <AudioLines className="h-3.5 w-3.5" />
                    <span>NOW SPINNING</span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#1d1d1f]">
                    {currentTrack.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#6e6e73]">
                    {currentTrack.author} · Track {currentTrackIndex + 1} / {PLAYLIST.length}
                  </p>
                  <div className="mt-4 border-t border-[#1d1d1f]/8 pt-4 text-xs leading-relaxed text-[#3a3a3c]">
                    <p>
                      {currentTrack.note ??
                        '纯器乐与氛围人声精选，播放时首页 ECG 监护窗将自动切换为平滑流体音频波形。'}
                    </p>
                    <p className="mt-2 text-[#6e6e73]">
                      支持在 <code className="font-mono">src/data/playlist.ts</code> 为每首曲目补充自定义歌词或听感手记。
                    </p>
                  </div>
                </div>
              )}

              {tab === 'ambient' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] text-[#6e6e73]">
                    <Radio className="h-3.5 w-3.5 text-[#3b82f6]" />
                    <span>纯前端 Web Audio 实时合成，可与主歌单叠放</span>
                  </div>
                  {AMBIENT_META.map((ch) => {
                    const Icon = ch.icon;
                    const st = ambientState[ch.id];
                    return (
                      <div
                        key={ch.id}
                        className={`rounded-2xl border p-3.5 transition-colors ${
                          st.on
                            ? 'border-[#3b82f6]/35 bg-[#3b82f6]/[0.06]'
                            : 'border-white/80 bg-white/65'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 ${
                                st.on ? 'text-[#3b82f6]' : 'text-[#6e6e73]'
                              }`}
                            />
                            <div>
                              <div className="text-xs font-semibold text-[#1d1d1f]">
                                {ch.label}
                              </div>
                              <div className="text-[10.5px] text-[#6e6e73]">
                                {ch.desc}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleAmbient(ch.id)}
                            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                              st.on
                                ? 'bg-[#3b82f6] text-white'
                                : 'bg-black/[0.06] text-[#3a3a3c] hover:bg-black/10'
                            }`}
                          >
                            {st.on ? '开启中' : '开启'}
                          </button>
                        </div>

                        <div className="mt-3 flex items-center gap-2.5">
                          <span className="font-mono text-[10px] text-[#6e6e73]">
                            VOL
                          </span>
                          <input
                            type="range"
                            min={0.05}
                            max={1}
                            step={0.05}
                            value={st.vol}
                            onChange={(e) =>
                              changeAmbientVol(ch.id, Number(e.target.value))
                            }
                            aria-label={`${ch.label} 音量`}
                            className="h-1.5 flex-1 cursor-pointer accent-[#3b82f6]"
                          />
                          <span className="w-7 text-right font-mono text-[10px] text-[#3a3a3c]">
                            {Math.round(st.vol * 100)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
