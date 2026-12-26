// Null's poses. It has no feet: the two "feet" are where the hem of the cloak trails, so it leans, streams and
// swings like cloth in water, and the hands do the talking.

import type { Book } from './book';
import type { Pose } from './pose';

const G: Pose = {
  hip: [0, 32], lean: 8, twist: 0, head: [1, 0, 2], nh: [6, 36], fh: [20, 42], nb: 1, fb: 1, ns: 'open', fs: 'open',
  nf: [-10, 5], ff: [5, 4], na: 0, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: 0,
};
const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
const RED = { c: 'red', core: 'white' } as const;
const PALE = { c: 'clothLight', core: 'white' } as const;

const down = p({ hip: [2, 12], rot: -90, lean: 0, nh: [-4, 24], fh: [-2, 34], nf: [2, -14], ff: [8, -10], look: 'hurt' });

export const NULL: Book = {
  guard: G,
  idle: [
    p({ hip: [0, 33], nh: [6, 38], fh: [20, 44], nf: [-9, 6], ff: [6, 5] }),
    p({ hip: [1, 31], nh: [6, 34], fh: [21, 40], nf: [-12, 4], ff: [3, 3], wind: [1, 1] }),
  ],
  walk: [
    p({ hip: [4, 32], lean: 18, nf: [-14, 7], ff: [0, 4], nh: [4, 34], fh: [22, 40], wind: [3, 1] }),
    p({ hip: [4, 33], lean: 18, nf: [-17, 8], ff: [-3, 5], nh: [5, 35], fh: [22, 41], wind: [4, 2] }),
  ],
  back: [
    p({ hip: [-4, 32], lean: -6, nf: [2, 6], ff: [12, 5], nh: [4, 38], fh: [17, 44], wind: [-3, 1] }),
    p({ hip: [-4, 33], lean: -7, nf: [5, 7], ff: [15, 6], nh: [4, 39], fh: [17, 45], wind: [-4, 2] }),
  ],
  crouch: p({ hip: [0, 22], lean: 20, nf: [-13, 3], ff: [11, 2], nh: [-4, 20], fh: [18, 24], look: 'focus' }),
  jump: [
    p({ hip: [2, 38], lean: 6, nf: [-6, 4], ff: [2, 0], nh: [-8, 34], fh: [16, 60], wind: [0, -5] }),
    p({ hip: [0, 37], lean: 14, nf: [-12, 12], ff: [2, 9], nh: [4, 40], fh: [22, 46], wind: [2, 0] }),
    p({ hip: [0, 34], lean: 4, nf: [-14, 16], ff: [12, 16], nh: [-14, 58], fh: [20, 62], wind: [0, 6] }),
  ],
  land: p({ hip: [0, 23], lean: 18, nf: [-16, 4], ff: [14, 3], nh: [-6, 30], fh: [20, 32], look: 'focus', wind: [0, 5] }),
  dash: [
    p({ hip: [4, 30], lean: 36, nf: [-18, 14], ff: [-6, 8], nh: [-10, 34], fh: [22, 36], look: 'focus', wind: [6, 1] }),
    p({ hip: [8, 28], lean: 52, nf: [-28, 22], ff: [-16, 14], nh: [-16, 34], fh: [-8, 30], look: 'focus', wind: [10, 2] }),
    p({ hip: [4, 31], lean: 22, nf: [-16, 10], ff: [-2, 6], nh: [0, 34], fh: [22, 40], wind: [4, 1] }),
  ],
  backdash: [
    p({ hip: [-4, 31], lean: -12, nf: [8, 8], ff: [18, 8], nh: [2, 42], fh: [16, 48], wind: [-5, 1] }),
    p({ hip: [-7, 30], lean: -24, nf: [16, 14], ff: [26, 16], nh: [6, 40], fh: [16, 46], wind: [-9, 2] }),
    p({ hip: [-3, 31], lean: -2, nf: [0, 6], ff: [12, 6], nh: [4, 38], fh: [18, 44], wind: [-3, 1] }),
  ],
  // Wraps itself in its own sleeves.
  block: p({ hip: [-4, 28], lean: 10, twist: 0.6, nf: [-14, 3], ff: [6, 3], nh: [14, 50], fh: [16, 38], ns: 'fist', fs: 'fist', head: [-2, -2, 12], look: 'focus' }),
  blockstun: p({ hip: [-9, 27], lean: 0, twist: 0.6, nf: [-8, 5], ff: [12, 5], nh: [7, 50], fh: [10, 38], ns: 'fist', fs: 'fist', head: [-3, -2, 8], look: 'hurt', wind: [-4, 1] }),
  hurt: [
    p({ hip: [-5, 31], lean: -24, twist: -0.4, head: [-3, 0, -20], nh: [-20, 44], fh: [12, 36], nf: [2, 7], ff: [14, 8], look: 'hurt', wind: [-5, 3] }),
    p({ hip: [-9, 29], lean: 36, head: [2, -2, 18], nh: [2, 24], fh: [14, 26], nf: [-2, 6], ff: [10, 5], look: 'hurt', wind: [-4, 4] }),
  ],
  launched: p({ hip: [0, 34], lean: -22, rot: -25, head: [-2, 0, -14], nh: [-18, 58], fh: [14, 62], nf: [4, 8], ff: [18, 14], look: 'hurt', wind: [-5, 4] }),
  down,
  rise: [
    p({ hip: [0, 14], lean: 14, nf: [-20, 2], ff: [16, 1], nh: [-14, 8], fh: [18, 8], look: 'hurt', head: [1, -2, 18] }),
    p({ hip: [0, 25], lean: 18, nf: [-14, 3], ff: [10, 2], nh: [-8, 24], fh: [18, 28], look: 'focus', head: [1, -1, 10] }),
  ],
  broken: [
    p({ hip: [-3, 28], lean: 22, head: [3, -3, 26], nh: [4, 20], fh: [16, 22], nf: [-14, 4], ff: [4, 3], look: 'out' }),
    p({ hip: [-6, 30], lean: -12, head: [-3, -1, -16], nh: [-16, 28], fh: [6, 26], nf: [-4, 5], ff: [12, 5], look: 'out' }),
  ],
  // Drops through the floor a little and pulls the current up with both hands.
  charge: [
    p({ hip: [0, 29], lean: 4, nh: [-16, 24], fh: [21, 24], nf: [-14, 3], ff: [12, 3], head: [1, -2, 14], look: 'focus', wind: [1, -4] }),
    p({ hip: [0, 30], lean: 4, nh: [-17, 29], fh: [22, 29], nf: [-13, 3], ff: [11, 3], head: [1, -2, 12], look: 'focus', wind: [2, -7] }),
  ],
  // Folds to almost nothing, then unfolds to twice the size.
  overclock: {
    wind: [
      p({ hip: [0, 22], lean: 34, nh: [10, 20], fh: [16, 24], nf: [-12, 3], ff: [8, 3], head: [1, -3, 24], look: 'focus' }),
      p({ hip: [0, 15], lean: 46, nh: [8, 12], fh: [14, 14], nf: [-10, 2], ff: [8, 2], head: [0, -4, 32], look: 'hurt' }),
    ],
    go: [
      p({ hip: [0, 42], lean: -8, nh: [-27, 66], fh: [27, 68], nf: [-19, 10], ff: [18, 10], head: [0, 1, -10], look: 'shout', prop: 1, wind: [0, -8] }),
      p({ hip: [0, 40], lean: -6, nh: [-28, 60], fh: [28, 62], nf: [-19, 8], ff: [18, 8], head: [0, 1, -10], look: 'shout', prop: 1, wind: [1, -8] }),
      p({ hip: [0, 34], lean: 4, nh: [-12, 40], fh: [22, 44], nf: [-13, 5], ff: [9, 4], look: 'focus', prop: 1, wind: [0, -3] }),
    ],
  },
  win: [
    p({ hip: [0, 36], lean: -6, nh: [-16, 48], fh: [20, 50], look: 'smile', nf: [-9, 8], ff: [8, 7] }),
    p({ hip: [0, 39], lean: -4, nh: [-17, 54], fh: [21, 56], look: 'smile', nf: [-11, 10], ff: [6, 9], wind: [1, 2] }),
  ],
  // The cloak sinks: nobody is in it any more.
  lose: [
    p({ hip: [0, 16], lean: 24, nh: [-10, 8], fh: [16, 8], nf: [-20, 1], ff: [16, 1], head: [2, -5, 30], look: 'out' }),
    p({ hip: [0, 15], lean: 26, nh: [-10, 7], fh: [16, 7], nf: [-20, 1], ff: [16, 1], head: [2, -6, 34], look: 'out' }),
  ],
  enter: [
    p({ hip: [0, 13], lean: 26, nh: [-10, 8], fh: [16, 8], nf: [-20, 1], ff: [16, 1], head: [2, -5, 34], look: 'out' }),
    p({ hip: [0, 28], lean: 20, nh: [-6, 22], fh: [14, 24], nf: [-14, 3], ff: [10, 3], head: [2, -3, 26], look: 'hurt', wind: [0, -4] }),
    p({ hip: [0, 37], lean: -6, nh: [-14, 40], fh: [20, 42], nf: [-8, 6], ff: [6, 5], head: [0, 0, -8], look: 'calm', wind: [0, -2] }),
  ],
  moves: {
    light1: {
      wind: [p({ hip: [-3, 32], lean: 0, twist: 0.6, fh: [2, 52], nh: [2, 36], look: 'focus' })],
      hit: [p({ hip: [5, 31], lean: 20, twist: -0.3, farOver: true, fh: [38, 45], nh: [-10, 38], nf: [-14, 8], ff: [0, 5], head: [-3, 1, 0], look: 'focus', wind: [4, 0], smear: [{ kind: 'arc', at: [6, 48], r: 40, from: 100, to: 2, w: 11, flat: 0.6, ...RED }] })],
      rest: [p({ hip: [2, 32], lean: 14, twist: -0.3, fh: [27, 40], nh: [0, 36], look: 'focus' })],
    },
    light2: {
      wind: [p({ hip: [-3, 30], lean: 2, twist: -0.8, nh: [-20, 30], fh: [20, 42], look: 'focus' })],
      hit: [p({ hip: [6, 30], lean: 18, twist: 1, chin: true, nh: [38, 40], fh: [0, 40], nf: [-16, 9], ff: [-2, 5], look: 'focus', head: [-2, 1, 0], wind: [5, 0], smear: [{ kind: 'arc', at: [6, 36], r: 42, from: -130, to: 6, w: 12, flat: 0.6, ...RED }] })],
      rest: [p({ hip: [3, 31], lean: 14, twist: 0.4, nh: [26, 44], fh: [10, 40], look: 'focus' })],
    },
    light3: {
      wind: [p({ hip: [-5, 31], lean: -8, nh: [-20, 56], fh: [2, 62], look: 'focus', nf: [-4, 5], ff: [10, 5] })],
      hit: [p({ hip: [9, 31], lean: 28, twist: 0.6, chin: true, nh: [43, 40], fh: [40, 54], nf: [-20, 14], ff: [-6, 7], look: 'shout', head: [-3, 2, -6], wind: [7, 1], smear: [{ kind: 'arc', at: [8, 46], r: 46, from: 130, to: -24, w: 18, flat: 0.8, ...RED }] })],
      rest: [p({ hip: [4, 31], lean: 18, nh: [26, 30], fh: [28, 38], nf: [-14, 8], ff: [0, 5], look: 'focus' })],
    },
    // The hand comes off the arm and arrives as a wall.
    heavy: {
      wind: [
        p({ hip: [-6, 30], lean: -6, twist: -0.8, nh: [-20, 44], fh: [18, 48], look: 'focus', prop: 1, nf: [-6, 4], ff: [10, 4] }),
        p({ hip: [-8, 30], lean: -12, twist: -1, nh: [-23, 48], fh: [18, 50], look: 'shout', prop: 1, nf: [-4, 4], ff: [12, 5] }),
      ],
      hit: [p({ hip: [12, 29], lean: 28, twist: 1, chin: true, nh: [41, 43], fh: [-4, 38], ns: 'fist', prop: 2, nf: [-20, 14], ff: [-4, 6], look: 'shout', head: [-3, 2, -6], wind: [8, 1], smear: [{ kind: 'streak', a: [-30, 44], b: [54, 45], w: 24, ...RED }] })],
      rest: [p({ hip: [8, 30], lean: 22, twist: 0.6, nh: [28, 30], fh: [6, 38], prop: 1, nf: [-16, 9], ff: [0, 5], look: 'focus' }), p({ hip: [2, 31], lean: 12, nh: [12, 32], look: 'focus' })],
    },
    launch: {
      wind: [p({ hip: [-2, 20], lean: 34, nh: [2, 10], fh: [16, 12], nf: [-16, 3], ff: [10, 2], look: 'focus' })],
      hit: [p({ hip: [4, 40], lean: -8, twist: 0.6, nh: [24, 74], fh: [28, 82], nf: [-10, 6], ff: [2, 4], head: [-2, 0, -14], look: 'shout', wind: [2, -8], smear: [{ kind: 'arc', at: [0, 46], r: 46, from: -74, to: 58, w: 18, ...RED }] })],
      rest: [p({ hip: [2, 36], lean: 0, nh: [18, 58], fh: [24, 62], look: 'focus' })],
    },
    lunge: {
      wind: [p({ hip: [4, 29], lean: 44, nh: [-12, 34], fh: [-4, 32], nf: [-24, 18], ff: [-12, 11], look: 'focus', wind: [8, 1] }), p({ hip: [-4, 33], lean: -12, twist: -1, nh: [-20, 58], fh: [18, 46], look: 'shout', prop: 1 })],
      hit: [p({ hip: [7, 30], lean: 24, twist: 1, chin: true, nh: [36, 42], fh: [-6, 38], nf: [-18, 12], ff: [-4, 6], look: 'shout', prop: 1, head: [-3, 1, -4], wind: [6, 1], smear: [{ kind: 'arc', at: [4, 44], r: 44, from: 140, to: -14, w: 19, flat: 0.8, ...RED }] })],
      rest: [p({ hip: [4, 31], lean: 16, twist: 0.4, nh: [26, 26], fh: [8, 38], look: 'focus' })],
    },
    airLight: {
      wind: [p({ hip: [-2, 37], lean: 0, twist: 0.4, fh: [6, 60], nh: [-6, 40], nf: [-12, 14], ff: [4, 12], look: 'focus' })],
      hit: [p({ hip: [3, 36], lean: 26, twist: -0.8, farOver: true, fh: [35, 32], nh: [-14, 46], nf: [-18, 20], ff: [-4, 14], look: 'focus', head: [-2, 1, 0], wind: [4, 3], smear: [{ kind: 'arc', at: [4, 44], r: 40, from: 90, to: -20, w: 13, ...RED }] })],
      rest: [p({ hip: [1, 36], lean: 14, fh: [24, 28], nh: [-6, 40], nf: [-14, 15], ff: [0, 12], look: 'focus' })],
    },
    airHeavy: {
      wind: [p({ hip: [-3, 38], lean: -14, twist: -0.5, nh: [-14, 80], fh: [16, 54], nf: [0, 14], ff: [12, 16], look: 'shout', prop: 1 })],
      hit: [p({ hip: [4, 37], lean: 40, twist: 1, chin: true, nh: [27, 19], fh: [-6, 50], ns: 'fist', prop: 2, nf: [-20, 28], ff: [-8, 22], look: 'shout', head: [-2, 3, -8], wind: [3, 7], smear: [{ kind: 'arc', at: [0, 42], r: 48, from: 108, to: -36, w: 20, ...RED }] })],
      rest: [p({ hip: [2, 36], lean: 24, nh: [18, 22], fh: [6, 44], nf: [-14, 16], ff: [2, 12], look: 'focus', prop: 1 })],
    },
    shot: {
      wind: [p({ hip: [-4, 32], lean: -4, twist: -0.6, nh: [-14, 58], fh: [18, 44], look: 'focus' })],
      hit: [p({ hip: [4, 32], lean: 14, twist: 0.9, chin: true, nh: [30, 47], fh: [-2, 38], ns: 'open', nf: [-14, 7], ff: [2, 4], look: 'focus', head: [-2, 1, 0], wind: [3, 0], smear: [{ kind: 'streak', a: [-6, 50], b: [34, 49], w: 11, ...PALE }] })],
      rest: [p({ hip: [2, 32], lean: 10, nh: [22, 42], fh: [8, 38] })],
    },
    super: {
      wind: [p({ hip: [-2, 26], lean: 24, nh: [8, 28], fh: [14, 32], ns: 'fist', fs: 'fist', head: [0, -2, 18], look: 'hurt', prop: 1 }), p({ hip: [-3, 35], lean: -10, twist: -0.6, nh: [-22, 62], fh: [16, 60], look: 'shout', prop: 1, wind: [0, -5] })],
      hit: [
        p({ hip: [4, 34], lean: 20, twist: 1, chin: true, nh: [34, 40], fh: [2, 50], nf: [-14, 8], ff: [2, 6], look: 'shout', prop: 1, head: [-3, 1, 0], wind: [5, -2], smear: [{ kind: 'arc', at: [4, 42], r: 42, from: 130, to: -10, w: 18, ...RED }] }),
        // It types: one hand, then the other.
        p({ hip: [0, 38], lean: 4, nh: [22, 34], fh: [22, 62], nf: [-14, 8], ff: [10, 7], look: 'shout', prop: 1, wind: [1, -6] }),
        p({ hip: [0, 39], lean: 2, nh: [18, 58], fh: [26, 38], nf: [-13, 9], ff: [11, 8], look: 'shout', prop: 1, wind: [2, -7] }),
        p({ hip: [0, 35], lean: 24, nh: [22, 18], fh: [28, 22], ns: 'fist', fs: 'fist', nf: [-17, 5], ff: [14, 5], look: 'shout', prop: 1, wind: [0, -8], smear: [{ kind: 'arc', at: [0, 44], r: 46, from: 110, to: -34, w: 20, ...RED }] }),
      ],
      rest: [p({ hip: [0, 33], lean: 18, nh: [4, 24], fh: [18, 26], head: [1, -2, 16], look: 'focus' })],
      miss: [p({ hip: [4, 29], lean: 30, nh: [18, 20], fh: [14, 24], head: [2, -3, 22], look: 'hurt' })],
    },
  },
};
