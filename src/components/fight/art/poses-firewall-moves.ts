// What Firewall does with its doors, its boots and its head. Each blow starts at the back foot and stops dead where it lands.

import type { Swing } from './book';
import { COLD, FIRE, p } from './poses-firewall-stance';
import type { MoveId } from '@/lib/games/fight';

export const FIREWALL_MOVES: Partial<Record<MoveId, Swing>> = {
  // Knocks, with the flat of the door.
  light1: {
    wind: [p({ hip: [-4, 24.6], lean: 0, twist: 0.6, fh: [12, 48], nh: [-9, 27], look: 'focus' })],
    hit: [p({ hip: [4, 23.6], lean: 10, twist: -0.4, farOver: true, fh: [43, 51], nh: [-18, 27], nf: [-18, 0], na: -12, ff: [18, 0], look: 'focus', wind: [3, 0], smear: [{ kind: 'streak', a: [-4, 50], b: [46, 53], w: 20, ...COLD }] })],
    rest: [p({ hip: [1, 24.6], lean: 7, twist: -0.4, farOver: true, fh: [34, 44], nh: [-12, 26], look: 'focus' })],
  },
  // The other door comes round from behind.
  light2: {
    wind: [p({ hip: [-5, 24], lean: -2, twist: -0.9, nh: [-31, 42], fh: [24, 34], look: 'focus' })],
    hit: [p({ hip: [6, 22.6], lean: 14, twist: 1, chin: true, nh: [42, 44], fh: [0, 28], nf: [-19, 1], na: -18, ff: [19, 0], look: 'focus', wind: [5, 0], smear: [{ kind: 'arc', at: [6, 44], r: 50, from: 205, to: 356, w: 19, flat: 0.42, ...COLD }] })],
    rest: [p({ hip: [3, 24], lean: 12, twist: 0.6, nh: [30, 36], fh: [14, 32], look: 'focus' })],
  },
  // A boot in the way.
  light3: {
    wind: [p({ hip: [-6, 26], lean: 6, nh: [-20, 32], fh: [22, 42], nf: [-12, 0], ff: [10, 22], fa: 20, look: 'focus' })],
    hit: [p({ hip: [2, 27], lean: -14, nh: [-22, 34], fh: [18, 52], nf: [-9, 0], ff: [41, 31], fa: 76, head: [3, 0, 4], look: 'grit', wind: [4, 2], smear: [{ kind: 'streak', a: [-4, 24], b: [42, 33], w: 22, back: true, ...COLD }] })],
    rest: [p({ hip: [2, 25], lean: 6, nh: [-14, 28], fh: [26, 42], nf: [-13, 0], ff: [24, 6], fa: 20, look: 'focus' })],
  },
  // Both doors wide open to the sides, and slammed.
  light4: {
    wind: [p({ hip: [-7, 25], lean: -14, nh: [-32, 56], fh: [28, 66], nf: [-16, 0], ff: [14, 3], fa: 14, head: [1, 0, -8], look: 'grit', wind: [-3, 0] })],
    hit: [p({ hip: [11, 21.6], lean: 24, twist: 0.5, chin: true, nh: [47, 40], fh: [49, 55], nf: [-22, 1], na: -26, ff: [23, 0], head: [-1, 2, -10], look: 'shout', wind: [8, 1], smear: [{ kind: 'arc', at: [10, 48], r: 44, from: 168, to: 14, w: 15, flat: 0.75, ...COLD }, { kind: 'arc', at: [10, 46], r: 44, from: 196, to: 346, w: 15, flat: 0.75, ...COLD }] })],
    rest: [p({ hip: [8, 21], lean: 24, twist: 0.4, nh: [40, 36], fh: [43, 48], nf: [-20, 0], na: -14, ff: [21, 0], look: 'grit', wind: [3, 2] }), p({ hip: [2, 24], lean: 12, nh: [14, 28], fh: [33, 38], look: 'focus' })],
  },
  // Lays one, from above.
  heavy: {
    wind: [
      p({ hip: [-6, 24], lean: -8, twist: -0.6, nh: [-29, 60], fh: [28, 42], look: 'grit' }),
      p({ hip: [-8, 25], lean: -18, twist: -0.6, nh: [-17, 88], fh: [27, 48], ff: [15, 4], fa: 16, head: [1, 0, 8], look: 'grit' }),
    ],
    hit: [p({ hip: [13, 19], lean: 36, twist: 1, chin: true, nh: [45, 24], fh: [-6, 28], nf: [-21, 1], na: -34, ff: [26, 0], head: [-1, 3, -14], look: 'shout', wind: [6, 6], smear: [{ kind: 'arc', at: [4, 32], r: 58, from: 126, to: -8, w: 27, ...COLD }] })],
    rest: [p({ hip: [12, 17.6], lean: 42, twist: 0.9, nh: [40, 12], fh: [0, 26], nf: [-20, 0], na: -18, ff: [25, 0], look: 'grit', wind: [2, 4] }), p({ hip: [4, 21], lean: 24, nh: [16, 22], fh: [28, 28], ff: [19, 0], look: 'focus' })],
  },
  // And the next course goes on top: a back-hand out of the knees.
  heavy2: {
    wind: [p({ hip: [-1, 17], lean: 32, twist: 0.8, farOver: true, fh: [2, 16], nh: [-18, 24], nf: [-18, 0], ff: [18, 0], look: 'grit', wind: [2, 2] })],
    hit: [p({ hip: [9, 27], lean: -4, twist: -0.8, farOver: true, fh: [39, 74], nh: [-24, 30], nf: [-14, 2], na: -34, ff: [18, 0], head: [0, 1, -14], look: 'shout', wind: [5, -5], smear: [{ kind: 'arc', at: [2, 40], r: 54, from: -64, to: 48, w: 26, ...COLD }] })],
    rest: [p({ hip: [7, 26], lean: -2, twist: -0.6, farOver: true, fh: [30, 80], nh: [-20, 28], ff: [18, 0], look: 'grit', wind: [1, -2] }), p({ hip: [3, 25], lean: 6, fh: [32, 52], nh: [-12, 26], ff: [16, 0], look: 'focus' })],
  },
  // The whole wall: shoulder, hip and boot in one line, pushed by the fire out of the door behind it.
  heavy3: {
    wind: [
      p({ hip: [-8, 21], lean: 6, twist: 0.7, nh: [-24, 28], fh: [8, 38], nf: [-20, 0], ff: [10, 3], fa: 10, look: 'grit', prop: 1, wind: [-2, 0] }),
      p({ hip: [-12, 18], lean: 22, twist: 1, nh: [-24, 18], fh: [2, 32], nf: [-22, 0], ff: [6, 0], head: [-2, -2, 10], look: 'grit', prop: 1, wind: [-3, 0] }),
    ],
    hit: [p({ hip: [17, 21], lean: 40, twist: 1, chin: true, nh: [23, 17], fh: [12, 24], nf: [-26, 4], na: -50, ff: [29, 0], head: [-3, 0, -6], look: 'shout', prop: 1, wind: [11, 1], smear: [{ kind: 'streak', a: [-66, 34], b: [18, 42], w: 40, back: true, ...FIRE }, { kind: 'arc', at: [18, 42], r: 34, from: -58, to: 58, w: 10, ...COLD }] })],
    rest: [p({ hip: [15, 19], lean: 34, twist: 0.9, nh: [6, 20], fh: [22, 26], nf: [-22, 0], na: -24, ff: [27, 0], look: 'grit', wind: [4, 2] }), p({ hip: [5, 22], lean: 18, nh: [2, 22], fh: [30, 32], ff: [19, 0], look: 'focus' })],
  },
  // It turns its back, stokes the arm, and then the whole door arrives at once.
  smash: {
    wind: [
      p({ hip: [-8, 22], lean: -8, twist: -1, nh: [-33, 44], fh: [26, 44], nf: [-19, 0], ff: [14, 0], look: 'focus', prop: 1 }),
      p({ hip: [-12, 19], lean: -16, twist: -1, nh: [-40, 50], fh: [22, 50], nf: [-22, 0], ff: [13, 4], fa: 18, head: [1, 0, 8], look: 'grit', prop: 1, wind: [-3, -3] }),
      p({ hip: [-14, 18], lean: -20, twist: -1, nh: [-42, 48], fh: [20, 52], nf: [-23, 0], ff: [13, 6], fa: 24, head: [1, 0, 10], look: 'grit', prop: 1, wind: [-4, -7] }),
    ],
    hit: [p({ hip: [24, 19], lean: 22, twist: 1, chin: true, nh: [66, 43], fh: [2, 28], nf: [-24, 2], na: -44, ff: [36, 0], head: [-9, 4, -12], look: 'shout', prop: 1, wind: [13, 2], smear: [{ kind: 'streak', a: [-46, 41], b: [74, 44], w: 38, ...FIRE }] })],
    rest: [p({ hip: [18, 18], lean: 32, twist: 0.9, nh: [54, 40], fh: [-2, 28], nf: [-23, 1], na: -30, ff: [30, 0], look: 'shout', prop: 1, wind: [6, 1] }), p({ hip: [12, 18], lean: 30, twist: 0.6, nh: [30, 18], fh: [16, 26], ff: [25, 0], look: 'grit' }), p({ hip: [3, 23], lean: 14, nh: [2, 22], fh: [30, 32], ff: [18, 0], look: 'focus' })],
  },
  // Opens the door at the floor, and everything goes up.
  launch: {
    wind: [p({ hip: [-3, 15], lean: 34, twist: 0.3, nh: [2, 11], fh: [28, 34], nf: [-19, 0], ff: [16, 0], look: 'grit', prop: 1 })],
    hit: [p({ hip: [6, 30], lean: -8, twist: 1, chin: true, nh: [33, 84], fh: [-6, 30], nf: [-12, 2], na: -40, ff: [14, 0], head: [-3, 1, -18], look: 'shout', prop: 1, wind: [3, -11], smear: [{ kind: 'arc', at: [-4, 44], r: 56, from: -66, to: 58, w: 27, ...FIRE }] })],
    rest: [p({ hip: [3, 27], lean: -4, twist: 0.8, nh: [23, 82], fh: [2, 30], look: 'grit', prop: 1, wind: [0, -5] }), p({ hip: [0, 25], lean: 3, nh: [14, 46], fh: [26, 34], look: 'focus' })],
  },
  // Rule one: nobody touches the gate. Takes him by the collar, helmet first, and puts him outside.
  mixA: {
    wind: [p({ hip: [-2, 24], lean: 8, twist: 0.3, nh: [18, 50], fh: [30, 58], ns: 'open', fs: 'open', look: 'focus', wind: [-2, 0] })],
    hit: [
      p({ hip: [8, 22], lean: 20, twist: 0.6, nh: [41, 50], fh: [45, 58], ns: 'open', fs: 'open', nf: [-20, 0], na: -20, ff: [21, 0], look: 'grit', chin: true, wind: [5, 0], smear: [{ kind: 'streak', a: [6, 54], b: [46, 55], w: 16, ...COLD }] }),
      p({ hip: [8, 21], lean: 44, twist: 0.4, head: [7, -5, 22], nh: [16, 34], fh: [30, 40], ns: 'grip', fs: 'grip', nf: [-20, 1], na: -26, ff: [18, 0], look: 'grit', wind: [6, 6], smear: [{ kind: 'arc', at: [8, 34], r: 48, from: 122, to: 44, w: 14, ...COLD }] }),
      p({ hip: [14, 21], lean: 26, twist: 1, nh: [50, 62], fh: [52, 74], ns: 'open', fs: 'open', nf: [-22, 2], na: -40, ff: [27, 0], head: [-2, 2, -14], look: 'shout', chin: true, wind: [9, -2], smear: [{ kind: 'arc', at: [2, 48], r: 52, from: 190, to: 32, w: 22, ...FIRE }] }),
    ],
    rest: [p({ hip: [11, 21], lean: 20, twist: 0.6, nh: [40, 54], fh: [44, 64], ns: 'open', fs: 'open', ff: [24, 0], look: 'grit' }), p({ hip: [2, 25], lean: 2, nh: [-4, 28], fh: [30, 40], look: 'calm' })],
  },
  // Four rules, stamped one after the other; each time a door flies open.
  mixB: {
    wind: [p({ hip: [-5, 23], lean: 0, twist: -0.9, nh: [-28, 52], fh: [20, 46], look: 'grit', prop: 1 })],
    hit: [
      p({ hip: [6, 23], lean: 14, twist: 1, chin: true, nh: [44, 58], fh: [6, 34], nf: [-19, 0], na: -16, ff: [20, 0], look: 'grit', prop: 1, wind: [5, 0], smear: [{ kind: 'streak', a: [-8, 54], b: [48, 59], w: 20, ...FIRE }] }),
      p({ hip: [9, 21], lean: 18, twist: -0.6, farOver: true, fh: [49, 40], nh: [-14, 32], nf: [-19, 0], na: -20, ff: [22, 0], look: 'grit', prop: 2, wind: [6, 1], smear: [{ kind: 'streak', a: [-2, 42], b: [52, 41], w: 20, ...FIRE }] }),
      p({ hip: [11, 18], lean: 32, twist: 1, chin: true, nh: [47, 24], fh: [4, 32], nf: [-20, 1], na: -26, ff: [24, 0], look: 'shout', prop: 1, wind: [6, 3], smear: [{ kind: 'arc', at: [8, 32], r: 44, from: 96, to: -10, w: 18, ...FIRE }] }),
      p({ hip: [15, 21], lean: 20, twist: 0.2, chin: true, nh: [50, 44], fh: [53, 60], nf: [-23, 1], na: -36, ff: [27, 0], head: [-2, 2, -14], look: 'shout', prop: 3, wind: [10, 0], smear: [{ kind: 'streak', a: [-30, 50], b: [56, 52], w: 42, ...FIRE }] }),
    ],
    rest: [p({ hip: [12, 21], lean: 18, nh: [40, 40], fh: [44, 54], ff: [25, 0], look: 'grit', prop: 3, wind: [3, 0] }), p({ hip: [3, 24], lean: 8, nh: [0, 26], fh: [32, 38], look: 'focus' })],
  },
  // Picks him up off the floor, and drops him on it.
  mixC: {
    wind: [p({ hip: [0, 17], lean: 40, nh: [22, 20], fh: [34, 24], ns: 'open', fs: 'open', nf: [-18, 0], ff: [18, 0], look: 'grit' })],
    hit: [
      p({ hip: [2, 28], lean: -16, nh: [10, 92], fh: [32, 92], ns: 'open', fs: 'open', chin: true, nf: [-14, 0], ff: [16, 0], head: [2, 1, -22], look: 'grit', wind: [0, -8], smear: [{ kind: 'arc', at: [2, 46], r: 52, from: -40, to: 70, w: 18, ...COLD }] }),
      p({ hip: [12, 17], lean: 46, twist: 0.4, chin: true, nh: [40, 10], fh: [48, 14], ns: 'open', fs: 'open', nf: [-20, 1], na: -34, ff: [25, 0], head: [0, 4, -20], look: 'shout', wind: [3, 10], smear: [{ kind: 'arc', at: [2, 34], r: 60, from: 104, to: -16, w: 28, ...COLD }] }),
    ],
    rest: [p({ hip: [10, 16], lean: 44, nh: [36, 9], fh: [44, 12], ns: 'open', fs: 'open', nf: [-19, 0], na: -16, ff: [23, 0], look: 'grit' }), p({ hip: [2, 22], lean: 18, nh: [6, 22], fh: [30, 30], look: 'focus' })],
  },
  // One boot down, and what is on the list comes up out of the floor.
  mixD: {
    wind: [
      p({ hip: [-4, 29], lean: -8, nh: [-26, 46], fh: [26, 58], nf: [-9, 0], ff: [16, 30], fa: 4, head: [1, 0, 8], look: 'grit', wind: [0, -3] }),
    ],
    hit: [p({ hip: [10, 17], lean: 26, nh: [-16, 20], fh: [40, 12], fs: 'open', farOver: true, nf: [-20, 0], na: -20, ff: [28, 0], head: [2, 1, -8], look: 'shout', prop: 1, wind: [2, 11], smear: [{ kind: 'arc', at: [8, 30], r: 46, from: 88, to: -24, w: 18, ...FIRE }] })],
    rest: [p({ hip: [8, 17], lean: 26, nh: [-14, 20], fh: [38, 26], fs: 'open', farOver: true, nf: [-19, 0], ff: [26, 0], look: 'grit', prop: 1 }), p({ hip: [2, 23], lean: 10, nh: [-6, 24], fh: [33, 40], fs: 'open', ff: [18, 0], look: 'focus' })],
  },
  // The bottom edge of a door, along the floor.
  sweep: {
    wind: [p({ hip: [-6, 17], lean: 18, twist: -0.8, nh: [-30, 14], fh: [24, 28], nf: [-18, 0], ff: [14, 0], look: 'focus' })],
    hit: [p({ hip: [4, 13], lean: 42, twist: 1, chin: true, nh: [43, 9], fh: [6, 26], nf: [-24, 1], na: -40, ff: [18, 0], head: [2, 3, -20], look: 'grit', wind: [4, 6], smear: [{ kind: 'arc', at: [4, 14], r: 52, from: 200, to: 350, w: 26, flat: 0.24, ...COLD }] })],
    rest: [p({ hip: [2, 16], lean: 32, twist: 0.4, nh: [28, 14], fh: [18, 26], nf: [-20, 0], ff: [17, 0], look: 'focus' })],
  },
  // A visit: one door ahead of it.
  lunge: {
    wind: [p({ hip: [-3, 21], lean: 18, twist: 0.5, farOver: true, fh: [16, 40], nh: [-15, 28], nf: [-19, 0], ff: [14, 4], fa: 12, look: 'grit', wind: [4, 1] })],
    hit: [p({ hip: [8, 20], lean: 30, twist: -0.8, farOver: true, fh: [47, 52], nh: [-24, 32], nf: [-27, 5], na: -52, ff: [21, 0], head: [2, 1, -14], look: 'grit', wind: [10, 1], smear: [{ kind: 'streak', a: [-42, 46], b: [50, 54], w: 28, back: true, ...COLD }] })],
    rest: [p({ hip: [6, 20], lean: 24, twist: -0.4, farOver: true, fh: [36, 42], nh: [-16, 26], nf: [-20, 0], na: -16, ff: [21, 0], look: 'focus', wind: [3, 1] })],
  },
  // Both doors crossed in front, head down behind them, and the stove at full.
  ram: {
    wind: [p({ hip: [-6, 17], lean: 28, twist: 0.6, nh: [10, 42], fh: [22, 36], nf: [-22, 0], ff: [10, 2], head: [-1, -3, 14], look: 'grit', prop: 0, wind: [3, 0] })],
    hit: [p({ hip: [12, 19], lean: 46, twist: 0.7, chin: true, nh: [46, 42], fh: [50, 28], nf: [-30, 7], na: -60, ff: [22, 1], head: [-4, 1, -8], look: 'shout', wind: [14, 2], smear: [{ kind: 'streak', a: [-70, 40], b: [36, 46], w: 46, back: true, ...FIRE }, { kind: 'arc', at: [18, 44], r: 44, from: -52, to: 52, w: 12, ...FIRE }] })],
    rest: [p({ hip: [12, 19], lean: 30, twist: 0.5, nh: [30, 48], fh: [38, 38], nf: [-18, 0], na: -18, ff: [26, 0], look: 'grit', wind: [5, 1] }), p({ hip: [4, 22], lean: 16, nh: [6, 28], fh: [32, 36], ff: [19, 0], look: 'focus' })],
  },
  // In the air: something heavy, coming loose.
  airLight: {
    wind: [p({ hip: [-2, 34], lean: 0, twist: 0.5, farOver: true, fh: [12, 64], nh: [-18, 40], nf: [-11, 15], ff: [13, 19], look: 'focus' })],
    hit: [p({ hip: [2, 34], lean: 24, twist: -0.4, farOver: true, fh: [43, 34], nh: [-23, 46], nf: [-15, 16], na: -20, ff: [9, 16], look: 'grit', wind: [3, 5], smear: [{ kind: 'arc', at: [4, 44], r: 46, from: 82, to: -14, w: 20, ...COLD }] })],
    rest: [p({ hip: [0, 33], lean: 14, farOver: true, fh: [32, 30], nh: [-17, 40], nf: [-13, 13], ff: [12, 14], look: 'focus' })],
  },
  // Both boots, flat.
  airLight2: {
    wind: [p({ hip: [-4, 34], lean: 12, nh: [-20, 44], fh: [24, 48], nf: [2, 22], ff: [10, 26], fa: 20, look: 'focus' })],
    hit: [p({ hip: [2, 36], lean: -34, nh: [-28, 40], fh: [10, 62], nf: [40, 26], na: 66, ff: [44, 38], fa: 74, head: [3, 0, 14], look: 'grit', wind: [5, 3], smear: [{ kind: 'streak', a: [-10, 36], b: [46, 33], w: 26, back: true, ...COLD }] })],
    rest: [p({ hip: [0, 34], lean: -8, nh: [-22, 42], fh: [22, 50], nf: [12, 16], na: 20, ff: [24, 24], fa: 30, look: 'focus' })],
  },
  // Both fists together, from below.
  airLight3: {
    wind: [p({ hip: [-2, 34], lean: 26, twist: 0.3, nh: [2, 16], fh: [12, 16], nf: [-14, 18], na: -20, ff: [10, 22], look: 'grit' })],
    hit: [p({ hip: [2, 36], lean: -16, twist: 0.6, chin: true, nh: [35, 80], fh: [42, 72], nf: [-10, 10], na: -40, ff: [6, 14], fa: -20, head: [0, 1, -20], look: 'shout', wind: [2, -8], smear: [{ kind: 'arc', at: [0, 46], r: 54, from: -58, to: 48, w: 24, ...COLD }] })],
    rest: [p({ hip: [0, 34], lean: -4, nh: [20, 70], fh: [30, 68], nf: [-11, 12], ff: [10, 14], look: 'focus' })],
  },
  // The cornerstone: folds up into a block, and drops.
  airHeavy: {
    wind: [p({ hip: [-2, 38], lean: 8, nh: [-16, 92], fh: [14, 96], nb: -1, nf: [-8, 26], na: -10, ff: [12, 30], head: [1, 0, 6], look: 'grit', wind: [0, -4] })],
    hit: [p({ hip: [2, 28], lean: 48, twist: 0.4, chin: true, nh: [31, 6], fh: [41, 12], nf: [-10, 14], na: -20, ff: [4, 12], fa: -20, head: [0, 1, 0], look: 'shout', wind: [2, 14], smear: [{ kind: 'arc', at: [-2, 40], r: 58, from: 102, to: -36, w: 28, ...FIRE }] })],
    rest: [p({ hip: [2, 28], lean: 36, nh: [22, 10], fh: [32, 14], nf: [-13, 8], ff: [10, 8], look: 'grit', wind: [0, 8] })],
  },
  // Doors open to one side: the fire does the pushing.
  airMix: {
    wind: [p({ hip: [-4, 34], lean: -10, twist: -0.4, nh: [-20, 48], fh: [18, 50], nf: [-10, 18], ff: [12, 22], look: 'grit', prop: 3 })],
    hit: [p({ hip: [2, 34], lean: 22, twist: 0.6, chin: true, nh: [42, 46], fh: [46, 64], ns: 'open', fs: 'open', nf: [-22, 20], na: -46, ff: [-6, 14], fa: -40, head: [-1, 2, -14], look: 'shout', prop: 3, wind: [10, 2], smear: [{ kind: 'streak', a: [-20, 50], b: [54, 56], w: 40, ...FIRE }] })],
    rest: [p({ hip: [-2, 33], lean: 4, nh: [26, 42], fh: [34, 54], nf: [-14, 14], ff: [8, 16], look: 'focus', prop: 3, wind: [-3, 3] })],
  },
  // One out of the oven, thrown high.
  shot: {
    wind: [
      p({ hip: [-3, 24], lean: 8, twist: 0.6, farOver: true, nh: [15, 40], fh: [22, 46], fs: 'grip', chin: true, look: 'focus', prop: 1, head: [2, -1, 12] }),
      p({ hip: [-7, 23], lean: -10, twist: 0.7, farOver: true, fh: [-8, 70], fs: 'open', nh: [6, 34], nf: [-17, 0], ff: [15, 3], fa: 12, look: 'grit', prop: 1 }),
    ],
    hit: [p({ hip: [6, 23], lean: 14, twist: -0.7, farOver: true, fh: [43, 66], fs: 'open', nh: [-17, 30], nf: [-19, 1], na: -20, ff: [19, 0], look: 'grit', prop: 1, wind: [4, 0], smear: [{ kind: 'arc', at: [2, 50], r: 46, from: 142, to: 32, w: 13, ...FIRE }] })],
    rest: [p({ hip: [3, 24], lean: 14, twist: -0.4, farOver: true, fh: [38, 46], fs: 'open', nh: [-13, 26], look: 'focus' })],
  },
  // A hand. That is all. The other one stays behind its back.
  special: {
    wind: [0, 1, 0, 1, 0].map((k) => p({ hip: [-2, 26.4 - k * 0.8], lean: -3, twist: -0.4, farOver: true, fh: [33, 57 - k], fs: 'open', nh: [-15, 27], nearUnder: true, nf: [-14, 0], ff: [13, 0], head: [2, 1, -4], look: 'calm', prop: k * 2 })),
    hit: [p({ hip: [6, 24], lean: 12, twist: -0.8, farOver: true, fh: [48, 54], fs: 'open', nh: [-15, 28], nearUnder: true, nf: [-18, 1], na: -20, ff: [21, 0], look: 'focus', prop: 2, wind: [5, 0], smear: [{ kind: 'streak', a: [-10, 52], b: [50, 55], w: 22, ...FIRE }] })],
    rest: [p({ hip: [-2, 25.4], lean: 1, farOver: true, fh: [32, 46], fs: 'open', nh: [-12, 26], look: 'calm' })],
  },
  // The near arm goes out level like a stovepipe, the far hand holds the door open, and what was behind it comes out.
  beam: {
    wind: [
      p({ hip: [-4, 22], lean: 14, twist: 0.6, nh: [-12, 44], fh: [16, 50], head: [0, -1, 8], look: 'grit', wind: [0, -3] }),
      p({ hip: [-6, 19], lean: 20, twist: 0.5, nh: [-24, 42], fh: [10, 46], nf: [-20, 0], ff: [16, 0], head: [0, -2, 12], look: 'grit', prop: 1, wind: [0, -7] }),
    ],
    hit: [p({ hip: [0, 21.6], lean: 6, twist: 0.9, chin: true, head: [-4, 2, 0], nh: [44, 46], fh: [35, 62], fs: 'grip', nf: [-22, 0], na: -8, ff: [18, 0], look: 'shout', prop: 3, wind: [9, -2] })],
    rest: [p({ hip: [-3, 21], lean: 14, nh: [10, 44], fh: [30, 46], nf: [-20, 0], ff: [16, 0], look: 'down', prop: 3, wind: [2, 0] }), p({ hip: [-2, 24], lean: 6, nh: [-4, 26], fh: [30, 36], look: 'focus' })],
  },
  // It shows how wide the way is. Then it shows how wide the way is now.
  super: {
    wind: [
      p({ hip: [-2, 25], lean: 2, nh: [-20, 38], fh: [34, 46], ns: 'open', fs: 'open', look: 'calm' }),
      p({ hip: [-3, 27], lean: -10, nh: [-39, 58], fh: [40, 66], ns: 'flat', fs: 'flat', nf: [-18, 0], ff: [17, 0], head: [1, 1, -10], look: 'grit', wind: [0, -4] }),
    ],
    hit: [
      p({ hip: [2, 22], lean: 16, twist: 0.4, chin: true, nh: [36, 44], fh: [46, 47], nf: [-20, 0], ff: [20, 0], head: [-2, 1, 0], look: 'shout', wind: [3, 2], smear: [{ kind: 'arc', at: [4, 50], r: 44, from: 178, to: 24, w: 14, flat: 0.6, ...COLD }] }),
    ],
    rest: [p({ hip: [1, 21], lean: 18, twist: 0.4, chin: true, nh: [33, 41], fh: [43, 44], nf: [-20, 0], ff: [20, 0], head: [-1, 0, 6], look: 'grit' }), p({ hip: [-2, 25], lean: 1, nh: [-10, 26], fh: [28, 34], look: 'calm' })],
  },
};
