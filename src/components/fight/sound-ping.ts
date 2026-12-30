// Ping: sonar and small jets. High, clean notes that come back a moment later, and a puff behind each step.

import type { Voice } from './sound-kit';
import { off, tuned, type Instrument } from './sound-tools';

/** A ping and its echo. */
function blip(v: Voice, f: number, d: number, loud: number, at = 0) {
  v.tone({ f: [f * 1.015, f], d, v: loud, at });
  v.tone({ f, d: d * 0.8, v: loud * 0.34, at: at + 0.11 });
}
const jet = (v: Voice, at: number, d: number, loud: number, lift: 1 | -1) =>
  v.noise({ f: lift > 0 ? [500, 1500, 3200] : [3000, 1200, 500], q: 0.8, d, a: d * 0.15, v: loud, chop: 32, at });

export const ping: Instrument = {
  call: [12, 19, 16, 24],
  beat: [0, 0.1, 0.2, 0.42],
  air: { p: 1.45, q: 1.1 },
  boom: { low: 1.5, bright: 1.2 },
  note(v, s, at, d, loud) { blip(v, tuned(v, s + 24), d * 1.2, loud * 0.3, at); },
  stuff(v, at, d, loud, lift) {
    jet(v, at, d, loud * 0.4, lift);
    v.tone({ type: 'triangle', f: lift > 0 ? [330, 880] : [880, 330], d, a: d * 0.3, v: loud * 0.09, at });
  },
  click(v, at, loud) { v.tone({ f: [2350, 1900], d: 0.05, v: loud * 0.7, at }); },
  charge: { tone: { f: 440, v: 0.11, chop: 5 }, also: { type: 'triangle', times: 0.25, v: 0.14, chop: 32 }, hiss: { f: 1600, q: 0.8, v: 0.1, chop: 32 }, lp: [1600, 6000], climb: 1 },
  fly: { tone: { type: 'triangle', f: 98, v: 0.07, chop: 34 }, hiss: { f: 1900, q: 0.7, v: 0.1, chop: 34 }, lp: [500, 1200], climb: 0.6 },
  form: { tone: { f: 880, v: 0.016, chop: 2 }, also: { type: 'triangle', times: 0.125, v: 0.08, chop: 32 }, hiss: { f: 2200, q: 0.8, v: 0.025, chop: 32 }, lp: [900, 2000], climb: 0 },
  // Uplink: thin and very fast.
  beam: { tone: { f: 1174.7, v: 0.208, chop: 42 }, also: { times: 2.002, v: 0.096, chop: 56 }, hiss: { f: 5200, q: 2, v: 0.32 }, lp: [6000, 9000], climb: 0.3 },
  // Echo Request: out it goes, spinning.
  shot(v) {
    const p = off(1, 0.02);
    blip(v, tuned(v, 31) * p, 0.3, 0.26);
    v.noise({ f: [900, 2400], q: 2, d: 0.34, v: 0.32, chop: 17 });
    v.tone({ type: 'triangle', f: [300 * p, 520 * p], d: 0.12, v: 0.3 });
  },
  // Traceroute: three legs, each higher.
  special(v) {
    [0, 0.13, 0.26].forEach((at, i) => { jet(v, at, 0.14, 0.4, 1); blip(v, tuned(v, 24 + i * 5), 0.16, 0.2, at); });
  },
  ray(v) {
    v.tone({ f: [3520, 1175], d: 0.18, v: 0.28 });
    v.noise({ pass: 'highpass', f: [7000, 4200], d: 0.22, v: 0.3 });
    v.tone({ f: [520, 130], d: 0.12, v: 0.36 });
  },
  flash(v, time, big) {
    // The search closes in: each ping sooner after the last.
    const n = big ? 8 : 5;
    for (let i = 0; i < n; i++) v.tone({ f: tuned(v, 31 + (big ? i : 0)), d: 0.22, v: 0.17, at: time * 0.94 * (1 - (1 - i / n) ** 1.8) });
    v.noise({ f: [700, 3600], q: 0.8, d: time, a: time * 0.9, v: 0.26, chop: 32 });
    if (big) v.tone({ type: 'triangle', f: [110, 440], d: time, a: time * 0.9, v: 0.2, chop: 32 });
  },
  go(v, big) {
    [24, 28, 31, 36].forEach((s, i) => blip(v, tuned(v, s), 0.3, 0.16, i * 0.035));
    jet(v, 0, big ? 0.9 : 0.4, 0.46, big ? -1 : 1);
    if (big) {
      // Down from orbit: long, whistling, and the ground.
      v.tone({ f: [2600, 300], d: 0.7, v: 0.2 });
      v.tone({ f: [130, 32], d: 0.8, v: 0.5, at: 0.05 });
    }
  },
  gather(v, from, to) {
    const d = to - from;
    [0, 0.3, 0.54, 0.73, 0.88].forEach((s, i) => blip(v, tuned(v, 24 + [0, 4, 7, 11, 14][i]), 0.16, 0.12 + i * 0.02, from + d * s));
    v.noise({ f: [400, 2800], q: 0.9, d, a: d * 0.9, v: 0.34, chop: 32, at: from });
  },
  open(v) {
    // The wings snap out, four panels, and both jets light.
    [0, 0.05, 0.1, 0.15].forEach((at, i) => { v.noise({ f: 2800, q: 3, d: 0.025, v: 0.4, at }); blip(v, tuned(v, 24 + [0, 4, 7, 12][i]), 0.8, 0.16, at); });
    v.noise({ f: [600, 3400, 1500], q: 0.7, d: 1.2, v: 0.4, chop: 34, at: 0.08 });
    v.tone({ type: 'triangle', f: [98, 196, 147], d: 1.1, v: 0.24, chop: 34, at: 0.08 });
  },
};
