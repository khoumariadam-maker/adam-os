// Watchdog's poses. Slow, square, and every blow starts in the hips: he moves like something with a lot of weight in it.

import type { Book } from './book';
import type { Pose } from './pose';

const G: Pose = {
  hip: [-2, 23], lean: 6, twist: 0, head: [2, 0, 0], nh: [-4, 24], fh: [24, 32], nb: 1, fb: 1, ns: 'fist', fs: 'fist',
  nf: [-14, 0], ff: [14, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'focus', rot: 0, wind: [0, 0], prop: 3,
};
const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
const WARM = { c: 'warn', core: 'yellow' } as const;
const PALE = { c: 'slate', core: 'white' } as const;

const down = p({ hip: [2, 17], rot: -90, lean: 0, nh: [-6, 40], fh: [-6, 54], nf: [4, -6], ff: [8, -3], look: 'hurt', prop: 1 });

export const WATCHDOG: Book = {
  guard: G,
  idle: [G, p({ hip: [-2, 21.6], lean: 7, nh: [-4, 22], fh: [24, 30], prop: 2 })],
  walk: [
    p({ hip: [0, 22], lean: 9, nf: [-15, 1], na: -16, ff: [16, 0], fa: 8, nh: [4, 24], fh: [18, 30] }),
    p({ hip: [0, 24], lean: 8, nf: [0, 6], ff: [4, 0], nh: [0, 24], fh: [22, 31] }),
    p({ hip: [0, 22], lean: 9, nf: [16, 0], na: 8, ff: [-15, 1], fa: -16, nh: [-8, 24], fh: [26, 32] }),
    p({ hip: [0, 24], lean: 8, nf: [4, 0], ff: [0, 6], nh: [-4, 24], fh: [22, 32] }),
  ],
  back: [
    p({ hip: [-3, 22], lean: 0, nf: [-16, 0], ff: [13, 0], fa: 8, nh: [-2, 28], fh: [22, 36] }),
    p({ hip: [-3, 24], lean: -1, nf: [-4, 0], ff: [0, 5], nh: [-2, 29], fh: [22, 37] }),
    p({ hip: [-3, 22], lean: 0, nf: [11, 0], na: 8, ff: [-14, 0], nh: [-2, 28], fh: [22, 36] }),
    p({ hip: [-3, 24], lean: -1, nf: [-2, 5], ff: [-3, 0], nh: [-2, 29], fh: [22, 37] }),
  ],
  crouch: p({ hip: [-2, 15], lean: 20, nh: [-16, 18], fh: [18, 16], look: 'grit' }),
  jump: [
    p({ hip: [0, 28], lean: 4, nf: [-10, 4], na: -30, ff: [10, 10], fa: -10, nh: [-20, 34], fh: [20, 56] }),
    p({ hip: [0, 30], lean: 10, nf: [-10, 12], na: -14, ff: [11, 16], nh: [-12, 34], fh: [24, 44] }),
    p({ hip: [0, 29], lean: 2, nf: [-13, 6], na: -8, ff: [12, 4], fa: 6, nh: [-22, 54], fh: [26, 56] }),
  ],
  land: p({ hip: [-2, 14], lean: 24, nh: [-14, 18], fh: [22, 16], nf: [-16, 0], ff: [15, 0], look: 'grit' }),
  dash: [
    p({ hip: [2, 20], lean: 24, nf: [-18, 0], na: -24, ff: [14, 4], fa: 8, nh: [-16, 26], fh: [26, 34], look: 'grit' }),
    p({ hip: [6, 19], lean: 34, nf: [-22, 4], na: -40, ff: [16, 1], nh: [-18, 28], fh: [28, 28], look: 'grit' }),
    p({ hip: [2, 21], lean: 18, nf: [-15, 0], na: -10, ff: [16, 0], nh: [-10, 24], fh: [26, 32] }),
  ],
  backdash: [
    p({ hip: [-5, 22], lean: -8, nf: [-16, 0], ff: [14, 3], fa: 18, nh: [-4, 30], fh: [20, 38] }),
    p({ hip: [-6, 23], lean: -14, nf: [-14, 5], ff: [15, 7], fa: 24, nh: [-6, 32], fh: [18, 42] }),
    p({ hip: [-4, 18], lean: 14, nf: [-16, 0], ff: [14, 0], nh: [-6, 22], fh: [20, 26] }),
  ],
  // Both forearms together: a gate that shuts.
  block: p({ hip: [-5, 20], lean: 8, twist: 0.7, nf: [-17, 0], ff: [13, 0], nh: [17, 55], fh: [22, 46], head: [-2, -1, 6], look: 'grit' }),
  blockstun: p({ hip: [-9, 19], lean: 0, twist: 0.7, nf: [-19, 0], ff: [12, 0], fa: 6, nh: [12, 55], fh: [17, 46], head: [-3, -1, 4], look: 'grit' }),
  hurt: [
    p({ hip: [-5, 22], lean: -16, twist: -0.3, head: [-2, 0, -14], nh: [-26, 32], fh: [16, 26], nf: [-16, 0], ff: [13, 2], fa: 14, look: 'hurt', prop: 1 }),
    p({ hip: [-8, 20], lean: 28, head: [3, -2, 14], nh: [-6, 14], fh: [20, 18], nf: [-17, 0], ff: [11, 0], look: 'hurt', prop: 1 }),
  ],
  launched: p({ hip: [0, 32], lean: -18, rot: -20, nh: [-24, 56], fh: [22, 60], ns: 'open', fs: 'open', nf: [4, 10], ff: [18, 16], na: -14, fa: 8, look: 'hurt', prop: 1 }),
  down,
  rise: [
    p({ hip: [-6, 13], lean: 30, nh: [-20, 8], fh: [18, 10], ns: 'open', nf: [6, 0], ff: [16, 0], look: 'hurt', prop: 2 }),
    p({ hip: [-4, 16], lean: 36, nh: [6, 10], fh: [20, 14], nf: [-16, 0], na: -10, ff: [13, 0], look: 'grit', prop: 2 }),
  ],
  broken: [
    p({ hip: [-4, 20], lean: 20, head: [3, -2, 22], nh: [-2, 14], fh: [20, 14], ns: 'open', fs: 'open', nf: [-13, 0], ff: [11, 0], look: 'out', prop: 0 }),
    p({ hip: [-6, 22], lean: -8, head: [-2, 0, -14], nh: [-20, 20], fh: [10, 18], ns: 'open', fs: 'open', nf: [-15, 0], ff: [12, 0], look: 'out', prop: 0 }),
  ],
  // He plugs a fist into the board and lets the current come up.
  charge: [
    p({ hip: [-2, 16], lean: 30, twist: 0.4, nh: [16, 14], fh: [10, 30], nf: [-17, 0], ff: [17, 0], head: [2, 1, -4], look: 'grit', prop: 1 }),
    p({ hip: [-2, 15], lean: 31, twist: 0.4, nh: [16, 14], fh: [10, 28], nf: [-17, 0], ff: [17, 0], head: [2, 2, -6], look: 'grit', prop: 2 }),
  ],
  // Fists together like two gears, then the whole machine opens up.
  overclock: {
    wind: [
      p({ hip: [-1, 17], lean: 18, nh: [-22, 36], fh: [30, 38], look: 'grit', prop: 2 }),
      p({ hip: [-1, 15], lean: 22, twist: 0.6, nh: [16, 34], fh: [28, 34], look: 'grit', prop: 1 }),
    ],
    go: [
      p({ hip: [-1, 22], lean: -8, nh: [-30, 52], fh: [32, 54], nf: [-18, 0], ff: [18, 0], head: [0, 2, -10], look: 'shout', prop: -1 }),
      p({ hip: [-1, 21], lean: -6, nh: [-30, 48], fh: [32, 50], nf: [-18, 0], ff: [18, 0], head: [0, 2, -12], look: 'shout', prop: -1 }),
      p({ hip: [-2, 21], lean: 4, nh: [-14, 28], fh: [28, 34], nf: [-16, 0], ff: [16, 0], look: 'focus', prop: 9 }),
    ],
  },
  win: [
    p({ hip: [-2, 24], lean: -4, nh: [-16, 26], fh: [20, 66], look: 'smile', prop: 9 }),
    p({ hip: [-2, 23], lean: -2, nh: [-16, 25], fh: [20, 70], look: 'smile', prop: 9 }),
  ],
  // Folds up and switches off.
  lose: [
    p({ hip: [-4, 15], lean: 34, nh: [-4, 10], fh: [16, 10], ns: 'open', fs: 'open', nf: [-14, 0], ff: [12, 0], head: [3, -4, 26], look: 'out', prop: 0 }),
    p({ hip: [-4, 14], lean: 36, nh: [-4, 9], fh: [16, 9], ns: 'open', fs: 'open', nf: [-14, 0], ff: [12, 0], head: [3, -5, 30], look: 'out', prop: 0 }),
  ],
  // Starts up: lights off, on, and he straightens.
  enter: [
    p({ hip: [-4, 15], lean: 34, nh: [-4, 10], fh: [16, 10], nf: [-14, 0], ff: [12, 0], head: [3, -4, 26], look: 'out', prop: 0 }),
    p({ hip: [-4, 16], lean: 30, nh: [-6, 12], fh: [18, 12], nf: [-14, 0], ff: [12, 0], head: [3, -2, 14], look: 'hurt', prop: 1 }),
    p({ hip: [-2, 24], lean: -4, nh: [-18, 28], fh: [22, 32], head: [0, 1, -8], look: 'calm', prop: 2 }),
  ],
  moves: {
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
    light3: {
      wind: [p({ hip: [-6, 19], lean: 0, nh: [-10, 38], fh: [14, 42], ns: 'open', fs: 'open', look: 'grit' })],
      hit: [p({ hip: [9, 19], lean: 22, twist: 0.5, chin: true, nh: [43, 40], fh: [42, 54], ns: 'open', fs: 'open', nf: [-19, 1], na: -24, ff: [21, 0], look: 'shout', smear: [{ kind: 'streak', a: [-26, 44], b: [44, 47], w: 28, ...WARM }] })],
      rest: [p({ hip: [4, 20], lean: 16, nh: [26, 32], fh: [32, 40], ns: 'open', fs: 'open' })],
    },
    heavy: {
      wind: [
        p({ hip: [-6, 20], lean: -10, twist: -0.6, nh: [-26, 58], fh: [24, 38], look: 'grit', prop: 2 }),
        p({ hip: [-8, 21], lean: -18, twist: -0.6, nh: [-18, 84], fh: [24, 44], ff: [14, 4], fa: 14, look: 'grit', prop: 1 }),
      ],
      hit: [p({ hip: [14, 17], lean: 34, twist: 1, chin: true, nh: [48, 36], fh: [-4, 24], nf: [-20, 1], na: -30, ff: [26, 0], head: [-2, 3, -10], look: 'shout', prop: 0, smear: [{ kind: 'arc', at: [6, 36], r: 56, from: 128, to: 6, w: 26, ...WARM }] })],
      rest: [p({ hip: [12, 15], lean: 40, twist: 0.8, nh: [40, 12], fh: [0, 24], nf: [-18, 0], na: -14, ff: [24, 0], look: 'grit', prop: 0 }), p({ hip: [4, 19], lean: 22, nh: [16, 20], fh: [22, 26], ff: [18, 0], prop: 1 })],
    },
    launch: {
      wind: [p({ hip: [-3, 14], lean: 30, twist: -0.5, nh: [-14, 14], fh: [24, 24], nf: [-16, 0], ff: [15, 0], look: 'grit' })],
      hit: [p({ hip: [6, 26], lean: -4, twist: 1, nh: [30, 78], fh: [-10, 28], nf: [-14, 0], na: -20, ff: [14, 0], head: [-3, 0, -14], look: 'shout', smear: [{ kind: 'arc', at: [0, 44], r: 54, from: -70, to: 52, w: 24, ...WARM }] })],
      rest: [p({ hip: [3, 24], lean: 2, twist: 0.6, nh: [24, 62], fh: [0, 28] })],
    },
    // Head down, shoulder first.
    lunge: {
      wind: [p({ hip: [-2, 18], lean: 20, twist: 0.3, nh: [-10, 20], fh: [16, 26], nf: [-18, 0], ff: [14, 3], fa: 10, look: 'grit' })],
      hit: [p({ hip: [8, 18], lean: 42, twist: 1, nh: [25, 25], fh: [-2, 20], nf: [-24, 4], na: -44, ff: [20, 0], head: [-6, -1, 4], look: 'shout', smear: [{ kind: 'streak', a: [-48, 40], b: [20, 44], w: 34, back: true, ...PALE }, { kind: 'arc', at: [8, 40], r: 38, from: -48, to: 48, w: 9, ...WARM }] })],
      rest: [p({ hip: [6, 18], lean: 28, twist: 0.4, nh: [16, 20], fh: [12, 24], nf: [-18, 0], na: -14, ff: [20, 0], look: 'grit' })],
    },
    airLight: {
      wind: [p({ hip: [-2, 31], lean: 0, twist: 0.4, fh: [10, 58], nh: [-14, 40], nf: [-10, 14], ff: [12, 18] })],
      hit: [p({ hip: [2, 31], lean: 24, twist: -0.3, farOver: true, fh: [38, 28], nh: [-18, 44], nf: [-14, 14], na: -20, ff: [8, 14], look: 'grit', smear: [{ kind: 'arc', at: [4, 42], r: 42, from: 80, to: -18, w: 18, ...PALE }] })],
      rest: [p({ hip: [0, 30], lean: 14, farOver: true, fh: [26, 26], nh: [-12, 36], nf: [-12, 10], ff: [11, 12] })],
    },
    // Comes down with both feet and both fists.
    airHeavy: {
      wind: [p({ hip: [-2, 33], lean: -14, nh: [-12, 78], fh: [16, 80], nf: [-8, 20], na: -10, ff: [12, 24], look: 'grit' })],
      hit: [p({ hip: [4, 29], lean: 40, twist: 0.6, nh: [30, 12], fh: [36, 18], nf: [-16, 16], na: -34, ff: [2, 12], fa: -20, chin: true, head: [-2, 3, -10], look: 'shout', smear: [{ kind: 'arc', at: [0, 38], r: 52, from: 104, to: -32, w: 26, ...WARM }] })],
      rest: [p({ hip: [2, 29], lean: 26, nh: [18, 14], fh: [28, 20], nf: [-13, 8], ff: [10, 8], look: 'grit' })],
    },
    // Knocks his fists together; the ring comes off them.
    shot: {
      wind: [p({ hip: [-3, 21], lean: -4, nh: [-28, 42], fh: [34, 46], look: 'grit', prop: 1 })],
      hit: [p({ hip: [2, 20], lean: 14, twist: 0.6, nh: [19, 38], fh: [35, 38], nf: [-17, 0], ff: [17, 0], look: 'shout', prop: 0, smear: [{ kind: 'arc', at: [6, 40], r: 34, from: 130, to: 40, w: 9, ...WARM }] })],
      rest: [p({ hip: [0, 21], lean: 10, nh: [10, 32], fh: [30, 34], prop: 2 })],
    },
    super: {
      wind: [
        p({ hip: [-3, 20], lean: 12, nh: [-14, 24], fh: [26, 30], nf: [-17, 0], ff: [16, 0], look: 'grit', prop: 2 }),
        p({ hip: [-5, 18], lean: 14, nh: [-22, 26], fh: [18, 26], nf: [-18, 0], ff: [17, 0], look: 'grit', prop: 1 }),
      ],
      hit: [p({ hip: [-4, 20], lean: -6, nh: [-30, 40], fh: [16, 20], ns: 'open', fs: 'open', nf: [-20, 0], na: 0, ff: [18, 0], fa: 6, head: [0, 1, -8], look: 'shout', prop: -1 })],
      rest: [p({ hip: [-3, 16], lean: 28, nh: [-8, 12], fh: [18, 14], look: 'hurt', head: [2, -2, 14], prop: 0 }), p({ hip: [-2, 20], lean: 12, nh: [-6, 20], fh: [22, 26], prop: 1 })],
    },
  },
};
