// Pixel Spider's poses. He never stands still: loose hands, high knees, and kicks where others punch. His moves are in
// poses-spider-moves and -more, his form in poses-spider-form.

import type { Book } from './book';
import { G, p } from './poses-spider-base';
import { SPIDER_WEB } from './poses-spider-form';
import { SPIDER_STRIKES } from './poses-spider-moves';
import { SPIDER_REST } from './poses-spider-more';
import { PROP } from './spider-props';

const down = p({ hip: [2, 13], rot: -90, lean: 0, head: [0, -1, 8], nh: [-3, 24], fh: [0, 36], nf: [4, -16], ff: [10, -12], na: 0, look: 'hurt' });
export const SPIDER: Book = {
  guard: G,
  idle: [
    p({ hip: [-2, 25], nh: [8, 29], fh: [23, 34] }),
    p({ hip: [0, 22.6], lean: 19, nh: [10, 26], fh: [25, 30], wind: [0, 1] }),
  ],
  walk: [
    p({ hip: [1, 23], lean: 20, nf: [-15, 2], na: -34, ff: [16, 0], fa: 14, nh: [14, 36], fh: [8, 34] }),
    p({ hip: [1, 26], lean: 18, nf: [2, 9], na: -10, ff: [4, 0], nh: [9, 35], fh: [16, 37] }),
    p({ hip: [1, 23], lean: 20, nf: [16, 0], na: 14, ff: [-14, 2], fa: -34, nh: [-4, 32], fh: [23, 40] }),
    p({ hip: [1, 26], lean: 18, nf: [3, 0], ff: [2, 9], fa: -10, nh: [4, 34], fh: [20, 38] }),
  ],
  back: [
    p({ hip: [-2, 24], lean: 6, nf: [-16, 0], na: 8, ff: [13, 0], fa: 14, nh: [6, 38], fh: [20, 42] }),
    p({ hip: [-2, 26], lean: 4, nf: [-4, 0], ff: [1, 7], nh: [6, 40], fh: [20, 43] }),
    p({ hip: [-2, 24], lean: 6, nf: [11, 0], na: 12, ff: [-14, 0], fa: 6, nh: [7, 38], fh: [19, 42] }),
    p({ hip: [-2, 26], lean: 4, nf: [-1, 7], ff: [-3, 0], nh: [6, 40], fh: [20, 43] }),
  ],
  crouch: p({ hip: [-1, 14], lean: 36, nh: [-13, 22], fh: [8, 14], look: 'focus' }),
  // He turns a tight somersault at the top.
  jump: [
    p({ hip: [0, 31], lean: 0, nf: [-7, 0], na: -56, ff: [6, 6], fa: -40, nh: [-10, 60], fh: [14, 66], wind: [0, -4] }),
    p({ hip: [0, 34], lean: 30, nf: [-4, 20], na: -10, ff: [9, 24], fa: 6, nh: [6, 26], fh: [18, 34], wind: [2, 0] }),
    p({ hip: [0, 31], lean: 10, nf: [-14, 10], na: -10, ff: [12, 6], fa: 10, nh: [-15, 48], fh: [20, 54], wind: [0, 5] }),
  ],
  land: p({ hip: [-1, 13], lean: 36, nh: [-12, 26], fh: [18, 12], nf: [-15, 0], ff: [13, 0], look: 'focus', wind: [0, 4] }),
  dash: [
    p({ hip: [3, 19], lean: 40, head: [0, 1, -12], nf: [-20, 3], na: -44, ff: [14, 5], fa: 10, nh: [-14, 30], fh: [-6, 32], wind: [4, 1], look: 'focus' }),
    p({ hip: [7, 17], lean: 56, head: [0, 3, -24], nf: [-24, 8], na: -66, ff: [13, 1], fa: 0, nh: [-20, 34], fh: [-14, 28], wind: [9, 2], look: 'focus' }),
    p({ hip: [3, 21], lean: 28, nf: [-16, 1], na: -20, ff: [16, 0], fa: 10, nh: [-6, 32], fh: [16, 36], wind: [4, 1] }),
  ],
  // Back over his hands.
  backdash: [
    p({ hip: [-5, 24], lean: -14, nf: [-10, 0], ff: [13, 6], fa: 30, nh: [-14, 40], fh: [12, 50], wind: [-3, 0] }),
    p({ hip: [-6, 29], lean: -24, rot: -24, head: [0, 0, 10], nf: [-2, 6], na: 6, ff: [14, 16], fa: 30, nh: [-22, 42], fh: [10, 56], wind: [-6, 2] }),
    p({ hip: [-4, 17], lean: 26, nf: [-16, 0], ff: [13, 0], nh: [4, 26], fh: [18, 26], wind: [-2, 3] }),
  ],
  block: p({ hip: [-5, 22], lean: 10, twist: 0.2, nf: [-17, 0], ff: [11, 0], nh: [13, 50], fh: [17, 40], ns: 'fist', fs: 'fist', head: [-3, -1, 10], look: 'grit' }),
  blockstun: p({ hip: [-10, 20], lean: 0, twist: 0.2, nf: [-19, 0], ff: [9, 0], fa: 10, nh: [6, 51], fh: [10, 40], ns: 'fist', fs: 'fist', head: [-3, -1, 8], look: 'grit', wind: [-3, 1] }),
  hurt: [
    p({ hip: [-5, 24], lean: -24, twist: -0.4, head: [-3, 0, -22], nh: [-20, 40], fh: [10, 34], nf: [-14, 0], ff: [12, 3], fa: 24, look: 'hurt', wind: [-5, 3] }),
    p({ hip: [-9, 22], lean: 40, head: [2, -2, 22], nh: [2, 18], fh: [14, 20], nf: [-17, 0], ff: [8, 0], look: 'hurt', wind: [-3, 4] }),
  ],
  launched: p({ hip: [0, 31], lean: -26, rot: -25, head: [-2, 0, -16], nh: [-18, 52], fh: [14, 56], nf: [4, 8], ff: [18, 16], na: -20, fa: 10, look: 'hurt', wind: [-4, 4] }),
  down,
  rise: [
    p({ hip: [-7, 13], rot: -50, lean: 20, nh: [-16, 18], fh: [10, 34], nf: [8, 12], ff: [16, 14], look: 'grit' }),
    p({ hip: [-2, 16], lean: 34, nh: [6, 14], fh: [16, 18], nf: [-14, 0], ff: [12, 0], look: 'grit' }),
  ],
  broken: [
    p({ hip: [-3, 20], lean: 26, head: [3, -3, 30], nh: [8, 14], fh: [18, 18], nf: [-10, 0], ff: [11, 0], look: 'out' }),
    p({ hip: [-6, 23], lean: -12, head: [-3, -1, -18], nh: [-15, 24], fh: [6, 22], nf: [-14, 0], ff: [8, 0], fa: 10, look: 'out' }),
  ],
  // He winds up a thread between his hands, faster and faster.
  charge: [
    p({ hip: [-1, 20], lean: 10, nh: [11, 43], fh: [25, 33], ns: 'grip', fs: 'grip', prop: PROP.thread, nf: [-17, 0], ff: [16, 0], head: [0, -1, 6], look: 'grit', wind: [0, -4] }),
    p({ hip: [-1, 19], lean: 12, nh: [11, 32], fh: [25, 43], ns: 'grip', fs: 'grip', prop: PROP.thread, nf: [-17, 0], ff: [16, 0], head: [0, -1, 8], look: 'grit', wind: [1, -6] }),
  ],
  // Pulls the thread round himself, arms crossed, until there is hardly anything of him to see; then he snaps it.
  overclock: {
    wind: [
      p({ hip: [-1, 19], lean: 16, nh: [18, 36], fh: [24, 30], ns: 'grip', fs: 'grip', prop: PROP.thread, look: 'grit', head: [-2, -1, 14] }),
      p({ hip: [-2, 22], lean: 2, twist: 0, nh: [13, 40], fh: [5, 38], ns: 'grip', fs: 'grip', nf: [-7, 0], ff: [8, 0], look: 'grit', head: [0, -2, 10], wind: [0, 1] }),
      p({ hip: [-2, 21], lean: 2, twist: 0, nh: [13, 42], fh: [5, 40], ns: 'grip', fs: 'grip', nf: [-6, 0], ff: [6, 0], look: 'down', head: [0, -3, 14], wind: [0, 2] }),
    ],
    go: [
      p({ hip: [0, 32], lean: -6, twist: 0, nh: [-26, 52], fh: [26, 54], ns: 'open', fs: 'open', nf: [-17, 6], na: -30, ff: [17, 7], fa: -10, head: [0, 1, -10], look: 'shout', wind: [0, -8] }),
      p({ hip: [0, 29], lean: 0, nh: [-26, 46], fh: [27, 47], nf: [-17, 1], na: -10, ff: [17, 1], head: [0, 1, -8], look: 'shout', wind: [0, -9] }),
      p({ hip: [-1, 23], lean: 12, nh: [-10, 32], fh: [22, 38], nf: [-15, 0], ff: [14, 0], look: 'focus', wind: [0, -4] }),
    ],
  },
  win: [
    p({ hip: [-1, 26], lean: -4, nh: [-14, 28], fh: [22, 62], ns: 'fist', nf: [-9, 0], ff: [9, 0], look: 'smile', head: [0, 0, -6] }),
    p({ hip: [0, 29], lean: 2, nh: [-12, 34], fh: [24, 66], ns: 'fist', nf: [-7, 4], na: -20, ff: [9, 3], fa: -14, look: 'smile', head: [0, 1, 4], wind: [0, 3] }),
  ],
  lose: [
    p({ hip: [-6, 7], lean: 22, nh: [6, 17], fh: [16, 18], nf: [8, 0], ff: [15, 0], look: 'down', head: [1, -2, 22] }),
    p({ hip: [-6, 6.6], lean: 26, nh: [6, 16], fh: [16, 17], nf: [8, 0], ff: [15, 0], look: 'down', head: [2, -3, 28] }),
  ],
  // Comes down out of a jump, shakes it off, waves.
  enter: [
    p({ hip: [0, 48], lean: 24, nf: [-6, 28], na: -20, ff: [8, 34], nh: [-14, 66], fh: [18, 68], wind: [0, 6], look: 'focus' }),
    p({ hip: [-1, 13], lean: 36, nh: [-12, 26], fh: [18, 12], nf: [-15, 0], ff: [13, 0], look: 'focus', wind: [0, 4] }),
    p({ hip: [-1, 26], lean: 2, nh: [-10, 28], fh: [21, 60], nf: [-9, 0], ff: [9, 0], look: 'smile' }),
    p({ hip: [-1, 26], lean: 2, nh: [-10, 28], fh: [15, 62], nf: [-9, 0], ff: [9, 0], look: 'smile' }),
  ],
  // A parcel on a thread, down and up again. Then a trick with it, and then again.
  bored: [
    p({ hip: [-1, 26], lean: 2, prop: PROP.yoyo, nh: [-12, 28], fh: [25, 45], fs: 'grip', nf: [-9, 0], ff: [10, 0], fa: 8, look: 'calm', head: [0, 0, 4] }),
    p({ hip: [-2, 25.4], lean: 0, prop: PROP.yoyo, nh: [-13, 28], fh: [25, 50], fs: 'grip', nf: [-9, 0], ff: [10, 0], look: 'calm', head: [0, 0, 10] }),
    p({ hip: [-3, 25], lean: -8, prop: PROP.yoyo, nh: [-16, 38], fh: [28, 60], fs: 'grip', nf: [-10, 0], ff: [11, 4], fa: 24, look: 'smile', head: [0, 0, -12], wind: [0, 1] }),
    p({ hip: [-1, 26], lean: 4, prop: PROP.yoyo, nh: [-10, 28], fh: [25, 47], fs: 'grip', nf: [-9, 0], ff: [10, 0], look: 'smile', head: [0, 0, 6] }),
  ],
  // He stands on a small browser window and rides it.
  fly: {
    hover: [
      p({ hip: [-2, 31], lean: 14, twist: 0.2, prop: PROP.board, nh: [-22, 42], fh: [23, 48], nf: [-15, 9], na: 0, ff: [13, 12], fa: 4, look: 'focus', wind: [1, 2] }),
      p({ hip: [-2, 32.6], lean: 10, twist: 0.2, prop: PROP.board, nh: [-22, 46], fh: [24, 45], nf: [-15, 12], na: 0, ff: [13, 11], fa: -2, look: 'focus', wind: [2, 1] }),
    ],
    ahead: p({ hip: [-4, 25], lean: 46, twist: 0.4, prop: PROP.board, nh: [-30, 38], fh: [28, 30], nf: [-19, 12], na: -8, ff: [14, 8], fa: -8, head: [1, 3, -20], look: 'focus', wind: [10, 1] }),
    back: p({ hip: [-7, 27], lean: -16, prop: PROP.board, nh: [-22, 26], fh: [17, 52], nf: [-17, 7], na: 16, ff: [13, 16], fa: 16, head: [0, 0, 8], look: 'grit', wind: [-7, 1] }),
    up: p({ hip: [-6, 34], lean: 20, prop: PROP.board, nh: [-26, 35], fh: [20, 63], nf: [-16, 9], na: 40, ff: [8, 29], fa: 40, head: [0, 1, -18], look: 'focus', wind: [2, -6] }),
    down: p({ hip: [-5, 39], lean: 40, prop: PROP.board, nh: [-30, 59], fh: [22, 53], nf: [-15, 28], na: -36, ff: [9, 10], fa: -36, head: [0, 0, -4], look: 'focus', wind: [3, 8] }),
  },
  airBlock: p({ hip: [-5, 34], lean: 30, twist: 0.2, nf: [2, 20], na: 14, ff: [11, 27], fa: 20, nh: [15, 58], fh: [18, 48], ns: 'fist', fs: 'fist', head: [-3, -2, 14], look: 'grit', wind: [-3, 3] }),
  // Along a thread nobody saw, and out of it feet first.
  chase: [
    p({ hip: [4, 26], lean: 74, twist: 0.6, prop: PROP.taut, nh: [34, 44], ns: 'grip', fh: [22, 36], fs: 'grip', nf: [-32, 20], na: -80, ff: [-24, 28], fa: -80, head: [0, 4, -40], look: 'focus', wind: [11, 1] }),
    p({ hip: [-2, 38], lean: -24, nh: [-22, 40], fh: [2, 62], nf: [14, 40], na: 30, ff: [-10, 18], fa: -44, look: 'shout', wind: [3, 4] }),
  ],
  // The rope against another beam: everything he has leans into it.
  strain: [
    p({ hip: [4, 16], lean: 34, twist: 0.9, chin: true, prop: PROP.rope, nh: [34, 45], ns: 'flat', fh: [-22, 24], fs: 'grip', nf: [-29, 2], na: -40, ff: [19, 0], head: [-3, 0, 8], look: 'grit', wind: [6, -3] }),
    p({ hip: [1, 15], lean: 30, twist: 0.9, chin: true, prop: PROP.rope, nh: [32, 45], ns: 'flat', fh: [-25, 26], fs: 'grip', nf: [-30, 1], na: -34, ff: [19, 0], head: [-3, 0, 14], look: 'shout', wind: [9, -2] }),
  ],
  hurtLow: [
    p({ hip: [-9, 27], lean: 66, head: [2, 0, 0], nh: [10, 26], fh: [16, 22], nf: [-8, 6], na: -20, ff: [6, 5], fa: 10, look: 'hurt', wind: [-6, 2] }),
    p({ hip: [-6, 17], lean: 4, twist: -0.6, head: [0, -1, 26], nh: [-22, 28], fh: [14, 18], nf: [-10, 0], ff: [16, 9], fa: 40, look: 'hurt', wind: [-3, 5] }),
  ],
  // Folded in the middle, hands and feet still where he was.
  blown: [
    p({ hip: [-8, 36], lean: 6, rot: -40, head: [1, 0, 26], nh: [20, 60], fh: [14, 70], nf: [30, 40], na: 30, ff: [28, 28], fa: 14, look: 'hurt', wind: [-9, 1] }),
    p({ hip: [-8, 36], lean: 2, rot: -46, head: [1, 0, 30], nh: [12, 70], fh: [22, 62], nf: [28, 30], na: 14, ff: [30, 42], fa: 34, look: 'hurt', wind: [-9, -3] }),
  ],
  spiked: p({ hip: [0, 52], lean: 14, rot: -162, head: [0, 0, 24], nh: [-20, 76], fh: [16, 82], nf: [4, 30], na: 20, ff: [18, 34], fa: 30, look: 'hurt', wind: [0, 9] }),
  tripped: p({ hip: [0, 24], lean: 16, rot: 62, head: [0, 0, -16], nh: [16, 48], fh: [20, 56], nf: [-14, 6], na: -40, ff: [-4, -2], fa: -30, look: 'hurt', wind: [2, 6] }),
  splat: p({ hip: [-9, 36], lean: -6, twist: 0, head: [-3, 0, 20], nh: [-20, 58], fh: [4, 74], nf: [-16, 17], na: -50, ff: [10, 14], fa: 40, look: 'hurt', wind: [-3, 5] }),
  // He sits down first, as if he had decided to. Then he tips over.
  crumple: [
    p({ hip: [-6, 20], lean: -6, head: [0, -1, 18], nh: [-14, 24], fh: [6, 26], nf: [-12, 0], ff: [10, 0], fa: 12, look: 'out' }),
    p({ hip: [-7, 7], lean: 6, head: [0, -2, 34], nh: [-16, 8], fh: [10, 14], nf: [12, 0], na: 20, ff: [19, 0], fa: 26, look: 'out', wind: [0, 4] }),
    p({ hip: [-4, 9], lean: -30, rot: -30, head: [-1, 0, 10], nh: [-14, 20], fh: [4, 26], nf: [14, 0], na: 20, ff: [20, 2], fa: 30, look: 'out', wind: [-1, 4] }),
  ],
  moves: { ...SPIDER_STRIKES, ...SPIDER_REST },
  form: SPIDER_WEB,
};
