// Web Audio API Synthesizer for Adam OS (Zero external audio assets)
import { readStorage, writeStorage } from '@/lib/storage';

export type GameCue =
  | 'thread' | 'release' | 'perfect' | 'bit' | 'good' | 'bounce' | 'shoot' | 'wrap' | 'block' | 'hurt' | 'shield' | 'smash' | 'gift'
  | 'charged' | 'overclock' | 'cooldown' | 'roar' | 'warn' | 'strike' | 'gust' | 'zap' | 'open' | 'pull' | 'slip';

class SoundSynth {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true;
  private onMute?: () => void;

  constructor() {
    // Lazy initialization on user gesture
    // readStorage never throws, even where storage is blocked (this runs at module load).
    const storedMute = readStorage('adam_os_muted');
    this.isMuted = storedMute !== null ? storedMute === 'true' : true;
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    writeStorage('adam_os_muted', String(muted));
    if (muted) this.onMute?.();
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /** For apps that mix their own sound (Fight.exe): the shared context, running; null while muted or without WebAudio.
   *  `onMute` is called the moment the sound is turned off. */
  public output(onMute: () => void): AudioContext | null {
    this.onMute = onMute;
    if (!this.isMuted) this.initCtx();
    return this.isMuted ? null : this.ctx;
  }

  public playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime); // -22dB quiet
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  public playWindowOpen() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  public playWindowClose() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(500, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  public playBootChime() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Note 1: C5 (523.25 Hz)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'square';
    osc1.frequency.setValueAtTime(523.25, now);
    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.2);

    // Note 2: E5 (659.25 Hz)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(659.25, now + 0.18);
    gain2.gain.setValueAtTime(0.15, now + 0.18);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + 0.18);
    osc2.stop(now + 0.4);
  }

  public playError() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.setValueAtTime(150, now + 0.1);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playSwing() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.2);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Short pitch sweep used by the mascot's sounds below.
  private sweep(type: OscillatorType, from: number, to: number, dur: number, vol = 0.07) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  // Mascot: hop up
  public playBoing() {
    this.sweep('square', 220, 660, 0.14, 0.05);
  }

  // Mascot: landing after a fall or throw
  public playThud() {
    this.sweep('triangle', 160, 45, 0.18, 0.12);
  }

  // Mascot: petting / hearts
  public playPop() {
    this.sweep('sine', 900, 1500, 0.08, 0.06);
  }

  public playDownloadFanfare() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [
      { freq: 523.25, time: 0.0,  duration: 0.15 }, // C5
      { freq: 659.25, time: 0.15, duration: 0.15 }, // E5
      { freq: 783.99, time: 0.30, duration: 0.15 }, // G5
      { freq: 1046.5, time: 0.45, duration: 0.35 }, // C6
    ];

    notes.forEach(({ freq, time, duration }) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.12, now + time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + duration);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + time);
      osc.stop(now + time + duration);
    });
  }

  public playSpiderTheme() {
    if (this.isMuted) return;
    this.playSpiderSynth();
  }

  public stopSpiderTheme() {
    // Oscillator notes stop automatically — no-op
  }

  private playSpiderSynth() {
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [
      { freq: 261.63, time: 0.00, duration: 0.20 }, // C4
      { freq: 311.13, time: 0.20, duration: 0.20 }, // Eb4
      { freq: 349.23, time: 0.40, duration: 0.25 }, // F4
      { freq: 392.00, time: 0.65, duration: 0.35 }, // G4
      { freq: 311.13, time: 1.00, duration: 0.20 }, // Eb4
      { freq: 261.63, time: 1.20, duration: 0.40 }, // C4
      
      { freq: 523.25, time: 1.65, duration: 0.20 }, // C5
      { freq: 622.25, time: 1.85, duration: 0.20 }, // Eb5
      { freq: 698.46, time: 2.05, duration: 0.25 }, // F5
      { freq: 783.99, time: 2.30, duration: 0.50 }, // G5
    ];

    notes.forEach(({ freq, time, duration }) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.12, now + time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + duration);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + time);
      osc.stop(now + time + duration);
    });
  }

  public playShutdown() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [
      { freq: 392.00, time: 0.0,  duration: 0.25 }, // G4
      { freq: 329.63, time: 0.25, duration: 0.25 }, // E4
      { freq: 261.63, time: 0.50, duration: 0.30 }, // C4
    ];

    notes.forEach(({ freq, time, duration }) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.12, now + time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + duration);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + time);
      osc.stop(now + time + duration);
    });
  }
  // --- Threadline.exe -------------------------------------------------------------
  /** A short burst of noise through a filter that slides: whips, crumbling towers, wind. */
  private noise(from: number, to: number, dur: number, vol: number) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const size = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    src.buffer = buffer;
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(from, now);
    filter.frequency.exponentialRampToValueAtTime(to, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  /** The game's sounds. `n` is how many good things happened in a row: each one climbs a note. */
  public playGame(cue: GameCue, n = 0) {
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const note = 440 * 2 ** (scale[Math.min(scale.length - 1, Math.max(0, n))] / 12);
    switch (cue) {
      case 'thread': this.noise(1800, 5200, 0.09, 0.09); this.sweep('sine', 700, 1300, 0.08, 0.05); break;
      case 'release': this.sweep('triangle', 260, 520, 0.12, 0.05); break;
      case 'perfect': this.sweep('square', note, note * 1.5, 0.16, 0.05); this.sweep('sine', note * 2, note * 3, 0.2, 0.04); break;
      case 'bit': this.sweep('sine', note * 2, note * 2.6, 0.07, 0.05); break;
      case 'good': this.sweep('square', note, note * 2, 0.12, 0.04); break;
      case 'bounce': this.sweep('square', 180, 900, 0.18, 0.05); break;
      case 'shoot': this.noise(3200, 900, 0.1, 0.1); break;
      case 'wrap': this.sweep('triangle', 900, 320, 0.12, 0.08); this.noise(2400, 700, 0.12, 0.06); break;
      case 'block': this.sweep('square', 1900, 1400, 0.05, 0.03); break;
      case 'hurt': this.sweep('sawtooth', 420, 90, 0.26, 0.09); this.noise(900, 200, 0.2, 0.12); break;
      case 'shield': this.sweep('sine', 1400, 500, 0.3, 0.08); break;
      case 'smash': this.noise(1200, 160, 0.26, 0.16); this.sweep('triangle', 200, 60, 0.18, 0.1); break;
      case 'gift': this.sweep('sine', 660, 990, 0.1, 0.07); this.sweep('square', 990, 1480, 0.2, 0.03); break;
      case 'charged': this.sweep('square', 600, 1200, 0.22, 0.05); break;
      case 'overclock': this.sweep('sawtooth', 90, 1400, 0.55, 0.08); this.noise(300, 6000, 0.5, 0.12); break;
      case 'cooldown': this.sweep('triangle', 700, 160, 0.4, 0.06); break;
      case 'roar': this.sweep('sawtooth', 130, 48, 0.8, 0.11); this.noise(500, 120, 0.8, 0.16); break;
      case 'warn': this.sweep('square', 880, 880, 0.07, 0.035); break;
      case 'strike': this.noise(700, 3000, 0.14, 0.13); break;
      case 'gust': this.noise(260, 1300, 0.9, 0.12); this.noise(1300, 300, 1.8, 0.07); break;
      case 'zap': this.sweep('sawtooth', 1700, 120, 0.16, 0.07); this.noise(5200, 1200, 0.2, 0.13); this.sweep('square', 90, 60, 0.2, 0.05); break;
      case 'open': this.sweep('sine', 520, 1040, 0.22, 0.07); break;
      case 'pull': this.sweep('sawtooth', 160 + n * 60, 620 + n * 160, 0.24, 0.08); this.noise(900, 300, 0.16, 0.1); break;
      case 'slip': this.sweep('square', 300, 180, 0.16, 0.05); break;
    }
  }

  // --- Breadboard.exe -------------------------------------------------------------
  private buzzOsc: OscillatorNode | null = null;
  private buzzGain: GainNode | null = null;

  // Continuous active-buzzer tone. level 0 stops it; 0..1 sets loudness.
  public setBuzzer(level: number) {
    if (this.isMuted || level <= 0) {
      if (this.buzzOsc && this.ctx && this.buzzGain) {
        const t = this.ctx.currentTime;
        this.buzzGain.gain.cancelScheduledValues(t);
        this.buzzGain.gain.setTargetAtTime(0, t, 0.015);
        const osc = this.buzzOsc;
        osc.stop(t + 0.1);
        this.buzzOsc = null;
        this.buzzGain = null;
      }
      return;
    }
    this.initCtx();
    if (!this.ctx) return;
    const vol = 0.012 + 0.03 * Math.min(1, level);
    if (!this.buzzOsc) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2300, this.ctx.currentTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, this.ctx.currentTime);
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.buzzOsc = osc;
      this.buzzGain = gain;
    }
    this.buzzGain!.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.01);
  }

  // Sizzle + pop when an LED burns out.
  public playBurnout() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1800, now);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.09, now);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.ctx.destination);
    noise.start(now);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.12);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Short tactile click for push buttons (down = true, up = false).
  public playTick(down: boolean) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(down ? 1400 : 1000, now);
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }
}

export const soundSynth = new SoundSynth();
