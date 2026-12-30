// Null: data that is no longer there. Nothing slides, everything jumps, and some of it plays twice.

import type { Voice } from './sound-kit';
import { off, tuned, type Instrument } from './sound-tools';

/** A handful of values read from the wrong place. */
const junk = (from: number, to: number, n: number) => Array.from({ length: n }, () => from * (to / from) ** Math.random());
const glitch = (v: Voice, at: number, d: number, loud: number, from = 180, to = 3200) =>
  v.tone({ type: 'square', f: junk(from, to, Math.max(3, Math.round(d * 45))), steps: true, d, v: loud, lp: 4600, at });
/** The same bit of sound, stuck. */
const stuck = (v: Voice, f: number, n: number, gap: number, loud: number, at = 0) => {
  for (let i = 0; i < n; i++) v.tone({ type: 'square', f, d: gap * 0.6, v: loud, lp: 3400, at: at + i * gap });
};

export const nil: Instrument = {
  call: [0, 6, 6, 1, -6],
  beat: [0, 0.09, 0.15, 0.36, 0.42],
  air: { p: 0.9, q: 3.2, steps: true },
  boom: { low: 1.12, bright: 0.6 },
  note(v, s, at, d, loud) {
    const f = tuned(v, s + 12);
    v.tone({ type: 'square', f: [f, f * 2, f, f * 1.06, f, f * 0.5], steps: true, d, v: loud * 0.2, lp: 3000, at });
    v.tone({ type: 'sawtooth', f: f * 0.503, d: d * 0.7, v: loud * 0.16, lp: 1400, chop: 33, at });
  },
  stuff(v, at, d, loud, lift) {
    const path = [500, 900, 700, 1700, 1300, 3100, 2400, 5200];
    v.noise({ f: lift > 0 ? path : [...path].reverse(), q: 4, steps: true, d, a: lift > 0 ? d * 0.7 : 0.003, v: loud * 0.42, at });
    glitch(v, at, d * 0.8, loud * 0.07);
  },
  click(v, at, loud) {
    v.noise({ f: 3400, d: 0.02, v: loud * 0.9, at });
    v.tone({ type: 'square', f: off(233, 0.02), d: 0.03, v: loud * 0.5, lp: 2600, at: at + 0.03 });
  },
  charge: { tone: { type: 'square', f: 77.8, v: 0.1, chop: 21 }, also: { type: 'sawtooth', times: 1.414, v: 0.1, chop: 13 }, hiss: { f: 1200, q: 6, v: 0.14, chop: 29 }, lp: [350, 2400], climb: 1.5 },
  fly: { tone: { type: 'sawtooth', f: 103.8, v: 0.072, chop: 31 }, hiss: { f: 640, q: 3, v: 0.18, chop: 19 }, lp: [500, 1200], climb: -0.3 },
  form: { tone: { type: 'square', f: 77.8, v: 0.035, chop: 15 }, also: { type: 'sawtooth', times: 1.414, v: 0.035, chop: 3 }, lp: [300, 1300], climb: 0 },
  // Stack Trace: line after line after line.
  beam: { tone: { type: 'square', f: 110, v: 0.2, chop: 30, fm: [0.25, 0.9] }, also: { type: 'square', times: 2.83, v: 0.1, chop: 15 }, hiss: { f: 2100, q: 5, v: 0.26, chop: 30 }, lp: [1600, 3600], climb: -0.2 },
  // Dangling Pointer: a click, then something gets away.
  shot(v) {
    const p = off(1);
    v.noise({ f: 3400, d: 0.022, v: 0.4 });
    v.noise({ f: 2600, d: 0.022, v: 0.3, at: 0.07 });
    v.tone({ type: 'triangle', f: [820 * p, 1500 * p, 980 * p], d: 0.3, a: 0.05, v: 0.3, at: 0.05 });
    glitch(v, 0.04, 0.12, 0.08);
  },
  // Use After Free: he steps out of himself; what stays behind stutters.
  special(v) {
    v.tone({ type: 'triangle', f: [1300, 160], d: 0.14, v: 0.32 });
    stuck(v, tuned(v, 1), 5, 0.055, 0.15, 0.06);
    v.noise({ f: [400, 1500, 600, 2600], q: 4, steps: true, d: 0.34, v: 0.3, at: 0.05 });
  },
  ray(v) {
    glitch(v, 0, 0.34, 0.2, 90, 1600);
    stuck(v, 1244, 4, 0.04, 0.12);
    v.noise({ f: [3000, 700, 2200, 500], q: 2, steps: true, d: 0.3, v: 0.42 });
  },
  flash(v, time, big) {
    v.tone({ type: 'sawtooth', f: [233, 247, 220], d: time, v: 0.16, lp: 2400, chop: 17 });
    v.tone({ type: 'square', f: [tuned(v, 0), tuned(v, 6), tuned(v, 1), tuned(v, 7), tuned(v, -6), tuned(v, 13)], steps: true, d: time, v: 0.14, lp: 2600 });
    // It hangs just before the end.
    if (big) stuck(v, tuned(v, -12), 9, time * 0.035, 0.22, time * 0.62);
  },
  go(v, big) {
    [0, 0.05, 0.1, 0.15].forEach((at, i) => v.tone({ type: 'square', f: [1400, 233, 932, 117][i], d: 0.06, v: 0.17, at, lp: 3600 }));
    if (!big) return;
    // Everything that was in memory, out of the door.
    glitch(v, 0.1, 0.9, 0.16, 60, 2600);
    v.noise({ f: junk(300, 5000, 16), q: 2.4, steps: true, d: 1, v: 0.36, at: 0.05 });
    stuck(v, 58, 8, 0.11, 0.24, 0.3);
  },
  gather(v, from, to) {
    const d = to - from;
    [0, 0.34, 0.6, 0.8].forEach((s, i) => glitch(v, from + d * s, d * 0.16, 0.08 + i * 0.03, 120 * (i + 1), 900 * (i + 1)));
    v.noise({ f: [300, 240, 700, 520, 1500, 1100, 3300, 2600, 6000], q: 3, steps: true, d, a: d * 0.9, v: 0.36, at: from });
  },
  open(v) {
    // The hood falls away: a hole in the sound, then all of it at once and wrong.
    glitch(v, 0, 0.5, 0.18, 80, 1800);
    [0, 6, 13, 18].forEach((s, i) => v.tone({ type: 'square', f: [tuned(v, s), tuned(v, s + 1), tuned(v, s), tuned(v, s - 11)], steps: true, d: 1.2 - i * 0.1, v: 0.11, lp: [4200, 700], chop: 11 + i * 4 }));
    stuck(v, 466, 6, 0.09, 0.08, 0.5);
  },
};
