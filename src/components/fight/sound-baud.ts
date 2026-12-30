// Baud: the telephone exchange. Two notes at a time, a dial that runs back, a line that hums, and tones that scream when
// she lets them. All of it made up: no real number, no real machine's greeting.

import type { Voice } from './sound-kit';
import { off, tuned, type Instrument } from './sound-tools';

/** Two pure notes that belong to nobody's keypad. */
function pair(v: Voice, f: number, d: number, loud: number, at = 0) {
  v.tone({ f, d, v: loud, at });
  v.tone({ f: f * 1.374, d, v: loud * 0.8, at });
}
/** The dial runs back: a few pulses, evenly. */
const dial = (v: Voice, n: number, at: number, loud: number, gap = 0.042) => {
  for (let i = 0; i < n; i++) v.noise({ f: 1900, q: 5, d: 0.016, v: loud, at: at + i * gap });
};
/** A machine that talks to another one: `path` in steps, bent hard. */
const screech = (v: Voice, path: number[], d: number, loud: number, at = 0, a = 0.01) =>
  v.tone({ f: path, steps: true, d, a, v: loud, fm: [0.37, 0.7], lp: 5600, at });
/** The cable cracks like a whip. */
function whip(v: Voice, at: number, loud: number) {
  v.noise({ f: [500, 6800], q: 2.6, d: 0.12, a: 0.1, v: loud * 0.7, at });
  v.noise({ pass: 'highpass', f: 3600, d: 0.03, v: loud, at: at + 0.11 });
}

export const baud: Instrument = {
  call: [9, 5, 0, 5, 12],
  beat: [0, 0.16, 0.32, 0.48, 0.64],
  air: { p: 0.85, q: 2.6 },
  boom: { low: 1.2, bright: 0.55 },
  note(v, s, at, d, loud) { pair(v, tuned(v, s + 12), d, loud * 0.24, at); },
  stuff(v, at, d, loud, lift) {
    const path = [620, 1180, 840, 1650, 1240, 2300];
    screech(v, lift > 0 ? path : [...path].reverse(), d, loud * 0.14, at, lift > 0 ? d * 0.7 : 0.005);
    v.noise({ f: lift > 0 ? [900, 2300] : [2300, 900], q: 3, d, a: lift > 0 ? d * 0.7 : 0.005, v: loud * 0.22, at });
  },
  click(v, at, loud) { dial(v, 2, at, loud * 0.9, 0.03); },
  charge: { tone: { f: 220, v: 0.16, chop: 12 }, also: { times: 1.374, v: 0.1, chop: 8 }, hiss: { f: 1800, q: 5, v: 0.1, chop: 24 }, lp: [1200, 5000], climb: 1.2 },
  fly: { tone: { f: 175, v: 0.042, chop: 6 }, also: { times: 1.374, v: 0.024 }, hiss: { f: 700, q: 1, v: 0.036 }, lp: [700, 1200], climb: 0.25 },
  form: { tone: { f: 220, v: 0.041, chop: 3 }, also: { times: 1.374, v: 0.03, chop: 5 }, lp: [900, 2400], climb: 0 },
  // Carrier Tone: one pure note, and a second one so close that it beats against it.
  beam: { tone: { f: 587.3, v: 0.12 }, also: { times: 1.013, v: 0.11 }, hiss: { f: 1200, q: 9, v: 0.12, chop: 16 }, lp: [3000, 6000], climb: 0.1 },
  // Handshake: a screech you can see.
  shot(v, n) {
    const p = off(1) * (1 + n * 0.12);
    pair(v, 520 * p, 0.09, 0.2);
    screech(v, [900 * p, 1500 * p, 1100 * p, 1900 * p, 1350 * p, 2200 * p, 1600 * p], 0.36, 0.26, 0.07);
    v.noise({ f: [1300, 2100], q: 4, d: 0.34, a: 0.04, v: 0.3, chop: 34, at: 0.08 });
  },
  // Party Line: the dial, and the cable runs off along the floor.
  special(v) {
    dial(v, 5, 0, 0.36, 0.034);
    v.noise({ f: [380, 900, 1600], q: 3, d: 0.42, a: 0.1, v: 0.4, chop: 22, at: 0.08 });
    v.tone({ type: 'triangle', f: [110, 196, 165], d: 0.44, a: 0.08, v: 0.32, chop: 11, at: 0.08 });
  },
  ray(v) {
    dial(v, 3, 0, 0.3, 0.03);
    v.tone({ f: [220, 587], d: 0.34, a: 0.06, v: 0.34 });
    v.tone({ f: [2349, 1175], d: 0.24, v: 0.14 });
  },
  flash(v, time, big) {
    // She rings through: two bursts of an old bell, then the line opens.
    for (const at of big ? [0, 0.28, 0.56] : [0, 0.45]) {
      const d = time * (big ? 0.2 : 0.32);
      v.tone({ type: 'triangle', f: tuned(v, 24), d, v: 0.15, chop: 22, at: at * time });
      v.tone({ type: 'triangle', f: tuned(v, 28), d, v: 0.13, chop: 22, at: at * time + 0.02 });
    }
    v.tone({ f: [tuned(v, 0), tuned(v, 12)], d: time, a: time * 0.9, v: 0.2 });
    if (big) screech(v, [700, 1000, 850, 1400, 1100, 1900, 1500, 2500], time * 0.9, 0.12, 0, time * 0.8);
  },
  go(v, big) {
    // The handset comes down: a crack, the bell inside it, and nobody on the line.
    v.noise({ f: [1700, 500], q: 1.2, d: 0.07, v: 0.6 });
    v.tone({ type: 'triangle', f: tuned(v, 19), d: 0.8, v: 0.22, fm: [2.76, 0.5], at: 0.02 });
    pair(v, tuned(v, 5), 0.3, 0.16, 0.14);
    if (big) {
      whip(v, 0.1, 0.4);
      screech(v, [2600, 900, 2100, 700, 1700, 560, 1300, 420], 1.1, 0.24, 0.05);
    } else [0.34, 0.54].forEach((at) => pair(v, tuned(v, 5), 0.12, 0.13, at));
  },
  gather(v, from, to) {
    const d = to - from;
    [0, 0.24, 0.45, 0.63, 0.78, 0.9].forEach((s, i) => pair(v, tuned(v, 12 + i * 2), d * 0.1, 0.1 + i * 0.015, from + d * s));
    screech(v, [400, 640, 520, 900, 760, 1300, 1080, 1900], d, 0.17, from, d * 0.9);
  },
  open(v) {
    // The whole band is hers: tones that fan out upwards and stay.
    [0, 5, 12, 17, 24].forEach((s, i) => v.tone({ f: [tuned(v, 0), tuned(v, s), tuned(v, s)], d: 1.3 - i * 0.08, v: 0.15, at: 0.01 }));
    screech(v, [1500, 2500, 1900, 3100, 2300, 1700], 0.4, 0.2);
    whip(v, 0.02, 0.3);
  },
};
