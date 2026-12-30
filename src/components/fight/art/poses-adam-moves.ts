// What Adam does with his feet on the floor: glove for the straight ones, iron for the quick ones, and a work boot
// for whoever is still there.

import type { Swing } from './book';
import { CHIP, HOT, p, PALE } from './poses-adam-base';

export const ADAM_STRIKES = {
  light1: {
    wind: [p({ hip: [-4, 26], lean: 2, twist: -0.7, nh: [-15, 45], fh: [21, 44] })],
    hit: [p({ chin: true, hip: [4, 25], lean: 12, twist: 1, nh: [33, 47], head: [-2, 1, 0], fh: [4, 42], nf: [-16, 1], na: -20, ff: [15, 0], look: 'shout', wind: [3, 0], smear: [{ kind: 'streak', a: [-14, 46], b: [36, 47], w: 14, ...CHIP }] })],
    rest: [p({ hip: [0, 26], lean: 12, twist: 0.5, nh: [20, 46], fh: [14, 43], nf: [-14, 0], ff: [13, 0] })],
  },
  light2: {
    wind: [p({ hip: [-3, 25], lean: 4, twist: 0.6, prop: 1, fh: [2, 60], farOver: true, nh: [0, 38] })],
    hit: [p({ hip: [6, 23], lean: 16, head: [-3, 1, 0], twist: -0.5, prop: 1, farOver: true, fh: [33, 39], nh: [-10, 36], nf: [-17, 1], na: -20, ff: [17, 0], look: 'grit', wind: [4, 1], smear: [{ kind: 'arc', at: [6, 44], r: 42, from: 115, to: -14, w: 11, flat: 0.62, ...HOT }] })],
    rest: [p({ hip: [2, 24], lean: 20, prop: 1, farOver: true, fh: [20, 28], nh: [-6, 38], nf: [-15, 0], ff: [14, 0] })],
  },
  light3: {
    wind: [p({ hip: [-6, 23], lean: -4, twist: -1, nh: [-19, 40], ns: 'open', fh: [20, 46], look: 'grit' })],
    hit: [p({ chin: true, hip: [8, 22], lean: 18, head: [-3, 1, 0], twist: 1, nh: [39, 43], ns: 'open', fh: [-6, 36], nf: [-19, 1], na: -28, ff: [20, 0], look: 'shout', wind: [6, 1], smear: [{ kind: 'streak', a: [-20, 40], b: [42, 43], w: 20, ...CHIP }] })],
    rest: [p({ hip: [4, 24], lean: 18, twist: 0.6, nh: [26, 44], fh: [4, 38], nf: [-16, 0], ff: [16, 0] })],
  },
  // Reboot: knee up to the chest, then the whole sole.
  light4: {
    wind: [
      p({ hip: [-3, 28], lean: 6, twist: 0.4, nf: [8, 18], na: 20, ff: [2, 0], nh: [2, 36], fh: [17, 46], look: 'grit' }),
      p({ hip: [-5, 30], lean: -10, twist: 0.5, nf: [16, 34], na: 60, ff: [0, 0], nh: [-10, 42], fh: [15, 50], head: [2, 0, 8], look: 'grit' }),
    ],
    hit: [p({ hip: [10, 30], lean: -30, twist: 0.7, nf: [51, 44], na: 78, ff: [1, 0], fa: -4, nh: [-22, 34], fh: [8, 56], head: [3, 0, 10], look: 'shout', wind: [6, -1], smear: [{ kind: 'streak', a: [-10, 34], b: [54, 44], w: 30, back: true, ...CHIP }] })],
    rest: [
      p({ hip: [6, 29], lean: -8, twist: 0.4, nf: [30, 20], na: 20, ff: [1, 0], nh: [-10, 38], fh: [16, 48], look: 'grit' }),
      p({ hip: [4, 24], lean: 16, twist: 0.4, nf: [20, 0], na: 4, ff: [-6, 0], nh: [6, 34], fh: [20, 38] }),
    ],
  },
  heavy: {
    wind: [
      p({ hip: [-7, 23], lean: -8, twist: -1, nh: [-22, 52], fh: [20, 48], ff: [13, 0], look: 'grit' }),
      p({ hip: [-9, 22], lean: -14, twist: -1, nh: [-24, 60], fh: [19, 50], ff: [14, 3], fa: 16, look: 'grit', head: [0, 0, 6] }),
    ],
    hit: [p({ chin: true, hip: [14, 21], lean: 26, twist: 1, nh: [47, 40], fh: [-6, 34], nf: [-20, 2], na: -40, ff: [27, 0], head: [-4, 2, -8], look: 'shout', wind: [8, 2], smear: [{ kind: 'arc', at: [8, 34], r: 50, from: 165, to: 12, w: 18, flat: 0.92, ...CHIP }] })],
    rest: [p({ hip: [12, 18], lean: 38, twist: 0.8, nh: [34, 22], fh: [-2, 34], nf: [-18, 0], na: -20, ff: [23, 0], look: 'grit' }), p({ hip: [4, 22], lean: 24, nh: [16, 32], fh: [16, 38], nf: [-15, 0], ff: [16, 0] })],
  },
  // Heat Sink: his back shows for a moment, then the iron comes round level with it.
  heavy2: {
    wind: [
      p({ hip: [4, 21], lean: 26, twist: 0.8, prop: 1, farOver: true, fh: [-8, 34], nh: [-18, 28], nf: [-14, 0], ff: [18, 0], look: 'grit', head: [0, 0, 8] }),
      p({ hip: [2, 23], lean: 8, twist: 1, prop: 1, farOver: true, fh: [-24, 46], nh: [-20, 34], nf: [-16, 0], ff: [14, 6], fa: 20, look: 'grit', head: [-1, 0, 2], wind: [-3, 0] }),
    ],
    hit: [p({ hip: [16, 24], lean: 12, twist: -1, prop: 1, farOver: true, fh: [46, 49], nh: [-12, 52], ns: 'open', nf: [-18, 2], na: -44, ff: [28, 0], head: [-3, 1, -6], look: 'shout', wind: [7, 1], smear: [{ kind: 'arc', at: [10, 48], r: 50, from: 196, to: -6, w: 22, flat: 0.34, ...HOT }] })],
    rest: [
      p({ hip: [14, 23], lean: 16, twist: -1, prop: 1, farOver: true, fh: [36, 60], nh: [-8, 44], nf: [-14, 0], na: -20, ff: [26, 0], look: 'grit' }),
      p({ hip: [4, 25], lean: 12, prop: 1, farOver: true, fh: [22, 50], nh: [0, 40], nf: [-14, 0], ff: [16, 0] }),
    ],
  },
  // Force Push: he sits right down on his back leg, and then all of him is in one straight line.
  heavy3: {
    wind: [
      p({ hip: [-8, 18], lean: 4, twist: -1, nh: [-26, 30], fh: [22, 44], fs: 'open', nf: [-18, 0], ff: [16, 0], look: 'grit' }),
      p({ hip: [-14, 17], lean: -12, twist: -1, nh: [-32, 34], ns: 'open', fh: [16, 48], fs: 'open', nf: [-20, 0], ff: [16, 6], fa: 26, head: [1, 0, 6], look: 'grit', wind: [-2, 2] }),
    ],
    hit: [p({ chin: true, hip: [17, 18], lean: 40, twist: 1, nh: [56, 43], ns: 'open', fh: [-26, 50], fs: 'open', nf: [-26, 3], na: -56, ff: [31, 0], head: [-3, 4, -24], look: 'shout', wind: [10, 2], smear: [{ kind: 'streak', a: [-36, 30], b: [58, 43], w: 34, ...CHIP }, { kind: 'arc', at: [44, 43], r: 24, from: 84, to: -84, w: 7, ...CHIP }] })],
    rest: [
      p({ hip: [15, 18], lean: 34, twist: 0.9, nh: [46, 40], ns: 'open', fh: [-16, 40], nf: [-22, 1], na: -30, ff: [29, 0], head: [-2, 2, -14], look: 'grit', wind: [2, 1] }),
      p({ hip: [5, 22], lean: 24, twist: 0.4, nh: [22, 32], fh: [10, 34], nf: [-16, 0], ff: [18, 0] }),
    ],
  },
  // Hard Fault: like a pitcher, knee up and the glove far behind him; then he goes over his own front foot.
  smash: {
    wind: [
      p({ hip: [-9, 22], lean: -14, twist: -1, nh: [-24, 60], fh: [19, 50], ff: [14, 3], fa: 16, look: 'grit', head: [0, 0, 6] }),
      p({ hip: [-8, 27], lean: -20, twist: -1, nh: [-32, 50], fh: [20, 58], fs: 'open', nf: [-10, 0], ff: [8, 22], fa: 10, look: 'grit', head: [1, 0, 8] }),
      p({ hip: [-9, 29], lean: -30, twist: -1, nh: [-38, 38], fh: [16, 66], fs: 'open', nf: [-9, 0], ff: [14, 34], fa: 24, look: 'grit', head: [2, 0, 12], wind: [-3, 2] }),
      p({ hip: [-10, 28], lean: -34, twist: -1, nh: [-40, 34], fh: [15, 66], fs: 'open', nf: [-9, 0], ff: [15, 35], fa: 26, look: 'shout', head: [2, 0, 14], wind: [-4, 3] }),
    ],
    hit: [p({ chin: true, hip: [16, 28], lean: 62, twist: 1, nh: [54, 17], fh: [-14, 50], fs: 'open', nf: [-24, 34], na: -80, ff: [22, 0], head: [-3, 4, -30], look: 'shout', wind: [8, 7], smear: [{ kind: 'arc', at: [6, 34], r: 58, from: 178, to: -18, w: 26, flat: 0.96, ...CHIP }] })],
    rest: [
      p({ hip: [14, 20], lean: 64, twist: 0.9, nh: [48, 8], fh: [-10, 34], nf: [-20, 12], na: -60, ff: [23, 0], head: [-2, 2, -14], look: 'grit', wind: [2, 4] }),
      p({ hip: [10, 15], lean: 44, twist: 0.6, nh: [32, 10], fh: [6, 22], nf: [-14, 0], na: -20, ff: [21, 0], look: 'grit' }),
      p({ hip: [2, 23], lean: 22, nh: [12, 32], fh: [18, 38], nf: [-14, 0], ff: [14, 0] }),
    ],
  },
  launch: {
    wind: [p({ hip: [-2, 14], lean: 36, twist: 0.4, prop: 1, farOver: true, fh: [4, 12], nh: [-8, 28], nf: [-15, 0], ff: [14, 0], look: 'grit' })],
    hit: [p({ hip: [5, 31], lean: -8, twist: -0.6, prop: 1, farOver: true, fh: [27, 74], nh: [-13, 34], nf: [-8, 3], na: -50, ff: [9, 1], fa: -20, head: [-1, 0, -16], look: 'shout', wind: [2, -6], smear: [{ kind: 'arc', at: [2, 46], r: 44, from: -62, to: 62, w: 15, ...HOT }] })],
    rest: [p({ hip: [2, 28], lean: 0, prop: 1, farOver: true, fh: [20, 66], nh: [-8, 38], nf: [-10, 0], na: -10, ff: [10, 0] })],
  },
  // Ground Loop: down on one hand, and the other leg once round.
  sweep: {
    wind: [p({ hip: [-4, 13], lean: 38, twist: -0.6, nh: [-14, 14], ns: 'open', fh: [12, 16], fs: 'open', nf: [-20, 0], ff: [8, 0], look: 'focus', head: [0, 0, 6] })],
    hit: [p({ hip: [4, 12], lean: -30, twist: 0.6, nh: [-20, 12], ns: 'open', fh: [14, 36], fs: 'open', nf: [45, 5], na: 24, ff: [-3, 0], fa: 0, head: [2, 0, 18], look: 'grit', wind: [6, 1], smear: [{ kind: 'arc', at: [2, 13], r: 48, from: -190, to: -8, w: 16, flat: 0.18, back: true, ...PALE }] })],
    rest: [p({ hip: [2, 15], lean: 14, twist: 0.4, nh: [-10, 16], fh: [16, 26], nf: [24, 1], na: 10, ff: [-8, 0], look: 'focus' })],
  },
  lunge: {
    wind: [p({ hip: [0, 20], lean: 26, twist: -0.8, nh: [-16, 34], fh: [22, 42], nf: [-18, 0], ff: [15, 0], look: 'grit', wind: [5, 1] })],
    hit: [p({ chin: true, hip: [6, 21], lean: 38, twist: 1, nh: [42, 38], fh: [-12, 34], nf: [-26, 5], na: -54, ff: [18, 0], head: [-3, 3, -14], look: 'shout', wind: [9, 2], smear: [{ kind: 'streak', a: [-40, 36], b: [44, 39], w: 19, ...CHIP }] })],
    rest: [p({ hip: [6, 18], lean: 36, twist: 0.4, nh: [26, 34], fh: [2, 28], nf: [-18, 0], na: -20, ff: [19, 0], look: 'grit', wind: [3, 2] })],
  },
  // Bus Crash: head down, shoulder first, and he does not brake.
  ram: {
    wind: [
      p({ hip: [-2, 19], lean: 34, twist: -0.4, nh: [-14, 30], fh: [10, 30], nf: [-18, 0], ff: [12, 8], fa: 12, look: 'grit', head: [0, 0, 10], wind: [3, 1] }),
      p({ hip: [2, 18], lean: 44, twist: 0.5, nh: [4, 28], fh: [2, 24], nf: [-20, 2], na: -40, ff: [14, 5], fa: 6, look: 'grit', head: [0, -1, 18], wind: [6, 1] }),
    ],
    hit: [p({ hip: [8, 21], lean: 54, twist: 1, nh: [20, 24], nb: -1, fh: [-20, 30], nf: [-30, 10], na: -76, ff: [12, 1], fa: -6, head: [-6, -1, 26], look: 'grit', wind: [11, 2], smear: [{ kind: 'arc', at: [4, 34], r: 40, from: 88, to: -50, w: 13, ...CHIP }, { kind: 'streak', a: [-52, 30], b: [30, 38], w: 34, back: true, ...PALE }] })],
    rest: [
      p({ hip: [8, 19], lean: 40, twist: 0.8, nh: [18, 26], fh: [-10, 30], nf: [-20, 1], na: -30, ff: [22, 0], fa: 10, look: 'grit', wind: [4, 2] }),
      p({ hip: [2, 22], lean: 22, twist: 0.3, nh: [12, 34], fh: [16, 38], nf: [-14, 0], ff: [16, 0] }),
    ],
  },
} satisfies Record<string, Swing>;
