// Shots that deserve a sound of their own, by name. The rest get theirs from what they are (sound-shots.ts).

import type { ShotKind } from '@/lib/games/fight';
import type { Voice } from './sound-kit';
import { crumbs, metal, off, thump, tuned } from './sound-tools';

export const OWN: Partial<Record<ShotKind, (v: Voice, n: number) => void>> = {
  // Ground Fault: current comes out of the floor.
  'adam:eruption': (v) => {
    v.noise({ pass: 'lowpass', f: [400, 5200, 500], d: 0.75, a: 0.05, v: 0.55 });
    v.tone({ type: 'sawtooth', f: [64, 210, 80], d: 0.75, a: 0.04, v: 0.36, lp: 2600, chop: 33 });
    v.noise({ pass: 'highpass', f: 5200, d: 0.5, v: 0.17 });
  },
  // Mains Voltage finds its way along the traces.
  'adam:fuse': (v) => {
    v.noise({ pass: 'highpass', f: [1800, 6400], d: 0.45, v: 0.4, chop: 60 });
    v.tone({ type: 'sawtooth', f: [220, 1300], d: 0.45, a: 0.3, v: 0.24, lp: 4200, chop: 50 });
    thump(v, 130, 45, 0.3, 0.5);
  },
  // What Reflow leaves on the floor: it spits a little and is gone.
  'adam:pool': (v) => {
    v.noise({ pass: 'lowpass', f: [2200, 600], d: 0.2, v: 0.3 });
    v.noise({ pass: 'highpass', f: [4200, 6800], d: 0.5, a: 0.2, v: 0.14, chop: 19 });
  },
  // Site Takedown: one very large arrow.
  'spider:mark': (v) => {
    v.noise({ f: 2600, q: 2, d: 0.03, v: 0.7 });
    v.tone({ type: 'pulse', f: [tuned(v, 12), tuned(v, 31)], d: 0.34, a: 0.2, v: 0.3, lp: 5200 });
    v.tone({ type: 'triangle', f: [240, 1100], d: 0.34, a: 0.2, v: 0.4 });
  },
  // A cord pulled tight.
  'spider:thread': (v) => {
    const p = off(1);
    v.tone({ type: 'sawtooth', f: [310 * p, 930 * p], d: 0.26, v: 0.24, lp: 3200 });
    v.tone({ type: 'triangle', f: 1240 * p, d: 0.3, v: 0.2, at: 0.05, chop: 27 });
    v.noise({ f: [1600, 5200], d: 0.16, v: 0.34 });
  },
  // Hard Reset: the whole supply rail at once.
  'watchdog:reset': (v) => {
    v.tone({ type: 'sawtooth', f: [74, 98, 92], d: 0.9, a: 0.05, v: 0.42, lp: [500, 2600, 900], chop: 30 });
    v.tone({ type: 'square', f: tuned(v, 0), d: 0.9, a: 0.05, v: 0.2, lp: 1800 });
    v.noise({ f: [600, 2400, 900], d: 0.9, a: 0.05, v: 0.44, q: 0.5 });
    v.tone({ f: [98, 40], d: 1, v: 0.3 });
  },
  // A bear trap: the spring is set, notch by notch.
  'watchdog:post': (v) => {
    [0, 0.07, 0.14].forEach((at, i) => v.tone({ type: 'triangle', f: 760 + i * 140, d: 0.06, v: 0.26, fm: [2.7, 0.8], at }));
    thump(v, 150, 70, 0.12, 0.4);
    v.tone({ type: 'triangle', f: 1240, d: 0.3, v: 0.12, fm: [1.41, 0.5], at: 0.32 });
  },
  // Long Distance: the cable to the other end of the stage and back.
  'baud:line': (v) => {
    v.noise({ f: [420, 5200, 900], q: 2.4, d: 0.3, a: 0.13, v: 0.8 });
    v.noise({ pass: 'highpass', f: 3400, d: 0.04, v: 0.5, at: 0.11 });
    v.tone({ type: 'triangle', f: [150, 620, 210], d: 0.3, v: 0.3 });
  },
  // Call Waiting: a receiver put down on the floor. Then it rings.
  'baud:waiting': (v) => {
    v.noise({ f: 1300, q: 2, d: 0.03, v: 0.5 });
    v.tone({ type: 'triangle', f: 480, d: 0.08, v: 0.3, fm: [2.3, 0.6] });
    [0.3, 0.6].forEach((at) => v.tone({ f: tuned(v, 17), d: 0.16, v: 0.08, at }));
  },
  'baud:rings': (v) => {
    v.tone({ type: 'triangle', f: tuned(v, 24), d: 0.6, v: 0.32, chop: 22 });
    v.tone({ type: 'triangle', f: tuned(v, 28), d: 0.6, v: 0.26, chop: 22 });
    thump(v, 190, 60, 0.2, 0.5);
  },
  // Hang Up: something the size of a car, on its way down.
  'baud:hangup': (v) => {
    v.tone({ f: [980, 130], d: 0.55, v: 0.26 });
    v.noise({ pass: 'lowpass', f: [400, 1900], d: 0.5, a: 0.42, v: 0.5 });
  },
  // A brick lands and breaks; the embers lie there.
  'firewall:embers': (v) => {
    v.noise({ f: 900, q: 1.4, d: 0.07, v: 0.7 });
    crumbs(v, 4, 1500, 0.24, 0.3);
    v.noise({ pass: 'lowpass', f: [1500, 500], d: 0.8, a: 0.05, v: 0.2, chop: 13 });
  },
  // Blocklist: one course of bricks, up.
  'firewall:course': (v) => {
    v.noise({ f: [190, 330], q: 2, d: 0.2, a: 0.12, v: 0.8, chop: 24 });
    thump(v, off(125), 52, 0.18, 0.55, 0.13);
    v.noise({ f: off(1000), q: 2, d: 0.04, v: 0.55, at: 0.13 });
  },
  // Deny All: two walls grind towards each other, and meet.
  'firewall:gate': (v) => {
    v.noise({ f: [140, 210, 330], q: 1.6, d: 1, a: 0.3, v: 0.95, chop: 22 });
    v.tone({ type: 'sawtooth', f: [39, 52], d: 1, a: 0.4, v: 0.36, lp: 500, chop: 22 });
    metal(v, 131, 0.4, 0.2);
  },
  'firewall:crush': (v) => {
    thump(v, 150, 29, 0.8, 0.95);
    v.tone({ type: 'triangle', f: 98, d: 0.8, v: 0.4, fm: [2.31, 1.7] });
    v.noise({ pass: 'lowpass', f: [6000, 300], d: 0.6, v: 0.7 });
    crumbs(v, 6, 1200, 0.6, 0.4, 0.08);
  },
  // Total Lockdown: four bars fall, one after the other, all round him.
  'firewall:cage': (v) => {
    [0, 0.06, 0.12, 0.18].forEach((at, i) => v.tone({ type: 'triangle', f: 165 - i * 14, d: 0.4, v: 0.32, fm: [2.31, 1.5], at }));
    thump(v, 130, 40, 0.4, 0.6, 0.18);
  },

  // Double Free: the second one hangs there already.
  'null:free': (v) => {
    [0, 0.09].forEach((at) => v.tone({ type: 'square', f: [466, 233, 440], steps: true, d: 0.07, v: 0.18, lp: 3200, at }));
    v.noise({ f: [600, 900, 1500, 2600], q: 4, steps: true, d: 0.36, a: 0.3, v: 0.4 });
  },
  // Fork Bomb: one, two, more.
  'null:fork': (v) => fork(v, 1),
  'null:fork2': (v) => fork(v, 2),
  'null:fork3': (v) => fork(v, 4),

  // Time to Live: three, two, one.
  'ping:ttl': (v) => [0, 0.12, 0.24].forEach((at, i) => v.tone({ f: tuned(v, 31 - i * 2), d: 0.08, v: 0.26, at })),
  'ping:zero': (v) => {
    v.tone({ f: [tuned(v, 24), tuned(v, 43)], d: 0.2, v: 0.26 });
    thump(v, 200, 60, 0.24, 0.6);
    v.noise({ f: [900, 3800], q: 0.8, d: 0.26, v: 0.5, chop: 32 });
  },
  // Packet Burst: each a little higher, and the parcel after them.
  'ping:packet': (v, n) => {
    v.tone({ f: tuned(v, 24 + (n % 6) * 2), d: 0.07, v: 0.24 });
    v.noise({ f: [1400, 3000], q: 1.2, d: 0.09, v: 0.3 });
  },
  'ping:parcel': (v) => {
    v.tone({ type: 'triangle', f: [180, 420, 260], d: 0.24, v: 0.44 });
    v.noise({ f: [700, 2600], q: 0.8, d: 0.3, v: 0.5, chop: 32 });
  },
  // Ping Flood: after the packets, the crate they came in.
  'ping:crate': (v) => {
    v.tone({ f: [1900, 240], d: 0.55, v: 0.2 });
    v.noise({ pass: 'lowpass', f: [500, 2200], d: 0.5, a: 0.42, v: 0.5 });
  },
  // Low Orbit: a mark round him, found; then all the light that is up there.
  'ping:lock': (v) => [0, 0.06, 0.12].forEach((at) => v.tone({ f: tuned(v, 36), d: 0.05, v: 0.24, at })),
  'ping:orbit': (v) => {
    v.tone({ f: [3100, 520], d: 0.2, v: 0.24 });
    v.tone({ f: tuned(v, 19), d: 0.95, a: 0.08, v: 0.26, chop: 42 });
    v.noise({ f: [5200, 2600], q: 0.7, d: 0.95, a: 0.06, v: 0.44 });
    v.tone({ f: [96, 60], d: 0.95, a: 0.05, v: 0.46, chop: 21 });
  },

  // Midnight: somebody turns off the light. Year 2038: the counter jumps to its other end.
  'cron:dark': (v) => {
    v.tone({ type: 'triangle', f: [330, 41], d: 0.6, v: 0.5 });
    v.noise({ pass: 'lowpass', f: [5200, 160], d: 0.5, v: 0.6 });
    v.tone({ f: tuned(v, 12), d: 1.2, v: 0.24, fm: [3.5, 0.9], at: 0.12 });
  },
  'cron:overflow': (v) => {
    for (let i = 0; i < 8; i++) v.noise({ f: 5200 - i * 460, q: 3, d: 0.02, v: 0.8, at: i * 0.028 });
    v.tone({ type: 'triangle', f: [1760, 27], d: 0.8, v: 0.44, fm: [1.5, 0.3], at: 0.1 });
    thump(v, 160, 30, 0.7, 0.8, 0.2);
  },
};

/** The same small pop, more and more often, and never quite in time. */
function fork(v: Voice, n: number) {
  for (let i = 0; i < n * 2; i++) {
    const at = i * (0.09 / n) * off(1, 0.3);
    v.tone({ type: 'square', f: [off(520, 0.3), 180], d: 0.05, v: 0.24, lp: 3000, at });
  }
  thump(v, 180, 60, 0.12 + n * 0.03, 0.3 + n * 0.07);
}
