// Adam: current and relays. A buzz with an edge, arcs that spit, and the click of a contact that closes.

import type { Voice } from './sound-kit';
import { off, thump, tuned, type Instrument } from './sound-tools';

/** An arc: it catches, spits a few times and breaks off. */
function arc(v: Voice, at: number, d: number, loud: number) {
  v.noise({ pass: 'highpass', f: [2800, 6400, 3600], d, v: loud, chop: off(47, 0.3), at });
  v.tone({ type: 'sawtooth', f: [off(1900, 0.2), 700, 1300], d: d * 0.8, v: loud * 0.4, lp: 5200, chop: off(63, 0.3), at });
}
const relay = (v: Voice, at: number, loud: number) => {
  v.noise({ f: 2600, q: 3, d: 0.018, v: loud, at });
  v.noise({ f: 1500, q: 4, d: 0.022, v: loud * 0.6, at: at + 0.021 });
};

export const adam: Instrument = {
  call: [0, 7, 5, 12],
  beat: [0, 0.12, 0.24, 0.36],
  air: { p: 1, q: 1.3 },
  boom: { low: 1, bright: 1.15 },
  note(v, s, at, d, loud) {
    v.tone({ type: 'sawtooth', f: tuned(v, s + 12), d, v: loud * 0.3, lp: [4200, 900], chop: 100, at });
    v.tone({ type: 'square', f: tuned(v, s), d: d * 0.8, v: loud * 0.14, lp: 1600, at });
  },
  stuff(v, at, d, loud, lift) {
    v.noise({ pass: 'highpass', f: lift > 0 ? [2400, 7000] : [7000, 2400], d, a: lift > 0 ? d * 0.8 : 0.004, v: loud * 0.3, chop: 41, at });
    v.tone({ type: 'sawtooth', f: lift > 0 ? [98, 390] : [390, 98], d, a: lift > 0 ? d * 0.8 : 0.004, v: loud * 0.16, lp: 2600, chop: 50, at });
  },
  click: relay,
  charge: { tone: { type: 'sawtooth', f: 73.4, v: 0.13, chop: 14 }, also: { type: 'pulse', times: 2.01, v: 0.08 }, hiss: { f: 2600, q: 2, v: 0.06, chop: 23 }, lp: [400, 2600], climb: 1.6 },
  fly: { tone: { type: 'sawtooth', f: 110, v: 0.05, chop: 25 }, hiss: { f: 900, q: 0.8, v: 0.1 }, lp: [500, 1400], climb: 0.3 },
  form: { tone: { type: 'sawtooth', f: 110, v: 0.05, chop: 10 }, also: { type: 'triangle', times: 2.007, v: 0.03 }, lp: [300, 1200], climb: 0 },
  // Serial Burst: a square wave, on and off, as if it sent something.
  beam: { tone: { type: 'square', f: 146.8, v: 0.2, chop: 19 }, also: { type: 'sawtooth', times: 0.5, v: 0.26, chop: 50 }, hiss: { pass: 'highpass', f: 3800, v: 0.1, chop: 38 }, lp: [1200, 3000], climb: 0.12 },
  // Solder Shot: a hot drop leaves the iron.
  shot(v) {
    const p = off(1);
    v.tone({ type: 'triangle', f: [1150 * p, 300, 420], d: 0.2, v: 0.36 });
    v.noise({ pass: 'highpass', f: [6500, 2600], d: 0.26, v: 0.26 });
    relay(v, 0, 0.24);
  },
  // Flux Trap: it spreads, then it simmers.
  special(v) {
    v.tone({ f: [420, 150, 210], d: 0.24, v: 0.4 });
    v.noise({ pass: 'lowpass', f: [2600, 500], d: 0.3, v: 0.34 });
    v.noise({ pass: 'highpass', f: [4200, 6800], d: 0.6, a: 0.2, v: 0.16, chop: 17, at: 0.1 });
  },
  ray(v) {
    for (let i = 0; i < 4; i++) v.tone({ type: 'square', f: tuned(v, i % 2 ? 24 : 12), d: 0.05, v: 0.2, lp: 4200, at: i * 0.045 });
    arc(v, 0, 0.3, 0.3);
  },
  flash(v, time, big) {
    // Three contacts close, one after the other, each with more behind it.
    [0.08, 0.3, 0.52].forEach((share, i) => {
      relay(v, time * share, 0.4);
      v.tone({ type: 'sawtooth', f: tuned(v, [0, 7, 12][i]), d: time * (1 - share), v: 0.13, lp: [900, 3400], chop: 50, at: time * share });
    });
    if (big) arc(v, time * 0.7, time * 0.28, 0.34);
  },
  go(v, big) {
    v.tone({ type: 'sawtooth', f: [1100, 110], d: big ? 0.9 : 0.5, v: 0.26, lp: 4200, chop: 60 });
    arc(v, 0.02, big ? 0.8 : 0.4, 0.3);
    if (big) v.tone({ type: 'square', f: [55, 49], d: 1.3, v: 0.26, lp: [1800, 240], chop: 50 }); // the mains, all of it
  },
  gather(v, from, to) {
    for (let i = 0; i < 4; i++) arc(v, from + ((to - from) * i) / 4, 0.12 + i * 0.02, 0.12 + i * 0.05);
    v.tone({ type: 'sawtooth', f: [tuned(v, -12), tuned(v, 12)], d: to - from, a: (to - from) * 0.9, v: 0.2, lp: [300, 3400], chop: 25, at: from });
  },
  open(v) {
    // The main switch, and the coils behind his shoulders run up.
    relay(v, 0, 0.6);
    arc(v, 0.02, 0.7, 0.3);
    [0, 7, 12, 19].forEach((s, i) => v.tone({ type: 'sawtooth', f: [tuned(v, s - 5), tuned(v, s), tuned(v, s)], d: 1.2 - i * 0.12, v: 0.12, lp: [5200, 900], chop: 50 }));
    thump(v, 98, 49, 0.9, 0.3, 0.03);
  },
};
