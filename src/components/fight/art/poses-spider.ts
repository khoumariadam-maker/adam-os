// Pixel Spider's poses. He never stands still: loose hands, high knees, and kicks where others punch.

import type { Book } from './book';
import type { Pose } from './pose';

const G: Pose = {
  hip: [-1, 24], lean: 16, twist: -0.1, head: [0, 0, -4], nh: [9, 28], fh: [24, 32], nb: 1, fb: 1, ns: 'open', fs: 'open',
  nf: [-14, 0], ff: [13, 0], na: -4, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: 0,
};
const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
const PALE = { c: 'lavender', core: 'white' } as const;
const BLUE = { c: 'cobaltPale', core: 'white' } as const;

const down = p({ hip: [2, 9], rot: -90, lean: 0, head: [0, -1, 8], nh: [-3, 24], fh: [0, 36], nf: [4, -16], ff: [10, -12], na: 0, look: 'hurt' });
const throwAt = p({ hip: [3, 23], lean: 20, twist: 0.8, chin: true, nh: [28, 42], fh: [-8, 34], nf: [-17, 1], na: -24, ff: [16, 0], look: 'focus', head: [-3, 1, -6], wind: [3, 0], smear: [{ kind: 'arc', at: [2, 40], r: 32, from: -110, to: 4, w: 9, ...PALE }] });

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
    p({ hip: [-1, 20], lean: 10, nh: [11, 43], fh: [25, 33], ns: 'grip', fs: 'grip', prop: 1, nf: [-17, 0], ff: [16, 0], head: [0, -1, 6], look: 'grit', wind: [0, -4] }),
    p({ hip: [-1, 19], lean: 12, nh: [11, 32], fh: [25, 43], ns: 'grip', fs: 'grip', prop: 1, nf: [-17, 0], ff: [16, 0], head: [0, -1, 8], look: 'grit', wind: [1, -6] }),
  ],
  // Curls up around the thread, then snaps it: arms and legs like an opened umbrella.
  overclock: {
    wind: [
      p({ hip: [-1, 14], lean: 44, nh: [12, 20], fh: [18, 24], ns: 'grip', fs: 'grip', prop: 1, look: 'grit', head: [0, 0, 16] }),
      p({ hip: [0, 12], lean: 52, nh: [8, 14], fh: [16, 16], ns: 'grip', fs: 'grip', prop: 1, look: 'grit', head: [0, 0, 20], wind: [0, 3] }),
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
  moves: {
    light1: {
      wind: [p({ hip: [-3, 23], lean: 8, twist: 0.5, fh: [4, 44], nh: [4, 36], look: 'focus' })],
      hit: [p({ hip: [3, 23], lean: 18, twist: -0.2, farOver: true, fh: [36, 46], fs: 'flat', nh: [-9, 34], nf: [-17, 1], na: -20, ff: [16, 0], head: [-3, 0, -4], look: 'focus', wind: [3, 0], smear: [{ kind: 'streak', a: [-8, 42], b: [37, 47], w: 12, ...PALE }] })],
      rest: [p({ hip: [1, 24], lean: 16, twist: -0.3, fh: [25, 42], nh: [0, 34], look: 'focus' })],
    },
    light2: {
      wind: [p({ hip: [-3, 27], lean: -4, ff: [8, 18], fa: 0, nf: [-7, 0], nh: [-8, 36], fh: [16, 46], look: 'focus' })],
      hit: [
        p({ hip: [2, 27], lean: -14, ff: [36, 32], fa: 12, nf: [-7, 0], nh: [-14, 34], fh: [14, 46], look: 'focus', wind: [3, 0], smear: [{ kind: 'arc', at: [2, 30], r: 38, from: -60, to: 4, w: 12, back: true, ...PALE }] }),
        p({ hip: [2, 29], lean: -26, ff: [35, 53], fa: 34, nf: [-7, 0], na: -6, nh: [-20, 36], fh: [8, 48], look: 'shout', wind: [3, -2], smear: [{ kind: 'arc', at: [2, 32], r: 42, from: -50, to: 34, w: 14, back: true, ...PALE }] }),
      ],
      rest: [p({ hip: [1, 26], lean: 2, ff: [18, 14], fa: 4, nf: [-8, 0], nh: [-4, 34], fh: [18, 42], look: 'focus' })],
    },
    light3: {
      wind: [p({ hip: [-2, 25], lean: 22, twist: 0.8, nf: [-16, 12], na: -40, ff: [4, 0], nh: [16, 32], fh: [2, 34], look: 'focus' })],
      hit: [p({ hip: [4, 28], lean: -22, twist: 0.8, nf: [40, 45], na: 20, ff: [0, 0], nh: [-12, 40], fh: [-16, 34], look: 'shout', wind: [5, -1], smear: [{ kind: 'arc', at: [2, 36], r: 46, from: -160, to: 8, w: 16, flat: 0.6, back: true, ...BLUE }] })],
      rest: [p({ hip: [3, 26], lean: 4, twist: 0.4, nf: [22, 22], na: 0, ff: [2, 0], nh: [-4, 36], fh: [8, 36], look: 'focus' })],
    },
    heavy: {
      wind: [
        p({ hip: [-4, 17], lean: 30, twist: -0.8, nh: [-16, 26], fh: [6, 24], nf: [-15, 0], ff: [10, 0], look: 'grit' }),
        p({ hip: [-2, 24], lean: 14, twist: -1, nh: [-20, 34], fh: [-10, 36], nf: [-8, 0], ff: [12, 14], fa: -10, look: 'grit', wind: [-2, 0] }),
      ],
      hit: [
        p({ hip: [4, 30], lean: -14, ff: [42, 40], fa: 16, nf: [-6, 4], na: -30, nh: [-16, 44], fh: [8, 52], look: 'shout', wind: [5, 0], smear: [{ kind: 'arc', at: [4, 34], r: 44, from: -100, to: 6, w: 16, flat: 0.7, back: true, ...PALE }] }),
        p({ hip: [6, 34], lean: -28, twist: 0.8, nf: [44, 52], na: 26, ff: [-2, 14], fa: -40, nh: [-14, 40], fh: [-18, 50], look: 'shout', wind: [7, -2], smear: [{ kind: 'arc', at: [4, 40], r: 50, from: -170, to: 12, w: 19, flat: 0.62, back: true, ...BLUE }] }),
      ],
      rest: [p({ hip: [4, 20], lean: 26, twist: 0.4, nf: [18, 0], na: 10, ff: [-10, 0], nh: [-6, 26], fh: [14, 24], look: 'focus', wind: [1, 3] })],
    },
    launch: {
      wind: [p({ hip: [-3, 13], lean: 40, nh: [-12, 14], fh: [10, 10], nf: [-13, 0], ff: [10, 0], look: 'grit' })],
      hit: [p({ hip: [3, 38], lean: -34, rot: -14, twist: 0.4, nf: [31, 62], na: 62, ff: [6, 14], fa: -40, nh: [-22, 32], fh: [-8, 58], look: 'shout', head: [0, 0, 10], wind: [2, -7], smear: [{ kind: 'arc', at: [2, 46], r: 45, from: -80, to: 60, w: 17, back: true, ...BLUE }] })],
      rest: [p({ hip: [1, 30], lean: -6, nf: [14, 26], na: 10, ff: [-4, 0], nh: [-14, 38], fh: [12, 50], look: 'focus', wind: [0, 3] })],
    },
    lunge: {
      wind: [p({ hip: [0, 22], lean: 30, nf: [-18, 2], na: -40, ff: [10, 12], nh: [-14, 34], fh: [-8, 30], look: 'grit', wind: [5, 1] })],
      hit: [p({ hip: [2, 27], lean: -34, ff: [37, 36], fa: 12, nf: [10, 22], na: -30, nh: [-22, 32], fh: [4, 50], look: 'shout', head: [1, 0, 12], wind: [9, 0], smear: [{ kind: 'streak', a: [-44, 38], b: [36, 38], w: 20, back: true, ...PALE }] })],
      rest: [p({ hip: [1, 17], lean: 20, ff: [17, 0], fa: 10, nf: [-13, 0], nh: [-10, 26], fh: [16, 28], look: 'focus', wind: [3, 2] })],
    },
    airLight: {
      wind: [p({ hip: [-2, 33], lean: 20, nf: [-12, 18], na: -30, ff: [10, 26], nh: [-10, 40], fh: [14, 46], look: 'focus' })],
      hit: [p({ hip: [1, 35], lean: -14, ff: [33, 27], fa: 8, nf: [-10, 22], na: -40, nh: [-18, 44], fh: [12, 56], look: 'focus', wind: [3, 3], smear: [{ kind: 'streak', a: [-6, 44], b: [35, 29], w: 14, back: true, ...PALE }] })],
      rest: [p({ hip: [0, 33], lean: 10, ff: [16, 16], nf: [-10, 14], nh: [-8, 42], fh: [16, 48], look: 'focus' })],
    },
    airHeavy: {
      wind: [p({ hip: [-2, 33], lean: -20, nf: [14, 72], na: 70, ff: [-6, 12], fa: -40, nh: [-18, 42], fh: [-4, 60], look: 'grit' })],
      hit: [p({ hip: [3, 35], lean: 26, nf: [27, 8], na: -12, ff: [-12, 22], fa: -50, nh: [-14, 52], fh: [14, 58], look: 'shout', wind: [3, 7], smear: [{ kind: 'arc', at: [-2, 34], r: 44, from: 96, to: -34, w: 18, back: true, ...BLUE }] })],
      rest: [p({ hip: [1, 33], lean: 16, nf: [8, 6], ff: [-8, 14], nh: [-10, 44], fh: [18, 50], look: 'focus' })],
    },
    shot: {
      wind: [p({ hip: [-5, 21], lean: 6, twist: -1, nh: [-22, 24], ns: 'grip', fh: [18, 44], nf: [-15, 0], ff: [14, 4], fa: 16, look: 'focus' })],
      hit: [throwAt],
      rest: [p({ hip: [1, 23], lean: 18, twist: 0.4, nh: [20, 48], fh: [2, 34], look: 'calm' })],
    },
    super: {
      wind: [p({ hip: [-5, 19], lean: 4, twist: -1, nh: [-22, 26], ns: 'grip', fh: [16, 46], nf: [-17, 0], ff: [15, 4], fa: 18, look: 'grit' })],
      hit: [
        throwAt,
        // Through the opponent, a new shape for every pass.
        p({ hip: [0, 34], lean: 30, rot: 24, ff: [34, 30], fa: 10, nf: [-12, 26], na: -50, nh: [-16, 50], fh: [-8, 56], look: 'shout', wind: [9, 2], smear: [{ kind: 'streak', a: [-50, 46], b: [36, 32], w: 20, back: true, ...BLUE }] }),
        p({ hip: [2, 32], lean: 50, nh: [36, 46], ns: 'fist', chin: true, twist: 1, fh: [-14, 40], nf: [-26, 22], na: -60, ff: [-14, 26], fa: -60, look: 'shout', head: [-2, 3, -20], wind: [9, 0], smear: [{ kind: 'streak', a: [-52, 34], b: [38, 46], w: 20, ...PALE }] }),
        p({ hip: [1, 28], lean: 24, nh: [14, 14], fh: [24, 22], ns: 'grip', fs: 'grip', nf: [-15, 0], ff: [15, 0], look: 'shout', wind: [2, -5], smear: [{ kind: 'arc', at: [2, 34], r: 40, from: 100, to: -40, w: 16, ...BLUE }] }),
      ],
      rest: [p({ hip: [-1, 17], lean: 30, nh: [-12, 24], fh: [18, 18], nf: [-15, 0], ff: [14, 0], look: 'focus' }), p({ hip: [-1, 25], lean: 6, nh: [-8, 30], fh: [18, 40], look: 'smile' })],
      miss: [p({ hip: [2, 21], lean: 30, nh: [22, 20], fh: [16, 24], look: 'hurt', head: [2, -1, 12] })],
    },
  },
};
