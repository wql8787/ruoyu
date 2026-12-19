import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { PLAYLIST, Track } from '../data/playlist';

interface AudioContextValue {
  currentTrack: Track;
  currentTrackIndex: number;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  selectTrack: (index: number) => void;
  seekTo: (time: number) => void;
  analyserRef: React.RefObject<AnalyserNode | null>;
}

const AudioPlayerContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const webAudioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentTrack = PLAYLIST[currentTrackIndex];

  const ensureWebAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!webAudioCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.82;

      try {
        const source = ctx.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(ctx.destination);
        sourceNodeRef.current = source;
      } catch {
        // Ignore if source was already attached
      }

      webAudioCtxRef.current = ctx;
      analyserRef.current = analyser;
    }

    if (webAudioCtxRef.current.state === 'suspended') {
      void webAudioCtxRef.current.resume();
    }
  }, []);

  const loadAndPlay = useCallback(
    (index: number, autoPlay: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;
      const target = PLAYLIST[index];
      setCurrentTrackIndex(index);
      setCurrentTime(0);
      setDuration(0);
      setIsBuffering(autoPlay);
      audio.src = target.src;
      audio.load();

      if (autoPlay) {
        ensureWebAudio();
        void audio.play().catch(() => {
          setIsBuffering(false);
          setIsPlaying(false);
        });
      }
    },
    [ensureWebAudio]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    ensureWebAudio();

    if (audio.paused) {
      setIsBuffering(true);
      void audio.play().catch(() => {
        setIsBuffering(false);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [ensureWebAudio]);

  const nextTrack = useCallback(() => {
    const nextIndex = (currentTrackIndex + 1) % PLAYLIST.length;
    loadAndPlay(nextIndex, true);
  }, [currentTrackIndex, loadAndPlay]);

  const prevTrack = useCallback(() => {
    const prevIndex =
      (currentTrackIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
    loadAndPlay(prevIndex, true);
  }, [currentTrackIndex, loadAndPlay]);

  const selectTrack = useCallback(
    (index: number) => {
      if (index < 0 || index >= PLAYLIST.length) return;
      loadAndPlay(index, true);
    },
    [loadAndPlay]
  );

  const seekTo = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = PLAYLIST[0].src;
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPlaying = () => {
      setIsPlaying(true);
      setIsBuffering(false);
    };
    const onPause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };
    const onWaiting = () => {
      if (!audio.paused) setIsBuffering(true);
    };
    const onCanPlay = () => setIsBuffering(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => {
      const nextIndex = (currentTrackIndex + 1) % PLAYLIST.length;
      loadAndPlay(nextIndex, true);
    };
    const onError = () => {
      setIsBuffering(false);
      setIsPlaying(false);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [currentTrackIndex, loadAndPlay]);

  return (
    <AudioPlayerContext.Provider
      value={{
        currentTrack,
        currentTrackIndex,
        isPlaying,
        isBuffering,
        currentTime,
        duration,
        togglePlay,
        nextTrack,
        prevTrack,
        selectTrack,
        seekTo,
        analyserRef,
      }}
    >
      <audio ref={audioRef} preload="metadata" crossOrigin="anonymous" />
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer(): AudioContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used within AudioProvider');
  }
  return ctx;
}
