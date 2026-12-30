// Watchdog's blows on the ground. Every one starts in the hips; the big ones are pushed out by a piston.

import type { Book } from './book';
import { p, pa, PALE, WARM } from './poses-watchdog-kit';
import { JAW, JETS, LEG, NEAR } from './watchdog-parts';

export const BLOWS: Book['moves'] = {
  light1: {
    wind: [p({ hip: [-4, 22], lean: 2, twist: 0.5, fh: [10, 40], nh: [-6, 26], look: 'grit' })],
    hit: [p({ hip: [3, 21], lean: 12, twist: -0.3, farOver: true, fh: [41, 48], nh: [-14, 26], nf: [-16, 0], na: -12, ff: [17, 0], look: 'grit', smear: [{ kind: 'streak', a: [-8, 48], b: [42, 50], w: 17, ...PALE }] })],
    rest: [p({ hip: [0, 22], lean: 9, twist: -0.4, farOver: true, fh: [28, 38], nh: [-8, 24] })],
  },
  light2: {
    wind: [p({ hip: [-4, 21], lean: 0, twist: -0.8, nh: [-26, 36], fh: [22, 34], look: 'grit' })],
    hit: [p({ hip: [5, 20], lean: 14, twist: 1, nh: [39, 45], fh: [4, 30], nf: [-17, 1], na: -18, ff: [18, 0], look: 'grit', smear: [{ kind: 'arc', at: [6, 42], r: 46, from: 200, to: 354, w: 17, flat: 0.5, ...PALE }] })],
    rest: [p({ hip: [2, 21], lean: 12, twist: 0.5, nh: [28, 34], fh: [12, 30] })],
  },
  // Both palms: a door in the face.
  light3: {
    wind: [p({ hip: [-6, 19], lean: 0, nh: [-10, 38], fh: [14, 42], ns: 'open', fs: 'open', look: 'grit' })],
    hit: [p({ hip: [9, 19], lean: 22, twist: 0.5, chin: true, nh: [43, 40], fh: [42, 54], ns: 'open', fs: 'open', nf: [-19, 1], na: -24, ff: [21, 0], look: 'shout', smear: [{ kind: 'streak', a: [-26, 44], b: [44, 47], w: 28, ...WARM }] })],
    rest: [p({ hip: [4, 20], lean: 16, nh: [26, 32], fh: [32, 40], ns: 'open', fs: 'open' })],
  },
  // The kick: knee up to the chest, and the foot goes off like a bolt.
  light4: {
    wind: [
      p({ hip: [-6, 22], lean: 10, nh: [-18, 30], fh: [18, 34], nf: [4, 10], na: 10, ff: [0, 0], look: 'grit', prop: 2 }),
      p({ hip: [-4, 25], lean: -14, twist: 0.4, nh: [-26, 34], fh: [12, 40], nf: [16, 30], na: 60, ff: [0, 0], look: 'grit', prop: 1 }),
    ],
    hit: [p({ hip: [6, 26], lean: -34, twist: 0.6, nh: [-28, 26], fh: [2, 50], nf: [34, 39], na: 84, ff: [-2, 0], fa: 0, head: [-1, -1, 14], look: 'shout', prop: LEG, smear: [{ kind: 'streak', a: [-10, 26], b: [40, 40], w: 34, back: true, ...WARM }] })],
    rest: [p({ hip: [4, 25], lean: -12, nh: [-20, 26], fh: [14, 38], nf: [24, 18], na: 34, ff: [0, 0], look: 'grit', prop: 0 }), p({ hip: [4, 19], lean: 18, nh: [-6, 20], fh: [22, 24], nf: [22, 0], ff: [-8, 0] })],
  },
  heavy: {
    wind: [
      p({ hip: [-6, 20], lean: -10, twist: -0.6, nh: [-26, 58], fh: [24, 38], look: 'grit', prop: 2 }),
      p({ hip: [-8, 21], lean: -18, twist: -0.6, nh: [-18, 84], fh: [24, 44], ff: [14, 4], fa: 14, look: 'grit', prop: 1 }),
    ],
    hit: [p({ hip: [14, 17], lean: 34, twist: 1, chin: true, nh: [48, 36], fh: [-4, 24], nf: [-20, 1], na: -30, ff: [26, 0], head: [-2, 3, -10], look: 'shout', prop: 0, smear: [{ kind: 'arc', at: [6, 36], r: 56, from: 128, to: 6, w: 26, ...WARM }] })],
    rest: [p({ hip: [12, 15], lean: 40, twist: 0.8, nh: [40, 12], fh: [0, 24], nf: [-18, 0], na: -14, ff: [24, 0], look: 'grit', prop: 0 }), p({ hip: [4, 19], lean: 22, nh: [16, 20], fh: [22, 26], ff: [18, 0], prop: 1 })],
  },
  // The far arm comes back the other way, stiff as a barrier: a clothesline from below.
  heavy2: {
    wind: [
      p({ hip: [-2, 16], lean: 30, twist: 0.9, nh: [20, 16], fh: [-22, 24], fb: -1, nf: [-18, 0], ff: [16, 0], look: 'grit', prop: 2 }),
      p({ hip: [-5, 17], lean: 14, twist: 1, nh: [12, 20], fh: [-30, 38], fb: -1, nf: [-18, 0], ff: [14, 0], look: 'grit', prop: 1 }),
    ],
    hit: [pa(null, 4, { hip: [4, 22], lean: -4, twist: -1, farOver: true, nh: [-22, 30], nf: [-18, 0], na: -22, ff: [22, 0], head: [-2, 0, -4], look: 'shout', prop: 0, smear: [{ kind: 'arc', at: [2, 46], r: 58, from: -128, to: 14, w: 24, flat: 0.62, ...PALE }] })],
    rest: [p({ hip: [8, 22], lean: -12, twist: -0.8, farOver: true, fh: [30, 72], nh: [-20, 28], ff: [20, 0], look: 'grit', prop: 0 }), p({ hip: [3, 21], lean: 6, fh: [26, 44], nh: [-10, 26], prop: 1 })],
  },
  // Winds itself up like a spring, then the near fist leaves on its piston.
  heavy3: {
    wind: [
      p({ hip: [-6, 17], lean: 18, twist: -0.9, nh: [-28, 30], fh: [26, 30], nf: [-20, 0], ff: [14, 0], look: 'grit', prop: 3 }),
      p({ hip: [-11, 16], lean: 4, twist: -1, nh: [-36, 38], fh: [22, 42], nf: [-22, 0], ff: [14, 6], fa: 20, look: 'grit', prop: 2 }),
      p({ hip: [-10, 16], lean: 2, twist: -1, nh: [-37, 40], fh: [22, 43], nf: [-22, 0], ff: [14, 7], fa: 24, look: 'shout', prop: 1 }),
    ],
    hit: [pa(6, null, { hip: [3, 18], lean: 26, twist: 1, chin: true, fh: [-14, 34], nf: [-28, 2], na: -40, ff: [21, 0], head: [-3, 3, -8], look: 'shout', prop: NEAR, smear: [{ kind: 'streak', a: [-44, 38], b: [54, 40], w: 34, ...WARM }] })],
    rest: [pa(4, null, { hip: [3, 18], lean: 24, twist: 0.9, chin: true, fh: [-10, 30], nf: [-26, 0], na: -24, ff: [21, 0], look: 'grit', prop: NEAR }), p({ hip: [6, 18], lean: 20, twist: 0.3, nh: [24, 28], fh: [16, 24], nf: [-18, 0], ff: [20, 0], prop: 1 })],
  },
  // Held: both fists welded together over its head, as high as it goes, and then the floor is where they stop.
  smash: {
    wind: [
      p({ hip: [-6, 18], lean: 4, twist: 0.3, nh: [2, 40], fh: [14, 42], nf: [-18, 0], ff: [14, 0], look: 'grit', prop: 3 }),
      p({ hip: [-7, 22], lean: -16, twist: 0.3, nh: [-12, 82], fh: [2, 84], nb: -1, fb: -1, nf: [-18, 0], ff: [13, 0], head: [-1, -1, -14], look: 'grit', prop: 2 }),
      p({ hip: [-9, 23], lean: -24, twist: 0.3, nh: [-28, 80], fh: [-14, 86], nb: -1, fb: -1, nf: [-18, 0], ff: [14, 5], fa: 18, head: [-1, -1, -20], look: 'shout', prop: 1 }),
    ],
    hit: [p({ hip: [16, 14], lean: 58, twist: 0.4, chin: true, nh: [48, 9], fh: [54, 11], nf: [-20, 2], na: -40, ff: [24, 0], head: [-4, 8, -24], look: 'shout', prop: 0, smear: [{ kind: 'arc', at: [6, 34], r: 62, from: 138, to: -26, w: 34, ...WARM }] })],
    rest: [
      p({ hip: [15, 13], lean: 60, twist: 0.4, nh: [46, 7], fh: [52, 8], nf: [-20, 0], na: -30, ff: [24, 0], head: [-4, 6, -14], look: 'grit', prop: 0 }),
      p({ hip: [8, 17], lean: 34, nh: [24, 10], fh: [34, 14], nf: [-16, 0], ff: [22, 0], look: 'grit', prop: 0 }),
    ],
  },
  launch: {
    wind: [p({ hip: [-3, 14], lean: 30, twist: -0.5, nh: [-14, 14], fh: [24, 24], nf: [-16, 0], ff: [15, 0], look: 'grit' })],
    hit: [p({ hip: [6, 26], lean: -4, twist: 1, nh: [30, 78], fh: [-10, 28], nf: [-14, 0], na: -20, ff: [14, 0], head: [-3, 0, -14], look: 'shout', smear: [{ kind: 'arc', at: [0, 44], r: 54, from: -70, to: 52, w: 24, ...WARM }] })],
    rest: [p({ hip: [3, 24], lean: 2, twist: 0.6, nh: [24, 62], fh: [0, 28] })],
  },
  // One arm along the floor, down on one knee, round like the hand of a gauge.
  sweep: {
    wind: [p({ hip: [-6, 14], lean: 26, twist: -0.8, nh: [-30, 14], fh: [20, 20], nf: [-20, 0], ff: [12, 0], look: 'grit', prop: 2 })],
    hit: [p({ hip: [2, 11], lean: 44, twist: 1, chin: true, nh: [44, 9], fh: [-18, 30], nf: [-26, 1], na: -46, ff: [20, 0], head: [-2, 6, -20], look: 'grit', prop: 1, smear: [{ kind: 'arc', at: [2, 12], r: 56, from: -186, to: -6, w: 22, flat: 0.24, ...PALE }] })],
    rest: [p({ hip: [0, 13], lean: 32, twist: 0.4, nh: [30, 22], fh: [6, 14], nf: [-20, 0], na: -20, ff: [16, 0], look: 'grit' })],
  },
  // Head down, shoulder first.
  lunge: {
    wind: [p({ hip: [-2, 18], lean: 20, twist: 0.3, nh: [-10, 20], fh: [16, 26], nf: [-18, 0], ff: [14, 3], fa: 10, look: 'grit' })],
    hit: [p({ hip: [8, 18], lean: 42, twist: 1, nh: [25, 25], fh: [-2, 20], nf: [-24, 4], na: -44, ff: [20, 0], head: [-6, -1, 4], look: 'shout', smear: [{ kind: 'streak', a: [-48, 40], b: [20, 44], w: 34, back: true, ...PALE }, { kind: 'arc', at: [8, 40], r: 38, from: -48, to: 48, w: 9, ...WARM }] })],
    rest: [p({ hip: [6, 18], lean: 28, twist: 0.4, nh: [16, 20], fh: [12, 24], nf: [-18, 0], na: -14, ff: [20, 0], look: 'grit' })],
  },
  // Off its feet: thrusters on, both fists ahead, a battering ram.
  ram: {
    wind: [
      p({ hip: [-6, 14], lean: 34, nh: [-24, 20], fh: [10, 14], nf: [-22, 0], na: -16, ff: [10, 0], look: 'grit', prop: 2 }),
      p({ hip: [-8, 13], lean: 44, nh: [-30, 26], fh: [-10, 20], nf: [-24, 0], na: -24, ff: [8, 0], head: [2, 4, -20], look: 'shout', prop: 1 }),
    ],
    hit: [p({ hip: [2, 34], lean: 78, twist: 0.3, nh: [47, 42], fh: [51, 50], farOver: true, nf: [-26, 26], na: -84, ff: [-22, 36], fa: -80, nk: 1, head: [-6, 9, -28], look: 'shout', prop: JETS, smear: [{ kind: 'arc', at: [22, 46], r: 48, from: -58, to: 58, w: 12, ...WARM }] })],
    rest: [p({ hip: [4, 20], lean: 40, nh: [30, 24], fh: [38, 32], nf: [-22, 6], na: -40, ff: [16, 0], look: 'grit', prop: 0 }), p({ hip: [2, 16], lean: 26, nh: [6, 16], fh: [26, 20], nf: [-18, 0], ff: [20, 0], prop: 1 })],
  },
  // Three square barks out of the speaker in its muzzle, each with the whole body behind it.
  mixA: {
    wind: [p({ hip: [-7, 20], lean: -12, nh: [-22, 26], fh: [16, 26], nf: [-18, 0], ff: [14, 3], fa: 10, head: [-2, 1, -18], look: 'grit', prop: 2 })],
    hit: [
      p({ hip: [4, 18], lean: 30, twist: 0.2, nh: [-22, 18], fh: [6, 14], nf: [-20, 0], na: -10, ff: [20, 0], head: [8, -1, 2], look: 'shout', prop: JAW + 3 }),
      p({ hip: [2, 20], lean: 16, twist: -0.3, nh: [-26, 28], fh: [14, 18], nf: [-20, 0], na: -10, ff: [20, 0], head: [9, 3, -12], look: 'shout', prop: JAW + 2 }),
      p({ hip: [7, 16], lean: 40, nh: [-26, 30], fh: [-8, 24], nf: [-22, 0], na: -22, ff: [23, 0], head: [10, 1, -4], look: 'shout', prop: JAW + 1 }),
    ],
    rest: [p({ hip: [2, 20], lean: 18, nh: [-14, 20], fh: [16, 22], head: [4, 0, 6], look: 'grit', prop: 0 })],
  },
  // Forearms crossed, takes what comes, throws the gate open, and leaves a trap behind it on the floor.
  mixB: {
    wind: [
      p({ hip: [-7, 17], lean: 18, twist: 0.6, nh: [16, 46], fh: [20, 38], nf: [-20, 0], ff: [14, 0], head: [-2, -2, 10], look: 'grit', prop: 2 }),
      p({ hip: [-9, 16], lean: 22, twist: 0.6, nh: [12, 46], fh: [16, 38], nf: [-21, 0], ff: [14, 0], head: [-3, -3, 12], look: 'grit', prop: 1 }),
    ],
    hit: [
      p({ hip: [8, 21], lean: -4, twist: -0.4, farOver: true, nh: [-24, 60], fh: [44, 34], nb: -1, ns: 'open', fs: 'open', nf: [-18, 0], na: -14, ff: [22, 0], head: [0, 1, -10], look: 'shout', prop: 0, smear: [{ kind: 'arc', at: [4, 44], r: 50, from: 84, to: -34, w: 18, ...PALE }, { kind: 'arc', at: [2, 40], r: 42, from: 88, to: 172, w: 14, back: true, ...PALE }] }),
      p({ hip: [4, 14], lean: 42, twist: -0.2, farOver: true, nh: [-12, 20], fh: [42, 10], fs: 'open', nf: [-20, 0], na: -18, ff: [18, 0], head: [2, 3, -8], look: 'focus', prop: 0 }),
    ],
    rest: [p({ hip: [0, 18], lean: 22, nh: [-6, 22], fh: [28, 22], look: 'focus', prop: 1 })],
  },
  // The clamp catches, and back it comes, to where it was told to stand.
  mixC: {
    wind: [p({ hip: [-4, 20], lean: 4, twist: 0.7, fh: [4, 44], nh: [0, 22], fs: 'point', nf: [-18, 0], ff: [14, 0], look: 'grit', prop: 2 })],
    hit: [
      pa(null, 6, { hip: [0, 18], lean: 14, twist: -0.8, farOver: true, fs: 'point', nh: [-20, 26], nf: [-26, 0], na: -24, ff: [18, 0], look: 'shout', prop: 1, smear: [{ kind: 'streak', a: [-22, 38], b: [54, 38], w: 22, ...WARM }] }),
      p({ hip: [-12, 16], lean: -14, twist: 0.6, farOver: true, fh: [18, 26], fs: 'grip', nh: [-34, 26], nf: [-26, 0], ff: [8, 6], fa: 26, head: [0, 0, 4], look: 'shout', prop: 0 }),
    ],
    rest: [p({ hip: [-6, 18], lean: 8, fh: [22, 26], fs: 'grip', nh: [-16, 24], nf: [-20, 0], look: 'grit', prop: 1 })],
  },
  // A foot like an anvil, straight down.
  mixD: {
    wind: [
      p({ hip: [-4, 25], lean: -6, nh: [-24, 40], fh: [20, 50], nf: [4, 14], na: 10, ff: [2, 0], look: 'grit', prop: 2 }),
      p({ hip: [-3, 27], lean: -20, nh: [-28, 52], fh: [16, 60], nf: [18, 34], na: 24, ff: [2, 0], head: [0, 0, 6], look: 'shout', prop: 1 }),
    ],
    hit: [p({ hip: [16, 16], lean: 30, twist: 0.5, nh: [-6, 50], fh: [34, 52], nb: -1, nf: [38, 0], na: 0, ff: [-8, 2], fa: -30, head: [0, 2, 16], look: 'shout', prop: 0, smear: [{ kind: 'streak', a: [44, 84], b: [46, 6], w: 40, back: true, ...WARM }] })],
    rest: [p({ hip: [16, 15], lean: 32, twist: 0.4, nh: [8, 26], fh: [38, 34], nf: [38, 0], ff: [-8, 0], fa: -16, head: [1, 0, 18], look: 'grit', prop: 0 }), p({ hip: [8, 20], lean: 16, nh: [0, 24], fh: [28, 30], nf: [24, 0], ff: [-6, 0], prop: 1 })],
  },
};
