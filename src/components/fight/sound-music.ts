// The battle track of Fight.exe: 24 bars in D minor, written for this game and played by the desk note by note.
// A (8 bars) asks, B (8) answers higher up, C (8) pulls the floor away for four bars and climbs back.

import type { Kit } from './sound-kit';

const BPM = 152;
/** One sixteenth, in seconds. */
export const SIXTEENTH = 60 / BPM / 4;
const D2 = 73.42;
/** Seconds planned ahead: enough to survive a slow frame. */
const AHEAD = 0.16;

/** The chord under each bar, in semitones above D; and which of them are major. */
const CHORDS = [
  0, 0, 3, 1, 0, 0, 8, 10,
  5, 7, 8, 10, 5, 7, 8, 7,
  0, 0, 1, 1, 8, 10, 7, 7,
];
const MINOR = [0, 5];

/** The lead: a is D4, one letter is a semitone, '.' is nothing, '-' holds. */
const LEAD = [
  'm..m..k.m..p..o.', 'k..h....h.k.m...', 'p..p..o.p..t..r.', 'n--.r--.u-r-n---',
  'm..m..k.m..p..o.', 'k..h....f.h.k.l.', 'm--.u--.t-r-p---', 'o--.k--.o.p.r.t.',
  'u-----t-r-----p-', 't-------p-o-l---', 'm---p---u---t-r-', 'o-------k---o-r-',
  'u-----t-r---y---', 'x-----t-o---l---', 'm.m.p.p.r.r.u.u.', 't.t.o.o.l.l.h...',
  '', '', '', '',
  'm-------p-------', 'o-------r-------', 't-----------l---', 'h.l.o.t.l.o.t.x.',
];

// One line per part of the song (A, B, first and second half of C). x plays, 0 root, 7 fifth, 8 octave.
const BASS = ['0..0..8.0..0.78.', '0.80.8080.80.878', '0.......0.....7.', '0.0.0.0.0.0.0.8.'];
const KICK = ['x.....x.x..x....', 'x...x...x...x...', 'x...............', 'x...x...x...x...'];
const SNARE = ['....x.......x..x', '....x.......x...', '............x...', '....x...x...x.xx'];
const HAT = ['x.x.x.x.x.x.x.x.', '..x...x...x...x.', '....x.......x...', 'x.xxx.xxx.xxx.xx'];

const STEPS = CHORDS.length * 16;

/** Plays sixteenth number `n` at `at` seconds from now. `hot`: someone is overclocked, or time is running out. */
export function playSixteenth(k: Kit, n: number, at: number, hot: boolean) {
  const bar = Math.floor(n / 16);
  const s = n % 16;
  const part = bar < 8 ? 0 : bar < 16 ? 1 : bar < 20 ? 2 : 3;
  const chord = CHORDS[bar];
  const v = k.voice(0, 0, k.tune);

  if (KICK[part][s] === 'x') v.tone({ f: [140, 44], d: 0.17, v: 0.5, at });
  if (SNARE[part][s] === 'x') {
    v.noise({ f: [2600, 1500], d: 0.13, v: 0.34, q: 0.5, at });
    v.tone({ type: 'triangle', f: [240, 150], d: 0.08, v: 0.2, at });
  }
  if (HAT[part][s] === 'x' || hot) v.noise({ pass: 'highpass', f: 7600, d: s % 4 === 2 ? 0.07 : 0.03, v: 0.1, at });

  const b = BASS[part][s];
  if (b !== '.') v.tone({ type: 'pulse', f: D2 * 2 ** ((chord + (b === '7' ? 7 : b === '8' ? 12 : 0)) / 12), d: part === 2 ? 0.5 : 0.17, v: 0.3, lp: [1300, 380], at });

  // A quiet broken chord fills the gaps between bass and lead.
  const triad = [0, MINOR.includes(chord) ? 3 : 4, 7, 12];
  if (part === 2 || s % 2) v.tone({ type: 'pulse', f: D2 * 4 * 2 ** ((chord + triad[(s + (s >> 2)) % 4]) / 12), d: 0.09, v: part === 2 ? 0.12 : 0.06, lp: 2600, at });

  const line = LEAD[bar];
  const c = line[s];
  if (c && c !== '.' && c !== '-') {
    let len = 1;
    while (line[s + len] === '-') len++;
    const f = D2 * 4 * 2 ** ((c.charCodeAt(0) - 97) / 12);
    const d = len * SIXTEENTH * 1.5 + 0.08;
    v.tone({ type: 'pulse', f, d, v: 0.15, lp: 3400, at });
    v.tone({ type: 'pulse', f: f * 1.006, d, v: 0.07, lp: 3400, at: at + 0.012 });
  }
}

export class Music {
  playing = false;
  private n = 0;
  private next = 0;

  constructor(private readonly k: Kit) { k.tune.gain.value = MUSIC; }

  /** Goes on from the start of the bar where it stopped. */
  play() {
    if (this.playing) return;
    this.playing = true;
    this.n -= this.n % 16;
    this.next = this.k.ctx.currentTime + 0.06;
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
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
      playSixteenth(this.k, this.n, this.next - now, hot);
      this.n = (this.n + 1) % STEPS;
      this.next += SIXTEENTH;
    }
  }

  /** Steps back for `hold` seconds so a big moment has the room. */
  duck(to: number, hold: number) {
    const g = this.k.tune.gain;
    const t = this.k.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(to * MUSIC, t, 0.04);
    g.setTargetAtTime(MUSIC, t + hold, 0.35);
  }
}
/** How loud the track is under the effects. */
export const MUSIC = 0.17;
