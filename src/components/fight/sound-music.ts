// The band that plays while they fight: takes a track from sound-tunes.ts, plans it note by note a moment ahead, adds a
// more urgent layer when it is asked to, and steps back for the big moments.

import type { StageId } from '@/lib/games/fight';
import type { Kit, Voice } from './sound-kit';
import { TUNES, type Tune } from './sound-tunes';

const D2 = 73.42;
/** Seconds planned ahead: enough to survive a slow frame. */
const AHEAD = 0.16;
/** How loud the track is under the effects. */
export const MUSIC = 0.17;

/** One sixteenth, in seconds. */
export const sixteenth = (tune: Tune) => 60 / tune.bpm / 4;
const DEGREE: Record<string, number> = { '0': 0, '7': 7, '8': 12 };

function snare(v: Voice, beat: Tune['beat'], at: number) {
  switch (beat) {
    case 'snare':
      v.noise({ f: [2600, 1500], d: 0.13, v: 0.34, q: 0.5, at });
      v.tone({ type: 'triangle', f: [240, 150], d: 0.08, v: 0.2, at });
      break;
    case 'soft':
      v.noise({ f: [1900, 3200], d: 0.24, a: 0.004, v: 0.26, q: 0.6, at });
      v.tone({ f: [210, 160], d: 0.1, v: 0.16, at });
      break;
    case 'iron':
      v.tone({ type: 'triangle', f: 410, d: 0.16, v: 0.2, fm: [1.47, 1.4], at });
      v.noise({ f: [1700, 900], d: 0.1, v: 0.34, q: 0.7, at });
      break;
    case 'spark':
      v.noise({ pass: 'highpass', f: [2400, 4800], d: 0.1, v: 0.24, at });
      v.tone({ type: 'square', f: [330, 110], d: 0.07, v: 0.14, lp: 2400, at });
      break;
  }
}

/** Plays sixteenth number `n` at `at` seconds from now. `hot`: someone is in his form, or time is running out. */
export function playSixteenth(k: Kit, tune: Tune, n: number, at: number, hot: boolean) {
  const bar = Math.floor(n / 16);
  const s = n % 16;
  const part = bar < 8 ? 0 : bar < 16 ? 1 : bar < 20 ? 2 : 3;
  const chord = tune.chords[bar];
  const root = D2 * 2 ** (tune.key / 12);
  const len = sixteenth(tune);
  const { voices } = tune;
  const v = k.voice(0, 0, k.tune);
  if (s % 2) at += len * tune.swing;

  if (tune.kick[part][s] === 'x' || (hot && s % 4 === 0)) v.tone({ f: [140, 44], d: 0.17, v: 0.5, at });
  if (tune.snare[part][s] === 'x') snare(v, tune.beat, at);
  if (tune.hat[part][s] === 'x' || hot) v.noise({ pass: 'highpass', f: 7600, d: s % 4 === 2 ? 0.07 : 0.03, v: 0.1, at });

  const b = tune.bass[part][s];
  if (b !== '.') v.tone({ ...voices.bass, f: root * 2 ** ((chord + DEGREE[b]) / 12), d: part === 2 ? 0.5 : 0.17, v: 0.3, at });

  // A quiet broken chord fills the gaps between bass and lead.
  const triad = [0, tune.minor.includes(chord) ? 3 : 4, 7, 12];
  if (part === 2 || s % 2) v.tone({ ...voices.arp, f: root * 4 * 2 ** ((chord + triad[(s + (s >> 2)) % 4]) / 12), d: 0.09, v: part === 2 ? 0.12 : 0.06, at });

  const r = tune.rush[s];
  if (hot && r !== '.') v.tone({ ...voices.rush, f: root * 8 * 2 ** ((chord + DEGREE[r]) / 12 - (chord > 6 ? 1 : 0)), d: 0.1, v: 0.15, at });

  const line = tune.lead[bar];
  const c = line[s];
  if (c && c !== '.' && c !== '-') {
    let held = 1;
    while (line[s + held] === '-') held++;
    const f = root * 4 * 2 ** ((c.charCodeAt(0) - 97) / 12);
    const d = held * len * 1.5 + 0.08;
    v.tone({ ...voices.lead, f, d, v: 0.15, at });
    v.tone({ ...voices.lead, f: f * 1.006, d, v: 0.07, at: at + 0.012 });
  }
}

export class Music {
  playing = false;
  private tune = TUNES.board;
  private n = 0;
  private next = 0;
  /** Until when it stays back, and how far. */
  private low = { to: 1, until: 0 };

  constructor(private readonly k: Kit) { this.set('board'); }

  /** The track of this place, from its first bar. The same one again: it simply goes on. */
  choose(stage: StageId) {
    if (TUNES[stage] === this.tune) return;
    this.set(stage);
    if (!this.playing) return;
    this.drop();
    this.next = this.k.ctx.currentTime + 0.06;
  }
  private set(stage: StageId) {
    this.tune = TUNES[stage];
    this.n = 0;
    this.k.key = 2 ** (this.tune.key / 12);
    this.free();
  }
  private get full() { return MUSIC * this.tune.loud; }

  /** Goes on from the start of the bar where it stopped. */
  play() {
    if (this.playing) return;
    this.playing = true;
    this.n -= this.n % 16;
    this.next = this.k.ctx.currentTime + 0.06;
    this.free();
  }
  stop() {
    if (!this.playing) return;
    this.playing = false;
    this.drop();
  }
  private drop() {
    for (const v of this.k.voices) if (v.bus === this.k.tune) v.kill(0.02);
  }
  rewind() { this.n = 0; }

  /** Plans the next notes. Call it more often than every AHEAD seconds. */
  plan(hot: boolean) {
    if (!this.playing) return;
    const now = this.k.ctx.currentTime;
    // Fell behind (a long stall): pick up from here instead of playing it all at once.
    if (this.next < now) this.next = now + 0.02;
    while (this.next < now + AHEAD) {
      playSixteenth(this.k, this.tune, this.n, this.next - now, hot);
      this.n = (this.n + 1) % (this.tune.chords.length * 16);
      this.next += sixteenth(this.tune);
    }
  }

  /** Steps back for `hold` seconds so a big moment has the room. A smaller one can't end a bigger one. */
  duck(to: number, hold: number) {
    const g = this.k.tune.gain;
    const t = this.k.ctx.currentTime;
    if (t < this.low.until && to > this.low.to) return;
    this.low = { to, until: t + hold };
    g.cancelScheduledValues(t);
    g.setTargetAtTime(to * this.full, t, 0.04);
    g.setTargetAtTime(this.full, t + hold, 0.35);
  }
  /** Back to its own loudness at once. */
  private free() {
    const g = this.k.tune.gain;
    const t = this.k.ctx.currentTime;
    this.low = { to: 1, until: 0 };
    g.cancelScheduledValues(t);
    g.setValueAtTime(this.full, t);
  }
}
