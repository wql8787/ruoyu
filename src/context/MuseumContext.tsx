import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { museumAudio } from '../audio/museumAudio';
import {
  getInitialSunProgress,
  getSunPresetFromProgress,
  MUSEUM_TRACKS,
  SUN_PRESETS,
  type MuseumTrack,
  type SunPresetId,
} from '../data/museum';

const SPROUT_STORAGE_KEY = 'ruoyu_museum_sprout_v1';

export interface SproutRecord {
  firstVisitIso: string;
  waterCount: number;
  lastWateredIso: string | null;
}

function loadSproutRecord(): SproutRecord {
  const nowIso = new Date().toISOString();
  try {
    const raw = window.localStorage.getItem(SPROUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SproutRecord>;
      if (typeof parsed.firstVisitIso === 'string') {
        return {
          firstVisitIso: parsed.firstVisitIso,
          waterCount: typeof parsed.waterCount === 'number' ? parsed.waterCount : 0,
          lastWateredIso: typeof parsed.lastWateredIso === 'string' ? parsed.lastWateredIso : null,
        };
      }
    }
  } catch {
    // Ignore storage error
  }
  const initial: SproutRecord = {
    firstVisitIso: nowIso,
    waterCount: 0,
    lastWateredIso: null,
  };
  try {
    window.localStorage.setItem(SPROUT_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore
  }
  return initial;
}

export interface MuseumContextValue {
  // Lighting
  sunProgress: number;
  sunPreset: SunPresetId;
  setSunProgress: (p: number) => void;
  cycleSunPreset: () => void;

  // Audio mute
  muted: boolean;
  toggleMute: () => void;

  // Music player (7 local mp3 tracks)
  tracks: MuseumTrack[];
  currentTrackIndex: number;
  currentTrack: MuseumTrack;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  togglePlay: () => void;
  playTrack: (index: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  seekByRatio: (ratio: number) => void;

  // Heartbeat state (shared between Amber ECG vessel)
  bpm: number;
  boostBpm: (delta?: number) => void;

  // Recorded wind chime melody (for Repeat button on basin)
  lastMelody: number[];
  recordChimeNote: (noteIndex: number) => void;

  // Terrarium sprout persistence
  sprout: SproutRecord;
  sproutDays: number;
  sproutStage: number; // 0..3
  waterSprout: () => void;
}

const MuseumContext = createContext<MuseumContextValue | null>(null);

export function MuseumProvider({ children }: { children: React.ReactNode }) {
  const [sunProgress, setSunProgressState] = useState<number>(() => getInitialSunProgress());
  const [muted, setMuted] = useState<boolean>(true);

  // Music player
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Heartbeat BPM (baseline 62, rises up to 128 on interaction, decays back smoothly)
  const [bpm, setBpm] = useState(62);
  const targetBpmRef = useRef(62);

  // Recorded melody from brushing the water basin chimes
  const [lastMelody, setLastMelody] = useState<number[]>([0, 2, 4, 5, 7]);

  // Sprout growth state
  const [sprout, setSprout] = useState<SproutRecord>(() => loadSproutRecord());

  // Sync CSS variable --sun-progress onto :root
  useEffect(() => {
    document.documentElement.style.setProperty('--sun-progress', sunProgress.toFixed(4));
  }, [sunProgress]);

  const setSunProgress = useCallback((p: number) => {
    const clamped = Math.max(0.04, Math.min(0.96, p));
    setSunProgressState(clamped);
  }, []);

  const sunPreset = getSunPresetFromProgress(sunProgress);

  const cycleSunPreset = useCallback(() => {
    setSunProgressState((prev) => {
      const cur = getSunPresetFromProgress(prev);
      if (cur === 'morning') return SUN_PRESETS.afternoon.progress;
      if (cur === 'afternoon') return SUN_PRESETS.night.progress;
      return SUN_PRESETS.morning.progress;
    });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      museumAudio.setMuted(next);
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      if (!next) {
        // Gentle confirmation chime on unmute
        museumAudio.playChime(4, 0.45);
      }
      return next;
    });
  }, []);

  // Lazily initialize HTMLAudioElement on first play gesture
  const ensureAudioElement = useCallback(
    (trackIdx: number): HTMLAudioElement => {
      if (!audioRef.current) {
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.volume = 0.72;
        audio.src = MUSEUM_TRACKS[trackIdx].src;
        audio.addEventListener('timeupdate', () => {
          setCurrentTime(audio.currentTime || 0);
        });
        audio.addEventListener('loadedmetadata', () => {
          setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
        });
        audio.addEventListener('ended', () => {
          setCurrentTrackIndex((prev) => {
            const next = (prev + 1) % MUSEUM_TRACKS.length;
            audio.src = MUSEUM_TRACKS[next].src;
            void audio.play().catch(() => setIsPlaying(false));
            return next;
          });
        });
        audio.addEventListener('pause', () => setIsPlaying(false));
        audio.addEventListener('play', () => setIsPlaying(true));
        audioRef.current = audio;
      }
      return audioRef.current;
    },
    []
  );

  // Clean up HTMLAudioElement on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      museumAudio.fadeOutAmbient(0.2);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const audio = ensureAudioElement(currentTrackIndex);
    // Unmute music explicitly when user presses play on the turntable/player
    if (audio.paused) {
      if (muted) {
        setMuted(false);
        museumAudio.setMuted(false);
      }
      audio.muted = false;
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [currentTrackIndex, ensureAudioElement, muted]);

  const playTrack = useCallback(
    (index: number) => {
      const safeIdx = ((index % MUSEUM_TRACKS.length) + MUSEUM_TRACKS.length) % MUSEUM_TRACKS.length;
      setCurrentTrackIndex(safeIdx);
      const audio = ensureAudioElement(safeIdx);
      if (muted) {
        setMuted(false);
        museumAudio.setMuted(false);
      }
      audio.muted = false;
      audio.src = MUSEUM_TRACKS[safeIdx].src;
      setCurrentTime(0);
      setDuration(0);
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    },
    [ensureAudioElement, muted]
  );

  const nextTrack = useCallback(() => {
    playTrack(currentTrackIndex + 1);
  }, [currentTrackIndex, playTrack]);

  const prevTrack = useCallback(() => {
    playTrack(currentTrackIndex - 1);
  }, [currentTrackIndex, playTrack]);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const next = Math.max(0, Math.min(audio.duration, seconds));
    audio.currentTime = next;
    setCurrentTime(next);
  }, []);

  const seekByRatio = useCallback((ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    const next = clamped * audio.duration;
    audio.currentTime = next;
    setCurrentTime(next);
  }, []);

  // BPM decay & subtle music sway
  const boostBpm = useCallback((delta = 14) => {
    targetBpmRef.current = Math.min(128, Math.max(targetBpmRef.current + delta, 78));
    setBpm((prev) => Math.min(128, Math.round(prev + delta * 0.65)));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const musicBase = isPlaying ? 70 + Math.sin(Date.now() * 0.0024) * 5 : 62;
      targetBpmRef.current = targetBpmRef.current * 0.9 + musicBase * 0.1;
      setBpm((prev) => {
        const next = prev + (targetBpmRef.current - prev) * 0.22;
        if (Math.abs(next - prev) < 0.25 && Math.abs(next - musicBase) < 0.6) {
          return Math.round(musicBase);
        }
        return Math.round(next);
      });
    }, 240);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const recordChimeNote = useCallback((noteIndex: number) => {
    setLastMelody((prev) => {
      const next = [...prev, noteIndex];
      return next.slice(-12);
    });
  }, []);

  const waterSprout = useCallback(() => {
    museumAudio.playWaterMist();
    setSprout((prev) => {
      const updated: SproutRecord = {
        ...prev,
        waterCount: prev.waterCount + 1,
        lastWateredIso: new Date().toISOString(),
      };
      try {
        window.localStorage.setItem(SPROUT_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const sproutDays = Math.max(
    1,
    Math.floor((Date.now() - new Date(sprout.firstVisitIso).getTime()) / (1000 * 60 * 60 * 24)) + 1
  );
  // Growth stage gently reflects elapsed days + care (0: 初芽, 1: 舒叶, 2: 拔节, 3: 展枝)
  const growthScore = sproutDays - 1 + Math.floor(sprout.waterCount / 3);
  const sproutStage = growthScore >= 9 ? 3 : growthScore >= 5 ? 2 : growthScore >= 2 ? 1 : 0;

  return (
    <MuseumContext.Provider
      value={{
        sunProgress,
        sunPreset,
        setSunProgress,
        cycleSunPreset,
        muted,
        toggleMute,
        tracks: MUSEUM_TRACKS,
        currentTrackIndex,
        currentTrack: MUSEUM_TRACKS[currentTrackIndex],
        isPlaying,
        currentTime,
        duration,
        togglePlay,
        playTrack,
        nextTrack,
        prevTrack,
        seekTo,
        seekByRatio,
        bpm,
        boostBpm,
        lastMelody,
        recordChimeNote,
        sprout,
        sproutDays,
        sproutStage,
        waterSprout,
      }}
    >
      {children}
    </MuseumContext.Provider>
  );
}

export function useMuseum(): MuseumContextValue {
  const ctx = useContext(MuseumContext);
  if (!ctx) throw new Error('useMuseum must be used within MuseumProvider');
  return ctx;
}
