// Watchdog in the air, and everything that leaves it: ring, clamp, pulse, reset.

import type { Book } from './book';
import { p, pa, PALE, WARM } from './poses-watchdog-kit';
import { JAW, JETS, OPEN } from './watchdog-parts';

export const FAR_MOVES: Book['moves'] = {
  airLight: {
    wind: [p({ hip: [-2, 31], lean: 0, twist: 0.4, fh: [10, 58], nh: [-14, 40], nf: [-10, 14], ff: [12, 18] })],
    hit: [p({ hip: [2, 31], lean: 24, twist: -0.3, farOver: true, fh: [38, 28], nh: [-18, 44], nf: [-14, 14], na: -20, ff: [8, 14], look: 'grit', smear: [{ kind: 'arc', at: [4, 42], r: 42, from: 80, to: -18, w: 18, ...PALE }] })],
    rest: [p({ hip: [0, 30], lean: 14, farOver: true, fh: [26, 26], nh: [-12, 36], nf: [-12, 10], ff: [11, 12] })],
  },
  // The other elbow, upwards, with a half turn in it.
  airLight2: {
    wind: [p({ hip: [-2, 31], lean: 16, twist: -0.9, nh: [-24, 22], fh: [24, 34], nf: [-14, 16], na: -20, ff: [10, 10], look: 'grit' })],
    hit: [p({ hip: [4, 32], lean: -6, twist: 1, nh: [40, 60], fh: [-14, 34], nf: [-12, 8], na: -34, ff: [14, 16], fa: 10, head: [-3, 0, -6], look: 'grit', smear: [{ kind: 'arc', at: [2, 44], r: 48, from: -150, to: 18, w: 18, flat: 0.7, ...PALE }] })],
    rest: [p({ hip: [2, 31], lean: 0, twist: 0.6, nh: [28, 62], fh: [-4, 34], nf: [-12, 10], ff: [12, 14] })],
  },
  // Feet first, both of them.
  airLight3: {
    wind: [p({ hip: [-6, 32], lean: 26, nh: [-14, 24], fh: [18, 30], nf: [2, 22], ff: [12, 24], na: 20, fa: 20, look: 'grit' })],
    hit: [p({ hip: [4, 34], lean: -52, twist: 0.3, nh: [-34, 34], fh: [-10, 58], nf: [30, 34], na: 82, ff: [30, 46], fa: 82, head: [0, -2, 26], look: 'shout', prop: 1, smear: [{ kind: 'streak', a: [-30, 34], b: [44, 42], w: 30, back: true, ...PALE }] })],
    rest: [p({ hip: [0, 32], lean: -16, nh: [-22, 34], fh: [12, 48], nf: [14, 18], na: 30, ff: [18, 24], fa: 30 })],
  },
  // Comes down with both feet and both fists.
  airHeavy: {
    wind: [p({ hip: [-2, 33], lean: -14, nh: [-12, 78], fh: [16, 80], nf: [-8, 20], na: -10, ff: [12, 24], look: 'grit' })],
    hit: [p({ hip: [4, 29], lean: 40, twist: 0.6, nh: [30, 12], fh: [36, 18], nf: [-16, 16], na: -34, ff: [2, 12], fa: -20, chin: true, head: [-2, 3, -10], look: 'shout', smear: [{ kind: 'arc', at: [0, 38], r: 52, from: 104, to: -32, w: 26, ...WARM }] })],
    rest: [p({ hip: [2, 29], lean: 26, nh: [18, 14], fh: [28, 20], nf: [-13, 8], ff: [10, 8], look: 'grit' })],
  },
  // Takes hold, goes once round itself on its thrusters, and lets go: fetch that.
  airMix: {
    wind: [
      p({ hip: [-2, 31], lean: 20, nh: [24, 34], fh: [30, 42], ns: 'point', fs: 'point', nf: [-14, 14], na: -20, ff: [8, 12], look: 'grit', prop: 2 }),
      p({ hip: [-4, 33], lean: -34, twist: -0.7, nh: [-34, 60], fh: [-22, 74], fb: -1, ns: 'grip', fs: 'grip', nf: [2, 14], na: 10, ff: [18, 22], fa: 20, look: 'shout', prop: JETS + 1 }),
    ],
    hit: [p({ hip: [6, 31], lean: 34, twist: 0.8, chin: true, nh: [47, 40], fh: [44, 56], ns: 'point', fs: 'point', nf: [-22, 20], na: -60, ff: [-6, 12], fa: -40, head: [-2, 2, -10], look: 'shout', prop: JETS, smear: [{ kind: 'arc', at: [2, 42], r: 56, from: 172, to: 0, w: 26, ...WARM }] })],
    rest: [p({ hip: [2, 31], lean: 18, nh: [30, 34], fh: [32, 44], ns: 'open', fs: 'open', nf: [-14, 12], ff: [8, 10] })],
  },
  // Knocks his fists together; the ring comes off them.
  shot: {
    wind: [p({ hip: [-3, 21], lean: -4, nh: [-28, 42], fh: [34, 46], look: 'grit', prop: 1 })],
    hit: [p({ hip: [2, 20], lean: 14, twist: 0.6, nh: [19, 38], fh: [35, 38], nf: [-17, 0], ff: [17, 0], look: 'shout', prop: 0, smear: [{ kind: 'arc', at: [6, 40], r: 34, from: 130, to: 40, w: 9, ...WARM }] })],
    rest: [p({ hip: [0, 21], lean: 10, nh: [10, 32], fh: [30, 34], prop: 2 })],
  },
  // The far hand is a clamp on a chain. Off it goes; then it winds the drum in with its whole back.
  special: {
    wind: [
      p({ hip: [-4, 20], lean: 2, twist: 0.6, fh: [2, 46], nh: [6, 30], fs: 'point', nf: [-18, 0], ff: [14, 0], look: 'focus', prop: 2 }),
      p({ hip: [-8, 19], lean: -10, twist: 0.8, fh: [-6, 50], nh: [4, 34], fs: 'point', nf: [-20, 0], ff: [14, 5], fa: 18, look: 'grit', prop: 1 }),
    ],
    hit: [pa(null, 5, { hip: [4, 18], lean: 14, twist: -0.8, farOver: true, fs: 'flat', nh: [-22, 30], nf: [-22, 0], na: -20, ff: [22, 0], look: 'shout', prop: 0, smear: [{ kind: 'streak', a: [-18, 38], b: [58, 40], w: 24, ...WARM }] })],
    rest: [
      p({ hip: [-10, 16], lean: -16, twist: 0.2, farOver: true, fh: [22, 36], fs: 'flat', nh: [14, 32], ns: 'open', nf: [-24, 0], ff: [10, 6], fa: 26, look: 'grit', prop: 1 }),
      p({ hip: [-4, 20], lean: 2, fh: [20, 34], fs: 'grip', nh: [-8, 24], prop: 2 }),
    ],
  },
  // Doors open, arms out of the way, and it leans against its own heartbeat.
  beam: {
    wind: [
      p({ hip: [-5, 19], lean: 16, twist: 0.4, nh: [8, 34], fh: [18, 34], nf: [-19, 0], ff: [15, 0], head: [0, -2, 12], look: 'focus', prop: 2 }),
      p({ hip: [-7, 18], lean: 8, nh: [-4, 40], fh: [22, 46], ns: 'open', fs: 'open', nf: [-20, 0], ff: [16, 0], look: 'grit', prop: OPEN }),
    ],
    hit: [p({ hip: [-6, 18], lean: 4, nh: [-32, 24], fh: [22, 14], ns: 'open', fs: 'fist', nf: [-24, 0], ff: [18, 0], head: [0, 1, -6], look: 'shout', prop: OPEN + JAW })],
    rest: [p({ hip: [-6, 17], lean: 16, nh: [-16, 16], fh: [22, 18], nf: [-20, 0], ff: [16, 0], head: [2, -2, 14], look: 'hurt', prop: OPEN }), p({ hip: [-2, 20], lean: 12, nh: [-6, 20], fh: [22, 26], prop: 1 })],
  },
  super: {
    wind: [
      p({ hip: [-3, 20], lean: 12, nh: [-14, 24], fh: [26, 30], nf: [-17, 0], ff: [16, 0], look: 'grit', prop: 3 }),
      p({ hip: [-4, 19], lean: 2, nh: [-26, 44], fh: [30, 48], nf: [-18, 0], ff: [17, 0], look: 'grit', prop: 2 }),
      p({ hip: [-5, 17], lean: 14, twist: 0.5, nh: [16, 36], fh: [26, 36], nf: [-19, 0], ff: [17, 0], look: 'grit', prop: 1 }),
    ],
    hit: [p({ hip: [-4, 20], lean: -8, nh: [-32, 58], fh: [26, 64], nb: -1, fb: -1, ns: 'open', fs: 'open', nf: [-22, 0], ff: [20, 0], head: [0, 1, -8], look: 'shout', prop: OPEN + JAW })],
    rest: [p({ hip: [-3, 16], lean: 28, nh: [-8, 12], fh: [18, 14], look: 'hurt', head: [2, -2, 14], prop: 0 }), p({ hip: [-2, 20], lean: 12, nh: [-6, 20], fh: [22, 26], prop: 1 })],
  },
};
