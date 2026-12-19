/**
 * Pure Web Audio API Synthesizer for doki.top Constellation Universe
 * - 3-Channel Ambient White Noise Mixer (Rain, Vinyl Crackle, Soft Pulse)
 * - Soft Medical QRS Beep (ECG Lab, muted by default)
 * - Gentle Pomodoro Completion Chime
 * Zero external audio assets required; zero 404 risk.
 */

export type AmbientChannelId = 'rain' | 'vinyl' | 'pulse';

interface ChannelGraph {
  gain: GainNode;
  cleanup: () => void;
}

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private channels = new Map<AmbientChannelId, ChannelGraph>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown'): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private buildRain(ctx: AudioContext): ChannelGraph {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 'pink');
    src.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1150;
    lowpass.Q.value = 0.7;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 180;

    // Gentle wind-like rain swell LFO
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    src.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    src.start();
    lfo.start();

    return {
      gain,
      cleanup: () => {
        try {
          src.stop();
          lfo.stop();
          src.disconnect();
          lfo.disconnect();
          gain.disconnect();
        } catch {
          // Ignore teardown errors
        }
      },
    };
  }

  private buildVinyl(ctx: AudioContext): ChannelGraph {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 5;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Warm subtle turntable hiss + sparse gentle dust pops
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = (Math.random() * 2 - 1) * 0.035;
      last = (last + 0.06 * white) / 1.06;
      let sample = last * 1.4;
      const crackleChance = Math.random();
      if (crackleChance > 0.99965) {
        sample += (Math.random() * 2 - 1) * 0.48;
      } else if (crackleChance > 0.9991) {
        sample += (Math.random() * 2 - 1) * 0.16;
      }
      data[i] = Math.max(-0.9, Math.min(0.9, sample));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1850;
    bandpass.Q.value = 0.65;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    return {
      gain,
      cleanup: () => {
        try {
          src.stop();
          src.disconnect();
          gain.disconnect();
        } catch {
          // Ignore teardown errors
        }
      },
    };
  }

  private buildPulse(ctx: AudioContext): ChannelGraph {
    // Soft warm harmonic breathing pad (C3 + G3 gentle low sine pulse)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.value = 130.81;
    osc2.frequency.value = 196.0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const pulseLfo = ctx.createOscillator();
    const pulseDepth = ctx.createGain();
    pulseLfo.frequency.value = 0.25; // Calm 4s breathing wave
    pulseDepth.gain.value = 0.04;

    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.12;
    pulseLfo.connect(pulseDepth);
    pulseDepth.connect(oscGain.gain);

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    pulseLfo.start();

    return {
      gain,
      cleanup: () => {
        try {
          osc1.stop();
          osc2.stop();
          pulseLfo.stop();
          osc1.disconnect();
          osc2.disconnect();
          gain.disconnect();
        } catch {
          // Ignore teardown errors
        }
      },
    };
  }

  setChannel(id: AmbientChannelId, enabled: boolean, volume: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const existing = this.channels.get(id);
    const targetGain = enabled ? Math.max(0.0001, Math.min(1, volume) * 0.42) : 0.0001;

    if (enabled && !existing) {
      const graph =
        id === 'rain'
          ? this.buildRain(ctx)
          : id === 'vinyl'
            ? this.buildVinyl(ctx)
            : this.buildPulse(ctx);
      this.channels.set(id, graph);
      graph.gain.gain.cancelScheduledValues(ctx.currentTime);
      graph.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.14);
      return;
    }

    if (existing) {
      existing.gain.gain.cancelScheduledValues(ctx.currentTime);
      existing.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.12);
      if (!enabled) {
        this.channels.delete(id);
        window.setTimeout(() => existing.cleanup(), 420);
      }
    }
  }

  stopAll() {
    const ids = Array.from(this.channels.keys());
    ids.forEach((id) => this.setChannel(id, false, 0));
  }

  playEcgBeep(pitchHz = 880) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitchHz, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  playFocusChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.7);
    });
  }
}

export const ambientEngine = new AmbientSoundEngine();
