// Adam's poses. He fights like someone who fixes things: straight lines with the glove, quick flicks with
// the iron, and everything planted on his feet.

import type { Book } from './book';
import type { Pose } from './pose';

const G: Pose = {
  hip: [-2, 28.6], lean: 8, twist: 0, head: [0, 0, 0], nh: [8, 41], fh: [20, 43], nb: 1, fb: 1, ns: 'fist', fs: 'fist',
  nf: [-13, 0], ff: [11, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'focus', rot: 0, wind: [0, 0], prop: 0,
};
const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
const CHIP = { c: 'chip', core: 'white' } as const;
const HOT = { c: 'hot', core: 'yellow' } as const;

const down = p({ hip: [2, 9], rot: -90, lean: 0, head: [0, -1, 6], nh: [-3, 26], fh: [-1, 38], ns: 'open', fs: 'open', nf: [4, -18], ff: [8, -14], look: 'hurt' });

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
    p({ hip: [-6, 9], lean: 34, nh: [-14, 2], fh: [14, 20], ns: 'open', fs: 'open', nf: [6, 0], ff: [14, 0], look: 'hurt' }),
    p({ hip: [-4, 14], lean: 40, nh: [8, 4], fh: [16, 16], ns: 'open', nf: [-16, 2], na: -40, ff: [10, 0], look: 'grit' }),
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
  moves: {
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
    heavy: {
      wind: [
        p({ hip: [-7, 23], lean: -8, twist: -1, nh: [-22, 52], fh: [20, 48], ff: [13, 0], look: 'grit' }),
        p({ hip: [-9, 22], lean: -14, twist: -1, nh: [-24, 60], fh: [19, 50], ff: [14, 3], fa: 16, look: 'grit', head: [0, 0, 6] }),
      ],
      hit: [p({ chin: true, hip: [14, 21], lean: 26, twist: 1, nh: [47, 40], fh: [-6, 34], nf: [-20, 2], na: -40, ff: [27, 0], head: [-4, 2, -8], look: 'shout', wind: [8, 2], smear: [{ kind: 'arc', at: [8, 34], r: 50, from: 165, to: 12, w: 18, flat: 0.92, ...CHIP }] })],
      rest: [p({ hip: [12, 18], lean: 38, twist: 0.8, nh: [34, 22], fh: [-2, 34], nf: [-18, 0], na: -20, ff: [23, 0], look: 'grit' }), p({ hip: [4, 22], lean: 24, nh: [16, 32], fh: [16, 38], nf: [-15, 0], ff: [16, 0] })],
    },
    launch: {
      wind: [p({ hip: [-2, 14], lean: 36, twist: 0.4, prop: 1, farOver: true, fh: [4, 12], nh: [-8, 28], nf: [-15, 0], ff: [14, 0], look: 'grit' })],
      hit: [p({ hip: [5, 31], lean: -8, twist: -0.6, prop: 1, farOver: true, fh: [27, 74], nh: [-13, 34], nf: [-8, 3], na: -50, ff: [9, 1], fa: -20, head: [-1, 0, -16], look: 'shout', wind: [2, -6], smear: [{ kind: 'arc', at: [2, 46], r: 44, from: -62, to: 62, w: 15, ...HOT }] })],
      rest: [p({ hip: [2, 28], lean: 0, prop: 1, farOver: true, fh: [20, 66], nh: [-8, 38], nf: [-10, 0], na: -10, ff: [10, 0] })],
    },
    lunge: {
      wind: [p({ hip: [0, 20], lean: 26, twist: -0.8, nh: [-16, 34], fh: [22, 42], nf: [-18, 0], ff: [15, 0], look: 'grit', wind: [5, 1] })],
      hit: [p({ chin: true, hip: [6, 21], lean: 38, twist: 1, nh: [42, 38], fh: [-12, 34], nf: [-26, 5], na: -54, ff: [18, 0], head: [-3, 3, -14], look: 'shout', wind: [9, 2], smear: [{ kind: 'streak', a: [-40, 36], b: [44, 39], w: 19, ...CHIP }] })],
      rest: [p({ hip: [6, 18], lean: 36, twist: 0.4, nh: [26, 34], fh: [2, 28], nf: [-18, 0], na: -20, ff: [19, 0], look: 'grit', wind: [3, 2] })],
    },
    airLight: {
      wind: [p({ hip: [-2, 34], lean: 8, nf: [-10, 16], na: -20, ff: [12, 26], fa: 10, nh: [-8, 44], fh: [18, 52] })],
      hit: [p({ hip: [2, 36], lean: -16, nf: [-6, 18], na: -20, ff: [34, 26], fa: 6, nh: [-14, 44], fh: [10, 58], look: 'shout', wind: [3, 3], smear: [{ kind: 'streak', a: [-2, 44], b: [36, 27], w: 15, c: 'lavender', core: 'white', back: true }] })],
      rest: [p({ hip: [0, 34], lean: 6, nf: [-8, 14], ff: [16, 18], nh: [-4, 42], fh: [18, 50] })],
    },
    airHeavy: {
      wind: [p({ hip: [-2, 35], lean: -20, twist: -0.6, nh: [-12, 82], fh: [18, 56], nf: [-12, 16], na: -30, ff: [6, 20], look: 'grit' })],
      hit: [p({ chin: true, hip: [4, 34], lean: 40, twist: 1, nh: [33, 16], fh: [-6, 50], nf: [-16, 26], na: -40, ff: [0, 20], fa: -30, look: 'shout', wind: [4, 6], smear: [{ kind: 'arc', at: [2, 40], r: 45, from: 108, to: -34, w: 18, ...CHIP }] })],
      rest: [p({ hip: [2, 33], lean: 26, twist: 0.4, nh: [20, 20], fh: [6, 48], nf: [-12, 16], ff: [6, 12], look: 'grit' })],
    },
    shot: {
      wind: [p({ hip: [-5, 25], lean: -8, twist: 0.5, prop: 1, farOver: true, fh: [-7, 64], nh: [12, 42], look: 'grit' })],
      hit: [p({ hip: [4, 25], lean: 18, twist: -0.6, prop: 1, farOver: true, fh: [28, 48], nh: [-12, 38], nf: [-16, 1], na: -20, ff: [15, 0], look: 'shout', wind: [3, 0], smear: [{ kind: 'arc', at: [4, 48], r: 38, from: 120, to: 10, w: 9, ...HOT }] })],
      rest: [p({ hip: [1, 26], lean: 14, prop: 1, farOver: true, fh: [24, 38], nh: [-4, 38] })],
    },
    super: {
      wind: [
        p({ hip: [-1, 24], lean: 12, twist: 0.4, nh: [10, 40], fh: [20, 42], fs: 'grip', farOver: true, look: 'grit', head: [0, 0, 12] }),
        p({ hip: [0, 33], lean: -12, twist: 0.2, nh: [-10, 82], fh: [18, 58], fs: 'open', nf: [-10, 10], na: -30, ff: [10, 14], fa: 6, look: 'shout', wind: [0, 3] }),
      ],
      hit: [p({ chin: true, hip: [2, 13], lean: 46, twist: 0.8, nh: [27, 7], fh: [-14, 34], fs: 'open', nf: [-18, 1], na: -40, ff: [15, 0], head: [-2, 3, -14], look: 'shout', wind: [2, -8], smear: [{ kind: 'arc', at: [-4, 38], r: 48, from: 104, to: -44, w: 18, ...CHIP }] })],
      rest: [p({ hip: [0, 14], lean: 40, nh: [20, 10], fh: [2, 26], nf: [-16, 0], na: -20, ff: [13, 0], look: 'grit' }), p({ hip: [-1, 22], lean: 20, nh: [10, 32], fh: [18, 36], look: 'focus' })],
    },
  },
};
