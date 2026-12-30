// Cron: a clock with a sword's edge. Ticks, small bells, and steel that is drawn slowly and lands on the hour.

import type { Voice } from './sound-kit';
import { off, tuned, type Instrument } from './sound-tools';

/** Tick is higher than tock. */
function tick(v: Voice, at: number, loud: number, tock = false) {
  v.noise({ f: tock ? 3400 : 5200, q: 3, d: 0.016, v: loud * 1.8, at });
  v.tone({ type: 'triangle', f: tock ? 1560 : 2090, d: 0.024, v: loud * 0.4, at });
}
/** A bell in a clock tower, far smaller. */
function chime(v: Voice, f: number, d: number, loud: number, at = 0) {
  v.tone({ f, d, v: loud, fm: [3.5, 0.9], at });
  v.tone({ f: f * 2.4, d: d * 0.35, v: loud * 0.3, at });
}
/** Steel out of its sheath, or through the air. */
function blade(v: Voice, at: number, d: number, loud: number, up = true) {
  const path = up ? [2300, 4200, 7400] : [7400, 3800, 2100];
  v.noise({ f: path, q: 6, d, a: d * 0.35, v: loud * 3.2, at });
  v.tone({ type: 'triangle', f: up ? [2637, 2794] : [2794, 2349], d: d * 1.4, a: d * 0.3, v: loud * 0.3, fm: [1.73, 0.3], at });
}

export const cron: Instrument = {
  call: [7, 3, 5, -2, 0],
  beat: [0, 0.18, 0.36, 0.54, 0.84],
  air: { p: 1.75, q: 3.4 },
  boom: { low: 0.92, bright: 0.7 },
  note(v, s, at, d, loud) { chime(v, tuned(v, s + 24), d * 1.6, loud * 0.28, at); },
  stuff(v, at, d, loud, lift) { blade(v, at, d, loud * 0.26, lift > 0); },
  click: tick,
  charge: { tone: { type: 'triangle', f: 73.4, v: 0.2, chop: 8 }, also: { type: 'triangle', times: 6, v: 0.05, chop: 16, fm: [1.5, 0.5] }, hiss: { f: 5200, q: 6, v: 0.13, chop: 8 }, lp: [600, 3000], climb: 1 },
  fly: { tone: { type: 'triangle', f: 87.3, v: 0.05, chop: 10 }, hiss: { f: 3600, q: 5, v: 0.08, chop: 10 }, lp: [400, 900], climb: 0.2 },
  form: { tone: { type: 'triangle', f: 73.4, v: 0.06, chop: 4 }, also: { times: 8, v: 0.012, chop: 2, fm: [1.5, 0.4] }, hiss: { f: 5200, q: 8, v: 0.05, chop: 4 }, lp: [500, 1400], climb: 0 },
  // Time Slice: one stroke a tick, held in the air.
  beam: { tone: { type: 'triangle', f: 392, v: 0.16, chop: 12, fm: [1.73, 0.5] }, also: { type: 'sawtooth', times: 0.25, v: 0.24, chop: 12 }, hiss: { f: 5600, q: 5, v: 0.36, chop: 12 }, lp: [1400, 3800], climb: 0.2 },
  // Tick: the second hand leaves, turning.
  shot(v) {
    tick(v, 0, 0.5);
    blade(v, 0.01, 0.2, 0.3);
    v.tone({ type: 'triangle', f: [420, 880], d: 0.16, v: 0.3 });
    for (let i = 0; i < 4; i++) v.noise({ f: off(4200, 0.05), q: 3, d: 0.035, v: 0.7 - i * 0.12, at: 0.06 + i * 0.06 });
  },
  // Scheduled Task: he makes an appointment. Tick, tock, and a note that waits.
  special(v) {
    [0, 0.14, 0.28, 0.42].forEach((at, i) => tick(v, at, 0.4, i % 2 === 1));
    chime(v, tuned(v, 19), 0.7, 0.2);
    v.tone({ f: tuned(v, 7), d: 0.5, a: 0.4, v: 0.18, at: 0.1 });
  },
  ray(v) {
    blade(v, 0, 0.26, 0.34);
    blade(v, 0.08, 0.22, 0.28, false);
    chime(v, tuned(v, 12), 0.5, 0.24);
  },
  flash(v, time, big) {
    // It strikes, and between the strokes it ticks.
    const n = big ? 6 : 4;
    for (let i = 0; i < n * 2; i++) tick(v, (time * 0.94 * i) / (n * 2), 0.24, i % 2 === 1);
    for (let i = 0; i < n; i++) chime(v, tuned(v, big ? 0 : 7), 0.5, 0.18 + i * 0.015, (time * 0.94 * i) / n);
    blade(v, time * 0.55, time * 0.42, 0.28);
  },
  go(v, big) {
    blade(v, 0, 0.3, 0.42, false);
    chime(v, tuned(v, 0), 1.2, 0.36);
    tick(v, 0, 0.5);
    if (!big) return;
    // The counter runs over: it ticks backwards into nothing.
    for (let i = 0; i < 9; i++) tick(v, 0.16 + i * 0.05 + i * i * 0.005, 0.4 - i * 0.03, i % 2 === 0);
    v.tone({ type: 'triangle', f: [tuned(v, 12), tuned(v, -24)], d: 1.2, v: 0.3, fm: [1.5, 0.3], at: 0.12 });
    chime(v, tuned(v, 1), 1.4, 0.26, 0.2);
  },
  gather(v, from, to) {
    // A clock that is wound: faster and faster.
    const d = to - from;
    for (let i = 0; i < 11; i++) tick(v, from + d * (1 - (1 - i / 11) ** 1.6), 0.16 + i * 0.025, i % 2 === 1);
    v.tone({ type: 'triangle', f: [tuned(v, 0), tuned(v, 19)], d, a: d * 0.9, v: 0.2, fm: [1.73, 0.5], at: from });
    blade(v, from + d * 0.5, d * 0.5, 0.24);
  },
  open(v) {
    // It strikes one, and the third blade is out.
    chime(v, tuned(v, 0), 1.8, 0.34);
    chime(v, tuned(v, 7), 1.5, 0.2, 0.04);
    chime(v, tuned(v, 15), 1.2, 0.16, 0.08);
    blade(v, 0.02, 0.4, 0.36);
    for (let i = 0; i < 6; i++) tick(v, 0.3 + i * 0.125, 0.3, i % 2 === 1);
  },
};
