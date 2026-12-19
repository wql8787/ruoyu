import React from 'react';
import { ListMusic, Loader2, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { GlassCard } from './GlassCard';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface MusicPlayerCardProps {
  onOpenDrawer: () => void;
}

export function MusicPlayerCard({ onOpenDrawer }: MusicPlayerCardProps) {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
  } = useAudioPlayer();

  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seekTo(Number(e.target.value));
  };

  return (
    <GlassCard className="col-span-1 min-h-[192px] p-0 md:col-span-1 md:row-span-1 md:min-h-0">
      <button
        type="button"
        onClick={onOpenDrawer}
        title="歌单与白噪音"
        aria-label="打开 7 首歌单与白噪音抽屉"
        className="absolute top-2.5 right-2.5 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/55 text-[#3a3a3c] transition-colors hover:bg-white/88 hover:text-[#1d1d1f]"
      >
        <ListMusic className="h-3.5 w-3.5" strokeWidth={1.85} />
      </button>

      <div className="flex h-full w-full flex-col items-center justify-between px-4 py-3.5">
        {/* 1. Compact Circular Cover (54px) */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? '暂停播放' : '开始播放'}
          className="group relative flex h-[54px] w-[54px] shrink-0 cursor-pointer items-center justify-center rounded-full focus:outline-none"
        >
          <div
            className={`vinyl-disc ${
              isPlaying ? 'is-playing' : ''
            } relative h-full w-full overflow-hidden rounded-full border-2 border-white/80 shadow-[0_5px_14px_rgba(31,38,135,0.14)]`}
          >
            <img
              src="./assets/cover.jpg"
              alt={currentTrack.title}
              className="h-full w-full object-cover"
            />
            <span className="pointer-events-none absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/85 bg-white/70 shadow-inner" />
          </div>
        </button>

        {/* 2. Track Metadata */}
        <div className="w-full text-center">
          <div
            className="truncate px-1 text-[12.5px] leading-tight font-semibold tracking-tight text-[#1d1d1f]"
            title={currentTrack.title}
          >
            {currentTrack.title}
          </div>
          <div className="mt-0.5 text-[10px] leading-tight font-medium tracking-wide text-[#3a3a3c]">
            {currentTrack.author} · MP3
          </div>
        </div>

        {/* 3. Compact Progress Bar & Timestamps */}
        <div className="w-full px-0.5">
          <div className="relative flex h-2.5 items-center">
            <div className="pointer-events-none h-[3px] w-full overflow-hidden rounded-full bg-[#1d1d1f]/15">
              <div
                className="h-full rounded-full bg-[#1d1d1f]/80 transition-[width] duration-100 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.1}
              value={duration > 0 ? currentTime : 0}
              onChange={handleSeek}
              disabled={duration <= 0}
              aria-label="音频播放进度"
              className="glass-range absolute inset-0 h-full w-full"
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[9.5px] leading-none font-medium text-[#3a3a3c] tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* 4. Refined Playback Controls */}
        <div className="flex items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={prevTrack}
            aria-label="上一首"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#2c2c2e] transition-colors hover:bg-white/65 hover:text-[#1d1d1f]"
          >
            <SkipBack className="h-3.5 w-3.5" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? '暂停' : '播放'}
            className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[rgba(28,28,30,0.82)] text-white shadow-[0_3px_10px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors hover:bg-[rgba(44,44,46,0.92)]"
          >
            {isBuffering ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
            ) : isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current" strokeWidth={1.8} />
            ) : (
              <Play className="ml-[1px] h-3.5 w-3.5 fill-current" strokeWidth={1.8} />
            )}
          </button>

          <button
            type="button"
            onClick={nextTrack}
            aria-label="下一首"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#2c2c2e] transition-colors hover:bg-white/65 hover:text-[#1d1d1f]"
          >
            <SkipForward className="h-3.5 w-3.5" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
