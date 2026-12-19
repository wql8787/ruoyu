/**
 * Pure Web Audio API gentle synthesis engine for the Glass Museum.
 * - Starts muted by default.
 * - Strictly complies with browser autoplay policy: AudioContext is ONLY
 *   created or resumed inside a user gesture call.
 * - Unified soft pentatonic scale: C5, D5, E5, G5, A5, C6, D6, E6.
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

class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private noiseBuffer: AudioBuffer | null = null;

  // Ambient nodes (rain, vinyl, track)
  private ambientActive = false;
  private rainGain: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private trackGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private trackIntervalId: number | null = null;
  private ambientLevels: AmbientLevels = { rain: 0, vinyl: 0, track: 0 };

  isMuted(): boolean {
    return this.muted;
  }

  /**
   * Lazily initializes or resumes AudioContext inside a user gesture.
   * Never call on mount without user interaction.
   */
  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore if called outside gesture
      });
    }
    return this.ctx;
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

  setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (!nextMuted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.85, now, 0.04);
      }
      if (
        this.ambientLevels.rain > 0 ||
        this.ambientLevels.vinyl > 0 ||
        this.ambientLevels.track > 0
      ) {
        this.startAmbientGraph();
      }
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.05);
    }
  }

  private getFreq(noteIndex: number): number {
    const len = PENTATONIC_FREQS.length;
    const idx = ((Math.round(noteIndex) % len) + len) % len;
    const octaveShift = noteIndex >= len ? 2 : noteIndex < 0 ? 0.5 : 1;
    return PENTATONIC_FREQS[idx] * octaveShift;
  }

  /** Crisp glass wind chime / celesta overtone */
  playChime(noteIndex: number, velocity = 0.72): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const freq = this.getFreq(noteIndex);
    const v = Math.max(0.15, Math.min(1, velocity));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.18 * v, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    env.connect(this.masterGain);

    // Fundamental pure glass tone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.connect(env);

    // Shimmering glassy overtone (2.756x)
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(0.05 * v, now + 0.005);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    overtoneGain.connect(this.masterGain);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.756, now);
    osc2.connect(overtoneGain);

    // Soft octave air shimmer
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, now);
    airGain.gain.linearRampToValueAtTime(0.025 * v, now + 0.01);
    airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    airGain.connect(this.masterGain);

    const osc3 = ctx.createOscillator();
    osc3.type = 'triangle';
    osc3.frequency.setValueAtTime(freq * 2, now);
    osc3.connect(airGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + 1.6);
    osc2.stop(now + 0.56);
    osc3.stop(now + 0.95);
  }

  /** Warm wooden marimba / mallet timbre */
  playWoodMallets(noteIndex: number, velocity = 0.78): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const freq = this.getFreq(noteIndex) * 0.5; // Warm lower octave
    const v = Math.max(0.2, Math.min(1, velocity));

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.2, now);
    filter.connect(this.masterGain);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.26 * v, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    env.connect(filter);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.connect(env);

    // Marimba 4th harmonic transient
    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.0001, now);
    harmGain.gain.linearRampToValueAtTime(0.075 * v, now + 0.004);
    harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    harmGain.connect(filter);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 3.98, now);
    osc2.connect(harmGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.56);
    osc2.stop(now + 0.14);
  }

  /** Delicate music box tine pluck */
  playMusicBox(noteIndex: number, velocity = 0.7): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const freq = this.getFreq(noteIndex);
    const v = Math.max(0.18, Math.min(1, velocity));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.14 * v, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
    env.connect(this.masterGain);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.connect(env);

    const pingGain = ctx.createGain();
    pingGain.gain.setValueAtTime(0.0001, now);
    pingGain.gain.linearRampToValueAtTime(0.045 * v, now + 0.002);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    pingGain.connect(this.masterGain);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 3, now);
    osc2.connect(pingGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.95);
    osc2.stop(now + 0.25);
  }

  playByTimbre(timbre: ChimeTimbre, noteIndex: number, velocity = 0.72): void {
    if (timbre === 'wood') {
      this.playWoodMallets(noteIndex, velocity);
    } else if (timbre === 'musicbox') {
      this.playMusicBox(noteIndex, velocity);
    } else {
      this.playChime(noteIndex, velocity);
    }
  }

  /** Restrained low-frequency double-beat heartbeat pulse */
  playHeartbeat(intensity = 0.7): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const amp = Math.max(0.15, Math.min(1, intensity)) * 0.22;

    const triggerPulse = (offsetSec: number, startHz: number, endHz: number, gainScale: number) => {
      const t = now + offsetSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, t);
      osc.frequency.exponentialRampToValueAtTime(endHz, t + 0.11);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(amp * gainScale, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.18);
    };

    // Lub - dub
    triggerPulse(0, 68, 42, 1.0);
    triggerPulse(0.165, 56, 36, 0.68);
  }

  /** Soft cork / wooden postmark stamp thump */
  playStamp(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Woody body thump
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.085);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);

    // Subtle paper contact click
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
    nGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.06);
  }

  /** Delicate water mist spray & soft droplet rustle */
  playWaterMist(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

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
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.36);

    // Tiny soft water droplet ping
    const drop = ctx.createOscillator();
    const dGain = ctx.createGain();
    drop.type = 'sine';
    drop.frequency.setValueAtTime(1280, now + 0.12);
    drop.frequency.exponentialRampToValueAtTime(1820, now + 0.19);
    dGain.gain.setValueAtTime(0.0001, now + 0.12);
    dGain.gain.linearRampToValueAtTime(0.035, now + 0.13);
    dGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    drop.connect(dGain);
    dGain.connect(this.masterGain);
    drop.start(now + 0.12);
    drop.stop(now + 0.26);
  }

  /** Three-channel ambient mixer for #/rain */
  setAmbientLevels(levels: Partial<AmbientLevels>): void {
    this.ambientLevels = {
      ...this.ambientLevels,
      ...levels,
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
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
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
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const buf = this.getNoiseBuffer(ctx);
    this.ambientNodes = [];

    // 1. Rain channel (filtered soft pink noise)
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
    this.rainGain.gain.setTargetAtTime(this.ambientLevels.rain * 0.42, now, 0.2);

    rainSrc.connect(rainHp);
    rainHp.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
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
    this.vinylGain.gain.setTargetAtTime(this.ambientLevels.vinyl * 0.22, now, 0.2);

    vinylSrc.connect(vinylBp);
    vinylBp.connect(this.vinylGain);
    this.vinylGain.connect(this.masterGain);
    vinylSrc.start(now, 0.9);
    this.ambientNodes.push(vinylSrc, vinylBp, this.vinylGain);

    // 3. Distant railway rhythm channel (soft low rumble + rhythmic clack)
    const trackSrc = ctx.createBufferSource();
    trackSrc.buffer = buf;
    trackSrc.loop = true;
    const trackLp = ctx.createBiquadFilter();
    trackLp.type = 'lowpass';
    trackLp.frequency.setValueAtTime(160, now);
    this.trackGain = ctx.createGain();
    this.trackGain.gain.setValueAtTime(0.0001, now);
    this.trackGain.gain.setTargetAtTime(this.ambientLevels.track * 0.24, now, 0.25);

    trackSrc.connect(trackLp);
    trackLp.connect(this.trackGain);
    this.trackGain.connect(this.masterGain);
    trackSrc.start(now, 1.7);
    this.ambientNodes.push(trackSrc, trackLp, this.trackGain);

    // Gentle distant rail joint clack (da-dum ... da-dum)
    this.trackIntervalId = window.setInterval(() => {
      if (this.muted || !this.ctx || !this.masterGain || this.ambientLevels.track <= 0.02) return;
      const t = this.ctx.currentTime;
      const lvl = this.ambientLevels.track * 0.08;
      [0, 0.22].forEach((delay, idx) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 74 : 62, t + delay);
        osc.frequency.exponentialRampToValueAtTime(38, t + delay + 0.09);
        g.gain.setValueAtTime(0.0001, t + delay);
        g.gain.linearRampToValueAtTime(lvl * (idx === 0 ? 1 : 0.78), t + delay + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.12);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(t + delay);
        osc.stop(t + delay + 0.14);
      });
    }, 1480);

    this.ambientActive = true;
  }

  /** Smoothly fade out all ambient channels when leaving #/rain */
  fadeOutAmbient(durationSec = 0.6): void {
    if (!this.ambientActive) return;
    if (this.trackIntervalId !== null) {
      window.clearInterval(this.trackIntervalId);
      this.trackIntervalId = null;
    }
    const ctx = this.ctx;
    const nodesToClean = [...this.ambientNodes];
    this.ambientNodes = [];
    this.ambientActive = false;

    if (ctx) {
      const now = ctx.currentTime;
      [this.rainGain, this.vinylGain, this.trackGain].forEach((g) => {
        if (!g) return;
        g.gain.cancelScheduledValues(now);
        g.gain.setTargetAtTime(0.0001, now, Math.max(0.05, durationSec / 4));
      });
    }

    this.rainGain = null;
    this.vinylGain = null;
    this.trackGain = null;

    window.setTimeout(() => {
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
    }, Math.ceil(durationSec * 1000) + 120);
  }
}

export const museumAudio = new MuseumAudioEngine();
