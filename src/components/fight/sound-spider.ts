// Pixel Spider: thread under tension. Everything he does is plucked, drawn tight or let go.

import type { Voice } from './sound-kit';
import { off, tuned, type Instrument } from './sound-tools';

/** A thread that is plucked: bright for a moment, then only its body; it starts a little sharp. */
function pluck(v: Voice, f: number, d: number, loud: number, at = 0) {
  v.tone({ type: 'triangle', f: [f * 1.03, f, f], d, v: loud, at });
  v.tone({ type: 'pulse', f: f * 2.003, d: d * 0.6, v: loud * 0.42, lp: [7000, 900, 500], at });
  v.noise({ f: f * 4, q: 3, d: 0.012, v: loud * 0.6, at });
}
/** A thread drawn tight. */
function pull(v: Voice, from: number, to: number, d: number, loud: number, at = 0) {
  v.tone({ type: 'sawtooth', f: [from, to], d, a: d * 0.7, v: loud, lp: [900, 4200], at });
  v.noise({ f: [from * 4, to * 4], q: 7, d, a: d * 0.7, v: loud * 1.5, at });
}

export const spider: Instrument = {
  call: [12, 15, 19, 24, 22],
  beat: [0, 0.07, 0.14, 0.21, 0.38],
  air: { p: 1.3, q: 1.8 },
  boom: { low: 1.35, bright: 0.8 },
  note(v, s, at, d, loud) { pluck(v, tuned(v, s + 12), d, loud * 0.42, at); },
  stuff(v, at, d, loud, lift) { lift > 0 ? pull(v, 320, 980, d, loud * 0.16, at) : pull(v, 900, 260, d, loud * 0.13, at); },
  click(v, at, loud) { pluck(v, off(1500, 0.1), 0.06, loud * 0.5, at); },
  charge: { tone: { type: 'triangle', f: 146.8, v: 0.15, chop: 31 }, also: { type: 'pulse', times: 1.5, v: 0.05, chop: 23 }, hiss: { f: 3400, q: 8, v: 0.12 }, lp: [900, 3600], climb: 1.4 },
  fly: { tone: { type: 'triangle', f: 293.7, v: 0.044, chop: 13 }, hiss: { f: 1500, q: 1.6, v: 0.112 }, lp: [900, 1800], climb: 0.4 },
  form: { tone: { type: 'triangle', f: 293.7, v: 0.049, chop: 6 }, also: { type: 'triangle', times: 1.498, v: 0.035, chop: 4.3 }, lp: [700, 2400], climb: 0 },
  // Thread Pool: many threads, each trembling at its own speed.
  beam: { tone: { type: 'triangle', f: 293.7, v: 0.26, chop: 36 }, also: { type: 'sawtooth', times: 1.503, v: 0.12, chop: 29 }, hiss: { f: 4200, q: 4, v: 0.2, chop: 22 }, lp: [2000, 5000], climb: 0.25 },
  // Sticky Packet: two bytes and a pop.
  shot(v) {
    const p = off(1);
    v.tone({ type: 'pulse', f: 740 * p, d: 0.06, v: 0.24 });
    v.tone({ type: 'pulse', f: 1108 * p, d: 0.08, v: 0.24, at: 0.045 });
    pluck(v, 330 * p, 0.2, 0.36);
  },
  // Trip Wire: unrolled along the floor, then tied off with a twang.
  special(v) {
    pull(v, 240, 720, 0.2, 0.2);
    pluck(v, tuned(v, 7), 0.5, 0.4, 0.2);
    v.tone({ type: 'triangle', f: tuned(v, 19), d: 0.4, v: 0.13, chop: 26, at: 0.2 });
  },
  ray(v) {
    [0, 5, 7, 12, 17].forEach((s, i) => pluck(v, tuned(v, s + 12), 0.24, 0.24, i * 0.026));
  },
  flash(v, time, big) {
    // One thread after another across the picture, faster and faster.
    const n = big ? 9 : 6;
    for (let i = 0; i < n; i++) pluck(v, tuned(v, 12 + [0, 3, 7, 10, 12, 15, 19, 22, 24][i]), 0.3, 0.2, time * 0.92 * (1 - (1 - i / n) ** 1.7));
    if (big) pull(v, 180, 1400, time * 0.95, 0.16);
  },
  go(v, big) {
    v.tone({ type: 'triangle', f: [700, 2100], d: 0.22, v: 0.3 });
    [0, 7, 12].forEach((s, i) => pluck(v, tuned(v, s), big ? 1.2 : 0.6, 0.34, i * 0.02));
    if (big) for (let i = 0; i < 5; i++) pull(v, 500 + i * 160, 1800 + i * 300, 0.12, 0.13, 0.12 + i * 0.07); // it is all wrapped up
  },
  gather(v, from, to) {
    const d = to - from;
    [0, 0.25, 0.45, 0.62, 0.76, 0.88].forEach((s, i) => pluck(v, tuned(v, 7 + i * 3), 0.18, 0.12 + i * 0.03, from + d * s));
    pull(v, 220, 1300, d, 0.14, from);
  },
  open(v) {
    // Every thread at once, as one wide chord.
    [0, 7, 12, 14, 19, 24].forEach((s, i) => pluck(v, tuned(v, s), 1.4 - i * 0.12, 0.26, 0.01 + i * 0.022));
    v.tone({ type: 'triangle', f: tuned(v, 31), d: 0.9, v: 0.09, chop: 9, at: 0.12 });
  },
};
