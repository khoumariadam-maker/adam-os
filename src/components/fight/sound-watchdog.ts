// Watchdog: heavy bells and hydraulics. It counts, it hisses, and what it hits rings.

import type { Voice } from './sound-kit';
import { off, thump, tuned, type Instrument } from './sound-tools';

function bell(v: Voice, f: number, d: number, loud: number, at = 0) {
  v.tone({ f, d, v: loud, fm: [1.41, 1.3], at });
  v.tone({ type: 'triangle', f: f * 2.76, d: d * 0.4, v: loud * 0.35, at });
}
/** Pressure let out through a valve. */
const hiss = (v: Voice, at: number, d: number, loud: number, lift: 1 | -1) =>
  v.noise({ pass: 'highpass', f: lift > 0 ? [900, 2600] : [3400, 1100], d, a: lift > 0 ? d * 0.7 : 0.01, v: loud, at });
/** A piston: it goes in, and stops. */
function piston(v: Voice, at: number, loud: number) {
  v.tone({ type: 'square', f: [120, 58], d: 0.07, v: loud, lp: 900, at });
  v.noise({ pass: 'lowpass', f: [1400, 400], d: 0.05, v: loud, at });
}
/** The countdown in its chest. */
const count = (v: Voice, at: number, loud: number, f = 988) => v.tone({ type: 'square', f, d: 0.07, v: loud, lp: 3200, at });

export const watchdog: Instrument = {
  call: [0, 0, 7, -5, 0],
  beat: [0, 0.2, 0.4, 0.6, 0.8],
  air: { p: 0.62, q: 0.9 },
  boom: { low: 0.8, bright: 0.75 },
  note(v, s, at, d, loud) { bell(v, tuned(v, s + 12), d * 1.8, loud * 0.34, at); },
  stuff(v, at, d, loud, lift) {
    hiss(v, at, d, loud * 0.26, lift);
    v.tone({ type: 'sawtooth', f: lift > 0 ? [62, 124] : [124, 55], d, a: d * 0.3, v: loud * 0.2, lp: 700, at });
  },
  click: piston,
  charge: { tone: { type: 'square', f: 55, v: 0.105, chop: 7 }, also: { times: 2, v: 0.075, fm: [1.41, 0.6] }, hiss: { pass: 'highpass', f: 2600, v: 0.053, chop: 3.5 }, lp: [260, 1500], climb: 1 },
  fly: { tone: { type: 'square', f: 49, v: 0.049, chop: 18 }, hiss: { pass: 'highpass', f: 1800, v: 0.025 }, lp: [300, 700], climb: 0.2 },
  form: { tone: { type: 'square', f: 55, v: 0.042, chop: 4 }, hiss: { pass: 'highpass', f: 3000, v: 0.008, chop: 2 }, lp: [240, 700], climb: 0 },
  // Heartbeat: a beam with a pulse in it.
  beam: { tone: { type: 'sawtooth', f: 73.4, v: 0.288, chop: 5.5 }, also: { times: 2, v: 0.158, fm: [1.41, 0.8] }, hiss: { f: 700, q: 0.6, v: 0.115, chop: 5.5 }, lp: [600, 1800], climb: 0.1 },
  // Reset Pulse: a slow bell under water.
  shot(v) {
    const p = off(1);
    bell(v, 147 * p * v.key, 0.75, 0.32);
    v.tone({ type: 'triangle', f: [294 * p, 276 * p], d: 0.5, a: 0.03, v: 0.22, chop: 9 });
    v.noise({ pass: 'lowpass', f: [300, 1200, 300], d: 0.4, a: 0.05, v: 0.3 });
  },
  // Fetch: the chain runs out link by link, and the jaw shuts.
  special(v) {
    for (let i = 0; i < 7; i++) v.tone({ type: 'triangle', f: off(1150, 0.12), d: 0.035, v: 0.2, fm: [2.7, 0.6], at: i * 0.032 });
    hiss(v, 0, 0.24, 0.26, -1);
    piston(v, 0.25, 0.4);
    v.tone({ type: 'triangle', f: 620, d: 0.14, v: 0.2, fm: [1.7, 0.8], at: 0.25 });
  },
  ray(v) {
    bell(v, tuned(v, 0), 0.8, 0.36);
    piston(v, 0, 0.4);
    thump(v, 120, 44, 0.3, 0.4);
  },
  flash(v, time, big) {
    // Three, two, one. For the final it counts from five.
    const n = big ? 5 : 3;
    for (let i = 0; i < n; i++) {
      count(v, (time * 0.92 * i) / n, 0.18, i === n - 1 ? 1319 : 988);
      bell(v, tuned(v, big ? i : 0), 0.4, 0.16, (time * 0.92 * i) / n);
    }
    v.tone({ type: 'sawtooth', f: [49, 98], d: time, a: time * 0.9, v: 0.26, lp: [200, 1300] });
  },
  go(v, big) {
    bell(v, tuned(v, -12), big ? 1.6 : 0.9, 0.42);
    v.tone({ type: 'square', f: 62, d: 0.5, v: 0.24, lp: 900 });
    hiss(v, 0.12, big ? 1 : 0.5, 0.2, -1);
    if (big) [0.18, 0.36].forEach((at, i) => bell(v, tuned(v, -5 - i * 7), 1.1, 0.3, at)); // everything back to zero
  },
  gather(v, from, to) {
    const d = to - from;
    [0, 0.3, 0.56, 0.8].forEach((s, i) => { piston(v, from + d * s, 0.2 + i * 0.05); count(v, from + d * s, 0.09, 700 + i * 90); });
    hiss(v, from, d, 0.26, 1);
  },
  open(v) {
    // The plates fly apart and the steam comes out.
    [0, 0.05, 0.11].forEach((at) => piston(v, at, 0.36));
    bell(v, tuned(v, -12), 1.7, 0.4);
    bell(v, tuned(v, 7), 1.1, 0.2, 0.06);
    hiss(v, 0.05, 1.2, 0.3, -1);
  },
};
