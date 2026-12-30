// Cron's poses. Upright, exact, never in a hurry: he is always where he meant to be, a moment before it matters.

import type { Book } from './book';
import { CRON_FORM } from './poses-cron-form';
import { CRON_MOVES } from './poses-cron-moves';
import { p } from './poses-cron-stance';

export const CRON: Book = {
  guard: p({}),
  idle: [p({}), p({ hip: [-2, 28], lean: 3, nh: [-13.4, 32.6], long: 211, fh: [18.6, 40.6], short: 58 })],
  // Long even steps, one per second, the short hand beating time.
  walk: [
    p({ hip: [0, 27.4], lean: 6, nf: [-17, 2], na: -24, ff: [17, 0], fa: 14, nh: [-8, 34], long: 200, fh: [16, 42], short: 48, wind: [3, 0] }),
    p({ hip: [1, 30], lean: 5, nf: [-1, 8], na: -8, ff: [4, 0], nh: [-12, 34], long: 206, fh: [18, 44], short: 60, wind: [2, 1] }),
    p({ hip: [0, 27.4], lean: 6, nf: [17, 0], na: 14, ff: [-17, 2], fa: -24, nh: [-17, 34], long: 212, fh: [20, 46], short: 76, wind: [3, 0] }),
    p({ hip: [1, 30], lean: 5, nf: [4, 0], ff: [-1, 8], fa: -8, nh: [-13, 34], long: 206, fh: [18, 44], short: 62, wind: [2, 1] }),
  ],
  // Anticlockwise: points forward, feet back.
  back: [
    p({ hip: [-3, 27.6], lean: -3, nf: [-17, 0], ff: [13, 0], fa: 12, nh: [-4, 36], long: 16, fh: [18, 48], short: 74, wind: [-2, 0] }),
    p({ hip: [-3, 30], lean: -4, nf: [-6, 0], ff: [-1, 6], nh: [-4, 37], long: 18, fh: [18, 49], short: 78, wind: [-2, 1] }),
    p({ hip: [-3, 27.6], lean: -3, nf: [12, 0], na: 12, ff: [-15, 0], nh: [-4, 36], long: 16, fh: [18, 48], short: 74, wind: [-2, 0] }),
    p({ hip: [-3, 30], lean: -4, nf: [-3, 6], ff: [-4, 0], nh: [-4, 37], long: 18, fh: [18, 49], short: 78, wind: [-2, 1] }),
  ],
  crouch: p({ hip: [-2, 17], lean: 26, nh: [-16, 24], long: 196, fh: [16, 26], short: 30, look: 'focus' }),
  jump: [
    p({ hip: [0, 35], lean: 2, nf: [-6, 5], na: -50, ff: [8, 18], fa: -10, nh: [-14, 30], long: 246, fh: [18, 62], short: 80, look: 'focus', wind: [0, -6] }),
    p({ hip: [0, 36], lean: 8, nf: [-10, 16], na: -24, ff: [10, 22], nh: [-18, 42], long: 190, fh: [20, 52], short: 40, look: 'focus', wind: [1, 2] }),
    p({ hip: [0, 34], lean: 2, nf: [-10, 9], na: -14, ff: [10, 6], fa: 6, nh: [-20, 58], long: 152, fh: [22, 60], short: 34, look: 'focus', wind: [0, 11] }),
  ],
  land: p({ hip: [-2, 17], lean: 24, nh: [-20, 26], long: 184, fh: [18, 26], short: 10, nf: [-16, 0], ff: [15, 0], look: 'focus', wind: [0, 8] }),
  // Heel, point, gone: body like an arrow, blades laid back along it.
  dash: [
    p({ hip: [2, 24], lean: 20, nf: [-19, 1], na: -30, ff: [15, 6], fa: 10, nh: [-18, 34], long: 186, fh: [4, 38], short: 190, look: 'focus', wind: [6, 0] }),
    p({ hip: [7, 23], lean: 42, nf: [-27, 9], na: -62, ff: [17, 1], nh: [-18, 46], long: 170, fh: [-6, 38], short: 176, head: [2, 1, -22], look: 'focus', wind: [13, 2] }),
    p({ hip: [2, 26], lean: 14, nf: [-17, 0], na: -10, ff: [16, 0], nh: [-15, 36], long: 194, fh: [14, 42], short: 60, look: 'focus', wind: [6, 1] }),
  ],
  backdash: [
    p({ hip: [-5, 27], lean: -10, nf: [-15, 0], ff: [14, 6], fa: 28, nh: [0, 40], long: 10, fh: [18, 50], short: 60, look: 'focus', wind: [-5, 0] }),
    p({ hip: [-6, 29], lean: -22, nf: [-10, 7], ff: [20, 14], fa: 48, nh: [10, 48], long: 4, fh: [16, 58], short: 50, head: [0, 0, 8], look: 'focus', wind: [-12, 1] }),
    p({ hip: [-5, 22], lean: 14, nf: [-18, 0], ff: [14, 0], nh: [-12, 28], long: 194, fh: [18, 36], short: 40, look: 'focus', wind: [-4, 4] }),
  ],
  // Both hands crossed in front of him: ten to two.
  block: p({ hip: [-4, 25], lean: 2, twist: 0.6, chin: true, nf: [-17, 0], ff: [13, 0], nh: [18, 40], long: 62, fh: [24, 38], short: 116, head: [-2, 0, 6], look: 'focus' }),
  blockstun: p({ hip: [-9, 23], lean: -9, twist: 0.6, chin: true, nf: [-20, 0], ff: [12, 0], fa: 12, nh: [10, 42], long: 72, fh: [16, 40], short: 124, head: [-2, 0, 2], look: 'grit', wind: [-6, 1] }),
  airBlock: p({ hip: [-2, 35], lean: 10, twist: 0.6, chin: true, nf: [-8, 15], na: -26, ff: [10, 22], nh: [20, 48], long: 62, fh: [26, 46], short: 116, head: [-2, 0, 6], look: 'focus', wind: [1, 5] }),
  hurt: [
    p({ hip: [-6, 26], lean: -20, twist: -0.3, head: [-3, 0, -24], nh: [-26, 44], long: 222, fh: [16, 34], short: -60, nf: [-16, 0], ff: [12, 3], fa: 22, look: 'hurt', wind: [-9, 3] }),
    p({ hip: [-8, 25], lean: 6, twist: 0.5, head: [-4, -1, -10], nh: [2, 26], long: -120, fh: [8, 30], short: -80, nf: [-19, 0], ff: [9, 0], look: 'hurt', wind: [-6, 4] }),
  ],
  hurtLow: [
    p({ hip: [-9, 24], lean: 42, head: [4, -3, 22], nh: [4, 18], long: -140, fh: [12, 24], short: -30, nf: [-16, 0], ff: [9, 0], look: 'hurt', wind: [-6, 6] }),
    p({ hip: [-5, 21], lean: 28, twist: -0.4, head: [5, -2, 30], nh: [-18, 18], long: 210, fh: [20, 26], short: -70, nf: [-17, 0], na: -20, ff: [11, 0], look: 'hurt', wind: [-3, 6] }),
  ],
  launched: p({ hip: [0, 35], lean: -22, rot: -20, nh: [-24, 56], long: 100, fh: [18, 66], short: 30, nf: [6, 13], ff: [18, 22], na: -20, fa: 10, look: 'hurt', wind: [-6, 5] }),
  // Flat out, hat first, both hands trailing.
  blown: [
    p({ hip: [-4, 39], lean: 26, rot: -84, head: [3, -1, 26], nh: [20, 26], long: -52, fh: [28, 36], short: -20, nf: [-2, 8], na: -30, ff: [12, 14], fa: 10, look: 'hurt', wind: [-10, -2] }),
    p({ hip: [-4, 39], lean: 34, rot: -90, head: [4, -2, 32], nh: [24, 20], long: -66, fh: [24, 40], short: 10, nf: [4, 8], na: 0, ff: [8, 14], fa: -10, look: 'hurt', wind: [-10, 3] }),
  ],
  spiked: p({ hip: [0, 52], lean: 10, rot: 152, head: [1, -2, 12], nh: [-20, 74], long: 108, fh: [20, 70], short: 60, nf: [-8, 28], na: -30, ff: [10, 24], fa: -40, look: 'hurt', wind: [0, -10] }),
  tripped: p({ hip: [-4, 28], lean: 26, rot: -54, head: [0, 0, 12], nh: [-16, 44], long: 150, fh: [24, 52], short: 60, nf: [12, 16], na: 20, ff: [24, 26], fa: 44, look: 'hurt', wind: [-4, 6] }),
  splat: p({ hip: [-9, 36], lean: -12, head: [-2, -1, 26], nh: [-28, 58], long: 118, fh: [14, 70], short: 64, nb: -1, fb: -1, nf: [-18, 14], na: -40, ff: [6, 16], fa: 10, look: 'out', wind: [-2, 4] }),
  // Runs down: slower, slower, and stops.
  crumple: [
    p({ hip: [-3, 25], lean: 16, head: [4, -2, 26], nh: [-11, 23], long: 222, fh: [12, 24], short: -84, nf: [-13, 0], ff: [9, 0], look: 'hurt' }),
    p({ hip: [-2, 17], lean: 10, head: [4, -3, 34], nh: [-12, 14], long: 182, fh: [14, 14], short: 0, nf: [-18, 2], na: -60, ff: [-8, 2], fa: -56, look: 'out' }),
    p({ hip: [2, 13], lean: 56, head: [4, -3, 20], nh: [8, 5], long: 4, fh: [22, 6], short: 8, nf: [-20, 3], na: -70, ff: [-11, 3], fa: -70, look: 'out' }),
  ],
  down: p({ hip: [2, 13], rot: -90, lean: 0, head: [0, 0, 0], nh: [-7, 33], long: 88, fh: [-1, 48], short: 98, nf: [4, -11], ff: [7, -6], look: 'hurt' }),
  rise: [
    p({ hip: [-5, 15], lean: 34, nh: [-14, 9], long: 180, fh: [18, 10], short: 6, nf: [6, 0], ff: [16, 0], look: 'hurt' }),
    p({ hip: [-3, 20], lean: 30, nh: [4, 24], long: -78, fh: [18, 24], short: -10, nf: [-17, 0], na: -14, ff: [13, 0], look: 'grit' }),
  ],
  // The spring has slipped: arms anywhere, hat over one eye.
  broken: [
    p({ hip: [-3, 25], lean: 18, head: [4, -2, 28], nh: [-10, 22], long: 250, fh: [18, 24], short: -60, nf: [-13, 0], ff: [11, 0], look: 'down' }),
    p({ hip: [-6, 26], lean: -14, head: [-2, 0, -20], nh: [-20, 28], long: 262, fh: [8, 26], short: -100, nf: [-15, 0], ff: [11, 0], fa: 8, look: 'hurt' }),
  ],
  // Winds himself up by the knob of his hat, click by click.
  charge: [
    p({ hip: [-1, 25], lean: 4, nh: [-15, 66], gone: 1, ns: 'grip', nb: -1, fh: [18, 36], short: -30, nf: [-14, 0], ff: [13, 0], head: [1, 0, 8], look: 'grit', wind: [0, -4] }),
    p({ hip: [-1, 24], lean: 5, nh: [-11, 70], gone: 1, ns: 'fist', nb: -1, fh: [19, 34], short: -36, nf: [-14, 0], ff: [13, 0], head: [1, 0, 10], look: 'grit', wind: [0, -8] }),
  ],
  overclock: {
    // Stands very straight, and very still, while everything about him runs faster.
    wind: [
      p({ hip: [-1, 28], lean: 2, nh: [-8, 32], long: 268, fh: [10, 32], short: -88, nf: [-9, 0], ff: [8, 0], head: [1, -1, 12], look: 'calm' }),
      p({ hip: [-1, 25], lean: 10, twist: 0.3, chin: true, nh: [6, 46], long: 74, fh: [12, 45], short: 104, nf: [-13, 0], ff: [11, 0], head: [1, -1, 16], look: 'focus', wind: [0, -5] }),
      p({ hip: [-1, 21], lean: 20, twist: 0.3, chin: true, nh: [10, 38], long: 80, fh: [16, 37], short: 98, nf: [-16, 0], ff: [14, 0], head: [2, -1, 18], look: 'shout', wind: [0, -10] }),
    ],
    go: [
      p({ hip: [0, 31], lean: -10, nh: [-24, 56], long: 135, fh: [26, 60], short: 45, nf: [-15, 0], ff: [14, 0], head: [-1, 1, -18], look: 'shout', wind: [0, -15] }),
      p({ hip: [0, 30], lean: -8, nh: [-25, 53], long: 130, fh: [27, 57], short: 50, nf: [-15, 0], ff: [14, 0], head: [-1, 1, -14], look: 'shout', wind: [1, -13] }),
      p({ hip: [-1, 28], lean: 1, nh: [-16, 40], long: 180, fh: [20, 46], short: 70, nf: [-13, 0], ff: [12, 0], look: 'focus', wind: [0, -6] }),
    ],
  },
  // On the hour: a bow, hat touched, long hand behind his back.
  win: [
    p({ hip: [-1, 30], lean: -2, nh: [-14, 34], long: 222, fh: [18, 66], gone: 2, fs: 'flat', fb: -1, nf: [-8, 0], ff: [7, 0], look: 'smile' }),
    p({ hip: [-2, 29], lean: 20, nh: [-16, 38], long: 190, fh: [28, 50], gone: 2, fs: 'open', nf: [-10, 0], ff: [9, 0], head: [1, -1, 20], look: 'smile', wind: [1, 2] }),
    p({ hip: [-1, 30], lean: -2, nh: [-14, 34], long: 226, fh: [18, 64], gone: 2, fs: 'flat', fb: -1, nf: [-8, 0], ff: [7, 0], look: 'smile' }),
  ],
  // Sits on his heels and looks at what the time is. Too late.
  lose: [
    p({ hip: [-5, 13], lean: 20, nh: [-14, 9], long: 178, fh: [16, 26], gone: 2, fs: 'open', nf: [6, 0], na: 10, ff: [17, 0], fa: 16, head: [3, -3, 28], look: 'down' }),
    p({ hip: [-5, 12.4], lean: 23, nh: [-14, 9], long: 178, fh: [16, 24], gone: 2, fs: 'open', nf: [6, 0], na: 10, ff: [17, 0], fa: 16, head: [3, -4, 32], look: 'down' }),
  ],
  // Stands like a clock that has stopped at six. Then it goes.
  enter: [
    p({ hip: [0, 30], lean: 0, nh: [-6, 34], long: 90, fh: [7, 34], short: -90, nf: [-5, 0], ff: [5, 0], head: [0, -1, 18], look: 'out' }),
    p({ hip: [0, 30], lean: 0, nh: [-10, 38], long: 120, fh: [12, 40], short: -40, nf: [-5, 0], ff: [5, 0], head: [0, 0, 10], look: 'calm' }),
    p({ hip: [-1, 30], lean: -3, nh: [-22, 50], long: 150, fh: [23, 54], short: 30, nf: [-9, 0], ff: [8, 0], look: 'focus', wind: [0, -3] }),
  ],
  // Checks his own hat against the pendulum, and is not pleased.
  bored: [
    p({ hip: [-2, 29.6], lean: -3, nh: [-14, 34], long: 268, fh: [17, 48], gone: 2, fs: 'open', nf: [-9, 0], ff: [9, 0], head: [1, -1, 16], look: 'calm' }),
    p({ hip: [-2, 29.6], lean: -3, nh: [-14, 34], long: 268, fh: [17, 51], gone: 2, fs: 'flat', nf: [-9, 0], ff: [9, 5], fa: 26, head: [1, -1, 18], look: 'down' }),
    p({ hip: [-2, 29.6], lean: -1, nh: [-16, 60], gone: 3, ns: 'grip', nb: -1, fh: [12, 34], fs: 'fist', nf: [-9, 0], ff: [9, 0], head: [0, 0, 4], look: 'calm' }),
  ],
  // Coat tails under him like the two weights of a clock. He doesn't flap; he ticks.
  fly: {
    hover: [
      p({ hip: [0, 36], lean: 2, nh: [-20, 44], long: 206, fh: [20, 48], short: 40, nf: [-4, 10], na: -40, ff: [7, 16], fa: -26, look: 'calm', wind: [0, 6] }),
      p({ hip: [0, 37], lean: 2, nh: [-21, 47], long: 200, fh: [21, 51], short: 46, nf: [-5, 10], na: -44, ff: [6, 15], fa: -30, look: 'calm', wind: [0, 10] }),
    ],
    ahead: p({ hip: [0, 38], lean: 30, rot: 32, head: [2, 2, -40], nh: [-18, 44], long: 206, fh: [-8, 36], short: 214, nf: [-8, 9], na: -64, ff: [1, 10], fa: -60, look: 'focus', wind: [13, 2] }),
    back: p({ hip: [0, 37], lean: -12, rot: -16, head: [0, 0, 10], nh: [8, 42], long: 16, fh: [20, 52], short: 60, nf: [2, 10], na: -20, ff: [14, 18], fa: 6, look: 'focus', wind: [-11, 3] }),
    up: p({ hip: [0, 36], lean: -2, head: [0, 1, -12], chin: true, nh: [-12, 28], long: 262, fh: [16, 76], short: 90, fb: -1, nf: [-4, 6], na: -66, ff: [5, 14], fa: -50, look: 'focus', wind: [0, -13] }),
    down: p({ hip: [0, 35], lean: 14, head: [1, -1, 14], nh: [-22, 62], long: 132, fh: [22, 64], short: 56, nf: [-6, 13], na: -20, ff: [9, 20], fa: -10, look: 'focus', wind: [0, 15] }),
  },
  // One second he is there; the next one he isn't, and the one after that he is.
  chase: [
    p({ hip: [2, 30], lean: 36, nf: [-18, 11], na: -50, ff: [8, 18], nh: [-20, 44], long: 170, fh: [0, 40], short: 176, look: 'focus', wind: [11, 2] }),
    p({ hip: [0, 37], lean: -4, twist: -0.5, nf: [-8, 15], na: -26, ff: [10, 24], nh: [-14, 74], long: 128, nb: -1, fh: [20, 52], short: 60, look: 'grit', wind: [2, 6] }),
  ],
  strain: [
    p({ hip: [-4, 21], lean: 18, twist: 0.5, chin: true, nh: [25, 46], long: 0, fh: [18, 45], gone: 2, fs: 'grip', nf: [-26, 0], na: -14, ff: [18, 0], look: 'shout', wind: [8, 0] }),
    p({ hip: [-5, 20.4], lean: 20, twist: 0.5, chin: true, nh: [24, 45], long: 1, fh: [17, 44], gone: 2, fs: 'grip', nf: [-26, 0], na: -14, ff: [18, 0], look: 'shout', wind: [9, 3] }),
  ],
  moves: CRON_MOVES,
  form: CRON_FORM,
};
