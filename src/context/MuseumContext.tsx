import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { museumAudio } from '../audio/museumAudio';
import {
  getInitialSunProgress,
  getSunPresetFromProgress,
  MUSEUM_TRACKS,
  SUN_PRESETS,
  type MuseumTrack,
  type SunPresetId,
} from '../data/museum';
import {
  applyLightPhysicsCssVars,
  clamp,
  computeLightPhysics,
  type LightPhysicsState,
} from '../physics/lightPhysics';

const SPROUT_STORAGE_KEY = 'ruoyu_museum_sprout_v1';

export interface SproutRecord {
  firstVisitIso: string;
  waterCount: number;
  lastWateredIso: string | null;
}

function isValidPastOrPresentIso(value: unknown, nowMs: number): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  const ts = Date.parse(value);
  if (!Number.isFinite(ts)) return false;
  // Reject wildly invalid or future dates (grace margin 60s for clock skew)
  if (ts > nowMs + 60_000 || ts < Date.UTC(2020, 0, 1)) return false;
  return true;
}

function loadSproutRecord(): SproutRecord {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  try {
    const raw = window.localStorage.getItem(SPROUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown> | null;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const validFirst = isValidPastOrPresentIso(parsed.firstVisitIso, nowMs)
          ? parsed.firstVisitIso
          : nowIso;
        const rawCount = parsed.waterCount;
        const validCount =
          typeof rawCount === 'number' && Number.isFinite(rawCount) && rawCount >= 0
            ? Math.min(99999, Math.floor(rawCount))
            : 0;
        const validLast = isValidPastOrPresentIso(parsed.lastWateredIso, nowMs)
          ? parsed.lastWateredIso
          : null;
        const sanitized: SproutRecord = {
          firstVisitIso: validFirst,
          waterCount: validCount,
          lastWateredIso: validLast,
        };
        if (
          sanitized.firstVisitIso !== parsed.firstVisitIso ||
          sanitized.waterCount !== parsed.waterCount ||
          sanitized.lastWateredIso !== parsed.lastWateredIso
        ) {
          try {
            window.localStorage.setItem(SPROUT_STORAGE_KEY, JSON.stringify(sanitized));
          } catch {
            // Ignore write errors
          }
        }
        return sanitized;
      }
    }
  } catch {
    // Corrupted JSON or disabled storage -> recover cleanly below
  }

  const initial: SproutRecord = {
    firstVisitIso: nowIso,
    waterCount: 0,
    lastWateredIso: null,
  };
  try {
    window.localStorage.setItem(SPROUT_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore storage error
  }
  return initial;
}

export interface MuseumContextValue {
  // Unified Light Physics
  sunProgress: number;
  sunPreset: SunPresetId;
  light: LightPhysicsState;
  setSunProgress: (p: number) => void;
  setSunTarget: (p: number) => void;
  cycleSunPreset: () => void;

  // Audio mute (ONLY driven by global speaker HUD / explicit unmute)
  muted: boolean;
  toggleMute: () => void;

  // Music player (7 local mp3 tracks, singleton HTMLAudioElement)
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

  // Heartbeat state & light-bleeding coupling
  bpm: number;
  boostBpm: (delta?: number) => void;
  emitHeartPulse: (intensity?: number) => void;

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
  const initialSun = useMemo(() => getInitialSunProgress(), []);
  const [sunProgress, setSunProgressState] = useState<number>(initialSun);
  const sunCurrentRef = useRef<number>(initialSun);
  const sunTargetRef = useRef<number>(initialSun);
  const sunAnimRafRef = useRef<number>(0);

  const [muted, setMutedState] = useState<boolean>(true);
  const mutedRef = useRef<boolean>(true);

  // Music player (strictly singleton HTMLAudioElement)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Heartbeat BPM (baseline 62, rises up to 128 on interaction, decays back smoothly)
  const [bpm, setBpm] = useState(62);
  const targetBpmRef = useRef(62);
  const pulseDecayTimerRef = useRef<number | null>(null);

  // Recorded melody from brushing the water basin chimes
  const [lastMelody, setLastMelody] = useState<number[]>([0, 2, 4, 5, 7]);

  // Sprout growth state (corrupted/future-date resilient)
  const [sprout, setSprout] = useState<SproutRecord>(() => loadSproutRecord());

  // Derived physical lighting state
  const light = useMemo(() => computeLightPhysics(sunProgress), [sunProgress]);
  const sunPreset = getSunPresetFromProgress(sunProgress);

  // Sync derived CSS variables onto :root
  useEffect(() => {
    applyLightPhysicsCssVars(light);
  }, [light]);

  // Smooth damped lerp runner toward sunTargetRef (used by sun bead drag & HUD preset switch)
  const startSunLerpLoop = useCallback(() => {
    if (sunAnimRafRef.current) return;
    const step = () => {
      const cur = sunCurrentRef.current;
      const target = sunTargetRef.current;
      const diff = target - cur;
      if (Math.abs(diff) < 0.0012) {
        sunCurrentRef.current = target;
        setSunProgressState(target);
        sunAnimRafRef.current = 0;
        return;
      }
      const next = cur + diff * 0.16;
      sunCurrentRef.current = next;
      setSunProgressState(next);
      sunAnimRafRef.current = window.requestAnimationFrame(step);
    };
    sunAnimRafRef.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    return () => {
      if (sunAnimRafRef.current) {
        window.cancelAnimationFrame(sunAnimRafRef.current);
        sunAnimRafRef.current = 0;
      }
    };
  }, []);

  /** Immediate set (cancels any active transition) */
  const setSunProgress = useCallback((p: number) => {
    const clamped = clamp(p, 0.02, 0.98);
    if (sunAnimRafRef.current) {
      window.cancelAnimationFrame(sunAnimRafRef.current);
      sunAnimRafRef.current = 0;
    }
    sunCurrentRef.current = clamped;
    sunTargetRef.current = clamped;
    setSunProgressState(clamped);
  }, []);

  /** Damped inertia target (used by sun bead drag & smooth HUD preset transition) */
  const setSunTarget = useCallback(
    (p: number) => {
      sunTargetRef.current = clamp(p, 0.02, 0.98);
      startSunLerpLoop();
    },
    [startSunLerpLoop]
  );

  const cycleSunPreset = useCallback(() => {
    const cur = getSunPresetFromProgress(sunTargetRef.current);
    const nextProgress =
      cur === 'morning'
        ? SUN_PRESETS.afternoon.progress
        : cur === 'afternoon'
          ? SUN_PRESETS.dusk.progress
          : cur === 'dusk'
            ? SUN_PRESETS.night.progress
            : SUN_PRESETS.morning.progress;
    setSunTarget(nextProgress);
  }, [setSunTarget]);

  // Passive gesture unlock helper: if unmuted and browser suspended/interrupted ctx, recover on next gesture
  useEffect(() => {
    const onGesture = () => {
      if (!mutedRef.current) {
        museumAudio.unlockFromGesture();
      }
    };
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, []);

  // Zero side-effects inside state updater (React 19 StrictMode safe!)
  const applyMuted = useCallback((nextMuted: boolean, playConfirmChime = false) => {
    mutedRef.current = nextMuted;
    setMutedState(nextMuted);
    museumAudio.setMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
    if (!nextMuted && playConfirmChime) {
      museumAudio.playChime(4, 0.45);
    }
  }, []);

  const toggleMute = useCallback(() => {
    applyMuted(!mutedRef.current, true);
  }, [applyMuted]);

  // Lazily initialize singleton HTMLAudioElement on first play gesture
  const ensureAudioElement = useCallback((trackIdx: number): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.volume = 0.72;
      audio.muted = mutedRef.current;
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
          audio.muted = mutedRef.current;
          void audio.play().catch(() => setIsPlaying(false));
          return next;
        });
      });
      audio.addEventListener('pause', () => {
        setIsPlaying(false);
        museumAudio.notifyMusicPaused();
      });
      audio.addEventListener('play', () => setIsPlaying(true));
      audioRef.current = audio;
      museumAudio.registerMusicElement(audio);
    }
    return audioRef.current;
  }, []);

  // Clean up HTMLAudioElement and pulse timer on unmount
  useEffect(() => {
    return () => {
      if (pulseDecayTimerRef.current !== null) {
        window.clearTimeout(pulseDecayTimerRef.current);
        pulseDecayTimerRef.current = null;
      }
      if (audioRef.current) {
        const a = audioRef.current;
        a.pause();
        a.src = '';
        museumAudio.unregisterMusicElement(a);
        audioRef.current = null;
      }
      museumAudio.fadeOutAmbient(0.2);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const audio = ensureAudioElement(currentTrackIndex);
    if (audio.paused) {
      if (mutedRef.current) {
        applyMuted(false, false);
      }
      museumAudio.prepareMusicPlayback(audio);
      audio.muted = false;
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      // Strictly pause ONLY the music element; NEVER mute or suspend AudioContext/SFX!
      audio.pause();
      museumAudio.notifyMusicPaused();
    }
  }, [applyMuted, currentTrackIndex, ensureAudioElement]);

  const playTrack = useCallback(
    (index: number) => {
      const safeIdx =
        ((index % MUSEUM_TRACKS.length) + MUSEUM_TRACKS.length) % MUSEUM_TRACKS.length;
      setCurrentTrackIndex(safeIdx);
      const audio = ensureAudioElement(safeIdx);
      if (mutedRef.current) {
        applyMuted(false, false);
      }
      museumAudio.prepareMusicPlayback(audio);
      audio.muted = false;
      audio.src = MUSEUM_TRACKS[safeIdx].src;
      setCurrentTime(0);
      setDuration(0);
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    },
    [applyMuted, ensureAudioElement]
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

  // Heartbeat pulse coupling via CSS variable --amber-pulse (zero React re-renders per beat)
  const emitHeartPulse = useCallback((intensity = 1) => {
    if (typeof document === 'undefined') return;
    const v = clamp(intensity, 0, 1);
    document.documentElement.style.setProperty('--amber-pulse', v.toFixed(3));
    if (pulseDecayTimerRef.current !== null) {
      window.clearTimeout(pulseDecayTimerRef.current);
    }
    pulseDecayTimerRef.current = window.setTimeout(() => {
      document.documentElement.style.setProperty('--amber-pulse', '0');
      pulseDecayTimerRef.current = null;
    }, 240);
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

  // Resilient elapsed-day calculation (never NaN even on corrupted or future dates)
  const firstVisitMs = Date.parse(sprout.firstVisitIso);
  const safeElapsedMs = Number.isFinite(firstVisitMs) ? Math.max(0, Date.now() - firstVisitMs) : 0;
  const sproutDays = Math.max(1, Math.floor(safeElapsedMs / (1000 * 60 * 60 * 24)) + 1);
  const safeWaterCount = Number.isFinite(sprout.waterCount) ? Math.max(0, sprout.waterCount) : 0;
  const growthScore = sproutDays - 1 + Math.floor(safeWaterCount / 3);
  const sproutStage = growthScore >= 9 ? 3 : growthScore >= 5 ? 2 : growthScore >= 2 ? 1 : 0;

  return (
    <MuseumContext.Provider
      value={{
        sunProgress,
        sunPreset,
        light,
        setSunProgress,
        setSunTarget,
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
        emitHeartPulse,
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
