// Null in the air, and what it does from far away.

import type { Book } from './book';
import { FAR_OFF, FAR_WALL, GONE, NEAR_OFF, NEAR_WALL, RED } from './null-parts';
import { CUT, p, PALE } from './poses-null-kit';

export const FAR_MOVES: Book['moves'] = {
  airLight: {
    wind: [p({ hip: [-2, 37], lean: 0, twist: 0.4, fh: [6, 60], nh: [-6, 40], nf: [-12, 14], ff: [4, 12], look: 'focus' })],
    hit: [p({ hip: [3, 36], lean: 26, twist: -0.8, farOver: true, fh: [35, 32], nh: [-14, 46], nf: [-18, 20], ff: [-4, 14], look: 'focus', head: [-2, 1, 0], wind: [4, 3], smear: [{ kind: 'arc', at: [4, 44], r: 40, from: 90, to: -20, w: 13, ...CUT }] })],
    rest: [p({ hip: [1, 36], lean: 14, fh: [24, 28], nh: [-6, 40], nf: [-14, 15], ff: [0, 12], look: 'focus' })],
  },
  // Rounding Error: once round its own middle, hem out like a plate.
  airLight2: {
    wind: [p({ hip: [-2, 38], lean: 10, twist: -1, nh: [-20, 40], fh: [12, 40], ns: 'fist', nf: [-20, 18], ff: [-10, 14], look: 'focus', wind: [3, 2] })],
    hit: [p({ hip: [2, 42], lean: -24, twist: 1, nh: [-24, 60], fh: [-10, 34], nf: [38, 42], ff: [32, 28], head: [-1, 1, -6], look: 'shout', wind: [-6, 2], smear: [{ kind: 'arc', at: [2, 42], r: 50, from: 200, to: -6, w: 17, flat: 0.42, ...CUT }] })],
    rest: [p({ hip: [1, 39], lean: -4, twist: 0.4, nh: [-12, 48], fh: [14, 40], nf: [12, 18], ff: [16, 16], look: 'focus', wind: [-3, 2] })],
  },
  // Truncate: everything below this line is cut off.
  airLight3: {
    wind: [p({ hip: [-4, 38], lean: -20, twist: -0.8, nh: [-24, 66], fh: [18, 58], ns: 'flat', nf: [2, 14], ff: [14, 18], head: [0, 0, -10], look: 'grit', prop: RED })],
    hit: [p({ hip: [6, 38], lean: 32, twist: 1, chin: true, nh: [36, 46], fh: [-16, 44], ns: 'flat', nf: [-26, 24], ff: [-10, 18], head: [-2, 2, -8], look: 'shout', prop: RED, wind: [7, 2], smear: [{ kind: 'streak', a: [-52, 50], b: [70, 44], w: 15, ...CUT }] })],
    rest: [p({ hip: [3, 37], lean: 20, twist: 0.4, nh: [26, 34], fh: [0, 42], ns: 'flat', nf: [-16, 17], ff: [0, 14], look: 'focus' })],
  },
  airHeavy: {
    wind: [p({ hip: [-3, 41], lean: -14, twist: -0.5, nh: [-14, 83], fh: [16, 57], nf: [0, 17], ff: [12, 19], look: 'shout', prop: RED })],
    hit: [p({ hip: [4, 44], lean: 40, twist: 1, chin: true, nh: [27, 30], fh: [-6, 57], ns: 'fist', prop: NEAR_WALL, nf: [-20, 35], ff: [-8, 29], look: 'shout', head: [-2, 3, -8], wind: [3, 7], smear: [{ kind: 'arc', at: [0, 49], r: 48, from: 108, to: -36, w: 20, ...CUT }] })],
    rest: [p({ hip: [2, 40], lean: 24, nh: [18, 26], fh: [6, 48], nf: [-14, 20], ff: [2, 16], look: 'focus', prop: RED })],
  },
  // Unhandled: head down, and two hands without arms clap together with him between them.
  airMix: {
    wind: [p({ hip: [-4, 58], lean: 0, rot: 150, nh: [-24, 80], fh: [20, 84], nf: [-12, 30], ff: [4, 28], look: 'smile', prop: RED + NEAR_WALL + FAR_WALL, wind: [0, 8] })],
    hit: [p({ hip: [-2, 44], lean: 20, twist: 0.2, nh: [28, 40], fh: [52, 44], nf: [-24, 22], ff: [-12, 16], head: [-1, 1, -10], look: 'shout', prop: RED + NEAR_OFF + FAR_OFF + NEAR_WALL + FAR_WALL, wind: [4, 4], smear: [{ kind: 'streak', a: [-20, 44], b: [44, 42], w: 28, ...CUT }] })],
    rest: [p({ hip: [-2, 41], lean: 8, nh: [16, 46], fh: [36, 48], nf: [-12, 16], ff: [2, 14], look: 'focus', prop: NEAR_OFF + FAR_OFF })],
  },
  // Use After Free: steps out of itself, and is somewhere else when the rest goes off.
  special: {
    wind: [p({ hip: [0, 30], lean: 4, twist: 0.4, nh: [16, 50], fh: [18, 44], ns: 'fist', fs: 'fist', nf: [-8, 4], ff: [6, 4], head: [0, -1, 14], look: 'focus' })],
    hit: [
      p({ hip: [0, 34], lean: -4, nh: [-20, 44], fh: [24, 46], look: 'shout', prop: GONE + RED, wind: [0, -4] }),
    ],
    rest: [p({ hip: [0, 36], lean: -6, twist: 0.3, nh: [10, 60], fh: [18, 40], ns: 'point', nf: [-6, 7], ff: [8, 7], head: [0, 0, -4], look: 'smile', wind: [0, 3] }), p({ hip: [0, 34], lean: 0, nh: [4, 48], fh: [18, 40], ns: 'fist', look: 'smile' })],
  },
  // Stack Trace: both sleeves up to the hole, and the whole log comes out of it.
  beam: {
    wind: [
      p({ hip: [-4, 31], lean: 14, nh: [16, 58], fh: [20, 60], ns: 'fist', fs: 'fist', nf: [-12, 5], ff: [4, 4], head: [0, -2, 18], look: 'focus' }),
      p({ hip: [-6, 32], lean: -10, nh: [-24, 60], fh: [18, 74], ns: 'grip', fs: 'grip', nf: [-4, 6], ff: [10, 6], head: [-1, 0, -14], look: 'grit', prop: RED, wind: [2, -4] }),
    ],
    hit: [p({ hip: [-8, 30], lean: 12, twist: 0.2, nh: [-32, 40], fh: [16, 26], ns: 'open', fs: 'grip', nf: [-24, 12], ff: [-10, 6], head: [2, 1, 0], look: 'shout', prop: RED, wind: [8, 0], smear: [{ kind: 'streak', a: [-20, 58], b: [40, 58], w: 16, ...PALE }] })],
    rest: [p({ hip: [-4, 29], lean: 22, nh: [2, 24], fh: [16, 28], nf: [-14, 6], ff: [2, 4], head: [1, -2, 20], look: 'hurt', wind: [2, 2] })],
  },
  super: {
    wind: [p({ hip: [-2, 26], lean: 24, nh: [8, 28], fh: [14, 32], ns: 'fist', fs: 'fist', head: [0, -2, 18], look: 'hurt', prop: RED }), p({ hip: [-3, 35], lean: -10, twist: -0.6, nh: [-22, 62], fh: [16, 60], look: 'shout', prop: RED, wind: [0, -5] })],
    hit: [
      p({ hip: [4, 34], lean: 20, twist: 1, chin: true, nh: [34, 40], fh: [2, 50], nf: [-14, 8], ff: [2, 6], look: 'shout', prop: RED, head: [-3, 1, 0], wind: [5, -2], smear: [{ kind: 'arc', at: [4, 42], r: 42, from: 130, to: -10, w: 18, ...CUT }] }),
      // It types: one hand, then the other, and the keys are nowhere near the arms.
      p({ hip: [0, 38], lean: 4, nh: [30, 28], fh: [22, 62], ns: 'point', nf: [-14, 8], ff: [10, 7], look: 'shout', prop: RED + NEAR_OFF, wind: [1, -6] }),
      p({ hip: [0, 39], lean: 2, nh: [18, 58], fh: [34, 32], fs: 'point', nf: [-13, 9], ff: [11, 8], look: 'shout', prop: RED + FAR_OFF, wind: [2, -7] }),
      p({ hip: [0, 35], lean: 24, nh: [22, 18], fh: [28, 22], ns: 'fist', fs: 'fist', nf: [-17, 5], ff: [14, 5], look: 'shout', prop: RED, wind: [0, -8], smear: [{ kind: 'arc', at: [0, 44], r: 46, from: 110, to: -34, w: 20, ...CUT }] }),
    ],
    rest: [p({ hip: [0, 33], lean: 18, nh: [4, 24], fh: [18, 26], head: [1, -2, 16], look: 'focus' })],
    miss: [p({ hip: [4, 29], lean: 30, nh: [18, 20], fh: [14, 24], head: [2, -3, 22], look: 'hurt' })],
  },
};
