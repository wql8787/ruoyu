/**
 * Pure Web Audio API 3-Bus Isolated Audio Engine for the Glass Museum.
 *
 * Architecture:
 *   - Starts muted by default; strictly complies with browser autoplay policy
 *     (AudioContext is ONLY created/resumed inside a user gesture).
 *   - Global mute is controlled EXCLUSIVELY via masterGain (top-right speaker HUD).
 *   - Strictly isolated 3 buses feeding masterGain -> destination:
 *       1. musicGain   : HTMLAudioElement (turntable .mp3) via MediaElementAudioSourceNode
 *       2. ambientGain : Rain / Vinyl crackle / Distant rail loop in #/rain
 *       3. sfxGain     : Water chimes, wood mallets, music box, heartbeat, postmark stamp, water mist
 *   - Stopping/pausing music or fading ambient NEVER touches masterGain, sfxGain,
 *     or calls AudioContext.suspend() / close().
 *   - Safely recovers from both 'suspended' and iOS Safari 'interrupted' states.
 */

export const PENTATONIC_FREQS = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
] as const;

export type ChimeTimbre = 'glass' | 'wood' | 'musicbox';

export interface AmbientLevels {
  rain: number; // 0..1
  vinyl: number; // 0..1
  track: number; // 0..1
}

export interface MuseumAudioDebugState {
  contextState: string;
  isMuted: boolean;
  masterGain: number;
  musicGain: number;
  ambientGain: number;
  sfxGain: number;
  oscillatorsCreated: number;
  ambientActive: boolean;
  ambientLevels: AmbientLevels;
  trackIntervalActive: boolean;
  musicPaused: boolean;
  musicCurrentTime: number;
  musicConnected: boolean;
  musicElementCount: number;
}

const MASTER_TARGET_GAIN = 0.85;
const MUSIC_BUS_GAIN = 0.72;
const SFX_BUS_GAIN = 1.0;

class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private muted = true;
  private noiseBuffer: AudioBuffer | null = null;
  private oscillatorsCreated = 0;

  // Music HTMLAudioElement binding (connected at most once via WeakMap)
  private musicElement: HTMLAudioElement | null = null;
  private musicSources = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();
  private musicConnected = false;
  private registeredMusicElements = new Set<HTMLAudioElement>();

  // Ambient nodes (rain, vinyl, track) strictly isolated on ambientGain bus
  private ambientActive = false;
  private rainGain: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private trackGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private trackIntervalId: number | null = null;
  private ambientCleanupTimerId: number | null = null;
  private ambientLevels: AmbientLevels = { rain: 0, vinyl: 0, track: 0 };

  constructor() {
    if (typeof window !== 'undefined') {
      (
        window as unknown as { __museumAudioDebug?: () => MuseumAudioDebugState }
      ).__museumAudioDebug = () => this.getDebugState();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  getContextState(): string {
    return this.ctx ? (this.ctx.state as string) : 'uninitialized';
  }

  isContextRunning(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  private createOsc(ctx: AudioContext): OscillatorNode {
    this.oscillatorsCreated += 1;
    return ctx.createOscillator();
  }

  /**
   * Lazily creates or safely resumes the shared AudioContext inside a user gesture.
   * Handles both standard 'suspended' and iOS Safari 'interrupted' states.
   */
  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Master bus (ONLY controlled by global mute toggle)
      this.masterGain = ctx.createGain();
      const initialMaster = this.muted ? 0 : MASTER_TARGET_GAIN;
      this.masterGain.gain.setValueAtTime(initialMaster, ctx.currentTime);
      this.masterGain.gain.value = initialMaster;
      this.masterGain.connect(ctx.destination);

      // Bus 1: Music bus (HTMLAudioElement turntable .mp3)
      this.musicGain = ctx.createGain();
      this.musicGain.gain.setValueAtTime(MUSIC_BUS_GAIN, ctx.currentTime);
      this.musicGain.gain.value = MUSIC_BUS_GAIN;
      this.musicGain.connect(this.masterGain);

      // Bus 2: Ambient bus (#/rain 3-channel soundscape)
      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.setValueAtTime(1.0, ctx.currentTime);
      this.ambientGain.gain.value = 1.0;
      this.ambientGain.connect(this.masterGain);

      // Bus 3: SFX bus (chimes, mallets, musicbox, heartbeat, stamp, water mist)
      this.sfxGain = ctx.createGain();
      this.sfxGain.gain.setValueAtTime(SFX_BUS_GAIN, ctx.currentTime);
      this.sfxGain.gain.value = SFX_BUS_GAIN;
      this.sfxGain.connect(this.masterGain);
    }

    const st = this.ctx.state as string;
    if (st === 'suspended' || st === 'interrupted') {
      void this.ctx.resume().catch(() => {
        // Silently ignore if browser requires direct gesture
      });
    }

    // If a music element was already registered prior to AudioContext creation, bind it now
    if (this.musicElement && !this.musicSources.has(this.musicElement)) {
      this.connectMusicElementToBus(this.musicElement);
    }

    return this.ctx;
  }

  /**
   * Call inside any direct user gesture (pointerdown / click / keydown)
   * when sound is active to ensure AudioContext is unlocked & running.
   */
  unlockFromGesture(): void {
    if (this.muted) return;
    this.ensureContext();
  }

  /**
   * Registers the singleton HTMLAudioElement and routes it into the isolated musicGain bus
   * once AudioContext exists (never calling createMediaElementSource twice).
   */
  registerMusicElement(audio: HTMLAudioElement): void {
    this.musicElement = audio;
    this.registeredMusicElements.add(audio);
    audio.muted = this.muted;
    if (this.ctx && this.musicGain && !this.musicSources.has(audio)) {
      this.connectMusicElementToBus(audio);
    }
  }

  unregisterMusicElement(audio: HTMLAudioElement): void {
    this.registeredMusicElements.delete(audio);
    if (this.musicElement === audio) {
      this.musicElement = null;
      this.musicConnected = false;
    }
  }

  private connectMusicElementToBus(audio: HTMLAudioElement): void {
    if (!this.ctx || !this.musicGain) return;
    if (this.musicSources.has(audio)) {
      this.musicConnected = true;
      return;
    }
    try {
      const source = this.ctx.createMediaElementSource(audio);
      source.connect(this.musicGain);
      this.musicSources.set(audio, source);
      this.musicConnected = true;
      // Since musicGain controls level (0.72), keep element volume at 1.0
      audio.volume = 1.0;
    } catch {
      // Fallback safely to direct HTMLAudioElement playback if already bound elsewhere
      audio.volume = MUSIC_BUS_GAIN;
    }
  }

  /**
   * Prepares the music bus right before audio.play() inside a user gesture.
   * Never mutates sfxGain, ambientGain, or suspends the AudioContext.
   */
  prepareMusicPlayback(audio: HTMLAudioElement): void {
    this.registerMusicElement(audio);
    const ctx = this.ensureContext();
    if (ctx && this.musicGain) {
      const now = ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(MUSIC_BUS_GAIN, now);
      this.musicGain.gain.value = MUSIC_BUS_GAIN;
    }
    audio.muted = this.muted;
  }

  /**
   * Called when pausing/stopping the turntable.
   * Strictly isolated: NEVER touches masterGain, sfxGain, ambientGain, or AudioContext state.
   */
  notifyMusicPaused(): void {
    // Intentionally does NOT alter masterGain, sfxGain, ambientGain, or ctx.state.
    // Guarantees water chimes and all other SFX remain 100% live immediately after stopping vinyl.
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Gentle pink-ish noise
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Global master mute switch (ONLY driven by top-right speaker HUD or explicit unmute gesture).
   */
  setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;

    if (this.musicElement) {
      this.musicElement.muted = nextMuted;
    }

    if (!nextMuted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        const currentVal = Number.isFinite(this.masterGain.gain.value)
          ? this.masterGain.gain.value
          : 0;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(currentVal, now);
        this.masterGain.gain.linearRampToValueAtTime(MASTER_TARGET_GAIN, now + 0.035);
        // Ensure deterministic value even if ctx is transitioning from suspended -> running
        if (ctx.state !== 'running') {
          this.masterGain.gain.value = MASTER_TARGET_GAIN;
        }
      }
      if (ctx && this.sfxGain) {
        const now = ctx.currentTime;
        this.sfxGain.gain.cancelScheduledValues(now);
        this.sfxGain.gain.setValueAtTime(SFX_BUS_GAIN, now);
        this.sfxGain.gain.value = SFX_BUS_GAIN;
      }
      if (
        this.ambientLevels.rain > 0.005 ||
        this.ambientLevels.vinyl > 0.005 ||
        this.ambientLevels.track > 0.005
      ) {
        this.startAmbientGraph();
      }
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      const currentVal = Number.isFinite(this.masterGain.gain.value)
        ? this.masterGain.gain.value
        : MASTER_TARGET_GAIN;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(currentVal, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.04);
      if (this.ctx.state !== 'running') {
        this.masterGain.gain.value = 0;
      }
    }
  }

  /**
   * Executes an SFX callback on the isolated sfxGain bus, safely recovering
   * if AudioContext is momentarily 'suspended' or iOS 'interrupted'.
   */
  private withSfxBus(playFn: (ctx: AudioContext, sfxBus: GainNode) => void): boolean {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return false;

    const bus = this.sfxGain;
    if (ctx.state === 'running') {
      playFn(ctx, bus);
      return true;
    }

    const st = ctx.state as string;
    if (st === 'suspended' || st === 'interrupted') {
      const reqTime = performance.now();
      void ctx
        .resume()
        .then(() => {
          if (this.muted || !this.ctx || !this.sfxGain) return;
          if (this.ctx.state === 'running' && performance.now() - reqTime < 300) {
            playFn(this.ctx, this.sfxGain);
          }
        })
        .catch(() => {
          // Waiting for direct user gesture
        });
    }
    return false;
  }

  private getFreq(noteIndex: number): number {
    const len = PENTATONIC_FREQS.length;
    const idx = ((Math.round(noteIndex) % len) + len) % len;
    const octaveShift = noteIndex >= len ? 2 : noteIndex < 0 ? 0.5 : 1;
    return PENTATONIC_FREQS[idx] * octaveShift;
  }

  /** Crisp glass wind chime / celesta overtone */
  playChime(noteIndex: number, velocity = 0.72): boolean {
    return this.withSfxBus((ctx, sfxBus) => {
      const now = ctx.currentTime;
      const freq = this.getFreq(noteIndex);
      const v = Math.max(0.15, Math.min(1, velocity));

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.18 * v, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      env.connect(sfxBus);

      const osc1 = this.createOsc(ctx);
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc1.connect(env);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.0001, now);
      overtoneGain.gain.linearRampToValueAtTime(0.05 * v, now + 0.005);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
      overtoneGain.connect(sfxBus);

      const osc2 = this.createOsc(ctx);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2.756, now);
      osc2.connect(overtoneGain);

      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.0001, now);
      airGain.gain.linearRampToValueAtTime(0.025 * v, now + 0.01);
      airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      airGain.connect(sfxBus);

      const osc3 = this.createOsc(ctx);
      osc3.type = 'triangle';
      osc3.frequency.setValueAtTime(freq * 2, now);
      osc3.connect(airGain);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      osc1.stop(now + 1.6);
      osc2.stop(now + 0.56);
      osc3.stop(now + 0.95);
    });
  }

  /** Warm wooden marimba / mallet timbre */
  playWoodMallets(noteIndex: number, velocity = 0.78): boolean {
    return this.withSfxBus((ctx, sfxBus) => {
      const now = ctx.currentTime;
      const freq = this.getFreq(noteIndex) * 0.5;
      const v = Math.max(0.2, Math.min(1, velocity));

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.Q.setValueAtTime(1.2, now);
      filter.connect(sfxBus);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.26 * v, now + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
      env.connect(filter);

      const osc1 = this.createOsc(ctx);
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc1.connect(env);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.0001, now);
      harmGain.gain.linearRampToValueAtTime(0.075 * v, now + 0.004);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      harmGain.connect(filter);

      const osc2 = this.createOsc(ctx);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 3.98, now);
      osc2.connect(harmGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.56);
      osc2.stop(now + 0.14);
    });
  }

  /** Delicate music box tine pluck */
  playMusicBox(noteIndex: number, velocity = 0.7): boolean {
    return this.withSfxBus((ctx, sfxBus) => {
      const now = ctx.currentTime;
      const freq = this.getFreq(noteIndex);
      const v = Math.max(0.18, Math.min(1, velocity));

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.14 * v, now + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
      env.connect(sfxBus);

      const osc1 = this.createOsc(ctx);
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc1.connect(env);

      const pingGain = ctx.createGain();
      pingGain.gain.setValueAtTime(0.0001, now);
      pingGain.gain.linearRampToValueAtTime(0.045 * v, now + 0.002);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      pingGain.connect(sfxBus);

      const osc2 = this.createOsc(ctx);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 3, now);
      osc2.connect(pingGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.95);
      osc2.stop(now + 0.25);
    });
  }

  playByTimbre(timbre: ChimeTimbre, noteIndex: number, velocity = 0.72): boolean {
    if (timbre === 'wood') {
      return this.playWoodMallets(noteIndex, velocity);
    }
    if (timbre === 'musicbox') {
      return this.playMusicBox(noteIndex, velocity);
    }
    return this.playChime(noteIndex, velocity);
  }

  /** Restrained low-frequency double-beat heartbeat pulse */
  playHeartbeat(intensity = 0.7): boolean {
    return this.withSfxBus((ctx, sfxBus) => {
      const now = ctx.currentTime;
      const amp = Math.max(0.15, Math.min(1, intensity)) * 0.22;

      const triggerPulse = (
        offsetSec: number,
        startHz: number,
        endHz: number,
        gainScale: number
      ) => {
        const t = now + offsetSec;
        const osc = this.createOsc(ctx);
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startHz, t);
        osc.frequency.exponentialRampToValueAtTime(endHz, t + 0.11);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(amp * gainScale, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

        osc.connect(gain);
        gain.connect(sfxBus);
        osc.start(t);
        osc.stop(t + 0.18);
      };

      triggerPulse(0, 68, 42, 1.0);
      triggerPulse(0.165, 56, 36, 0.68);
    });
  }

  /** Soft cork / wooden postmark stamp thump */
  playStamp(): boolean {
    return this.withSfxBus((ctx, sfxBus) => {
      const now = ctx.currentTime;

      const osc = this.createOsc(ctx);
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.085);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(now);
      osc.stop(now + 0.13);

      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(950, now);
      bp.Q.setValueAtTime(1.6, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.18, now + 0.004);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(sfxBus);
      noise.start(now);
      noise.stop(now + 0.06);
    });
  }

  /** Delicate water mist spray & soft droplet rustle */
  playWaterMist(): boolean {
    return this.withSfxBus((ctx, sfxBus) => {
      const now = ctx.currentTime;

      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3400, now);
      hp.frequency.exponentialRampToValueAtTime(1800, now + 0.28);
      hp.Q.setValueAtTime(0.85, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

      noise.connect(hp);
      hp.connect(gain);
      gain.connect(sfxBus);
      noise.start(now);
      noise.stop(now + 0.36);

      const drop = this.createOsc(ctx);
      const dGain = ctx.createGain();
      drop.type = 'sine';
      drop.frequency.setValueAtTime(1280, now + 0.12);
      drop.frequency.exponentialRampToValueAtTime(1820, now + 0.19);
      dGain.gain.setValueAtTime(0.0001, now + 0.12);
      dGain.gain.linearRampToValueAtTime(0.035, now + 0.13);
      dGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      drop.connect(dGain);
      dGain.connect(sfxBus);
      drop.start(now + 0.12);
      drop.stop(now + 0.26);
    });
  }

  /** Three-channel ambient mixer for #/rain (strictly isolated on ambientGain bus) */
  setAmbientLevels(levels: Partial<AmbientLevels>): void {
    this.ambientLevels = {
      rain: Math.max(0, Math.min(1, levels.rain ?? this.ambientLevels.rain)),
      vinyl: Math.max(0, Math.min(1, levels.vinyl ?? this.ambientLevels.vinyl)),
      track: Math.max(0, Math.min(1, levels.track ?? this.ambientLevels.track)),
    };

    const anyOn =
      this.ambientLevels.rain > 0.005 ||
      this.ambientLevels.vinyl > 0.005 ||
      this.ambientLevels.track > 0.005;

    if (!anyOn) {
      this.fadeOutAmbient(0.35);
      return;
    }
    if (this.muted) return;

    this.startAmbientGraph();
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setValueAtTime(Math.max(0.0001, this.ambientGain.gain.value), now);
    this.ambientGain.gain.linearRampToValueAtTime(1.0, now + 0.12);

    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(this.ambientLevels.rain * 0.42, now, 0.08);
    }
    if (this.vinylGain) {
      this.vinylGain.gain.setTargetAtTime(this.ambientLevels.vinyl * 0.22, now, 0.08);
    }
    if (this.trackGain) {
      this.trackGain.gain.setTargetAtTime(this.ambientLevels.track * 0.24, now, 0.08);
    }
  }

  private startAmbientGraph(): void {
    if (this.ambientActive) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;

    if (this.ambientCleanupTimerId !== null) {
      window.clearTimeout(this.ambientCleanupTimerId);
      this.ambientCleanupTimerId = null;
    }

    const now = ctx.currentTime;
    const buf = this.getNoiseBuffer(ctx);
    this.ambientNodes = [];

    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setValueAtTime(0.0001, now);
    this.ambientGain.gain.linearRampToValueAtTime(1.0, now + 0.25);

    // 1. Rain channel
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.setValueAtTime(1350, now);
    const rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.setValueAtTime(240, now);
    this.rainGain = ctx.createGain();
    this.rainGain.gain.setValueAtTime(0.0001, now);
    this.rainGain.gain.setTargetAtTime(this.ambientLevels.rain * 0.42, now, 0.16);

    rainSrc.connect(rainHp);
    rainHp.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.ambientGain);
    rainSrc.start(now);
    this.ambientNodes.push(rainSrc, rainHp, rainFilter, this.rainGain);

    // 2. Vinyl crackle/warmth channel
    const vinylSrc = ctx.createBufferSource();
    vinylSrc.buffer = buf;
    vinylSrc.loop = true;
    const vinylBp = ctx.createBiquadFilter();
    vinylBp.type = 'bandpass';
    vinylBp.frequency.setValueAtTime(2600, now);
    vinylBp.Q.setValueAtTime(1.8, now);
    this.vinylGain = ctx.createGain();
    this.vinylGain.gain.setValueAtTime(0.0001, now);
    this.vinylGain.gain.setTargetAtTime(this.ambientLevels.vinyl * 0.22, now, 0.16);

    vinylSrc.connect(vinylBp);
    vinylBp.connect(this.vinylGain);
    this.vinylGain.connect(this.ambientGain);
    vinylSrc.start(now, 0.9);
    this.ambientNodes.push(vinylSrc, vinylBp, this.vinylGain);

    // 3. Distant railway rhythm channel
    const trackSrc = ctx.createBufferSource();
    trackSrc.buffer = buf;
    trackSrc.loop = true;
    const trackLp = ctx.createBiquadFilter();
    trackLp.type = 'lowpass';
    trackLp.frequency.setValueAtTime(160, now);
    this.trackGain = ctx.createGain();
    this.trackGain.gain.setValueAtTime(0.0001, now);
    this.trackGain.gain.setTargetAtTime(this.ambientLevels.track * 0.24, now, 0.2);

    trackSrc.connect(trackLp);
    trackLp.connect(this.trackGain);
    this.trackGain.connect(this.ambientGain);
    trackSrc.start(now, 1.7);
    this.ambientNodes.push(trackSrc, trackLp, this.trackGain);

    // Distant rail joint clack routed strictly through ambientGain
    this.trackIntervalId = window.setInterval(() => {
      if (
        this.muted ||
        !this.ambientActive ||
        !this.ctx ||
        this.ctx.state !== 'running' ||
        !this.ambientGain ||
        this.ambientLevels.track <= 0.02
      ) {
        return;
      }
      const t = this.ctx.currentTime;
      const lvl = this.ambientLevels.track * 0.08;
      [0, 0.22].forEach((delay, idx) => {
        const osc = this.createOsc(this.ctx!);
        const g = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 74 : 62, t + delay);
        osc.frequency.exponentialRampToValueAtTime(38, t + delay + 0.09);
        g.gain.setValueAtTime(0.0001, t + delay);
        g.gain.linearRampToValueAtTime(lvl * (idx === 0 ? 1 : 0.78), t + delay + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.12);
        osc.connect(g);
        g.connect(this.ambientGain!);
        osc.start(t + delay);
        osc.stop(t + delay + 0.14);
      });
    }, 1480);

    this.ambientActive = true;
  }

  /**
   * Smoothly fades out & completely destroys ambient channels when leaving #/rain.
   * Also resets ambientLevels to 0 so toggling global mute later in the main hall
   * will NEVER resurrect ghost rain/vinyl/rail noise!
   */
  fadeOutAmbient(durationSec = 0.6): void {
    // Always reset target ambient levels so leaving #/rain leaves zero lingering state
    this.ambientLevels = { rain: 0, vinyl: 0, track: 0 };

    if (this.trackIntervalId !== null) {
      window.clearInterval(this.trackIntervalId);
      this.trackIntervalId = null;
    }

    const ctx = this.ctx;
    if (ctx && this.ambientGain) {
      const now = ctx.currentTime;
      const cur = Number.isFinite(this.ambientGain.gain.value) ? this.ambientGain.gain.value : 0;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(cur, now);
      this.ambientGain.gain.linearRampToValueAtTime(0, now + Math.max(0.08, durationSec * 0.6));
      if (ctx.state !== 'running') {
        this.ambientGain.gain.value = 0;
      }
    }

    if (!this.ambientActive && this.ambientNodes.length === 0) return;

    const nodesToClean = [...this.ambientNodes];
    this.ambientNodes = [];
    this.ambientActive = false;

    if (ctx) {
      const now = ctx.currentTime;
      [this.rainGain, this.vinylGain, this.trackGain].forEach((g) => {
        if (!g) return;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
        g.gain.linearRampToValueAtTime(0.0001, now + Math.max(0.08, durationSec * 0.5));
      });
    }

    this.rainGain = null;
    this.vinylGain = null;
    this.trackGain = null;

    if (this.ambientCleanupTimerId !== null) {
      window.clearTimeout(this.ambientCleanupTimerId);
    }
    this.ambientCleanupTimerId = window.setTimeout(() => {
      this.ambientCleanupTimerId = null;
      nodesToClean.forEach((node) => {
        try {
          if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
            (node as AudioScheduledSourceNode).stop();
          }
          node.disconnect();
        } catch {
          // Already stopped
        }
      });
    }, Math.ceil(durationSec * 1000) + 80);
  }

  getDebugState(): MuseumAudioDebugState {
    return {
      contextState: this.getContextState(),
      isMuted: this.muted,
      masterGain: this.masterGain ? Number(this.masterGain.gain.value.toFixed(4)) : 0,
      musicGain: this.musicGain ? Number(this.musicGain.gain.value.toFixed(4)) : 0,
      ambientGain: this.ambientGain ? Number(this.ambientGain.gain.value.toFixed(4)) : 0,
      sfxGain: this.sfxGain ? Number(this.sfxGain.gain.value.toFixed(4)) : 0,
      oscillatorsCreated: this.oscillatorsCreated,
      ambientActive: this.ambientActive,
      ambientLevels: { ...this.ambientLevels },
      trackIntervalActive: this.trackIntervalId !== null,
      musicPaused: this.musicElement ? this.musicElement.paused : true,
      musicCurrentTime: this.musicElement ? Number(this.musicElement.currentTime.toFixed(3)) : 0,
      musicConnected: this.musicConnected,
      musicElementCount: this.registeredMusicElements.size,
    };
  }
}

export const museumAudio = new MuseumAudioEngine();
