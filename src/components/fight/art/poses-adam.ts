// Adam's poses. He fights like someone who fixes things: straight lines with the glove, quick flicks with
// the iron, and everything planted on his feet.

import type { Book } from './book';
import { CHIP, G, p } from './poses-adam-base';
import { ADAM_ROOT } from './poses-adam-form';
import { ADAM_REST } from './poses-adam-more';
import { ADAM_STRIKES } from './poses-adam-moves';

const down = p({ hip: [2, 13], rot: -90, lean: 0, head: [0, -1, 6], nh: [-3, 30], fh: [-1, 42], ns: 'open', fs: 'open', nf: [4, -14], ff: [8, -10], look: 'hurt' });

export const ADAM: Book = {
  guard: G,
  idle: [G, p({ hip: [-2, 27], lean: 10, nh: [8, 39], fh: [20, 41.4], head: [0, -0.6, 2] })],
  walk: [
    p({ hip: [0, 26], lean: 12, nf: [-14, 1], na: -24, ff: [15, 0], fa: 14, nh: [10, 41], fh: [19, 42] }),
    p({ hip: [0, 28], lean: 11, nf: [0, 6], na: -10, ff: [4, 0], nh: [9, 43], fh: [20, 44] }),
    p({ hip: [0, 26], lean: 12, nf: [15, 0], na: 14, ff: [-13, 1], fa: -24, nh: [8, 41], fh: [21, 42] }),
    p({ hip: [0, 28], lean: 11, nf: [3, 0], ff: [0, 6], fa: -10, nh: [9, 43], fh: [20, 44] }),
  ],
  back: [
    p({ hip: [-3, 26], lean: 0, nf: [-16, 0], na: 6, ff: [11, 0], fa: 12, nh: [9, 45], fh: [19, 46] }),
    p({ hip: [-3, 28], lean: -1, nf: [-4, 0], ff: [0, 5], nh: [8, 46], fh: [19, 47] }),
    p({ hip: [-3, 26], lean: 0, nf: [9, 0], na: 12, ff: [-14, 0], fa: 4, nh: [9, 45], fh: [18, 46] }),
    p({ hip: [-3, 28], lean: -1, nf: [-2, 5], ff: [-3, 0], nh: [8, 46], fh: [19, 47] }),
  ],
  crouch: p({ hip: [-2, 16], lean: 30, nh: [-14, 28], fh: [4, 24], look: 'grit' }),
  jump: [
    p({ hip: [0, 30], lean: 10, nf: [-9, 2], na: -40, ff: [8, 16], fa: -6, nh: [-13, 40], fh: [16, 62], wind: [0, -3] }),
    p({ hip: [0, 33], lean: 16, nf: [-8, 15], na: -20, ff: [9, 20], fa: 0, nh: [6, 42], fh: [20, 48], wind: [1, 0] }),
    p({ hip: [0, 32], lean: 4, nf: [-10, 8], na: -14, ff: [8, 5], fa: 8, nh: [-13, 56], fh: [19, 58], ns: 'open', fs: 'open', wind: [0, 4] }),
  ],
  land: p({ hip: [-2, 16], lean: 28, nh: [2, 20], fh: [20, 22], nf: [-14, 0], ff: [12, 0], look: 'grit', wind: [0, 3] }),
  dash: [
    p({ hip: [2, 22], lean: 30, nf: [-18, 0], na: -30, ff: [14, 4], fa: 12, nh: [-12, 36], fh: [22, 42], wind: [3, 1], look: 'grit' }),
    p({ hip: [6, 21], lean: 42, head: [1, 1, -8], nf: [-23, 5], na: -52, ff: [16, 1], fa: 4, nh: [-15, 33], fh: [28, 38], wind: [7, 2], look: 'grit' }),
    p({ hip: [2, 23], lean: 24, nf: [-14, 1], na: -20, ff: [15, 0], nh: [0, 38], fh: [23, 42], wind: [3, 1] }),
  ],
  backdash: [
    p({ hip: [-6, 23], lean: -8, nf: [-16, 0], na: -20, ff: [14, 3], fa: 24, nh: [8, 46], fh: [18, 44], wind: [-3, 0] }),
    p({ hip: [-6, 26], lean: -14, head: [0, 0, 8], nf: [-12, 7], na: 6, ff: [16, 9], fa: 32, nh: [9, 46], fh: [20, 46], wind: [-6, 1] }),
    p({ hip: [-5, 21], lean: 10, nf: [-15, 0], ff: [11, 0], nh: [8, 38], fh: [19, 40], wind: [-2, 2] }),
  ],
  block: p({ hip: [-5, 25], lean: 4, twist: 0.3, nf: [-16, 0], ff: [10, 0], nh: [13, 59], fh: [17, 46], nb: 1, head: [-2, -1, 8], look: 'grit' }),
  blockstun: p({ hip: [-9, 22], lean: -8, twist: 0.5, nf: [-18, 0], ff: [10, 0], fa: 8, nh: [6, 60], fh: [11, 46], head: [-3, -1, 6], look: 'grit', wind: [-3, 1] }),
  hurt: [
    p({ hip: [-5, 25], lean: -20, twist: -0.4, head: [-3, 0, -20], nh: [-20, 36], fh: [9, 32], ns: 'open', fs: 'open', nf: [-15, 0], ff: [11, 0], fa: 14, look: 'hurt', wind: [-5, 3] }),
    p({ hip: [-8, 23], lean: 34, head: [2, -2, 20], nh: [5, 22], fh: [15, 26], ns: 'open', fs: 'fist', nf: [-16, 0], ff: [8, 0], look: 'hurt', wind: [-3, 4] }),
  ],
  launched: p({ hip: [0, 33], lean: -24, rot: -25, head: [-2, 0, -16], nh: [-16, 58], fh: [14, 60], ns: 'open', fs: 'open', nf: [6, 8], ff: [16, 16], na: -20, fa: 10, look: 'hurt', wind: [-4, 4] }),
  down,
  rise: [
    p({ hip: [-6, 9], lean: 34, nh: [-14, 11], fh: [14, 20], ns: 'open', fs: 'open', nf: [6, 0], ff: [14, 0], look: 'hurt' }),
    p({ hip: [-4, 14], lean: 40, nh: [8, 11], fh: [16, 16], ns: 'open', nf: [-16, 2], na: -40, ff: [10, 0], look: 'grit' }),
  ],
  broken: [
    p({ hip: [-4, 23], lean: 22, head: [3, -3, 28], nh: [6, 20], fh: [16, 22], ns: 'open', fs: 'open', nf: [-12, 0], ff: [8, 0], look: 'hurt' }),
    p({ hip: [-6, 25], lean: -8, head: [-3, -1, -14], nh: [-13, 26], fh: [6, 24], ns: 'open', fs: 'open', nf: [-14, 0], ff: [10, 0], fa: 8, look: 'hurt' }),
  ],
  // One hand on the dial of the glove, turning it up.
  charge: [
    p({ hip: [-2, 21], lean: 14, nh: [15, 34], fh: [25, 38], fs: 'grip', farOver: true, nf: [-17, 0], ff: [15, 0], head: [1, -1, 16], look: 'grit', wind: [0, -4] }),
    p({ hip: [-2, 20], lean: 15, nh: [15, 34], fh: [25, 35], fs: 'grip', farOver: true, nf: [-17, 0], ff: [15, 0], head: [1, -1, 17], look: 'grit', wind: [1, -6] }),
  ],
  // He pulls the big switch: up on his toes for it, then all his weight on it.
  overclock: {
    wind: [
      p({ hip: [-2, 18], lean: 26, nh: [6, 26], fh: [16, 26], look: 'grit', head: [0, 0, 10] }),
      p({ hip: [1, 31], lean: -6, twist: 0.6, nh: [15, 78], ns: 'grip', fh: [-10, 34], nf: [-7, 2], na: -40, ff: [7, 2], fa: -30, head: [-1, 0, -14], look: 'grit', wind: [0, 2] }),
    ],
    go: [
      p({ hip: [0, 17], lean: 22, twist: 0.6, nh: [18, 20], fh: [-14, 42], nf: [-18, 0], ff: [17, 0], head: [0, 1, -8], look: 'shout', wind: [0, -8], smear: [{ kind: 'arc', at: [-4, 44], r: 42, from: 80, to: -28, w: 13, ...CHIP }] }),
      p({ hip: [0, 18], lean: 16, twist: 0.4, nh: [18, 22], fh: [-16, 40], nf: [-18, 0], ff: [17, 0], head: [0, 1, -10], look: 'shout', wind: [1, -9] }),
      p({ hip: [-1, 22], lean: 6, nh: [12, 28], fh: [-10, 34], nf: [-16, 0], ff: [14, 0], head: [0, 0, -4], look: 'focus', wind: [0, -4] }),
    ],
  },
  win: [
    p({ hip: [-1, 28.4], lean: -2, nh: [15, 62], fh: [14, 30], nf: [-8, 0], ff: [9, 0], look: 'smile', twist: 0.2 }),
    p({ hip: [-1, 27.4], lean: 0, nh: [16, 66], fh: [14, 29], nf: [-8, 0], ff: [9, 0], look: 'smile', twist: 0.2 }),
  ],
  lose: [
    p({ hip: [-5, 11], lean: 30, nh: [13, 4], fh: [6, 16], ns: 'open', fs: 'open', nf: [-17, 2], na: -46, ff: [9, 0], look: 'down', head: [2, -2, 24] }),
    p({ hip: [-5, 10.4], lean: 33, nh: [13, 4], fh: [6, 15], ns: 'open', fs: 'open', nf: [-17, 2], na: -46, ff: [9, 0], look: 'down', head: [2, -3, 28] }),
  ],
  // He pulls the glove tight, makes a fist, looks up.
  enter: [
    p({ hip: [-1, 28.5], lean: 2, nh: [14, 38], ns: 'open', fh: [16, 40], fs: 'grip', farOver: true, nf: [-7, 0], ff: [8, 0], look: 'down', head: [0, -1, 14] }),
    p({ hip: [-1, 28.5], lean: 2, nh: [16, 36], ns: 'open', fh: [12, 34], fs: 'grip', farOver: true, nf: [-7, 0], ff: [8, 0], look: 'down', head: [0, -1, 14] }),
    p({ hip: [-1, 28.5], lean: 0, nh: [18, 50], fh: [2, 30], nf: [-7, 0], ff: [8, 0], look: 'calm' }),
  ],
  // Five quiet seconds: he has had worse coffee.
  bored: [
    p({ hip: [-1, 28.6], lean: -2, prop: 4, nh: [-12, 30], nb: 1, fh: [17, 42], fs: 'grip', nf: [-9, 0], ff: [8, 0], fa: 6, look: 'calm', head: [0, 0, 2] }),
    p({ hip: [-1, 28.4], lean: -6, prop: 4, nh: [-12, 30], fh: [16, 50], fs: 'grip', fb: 1, farOver: true, nf: [-9, 0], ff: [8, 0], look: 'smile', head: [0, 0, -10] }),
    p({ hip: [-1, 28.4], lean: -7, prop: 4, nh: [-12, 30], fh: [16, 51], fs: 'grip', farOver: true, nf: [-9, 0], ff: [8, 0], look: 'smile', head: [0, 0, -13] }),
    p({ hip: [-1, 28.6], lean: 2, prop: 4, nh: [15, 50], ns: 'open', fh: [18, 36], fs: 'grip', nf: [-9, 0], ff: [8, 0], look: 'down', head: [1, 0, 8] }),
  ],
  // The glove pushes, he hangs on.
  fly: {
    hover: [
      p({ hip: [0, 34], lean: 4, nh: [-14, 24], ns: 'open', fh: [19, 46], fs: 'open', nf: [-8, 7], na: -34, ff: [8, 14], fa: -16, wind: [0, 2] }),
      p({ hip: [0, 35.6], lean: 6, nh: [-13, 25], ns: 'open', fh: [20, 44], fs: 'open', nf: [-9, 9], na: -38, ff: [7, 12], fa: -20, wind: [1, 3] }),
    ],
    ahead: p({ hip: [-4, 36], lean: 66, nh: [-28, 32], ns: 'open', fh: [32, 44], nf: [-31, 25], na: -78, ff: [-22, 16], fa: -50, head: [1, 5, -34], look: 'grit', wind: [9, 2] }),
    back: p({ hip: [2, 34], lean: -26, nh: [20, 34], ns: 'open', fh: [16, 58], fs: 'open', nf: [16, 10], na: 24, ff: [24, 20], fa: 30, head: [-1, 0, 14], look: 'grit', wind: [-8, 1] }),
    up: p({ hip: [0, 38], lean: -4, twist: 0.2, nh: [-10, 28], ns: 'open', fh: [15, 32], nf: [-6, 6], na: -66, ff: [2, 12], fa: -60, head: [0, 1, -22], look: 'grit', wind: [0, -5] }),
    down: p({ hip: [4, 50], lean: 6, rot: 128, nh: [-10, 48], ns: 'open', fh: [14, 82], nf: [-6, 23], na: -60, ff: [6, 27], fa: -60, head: [0, 1, -22], look: 'grit', wind: [1, -6] }),
  },
  airBlock: p({ hip: [-4, 34], lean: 20, twist: 0.3, nf: [-4, 16], na: 10, ff: [12, 24], fa: 20, nh: [15, 60], fh: [17, 44], head: [-2, -1, 12], look: 'grit', wind: [-2, 3] }),
  // Gone in a spark; there again above him, with the glove already on its way back.
  chase: [
    p({ hip: [2, 22], lean: 50, twist: 0.4, nh: [-16, 26], fh: [30, 52], fs: 'open', nf: [-26, 4], na: -60, ff: [-10, 12], fa: -50, head: [0, 3, -26], look: 'grit', wind: [8, 2] }),
    p({ hip: [-2, 37], lean: -14, twist: -1, nh: [-26, 62], fh: [20, 52], fs: 'open', nf: [-14, 20], na: -40, ff: [14, 28], fa: 10, head: [0, 0, 8], look: 'shout', wind: [-4, 3] }),
  ],
  // His beam against another one: shoulder behind the glove, the other hand under the elbow.
  strain: [
    p({ chin: true, hip: [4, 20], lean: 28, twist: 1, nh: [35, 46], ns: 'open', fh: [16, 36], fs: 'open', nf: [-27, 1], na: -34, ff: [20, 0], head: [-3, 0, 12], look: 'grit', wind: [-5, -3] }),
    p({ chin: true, hip: [2, 19], lean: 25, twist: 1, nh: [34, 45], ns: 'open', fh: [15, 35], fs: 'open', nf: [-27, 1], na: -30, ff: [20, 0], head: [-3, 0, 16], look: 'shout', wind: [-8, -2] }),
  ],
  // In the stomach, and a leg knocked from under him.
  hurtLow: [
    p({ hip: [-10, 23], lean: 52, twist: 0.2, head: [2, -1, 6], nh: [6, 27], ns: 'open', fh: [10, 24], fs: 'open', nf: [-15, 0], ff: [7, 0], look: 'hurt', wind: [-6, 1] }),
    p({ hip: [-3, 18], lean: 18, twist: -0.5, head: [1, -1, 24], nh: [-18, 34], ns: 'open', fh: [18, 22], fs: 'open', nf: [-18, 3], na: -50, ff: [4, 4], fa: -20, look: 'hurt', wind: [-2, 5] }),
  ],
  // Flat across the stage, everything trailing after him.
  blown: [
    p({ hip: [-4, 36], lean: -14, rot: -58, head: [-1, 1, 16], nh: [22, 54], ns: 'open', fh: [24, 66], fs: 'open', nf: [18, 14], na: 10, ff: [26, 24], fa: 20, look: 'hurt', wind: [-9, 3] }),
    p({ hip: [-4, 36], lean: -20, rot: -62, head: [-1, 1, 20], nh: [18, 66], ns: 'open', fh: [26, 56], fs: 'open', nf: [24, 22], na: 20, ff: [18, 12], fa: 0, look: 'hurt', wind: [-9, -2] }),
  ],
  spiked: p({ hip: [0, 51], lean: -10, rot: -148, head: [0, 0, 10], nh: [-22, 74], ns: 'open', fh: [20, 78], fs: 'open', nf: [-10, 28], na: -30, ff: [16, 24], fa: 10, look: 'hurt', wind: [2, 8] }),
  tripped: p({ hip: [0, 22], lean: -10, rot: -52, head: [1, 0, 18], nh: [-22, 34], ns: 'open', fh: [16, 52], fs: 'open', nf: [16, 0], na: 24, ff: [24, 12], fa: 34, look: 'hurt', wind: [-4, 5] }),
  splat: p({ hip: [-9, 33], lean: -4, twist: 0, head: [-3, -1, -18], nh: [-18, 70], ns: 'open', fh: [2, 72], fs: 'open', nf: [-14, 7], na: -30, ff: [6, 10], fa: 30, look: 'hurt', wind: [-3, -4] }),
  // Knees first. The rest of him takes a moment longer to agree.
  crumple: [
    p({ hip: [-4, 21], lean: 16, head: [1, -2, 30], nh: [-10, 22], ns: 'open', fh: [10, 22], fs: 'open', nf: [-14, 0], ff: [6, 0], look: 'out' }),
    p({ hip: [-2, 14], lean: 6, head: [0, -2, 34], nh: [-10, 16], ns: 'open', fh: [8, 14], fs: 'open', nf: [-19, 3], na: -64, ff: [-11, 3], fa: -64, look: 'out', wind: [0, 3] }),
    p({ hip: [0, 13], lean: 60, head: [2, -1, 40], nh: [4, 10], ns: 'open', fh: [16, 8], fs: 'open', nf: [-18, 3], na: -70, ff: [-10, 3], fa: -70, look: 'out', wind: [-2, 4] }),
  ],
  moves: { ...ADAM_STRIKES, ...ADAM_REST },
  form: ADAM_ROOT,
};
