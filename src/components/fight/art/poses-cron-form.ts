// Cron in the Leap Second: the one second a year that belongs to nobody. He stands taller, his blades hang off the hours
// by themselves, and he looks at nothing in particular, because he has already seen it.

import type { Book, Swing } from './book';
import type { Pose } from './pose';
import { hours } from './poses-cron-moves';
import { EDGE, p as plain, STAB, THIN, type Set } from './poses-cron-stance';

/** Ten past ten: the way clocks stand in a shop window. */
const G: Set = { hip: [-1, 30], lean: -4, nh: [-22, 46], long: 140, fh: [23, 48], short: 40, nf: [-10, 0], ff: [10, 0], head: [1, 1, -4], look: 'focus', wind: [1, -2] };
const p = (d: Set): Pose => plain({ ...G, ...d });

const moves: Partial<Record<string, Swing>> = {
  // Twice round, and the second time he is not there.
  light4: {
    wind: [p({ hip: [-4, 27], lean: 6, twist: -1, nh: [-22, 46], long: 176, fh: [4, 50], short: 168, farOver: true, look: 'grit', wind: [-6, 2] })],
    hit: [
      p({ hip: [10, 25], lean: 16, twist: 0.8, chin: true, nh: [45, 42], long: -6, fh: [-18, 52], short: 172, nf: [-23, 1], na: -30, ff: [24, 0], look: 'grit', wind: [14, 3], smear: [{ kind: 'arc', at: [6, 42], r: 76, from: 188, to: 354, w: 26, flat: 0.3, ...EDGE }, { kind: 'arc', at: [6, 50], r: 62, from: 168, to: 20, w: 12, flat: 0.34, back: true, ...THIN }] }),
      p({ hip: [12, 30], lean: -2, twist: 0.6, chin: true, nh: [34, 70], long: 56, fh: [-14, 34], short: 236, nf: [-12, 5], na: -46, ff: [20, 0], head: [2, 1, -14], look: 'shout', wind: [8, -8], smear: [{ kind: 'arc', at: [8, 52], r: 58, from: -150, to: 54, w: 26, ...EDGE }] }),
    ],
    rest: [p({ hip: [8, 28], lean: 2, nh: [24, 74], long: 84, nb: -1, chin: true, fh: [-10, 38], short: 220, ff: [17, 0], look: 'focus', wind: [3, -3] }), p({ hip: [1, 29], nh: [-10, 60], long: 130, nb: -1 })],
  },
  // The whole dial at once: he turns so fast that he has all twelve hands.
  heavy3: {
    wind: [
      p({ hip: [-4, 24], lean: 14, nh: [-22, 30], long: 226, fh: [16, 60], short: 46, nf: [-17, 0], ff: [12, 0], look: 'focus', wind: [-2, 3] }),
      p({ hip: [-1, 33], lean: -12, chin: true, nh: [-14, 74], long: 118, nb: -1, fh: [22, 28], short: -58, nf: [-8, 5], na: -50, ff: [12, 12], fa: -10, look: 'grit', wind: [-3, -8] }),
    ],
    hit: [p({ hip: [10, 34], lean: 8, twist: 1, chin: true, nh: [36, 58], long: 30, fh: [-18, 36], short: 210, nf: [-6, 12], na: -50, ff: [20, 20], fa: -10, head: [1, 1, -10], look: 'shout', wind: [8, 10], smear: [{ kind: 'arc', at: [10, 54], r: 60, from: 392, to: 32, w: 22, ...EDGE }, { kind: 'arc', at: [10, 54], r: 44, from: 210, to: -148, w: 10, back: true, ...THIN }] })],
    rest: [p({ hip: [10, 21], lean: 30, twist: 0.8, nh: [34, 18], long: -30, fh: [-10, 44], short: 160, nf: [-22, 0], ff: [25, 0], look: 'focus', wind: [4, 8] }), p({ hip: [3, 28], nh: [-8, 34], long: 190, ff: [15, 0] })],
  },
  // Throws three, without looking.
  shot: {
    wind: [p({ hip: [-2, 30], twist: 0.7, farOver: true, fh: [0, 60], short: 140, look: 'calm' })],
    hit: [p({ hip: [1, 30], lean: -2, twist: -0.8, farOver: true, fh: [33, 62], short: 20, nh: [-23, 46], long: 160, nf: [-12, 0], ff: [12, 0], look: 'calm', wind: [3, -2], smear: [{ kind: 'arc', at: [6, 50], r: 46, from: 160, to: -40, w: 14, ...EDGE }] })],
    rest: [p({ hip: [0, 30], twist: -0.4, farOver: true, fh: [30, 54], short: 34 })],
  },
  special: {
    wind: [p({ hip: [-1, 31], lean: -6, fh: [18, 74], short: 88, fb: -1, chin: true, look: 'calm', wind: [0, -5] })],
    hit: [p({ hip: [2, 28], lean: 6, twist: -0.8, farOver: true, fh: [37, 42], short: -50, nh: [-20, 56], long: 130, nf: [-14, 0], ff: [14, 0], look: 'focus', wind: [3, 4], smear: [{ kind: 'arc', at: [12, 48], r: 48, from: 100, to: -40, w: 14, ...EDGE }] })],
    rest: [p({ hip: [-1, 31], lean: -7, nh: [-14, 36], long: 236, fh: [15, 38], short: -52, head: [0, 0, 10], look: 'smile' })],
  },
  // Holds the long hand in one hand, at the end of a straight arm. That is enough.
  beam: {
    wind: [
      p({ hip: [-3, 28], lean: -4, twist: -0.8, nh: [-22, 62], long: 90, fh: [20, 48], short: 80, look: 'calm', wind: [-1, -4] }),
      p({ hip: [-4, 26], lean: -4, twist: -0.6, nh: [-24, 50], long: 30, fh: [18, 52], short: 100, nf: [-16, 0], ff: [13, 0], look: 'focus', wind: [-2, -7] }),
    ],
    hit: [p({ hip: [1, 26], lean: 4, twist: 1, chin: true, nh: [31, 48], long: 0, fh: [-20, 44], short: 214, nf: [-19, 0], ff: [18, 0], head: [1, 0, -4], look: 'focus', wind: [10, -2] })],
    rest: [p({ hip: [0, 29], twist: 0.6, nh: [24, 40], long: -30, fh: [-14, 40], short: 200, look: 'calm', wind: [3, 0] })],
  },
  // Year 2038. He raises one finger of a hand. The counter runs out. Then everything that was going to happen has happened.
  final: {
    wind: [
      p({ hip: [-1, 31], lean: -4, nh: [-15, 36], long: 250, fh: [20, 66], short: 88, fb: -1, chin: true, look: 'calm', wind: [0, -4] }),
      p({ hip: [-1, 32], lean: -6, nh: [-16, 38], long: 244, fh: [17, 78], short: 90, fb: -1, chin: true, nf: [-7, 0], ff: [7, 0], head: [0, 1, -10], look: 'focus', wind: [0, -9] }),
    ],
    hit: [
      p({ hip: [3, 27], lean: 10, twist: -0.8, farOver: true, fh: [38, 50], short: 0, nh: [-22, 50], long: 164, nf: [-18, 0], ff: [17, 0], look: 'shout', wind: [6, 3], smear: [{ kind: 'arc', at: [6, 46], r: 56, from: 100, to: 0, w: 18, ...EDGE }] }),
      ...hours({ wind: [0, -8] }),
      p({ hip: [16, 17], lean: 26, twist: 1, chin: true, nh: [48, 42], long: 0, fh: [-22, 52], short: 176, nf: [-34, 0], na: -14, ff: [37, 0], head: [2, 1, -14], look: 'shout', wind: [14, 2], smear: [{ kind: 'streak', a: [-70, 40], b: [87, 42.6], w: 30, ...STAB }] }),
    ],
    rest: [
      p({ hip: [15, 17.6], lean: 24, twist: 1, chin: true, nh: [46, 42], long: 2, fh: [-20, 50], short: 180, nf: [-33, 0], na: -10, ff: [36, 0], look: 'focus', wind: [3, 2] }),
      p({ hip: [0, 31], lean: -4, nh: [-15, 36], long: 226, fh: [16, 38], short: -50, nf: [-8, 0], ff: [8, 0], head: [0, 0, 12], look: 'calm' }),
    ],
    miss: [p({ hip: [-1, 30], lean: 0, nh: [-14, 34], long: 260, fh: [18, 54], short: 60, head: [1, -1, 18], look: 'down' })],
  },
};

export const CRON_FORM: NonNullable<Book['form']> = {
  guard: p({}),
  idle: [p({}), p({ hip: [-1, 31], nh: [-23, 48], long: 136, fh: [24, 50], short: 44, wind: [1, -5] }), p({ hip: [-1, 29.4], nh: [-22, 45], long: 143, fh: [23, 47], short: 37, wind: [2, 1] })],
  // Doesn't seem to step at all: heel, and he is further on.
  walk: [
    p({ hip: [2, 28.6], lean: 8, nf: [-15, 3], na: -30, ff: [15, 0], fa: 10, nh: [-22, 42], long: 160, fh: [22, 46], short: 30, wind: [6, 0] }),
    p({ hip: [3, 30.6], lean: 7, nf: [0, 5], na: -8, ff: [4, 0], nh: [-22, 44], long: 156, fh: [23, 47], short: 34, wind: [5, 2] }),
    p({ hip: [2, 28.6], lean: 8, nf: [15, 0], na: 10, ff: [-15, 3], fa: -30, nh: [-22, 42], long: 152, fh: [22, 46], short: 38, wind: [6, 0] }),
    p({ hip: [3, 30.6], lean: 7, nf: [4, 0], ff: [0, 5], fa: -8, nh: [-22, 44], long: 156, fh: [23, 47], short: 34, wind: [5, 2] }),
  ],
  back: [
    p({ hip: [-3, 29], lean: -9, nf: [-15, 0], ff: [11, 0], fa: 14, nh: [-20, 38], long: 200, fh: [22, 54], short: 60, wind: [-5, 1] }),
    p({ hip: [-3, 30.6], lean: -10, nf: [-5, 0], ff: [-1, 4], nh: [-20, 39], long: 204, fh: [22, 55], short: 64, wind: [-4, 2] }),
    p({ hip: [-3, 29], lean: -9, nf: [10, 0], na: 14, ff: [-13, 0], nh: [-20, 38], long: 200, fh: [22, 54], short: 60, wind: [-5, 1] }),
    p({ hip: [-3, 30.6], lean: -10, nf: [-2, 4], ff: [-4, 0], nh: [-20, 39], long: 204, fh: [22, 55], short: 64, wind: [-4, 2] }),
  ],
  // Arms crossed over the works, blades along his shoulders: he lets it run.
  charge: [
    p({ hip: [0, 30], lean: -6, chin: true, nh: [14, 48], long: 118, fh: [2, 46], short: 62, farOver: true, nf: [-9, 0], ff: [9, 0], head: [0, 1, -12], look: 'grit', wind: [0, -9] }),
    p({ hip: [0, 29], lean: -8, chin: true, nh: [14, 49], long: 114, fh: [2, 47], short: 66, farOver: true, nf: [-9, 0], ff: [9, 0], head: [0, 1, -16], look: 'shout', wind: [0, -14] }),
  ],
  dash: [
    p({ hip: [4, 27], lean: 24, nf: [-17, 4], na: -40, ff: [13, 9], fa: -10, nh: [-22, 44], long: 176, fh: [22, 42], short: 0, look: 'focus', wind: [10, 1] }),
    p({ hip: [8, 27], lean: 48, nf: [-26, 15], na: -74, ff: [-10, 10], fa: -66, nh: [-20, 52], long: 168, fh: [34, 46], short: -4, head: [2, 1, -26], look: 'focus', wind: [17, 2] }),
    p({ hip: [3, 28], lean: 10, nf: [-14, 0], ff: [14, 0], nh: [-20, 46], long: 150, fh: [22, 46], short: 36, wind: [7, 0] }),
  ],
  backdash: [
    p({ hip: [-5, 28], lean: -14, nf: [-13, 0], ff: [14, 8], fa: 34, nh: [-16, 44], long: 150, fh: [22, 54], short: 40, wind: [-8, 0] }),
    p({ hip: [-6, 31], lean: -26, nf: [-6, 10], na: -20, ff: [20, 18], fa: 50, nh: [-24, 54], long: 130, fh: [18, 62], short: 40, head: [0, 1, 8], wind: [-15, 1] }),
    p({ hip: [-4, 26], lean: 6, nf: [-16, 0], ff: [13, 0], nh: [-20, 40], long: 150, fh: [20, 42], short: 34, wind: [-5, 4] }),
  ],
  // Stands in the air as if it were a floor, ankles crossed.
  fly: {
    hover: [
      p({ hip: [0, 37], lean: -5, nh: [-23, 52], long: 140, fh: [24, 54], short: 40, nf: [5, 9], na: -50, ff: [0, 11], fa: -44, wind: [0, 7] }),
      p({ hip: [0, 38], lean: -5, nh: [-24, 55], long: 134, fh: [25, 57], short: 46, nf: [4, 9], na: -54, ff: [-1, 10], fa: -48, wind: [0, 12] }),
    ],
    ahead: p({ hip: [0, 39], lean: 26, rot: 40, head: [2, 2, -46], nh: [-22, 50], long: 214, fh: [16, 62], short: 44, nf: [-7, 9], na: -70, ff: [1, 9], fa: -66, look: 'focus', wind: [17, 2] }),
    back: p({ hip: [0, 38], lean: -14, rot: -18, head: [0, 0, 8], nh: [-22, 44], long: 206, fh: [20, 58], short: 60, nf: [3, 10], na: -34, ff: [12, 18], fa: -10, look: 'calm', wind: [-15, 3] }),
    up: p({ hip: [0, 35], lean: -4, head: [0, 1, -14], chin: true, nh: [-9, 74], long: 100, nb: -1, fh: [14, 75], short: 84, fb: -1, nf: [-3, 5], na: -74, ff: [4, 8], fa: -66, look: 'focus', wind: [0, -16] }),
    down: p({ hip: [0, 37], lean: 10, head: [1, -1, 16], nh: [-16, 34], long: 262, fh: [18, 34], short: -82, nf: [-6, 18], na: -30, ff: [9, 24], fa: -20, look: 'focus', wind: [0, 18] }),
  },
  strain: [
    p({ hip: [-2, 24], lean: 14, twist: 1, chin: true, nh: [32, 48], long: 0, fh: [-20, 46], short: 206, nf: [-24, 0], na: -10, ff: [18, 0], look: 'shout', wind: [12, 0] }),
    p({ hip: [-3, 23.4], lean: 16, twist: 1, chin: true, nh: [31, 47], long: 1, fh: [-20, 45], short: 208, nf: [-24, 0], na: -10, ff: [18, 0], look: 'shout', wind: [13, 3] }),
  ],
  // The blades stay up by themselves; he only straightens his collar.
  win: [
    p({ hip: [0, 31], lean: -4, nh: [-22, 50], long: 140, fh: [10, 56], gone: 2, fs: 'grip', fb: -1, farOver: true, nf: [-7, 0], ff: [7, 0], head: [0, 1, -2], look: 'smile', wind: [1, -4] }),
    p({ hip: [0, 30.4], lean: -5, nh: [-22, 51], long: 136, fh: [10, 57], gone: 2, fs: 'grip', fb: -1, farOver: true, nf: [-7, 0], ff: [7, 0], head: [0, 1, -8], look: 'smile', wind: [1, -9] }),
  ],
  moves: moves as NonNullable<Book['form']>['moves'],
};
