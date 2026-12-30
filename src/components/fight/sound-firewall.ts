// Firewall: a furnace behind iron doors. Low, slow, and stone on stone.

import type { Voice } from './sound-kit';
import { crumbs, off, thump, tuned, type Instrument } from './sound-tools';

/** Iron: a bent low note with a rattle on top. */
function iron(v: Voice, f: number, d: number, loud: number, at = 0) {
  v.tone({ type: 'triangle', f, d, v: loud, fm: [2.31, 1.7], at });
  v.tone({ type: 'square', f: f * 0.5, d: d * 0.5, v: loud * 0.5, lp: [900, 260], at });
}
/** A door falls shut: the leaf, then the latch. */
function door(v: Voice, at: number, loud: number) {
  iron(v, off(98, 0.05), 0.42, loud, at);
  thump(v, 110, 40, 0.24, loud * 1.2, at);
  v.noise({ f: 1300, q: 4, d: 0.03, v: loud * 0.9, at: at + 0.075 });
}
const fire = (v: Voice, at: number, d: number, loud: number, lift: 1 | -1) => {
  v.noise({ pass: 'lowpass', f: lift > 0 ? [260, 1100] : [1500, 240], q: 0.6, d, a: lift > 0 ? d * 0.6 : 0.02, v: loud, chop: 11, at });
  crumbs(v, 3, 3200, d * 0.8, loud * 0.5, at);
};
/** One heavy stone pushed over another. */
const grind = (v: Voice, at: number, d: number, loud: number) => {
  v.noise({ f: [170, 240, 190], q: 2.4, d, a: d * 0.3, v: loud, chop: 26, at });
  v.tone({ type: 'sawtooth', f: [41, 49, 43], d, a: d * 0.3, v: loud * 0.5, lp: 420, chop: 26, at });
};

export const firewall: Instrument = {
  call: [-12, -5, -12, -4, -12],
  beat: [0, 0.22, 0.44, 0.66, 0.88],
  air: { p: 0.5, q: 0.7 },
  boom: { low: 0.7, bright: 0.9 },
  note(v, s, at, d, loud) { iron(v, tuned(v, s), d * 1.4, loud * 0.42, at); },
  stuff(v, at, d, loud, lift) { fire(v, at, d, loud * 0.6, lift); },
  click(v, at, loud) {
    v.noise({ f: 850, q: 3, d: 0.03, v: loud, at });
    v.tone({ type: 'triangle', f: 330, d: 0.06, v: loud * 0.4, fm: [2.31, 1], at });
  },
  charge: { tone: { type: 'sawtooth', f: 41.2, v: 0.2, chop: 11 }, hiss: { pass: 'lowpass', f: 900, q: 0.6, v: 0.3, chop: 9 }, lp: [240, 1100], climb: 0.8 },
  fly: { tone: { type: 'sawtooth', f: 46.2, v: 0.045 }, hiss: { pass: 'lowpass', f: 700, v: 0.15, chop: 13 }, lp: [200, 500], climb: 0.2 },
  form: { tone: { type: 'sawtooth', f: 41.2, v: 0.07, chop: 7 }, hiss: { pass: 'lowpass', f: 600, v: 0.1, chop: 9 }, lp: [200, 600], climb: 0 },
  // Open Port: the doors stand open and it all comes out.
  beam: { tone: { type: 'sawtooth', f: 55, v: 0.26, chop: 13 }, hiss: { pass: 'lowpass', f: 1500, q: 0.7, v: 0.6, chop: 15 }, lp: [500, 1500], climb: 0.15 },
  // Hot Brick: heaved, more than thrown.
  shot(v) {
    grind(v, 0, 0.12, 0.34);
    v.tone({ f: [190, 90], d: 0.22, v: 0.38, at: 0.03 });
    fire(v, 0.03, 0.34, 0.5, -1);
  },
  // Access Denied: the hand goes up, and a lock turns.
  special(v) {
    v.noise({ f: 900, q: 4, d: 0.04, v: 0.6 });
    iron(v, tuned(v, -5), 0.5, 0.22, 0.05);
    iron(v, tuned(v, -6), 0.5, 0.16, 0.05);
    v.tone({ type: 'square', f: [104, 98], d: 0.26, v: 0.13, lp: 900, at: 0.05 });
  },
  ray(v) {
    [0, 0.06].forEach((at) => iron(v, off(131, 0.06), 0.3, 0.3, at));
    v.noise({ pass: 'lowpass', f: [400, 4200, 900], d: 0.5, a: 0.05, v: 0.66 });
    thump(v, 120, 38, 0.4, 0.5, 0.04);
  },
  flash(v, time, big) {
    // Bolts are drawn, one by one, and the fire behind the door grows.
    const n = big ? 4 : 2;
    for (let i = 0; i < n; i++) v.noise({ f: 700 + i * 120, q: 3, d: 0.05, v: 0.5, at: (time * 0.85 * i) / n });
    grind(v, 0, time * 0.95, 0.5);
    v.noise({ pass: 'lowpass', f: [200, 1900], d: time, a: time * 0.93, v: 0.5, chop: 12 });
    iron(v, tuned(v, -12), time, 0.2);
  },
  go(v, big) {
    // Two walls meet. For the final there is a third, from above.
    door(v, 0, 0.46);
    door(v, 0.07, 0.4);
    crumbs(v, 5, 1100, 0.5, 0.4, 0.1);
    if (!big) return;
    door(v, 0.3, 0.6);
    fire(v, 0.32, 1.1, 0.8, -1);
  },
  gather(v, from, to) {
    const d = to - from;
    grind(v, from, d, 0.4);
    fire(v, from + d * 0.2, d * 0.8, 0.6, 1);
    [0.25, 0.6, 0.85].forEach((s) => iron(v, off(110, 0.08), 0.2, 0.18, from + d * s));
  },
  open(v) {
    // The helmet opens, and every joint of the brick catches.
    door(v, 0, 0.42);
    v.noise({ pass: 'lowpass', f: [700, 4200, 500], d: 1.4, a: 0.05, v: 0.7, chop: 12 });
    [-12, -5, 0].forEach((s) => iron(v, tuned(v, s), 1.3, 0.2, 0.02));
    crumbs(v, 6, 3000, 0.9, 0.3, 0.1);
  },
};
