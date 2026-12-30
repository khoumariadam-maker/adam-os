// Firewall after the Overclock: No Exceptions. It no longer closes anything. Doors open, arms away from the body,
// taller than before, and it never looks down at what it is walking through.

import type { Book, Swing } from './book';
import type { Pose } from './pose';
import { FIRE, p as cold } from './poses-firewall-stance';

const G: Partial<Pose> = { hip: [-1, 26.4], lean: -2, head: [1, 1, -3], nh: [-22, 27], fh: [32, 30], ns: 'open', fs: 'open', nf: [-16, 0], ff: [15, 0], look: 'focus', prop: 3, wind: [2, 1] };
const p = (d: Partial<Pose>): Pose => cold({ ...G, ...d });

const moves: Partial<Record<string, Swing>> = {
  // Slams what is left of the doors together over the floor, and the sparks go everywhere.
  light4: {
    wind: [p({ hip: [-8, 24], lean: -16, nh: [-34, 68], fh: [30, 78], nf: [-18, 0], ff: [14, 5], fa: 20, head: [1, 1, -10], look: 'grit', wind: [-3, -4] })],
    hit: [
      p({ hip: [12, 20], lean: 26, twist: 0.4, chin: true, nh: [47, 32], fh: [51, 50], ns: 'fist', fs: 'fist', nf: [-24, 1], na: -30, ff: [25, 0], head: [-3, 3, -14], look: 'shout', wind: [10, 3], smear: [{ kind: 'arc', at: [10, 46], r: 50, from: 176, to: 12, w: 22, flat: 0.85, ...FIRE }, { kind: 'arc', at: [10, 40], r: 50, from: 190, to: 350, w: 18, flat: 0.6, ...FIRE }] }),
      p({ hip: [14, 21], lean: 14, nh: [30, 22], fh: [54, 66], nf: [-24, 1], na: -34, ff: [27, 0], head: [-3, 3, -16], look: 'shout', wind: [12, -4], smear: [{ kind: 'arc', at: [18, 44], r: 42, from: -70, to: 70, w: 20, ...FIRE }] }),
    ],
    rest: [p({ hip: [9, 22], lean: 12, nh: [16, 22], fh: [44, 48], ff: [23, 0], look: 'grit', wind: [4, 0] })],
  },
  // Both arms come down, and the floor gives back everything that was ever stopped here.
  heavy3: {
    wind: [
      p({ hip: [-6, 24], lean: -10, nh: [-18, 88], fh: [20, 94], nb: -1, chin: true, look: 'grit', wind: [0, -5] }),
      p({ hip: [-6, 30], lean: -18, nh: [-20, 94], fh: [14, 100], nb: -1, chin: true, nf: [-13, 2], na: -34, ff: [15, 7], fa: 16, head: [1, 1, -14], look: 'grit', wind: [0, -9] }),
    ],
    hit: [p({ hip: [14, 16], lean: 44, twist: 0.4, chin: true, nh: [39, 6], fh: [50, 10], ns: 'fist', fs: 'fist', nf: [-22, 1], na: -36, ff: [27, 0], head: [-2, 5, -26], look: 'shout', wind: [3, -14], smear: [{ kind: 'arc', at: [2, 36], r: 64, from: 112, to: -22, w: 34, ...FIRE }] })],
    rest: [p({ hip: [12, 15], lean: 42, twist: 0.3, nh: [34, 7], fh: [45, 9], ns: 'fist', fs: 'fist', nf: [-21, 0], na: -20, ff: [25, 0], head: [0, 3, -16], look: 'shout', wind: [1, -12] }), p({ hip: [3, 23], lean: 12, nh: [-6, 24], fh: [34, 28], look: 'focus', wind: [1, -4] })],
  },
  // Doesn't throw one brick. Throws the row.
  shot: {
    wind: [p({ hip: [-6, 22], lean: 6, twist: 0.9, farOver: true, fh: [-10, 34], nh: [-20, 24], nf: [-18, 0], ff: [14, 0], look: 'grit' })],
    hit: [p({ hip: [7, 24], lean: 2, twist: -0.9, farOver: true, fh: [46, 60], nh: [-26, 32], nf: [-19, 1], na: -20, ff: [20, 0], head: [1, 1, -8], look: 'shout', wind: [6, -4], smear: [{ kind: 'arc', at: [2, 44], r: 52, from: 214, to: 382, w: 24, flat: 0.7, ...FIRE }] })],
    rest: [p({ hip: [4, 25], lean: 0, twist: -0.6, farOver: true, fh: [36, 72], nh: [-24, 30], ff: [18, 0], look: 'focus' })],
  },
  // Both hands now, wide: come on then.
  special: {
    wind: [0, 1, 0, 1, 0].map((k) => p({ hip: [-2, 26.6 - k], lean: -10, nh: [-31, 52 - k], fh: [40, 58 - k], nf: [-18, 0], ff: [16, 0], head: [2, 2, -10], look: 'calm', wind: [2, -5 - k * 3] })),
    hit: [p({ hip: [8, 24], lean: 10, twist: 0.2, chin: true, nh: [42, 48], fh: [48, 62], nf: [-20, 1], na: -24, ff: [23, 0], look: 'shout', wind: [9, -2], smear: [{ kind: 'streak', a: [-20, 52], b: [54, 56], w: 38, ...FIRE }] })],
    rest: [p({ hip: [2, 26], lean: 0, nh: [6, 34], fh: [38, 46] })],
  },
  // One door high, one low, and the helmet in the middle: all of it at once.
  beam: {
    wind: [
      p({ hip: [-6, 22], lean: -8, twist: 0.4, nh: [-26, 40], fh: [16, 74], look: 'grit', wind: [-2, -6] }),
      p({ hip: [-8, 20], lean: -14, twist: 0.4, nh: [-30, 34], fh: [10, 82], nf: [-22, 0], ff: [16, 2], head: [0, 1, -12], look: 'grit', wind: [-2, -10] }),
    ],
    hit: [p({ hip: [2, 20], lean: 20, twist: 0.6, chin: true, nh: [38, 30], fh: [42, 80], nf: [-26, 0], na: -10, ff: [23, 0], head: [2, 0, -12], look: 'shout', wind: [13, -3] })],
    rest: [p({ hip: [-1, 21], lean: 16, nh: [14, 24], fh: [34, 46], nf: [-22, 0], ff: [18, 0], look: 'grit', wind: [4, 0] })],
  },
  smash: {
    wind: [
      p({ hip: [-8, 23], lean: -6, twist: -1, nh: [-34, 46], fh: [26, 48], ns: 'fist', look: 'focus' }),
      p({ hip: [-13, 19], lean: -16, twist: -1, nh: [-41, 54], fh: [24, 58], ns: 'fist', nf: [-23, 0], ff: [13, 5], fa: 22, head: [1, 1, 4], look: 'grit', wind: [-4, -8] }),
      p({ hip: [-15, 18], lean: -20, twist: -1, nh: [-43, 50], fh: [22, 62], ns: 'fist', nf: [-24, 0], ff: [13, 8], fa: 28, head: [1, 1, 6], look: 'shout', wind: [-4, -12] }),
    ],
    hit: [p({ hip: [24, 18], lean: 18, twist: 1, chin: true, nh: [67, 48], ns: 'fist', fh: [-10, 50], nf: [-24, 3], na: -50, ff: [38, 0], head: [-9, 4, -14], look: 'shout', wind: [15, -3], smear: [{ kind: 'streak', a: [-62, 44], b: [78, 49], w: 54, ...FIRE }] })],
    rest: [p({ hip: [20, 19], lean: 20, twist: 0.9, nh: [58, 42], ns: 'fist', fh: [-6, 40], nf: [-23, 1], na: -30, ff: [32, 0], look: 'shout', wind: [7, -3] }), p({ hip: [6, 23], lean: 10, nh: [18, 26], fh: [30, 32], ff: [22, 0] })],
  },
  // Total Lockdown: palms on the floor; the walls come up course by course as it stands; one clap, and they are gone.
  final: {
    wind: [
      p({ hip: [-2, 26], lean: -6, nh: [-34, 56], fh: [38, 60], head: [1, 2, -14], look: 'calm', wind: [0, -6] }),
      p({ hip: [-2, 31], lean: -14, nh: [-24, 90], fh: [24, 98], chin: true, nf: [-13, 2], na: -34, ff: [13, 2], fa: -30, head: [1, 2, -18], look: 'grit', wind: [0, -10] }),
    ],
    hit: [
      p({ hip: [0, 14], lean: 40, nh: [14, 4], fh: [34, 5], ns: 'flat', fs: 'flat', nf: [-20, 1], na: -40, ff: [18, 0], head: [2, 3, -22], look: 'shout', wind: [2, -16], smear: [{ kind: 'arc', at: [-4, 36], r: 54, from: 96, to: -36, w: 26, ...FIRE }] }),
      p({ hip: [-1, 19], lean: 14, nh: [-28, 24], fh: [36, 26], head: [2, 2, -14], look: 'grit', wind: [1, -12] }),
      p({ hip: [-1, 23], lean: 2, nh: [-34, 44], fh: [40, 48], head: [1, 2, -14], look: 'grit', wind: [1, -13] }),
      p({ hip: [-1, 26], lean: -6, nh: [-34, 66], fh: [38, 72], head: [1, 2, -16], look: 'shout', wind: [1, -14] }),
      p({ hip: [4, 22], lean: 16, twist: 0.4, chin: true, nh: [38, 46], fh: [46, 52], ns: 'fist', fs: 'fist', nf: [-22, 0], ff: [22, 0], head: [-2, 3, -10], look: 'shout', wind: [8, -10], smear: [{ kind: 'arc', at: [4, 48], r: 50, from: 184, to: 18, w: 24, flat: 0.7, ...FIRE }, { kind: 'arc', at: [4, 46], r: 50, from: 176, to: 344, w: 24, flat: 0.7, ...FIRE }] }),
    ],
    rest: [p({ hip: [3, 21], lean: 18, twist: 0.4, chin: true, nh: [34, 42], fh: [43, 46], ns: 'fist', fs: 'fist', nf: [-21, 0], ff: [21, 0], head: [-1, 1, 0], look: 'grit', wind: [2, -6] }), p({ hip: [-1, 26.4], lean: -6, nh: [-20, 28], fh: [30, 30], look: 'calm' })],
    miss: [p({ hip: [0, 13], lean: 42, nh: [14, 3], fh: [33, 4], ns: 'flat', fs: 'flat', nf: [-20, 1], na: -40, ff: [18, 0], head: [3, -1, 14], look: 'down' }), p({ hip: [-1, 18], lean: 26, nh: [2, 14], fh: [28, 16], look: 'grit' })],
  },
};

export const FIREWALL_FORM: NonNullable<Book['form']> = {
  guard: p({}),
  idle: [p({}), p({ hip: [-1, 25.4], lean: -1, nh: [-23, 25], fh: [33, 28], wind: [3, 4] }), p({ hip: [-1, 26.8], lean: -3, nh: [-23, 29], fh: [33, 32], wind: [1, -1] })],
  // The floor has to carry it now, and it lets the floor know.
  walk: [
    p({ hip: [1, 24], lean: 4, nf: [-19, 1], na: -20, ff: [20, 0], fa: 14, nh: [-18, 24], fh: [30, 28], wind: [5, 1] }),
    p({ hip: [2, 27], lean: 3, nf: [2, 9], na: 0, ff: [5, 0], nh: [-21, 28], fh: [33, 31], wind: [4, 3] }),
    p({ hip: [1, 24], lean: 4, nf: [20, 0], na: 14, ff: [-18, 1], fa: -20, nh: [-25, 28], fh: [36, 32], wind: [5, 1] }),
    p({ hip: [2, 27], lean: 3, nf: [5, 0], ff: [3, 9], nh: [-22, 29], fh: [33, 31], wind: [4, 3] }),
  ],
  back: [
    p({ hip: [-4, 25], lean: -8, nf: [-19, 0], ff: [14, 0], fa: 12, nh: [-26, 34], fh: [32, 50], wind: [-3, 1] }),
    p({ hip: [-4, 27], lean: -9, nf: [-5, 0], ff: [0, 6], nh: [-26, 36], fh: [32, 52], wind: [-2, 2] }),
    p({ hip: [-4, 25], lean: -8, nf: [12, 0], na: 12, ff: [-16, 0], nh: [-26, 34], fh: [32, 50], wind: [-3, 1] }),
    p({ hip: [-4, 27], lean: -9, nf: [-2, 6], ff: [-4, 0], nh: [-26, 36], fh: [32, 52], wind: [-2, 2] }),
  ],
  // Arms up and out: it takes the heat of the whole room.
  charge: [
    p({ hip: [-1, 22], lean: -8, nh: [-34, 62], fh: [38, 66], nf: [-20, 0], ff: [19, 0], head: [1, 2, -20], look: 'shout', wind: [0, -9] }),
    p({ hip: [-1, 21], lean: -10, nh: [-35, 65], fh: [39, 69], nf: [-20, 0], ff: [19, 0], head: [1, 2, -22], look: 'shout', wind: [1, -13] }),
  ],
  // Slides upright on its own fire, arms behind it.
  dash: [
    p({ hip: [2, 23], lean: 12, nf: [-20, 0], na: -20, ff: [16, 5], fa: 16, nh: [-28, 36], fh: [6, 30], look: 'grit', wind: [7, 0] }),
    p({ hip: [6, 23], lean: 20, nf: [-20, 3], na: -26, ff: [20, 2], fa: 10, nh: [-28, 40], fh: [-4, 28], head: [2, 2, -14], look: 'shout', wind: [15, 1] }),
    p({ hip: [3, 24], lean: 8, nf: [-18, 0], ff: [17, 0], nh: [-24, 32], fh: [24, 30], look: 'grit', wind: [7, 1] }),
  ],
  backdash: [
    p({ hip: [-5, 24], lean: -10, nf: [-17, 0], ff: [15, 5], fa: 24, nh: [-20, 38], fh: [38, 44], wind: [-6, 0] }),
    p({ hip: [-6, 26], lean: -18, nf: [-13, 7], ff: [18, 12], fa: 34, nh: [16, 40], fh: [38, 50], look: 'grit', wind: [-11, 1] }),
    p({ hip: [-5, 21], lean: 6, nf: [-18, 0], ff: [16, 0], nh: [-20, 24], fh: [32, 26], wind: [-3, 3] }),
  ],
  // Doesn't hold on to the air. Stands in it.
  fly: {
    hover: [
      p({ hip: [0, 34], lean: -4, nh: [-28, 36], fh: [34, 40], nf: [-7, 7], na: -40, ff: [6, 10], fa: -34, wind: [2, 7] }),
      p({ hip: [0, 35], lean: -5, nh: [-30, 40], fh: [36, 44], nf: [-8, 6], na: -44, ff: [5, 9], fa: -38, wind: [2, 11] }),
    ],
    ahead: p({ hip: [0, 36], lean: 18, rot: 22, head: [2, 3, -30], nh: [-30, 44], fh: [-6, 28], nf: [-10, 7], na: -54, ff: [2, 9], fa: -50, look: 'shout', wind: [15, 3] }),
    back: p({ hip: [0, 35], lean: -10, rot: -14, head: [0, 1, 6], nh: [18, 36], fh: [38, 46], nf: [2, 8], na: -20, ff: [14, 14], fa: 0, look: 'grit', wind: [-12, 3] }),
    up: p({ hip: [0, 34], lean: -6, head: [1, 3, -26], chin: true, nh: [-20, 20], fh: [40, 78], fs: 'fist', nf: [-5, 5], na: -56, ff: [6, 12], fa: -40, look: 'shout', wind: [1, -13] }),
    down: p({ hip: [0, 32], lean: 22, head: [2, 0, 12], nh: [-32, 60], fh: [34, 66], nf: [-8, 16], ff: [13, 18], look: 'grit', wind: [1, 15] }),
  },
  strain: [
    p({ hip: [-3, 19], lean: 28, twist: 0.6, chin: true, nh: [34, 28], fh: [38, 78], nf: [-27, 0], na: -14, ff: [20, 0], head: [2, 0, -10], look: 'shout', wind: [10, -2] }),
    p({ hip: [-4, 18.4], lean: 30, twist: 0.6, chin: true, nh: [33, 27], fh: [37, 77], nf: [-27, 0], na: -14, ff: [20, 0], head: [2, 0, -9], look: 'shout', wind: [12, 1] }),
  ],
  // One hand up, a brick turning over it: anyone else?
  win: [
    p({ hip: [-1, 27], lean: -6, nh: [-20, 30], fh: [36, 60], nf: [-13, 0], ff: [12, 0], head: [1, 1, -8], look: 'smile', wind: [2, -3] }),
    p({ hip: [-1, 26], lean: -5, nh: [-20, 28], fh: [36, 62], nf: [-13, 0], ff: [12, 0], head: [1, 1, -6], look: 'smile', wind: [2, -7] }),
  ],
  moves: moves as NonNullable<Book['form']>['moves'],
};
