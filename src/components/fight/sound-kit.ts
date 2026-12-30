// The mixing desk of Fight.exe: one bus with a limiter, and voices made of tones and noise.
// It takes any BaseAudioContext, so a check can render the same sounds offline and measure them.

/** Parts (oscillators and noise) the effects may use at once; past it the least important voice makes room. */
const MAX_PARTS = 48;
/** Nothing is louder than this, whatever piles up. */
const CEILING = 0.89;
/** How fast a voice or the whole desk goes quiet, in seconds. Fast, but slow enough not to click. */
const FADE = 0.015;
/** How loud the effects are on their way into the limiter. */
const FX = 0.5;
/** How far to the side a sound at the edge of the picture sits. */
const WIDTH = 0.55;

/** One value, or several spread evenly over the length of the sound. */
export type Path = number | number[];

export interface Part {
  /** Length in seconds. Infinity: until the voice is killed. */
  d: number;
  /** Loudness, 0 to 1. */
  v: number;
  /** Starts this much later. */
  at?: number;
  /** Rise time. Close to `d` it plays like a sound in reverse. */
  a?: number;
  /** Chops the sound this many times a second: electricity, engines, rattling. */
  chop?: number;
  /** Jumps from one value of the path to the next instead of sliding: machines, broken data. */
  steps?: boolean;
}
export interface Tone extends Part {
  f: Path;
  type?: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'pulse';
  /** Low-pass, to take the edge off. */
  lp?: Path;
  /** A second tone bends this one: its pitch as a share of this one's, and how far it bends. Bells, iron, screeches. */
  fm?: readonly [ratio: number, depth: number];
}
export interface Noise extends Part {
  f: Path;
  pass?: BiquadFilterType;
  q?: number;
}

function follow(param: AudioParam, path: Path, t: number, d: number, steps = false, times = 1) {
  if (typeof path === 'number') { param.value = path * times; return; }
  param.setValueAtTime(path[0] * times, t);
  for (let i = 1; i < path.length; i++) {
    if (steps) param.setValueAtTime(path[i] * times, t + (d * i) / path.length);
    else param.exponentialRampToValueAtTime(path[i] * times, t + (d * i) / (path.length - 1));
  }
}
const first = (path: Path) => (typeof path === 'number' ? path : path[0]);

/** The parts of a sound that lasts, to turn while it sounds. */
export interface Knobs { osc?: OscillatorNode; filter: BiquadFilterNode | null; env: GainNode }

/** One sound. Its parts share a level and a place between the two speakers. */
export class Voice {
  readonly level: GainNode;
  private readonly last: AudioNode;
  private readonly pan: StereoPannerNode | null = null;
  private readonly parts: { s: AudioScheduledSourceNode; end: number }[] = [];
  /** When the last part is over. */
  end = 0;
  dying = false;
  /** Menus: goes on when the fight stops. */
  stays = false;

  constructor(private readonly kit: Kit, readonly bus: GainNode, readonly rank: number, pan: number) {
    const { ctx } = kit;
    this.level = ctx.createGain();
    this.last = this.level;
    // Old phones have no panner: the sound stays in the middle.
    if (bus === kit.fx && ctx.createStereoPanner) {
      this.pan = ctx.createStereoPanner();
      this.pan.pan.value = pan;
      this.last = this.level.connect(this.pan);
    }
    this.last.connect(bus);
  }

  /** How far the music of this place is from D: everything tuned goes along. */
  get key() { return this.kit.key; }

  /** Moves between the speakers: from where it is to `x` (-1 to 1), starting in `at` seconds, in about `d`. */
  glide(x: number, at: number, d: number) {
    this.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, x)) * WIDTH, this.kit.ctx.currentTime + at, d / 3);
  }

  /** How many of its parts still sound or are still to come. */
  busy(t: number) {
    let n = 0;
    for (const p of this.parts) if (p.end > t) n++;
    return n;
  }

  tone(o: Tone): Knobs | null {
    if (this.dying) return null;
    const { ctx } = this.kit;
    const t = ctx.currentTime + (o.at ?? 0);
    const osc = ctx.createOscillator();
    if (o.type === 'pulse') osc.setPeriodicWave(this.kit.pulse);
    else osc.type = o.type ?? 'sine';
    follow(osc.frequency, o.f, t, o.d, o.steps);
    if (o.fm) {
      const bend = ctx.createOscillator();
      const depth = ctx.createGain();
      follow(bend.frequency, o.f, t, o.d, o.steps, o.fm[0]);
      depth.gain.value = first(o.f) * o.fm[1];
      bend.connect(depth).connect(osc.frequency);
      this.run(bend, t, o.d);
    }
    let node: AudioNode = osc;
    let filter: BiquadFilterNode | null = null;
    if (o.lp) {
      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      follow(filter.frequency, o.lp, t, o.d);
      node = node.connect(filter);
    }
    const env = this.shape(node, o, t);
    this.run(osc, t, o.d);
    return { osc, filter, env };
  }

  noise(o: Noise): Knobs | null {
    if (this.dying) return null;
    const { ctx } = this.kit;
    const t = ctx.currentTime + (o.at ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.kit.hiss;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = o.pass ?? 'bandpass';
    filter.Q.value = o.q ?? 0.9;
    follow(filter.frequency, o.f, t, o.d, o.steps);
    const env = this.shape(src.connect(filter), o, t);
    // Never the same grain twice, from one buffer.
    this.run(src, t, o.d, Math.random() * 1.5);
    return { filter, env };
  }

  /** Fades out now, whatever was still to come. */
  kill(fade = FADE) {
    const t = this.kit.ctx.currentTime;
    const end = t + fade * 6;
    // Already fading, and sooner gone than this.
    if (this.dying && this.end <= end) return;
    this.dying = true;
    this.end = end;
    this.level.gain.setTargetAtTime(0, t, fade);
    for (const p of this.parts) if (p.end > t) p.s.stop(end);
  }

  off() { this.last.disconnect(); }

  /** Up in `a`, then an even fall to nothing. Both ends are silent, so nothing clicks. */
  private shape(node: AudioNode, o: Part, t: number): GainNode {
    const { ctx } = this.kit;
    if (o.chop) {
      const gate = ctx.createGain();
      const depth = ctx.createGain();
      const lfo = ctx.createOscillator();
      gate.gain.value = 0.55;
      depth.gain.value = 0.45;
      lfo.type = 'triangle';
      lfo.frequency.value = o.chop;
      lfo.connect(depth).connect(gate.gain);
      node = node.connect(gate);
      this.run(lfo, t, o.d);
    }
    const env = ctx.createGain();
    const g = env.gain;
    const rise = o.a ?? 0.002;
    g.value = 0;
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(o.v, t + rise);
    if (o.d < Infinity) {
      g.exponentialRampToValueAtTime(o.v * 0.002, t + Math.max(o.d, rise + 0.012));
      g.linearRampToValueAtTime(0, t + Math.max(o.d, rise + 0.012) + 0.004);
    }
    node.connect(env).connect(this.level);
    return env;
  }

  private run(s: AudioScheduledSourceNode, t: number, d: number, offset?: number) {
    if (offset === undefined) s.start(t);
    else (s as AudioBufferSourceNode).start(t, offset);
    const end = t + d + 0.02;
    if (d < Infinity) s.stop(end);
    this.end = Math.max(this.end, end);
    this.parts.push({ s, end });
  }
}

export class Kit {
  /** Effects, and music under them. */
  readonly fx: GainNode;
  readonly tune: GainNode;
  /** Two seconds of noise that every hiss, crack and rumble shares. */
  readonly hiss: AudioBuffer;
  /** A narrow pulse, the voice of old sound chips. */
  readonly pulse: PeriodicWave;
  voices: Voice[] = [];
  /** The key of the place they fight in, as a ratio to D. */
  key = 1;
  private readonly gate: GainNode;
  private awake = false;

  constructor(readonly ctx: BaseAudioContext) {
    this.hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = this.hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const n = 24;
    const real = new Float32Array(n);
    for (let i = 1; i < n; i++) real[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25);
    this.pulse = ctx.createPeriodicWave(real, new Float32Array(n));

    this.fx = ctx.createGain();
    this.fx.gain.value = FX;
    this.tune = ctx.createGain();
    this.gate = ctx.createGain();
    const squeeze = ctx.createDynamicsCompressor();
    squeeze.threshold.value = -15;
    squeeze.knee.value = 9;
    squeeze.ratio.value = 7;
    squeeze.attack.value = 0.003;
    squeeze.release.value = 0.14;
    // What the compressor is too slow for is rounded off here. The curve can't give more than the ceiling.
    const round = ctx.createWaveShaper();
    const curve = new Float32Array(1025);
    for (let i = 0; i < curve.length; i++) curve[i] = CEILING * Math.tanh((i / 512 - 1) * 1.6) / Math.tanh(1.6);
    round.curve = curve;
    this.fx.connect(squeeze);
    this.tune.connect(squeeze);
    squeeze.connect(round).connect(this.gate);
  }

  /** `x` is a place on the screen from -1 to 1. A higher `rank` is dropped later when too much is going on. */
  voice(rank: number, x = 0, bus = this.fx): Voice {
    const v = new Voice(this, bus, rank, Math.max(-1, Math.min(1, x)) * WIDTH);
    if (bus === this.fx && !this.room(rank)) { v.dying = true; v.off(); return v; }
    this.voices.push(v);
    return v;
  }

  private room(rank: number): boolean {
    const t = this.ctx.currentTime;
    for (;;) {
      let sum = 0;
      let out: Voice | null = null;
      for (const v of this.voices) {
        if (v.dying || v.bus !== this.fx || v.rank === Infinity) continue;
        sum += v.busy(t);
        // The least important one, and of those the oldest.
        if (!out || v.rank < out.rank) out = v;
      }
      if (sum < MAX_PARTS || !out) return true;
      if (out.rank > rank) return false;
      out.kill();
    }
  }

  /** Lets go of everything that has finished. Call it often. */
  sweep() {
    const t = this.ctx.currentTime;
    this.voices = this.voices.filter((v) => {
      if (v.end > t) return true;
      v.off();
      return false;
    });
  }

  /** Connects the desk to the speakers. Asleep it costs nothing. */
  wake() {
    if (this.awake) return;
    this.awake = true;
    this.gate.connect(this.ctx.destination);
  }

  sleep() {
    if (!this.awake) return;
    this.awake = false;
    this.gate.disconnect();
  }

  /** Silence for the effects between two moments, in seconds from now: the breath before the biggest blow. */
  lull(from: number, to: number) {
    const g = this.fx.gain;
    const t = this.ctx.currentTime;
    g.setTargetAtTime(0, t + from, 0.012);
    g.setTargetAtTime(FX, t + to, 0.004);
  }
  /** Ends it, if it isn't over yet. */
  wakeUp() {
    const g = this.fx.gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.setValueAtTime(FX, this.ctx.currentTime);
  }

  /** The fight stops: its sounds fade, those of the menus go on. */
  clear() {
    this.wakeUp();
    for (const v of this.voices) if (!v.stays && v.bus === this.fx) v.kill(0.02);
  }

  /** Mute: everything fades at once and nothing that was planned will play. */
  hush() {
    this.wakeUp();
    for (const v of this.voices) v.kill(0.003);
  }
}
