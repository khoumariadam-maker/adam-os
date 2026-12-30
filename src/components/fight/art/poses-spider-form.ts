// Pixel Spider as Webmaster. He no longer bounces: he stands tall, the cape does the moving, and the hands lead him as if
// everything round him hung on their threads.

import type { Book } from './book';
import { BLUE, DEEP, p } from './poses-spider-base';
import { PROP } from './spider-props';

const guard = p({ hip: [-1, 27.5], lean: 4, twist: 0.1, nh: [-15, 33], fh: [25, 49], nf: [-11, 0], ff: [12, 0], na: 0, look: 'focus', head: [0, 0, 2], wind: [1, 0] });
const q = (d: Partial<typeof guard>) => ({ ...guard, ...d });

/** Site Takedown, one hand after the other: every stroke opens a window. */
const CLICK = q({ hip: [0, 33], lean: -8, twist: 0.6, nh: [22, 72], ns: 'open', fh: [14, 34], nf: [-7, 6], na: -46, ff: [6, 10], fa: -36, head: [0, 0, -14], look: 'shout', wind: [1, -8], smear: [{ kind: 'arc', at: [2, 46], r: 42, from: -40, to: 74, w: 12, ...DEEP }] });
const CLACK = q({ hip: [0, 34], lean: 6, twist: -0.6, nh: [-24, 32], fh: [28, 68], fs: 'open', farOver: true, nf: [-6, 9], na: -50, ff: [7, 7], fa: -40, head: [0, 0, -14], look: 'shout', wind: [2, -8], smear: [{ kind: 'arc', at: [4, 44], r: 40, from: -60, to: 60, w: 12, ...BLUE }] });

export const SPIDER_WEB: NonNullable<Book['form']> = {
  guard,
  idle: [
    q({}),
    q({ hip: [-1, 26.6], nh: [-16, 36], fh: [26, 46], wind: [2, 1] }),
    q({ hip: [-1, 27.2], nh: [-15, 32], fh: [24, 51], wind: [0, 1] }),
  ],
  // Against another beam: the claw of the far hand holds it, the near one digs into the air behind him.
  strain: [
    q({ hip: [0, 19], lean: 26, twist: -0.8, farOver: true, nh: [-28, 32], ns: 'open', fh: [38, 46], fs: 'flat', nf: [-26, 2], na: -30, ff: [21, 0], head: [-2, 0, 6], look: 'grit', wind: [8, -3] }),
    q({ hip: [-3, 17], lean: 20, twist: -0.8, farOver: true, nh: [-30, 26], ns: 'open', fh: [36, 46], fs: 'flat', nf: [-28, 1], na: -26, ff: [21, 0], head: [-2, 0, 12], look: 'shout', wind: [11, -5] }),
  ],
  // He hardly lifts his feet.
  walk: [
    q({ hip: [2, 26], lean: 18, nf: [-14, 2], na: -34, ff: [16, 0], fa: 10, nh: [-22, 36], fh: [26, 36], wind: [5, 1] }),
    q({ hip: [2, 27.6], lean: 16, nf: [3, 5], na: -10, ff: [2, 0], nh: [-21, 34], fh: [26, 38], wind: [4, 0] }),
    q({ hip: [2, 26], lean: 18, nf: [16, 0], na: 10, ff: [-13, 2], fa: -34, nh: [-22, 32], fh: [26, 40], wind: [5, 1] }),
    q({ hip: [2, 27.6], lean: 16, nf: [2, 0], ff: [3, 5], fa: -10, nh: [-21, 34], fh: [26, 38], wind: [4, 0] }),
  ],
  back: [
    q({ hip: [-3, 26], lean: -6, nf: [-16, 0], na: 6, ff: [12, 0], fa: 12, nh: [6, 44], fh: [22, 55], wind: [-3, 0] }),
    q({ hip: [-3, 27.6], lean: -7, nf: [-4, 0], ff: [0, 5], nh: [5, 45], fh: [22, 57], wind: [-2, 1] }),
    q({ hip: [-3, 26], lean: -6, nf: [10, 0], na: 12, ff: [-14, 0], fa: 6, nh: [6, 46], fh: [22, 55], wind: [-3, 0] }),
    q({ hip: [-3, 27.6], lean: -7, nf: [0, 5], ff: [-3, 0], nh: [5, 45], fh: [22, 54], wind: [-2, 1] }),
  ],
  dash: [
    q({ hip: [4, 25], lean: 50, nh: [-24, 40], fh: [-12, 46], nf: [-24, 8], na: -60, ff: [-2, 12], fa: -40, head: [0, 3, -24], wind: [9, 0] }),
    q({ hip: [6, 26], lean: 68, nh: [-28, 32], fh: [-20, 24], nf: [-32, 18], na: -78, ff: [-22, 10], fa: -70, head: [1, 4, -40], wind: [12, 0] }),
    q({ hip: [3, 24], lean: 22, nh: [-18, 32], fh: [20, 42], nf: [-16, 0], na: -20, ff: [16, 0], wind: [6, 1] }),
  ],
  backdash: [
    q({ hip: [-5, 26], lean: -14, nh: [14, 46], fh: [26, 54], nf: [-6, 4], na: -20, ff: [16, 6], fa: 24, wind: [-6, 0] }),
    q({ hip: [-7, 28], lean: -24, nh: [16, 40], fh: [22, 56], nf: [4, 9], na: 10, ff: [20, 16], fa: 34, wind: [-10, 1] }),
    q({ hip: [-4, 22], lean: 10, nh: [-6, 32], fh: [24, 42], nf: [-16, 0], ff: [13, 0], wind: [-3, 3] }),
  ],
  // Both hands high, and everything that hangs on them comes closer.
  charge: [
    q({ hip: [-1, 22], lean: -8, twist: 0, prop: PROP.reins, nh: [9, 60], fh: [24, 58], ns: 'grip', fs: 'grip', nf: [-18, 0], ff: [17, 0], head: [0, 0, -8], look: 'grit', wind: [0, -6] }),
    q({ hip: [-2, 19], lean: 4, twist: 0, prop: PROP.reins, nh: [8, 47], fh: [22, 44], ns: 'grip', fs: 'grip', nf: [-18, 0], ff: [17, 0], head: [0, -1, 6], look: 'grit', wind: [1, -8] }),
  ],
  // No window under him now: he hangs in the air by nothing, feet together.
  fly: {
    hover: [
      q({ hip: [0, 36], lean: 0, nh: [-20, 38], fh: [24, 52], nf: [-5, 8], na: -56, ff: [4, 14], fa: -44, wind: [1, 0] }),
      q({ hip: [0, 37.6], lean: 2, nh: [-21, 42], fh: [25, 48], nf: [-6, 10], na: -60, ff: [3, 13], fa: -48, wind: [2, 1] }),
    ],
    ahead: q({ hip: [-6, 38], lean: 76, twist: 0.5, nh: [-30, 40], fh: [30, 40], fs: 'flat', nf: [-38, 32], na: -84, ff: [-30, 24], fa: -80, head: [2, 6, -50], wind: [12, 1] }),
    back: q({ hip: [0, 36], lean: -20, nh: [14, 40], fh: [24, 60], nf: [12, 9], na: -10, ff: [20, 18], fa: 14, head: [0, 0, 10], wind: [-9, 2] }),
    up: q({ hip: [0, 36], lean: 4, nh: [-12, 28], fh: [12, 76], fs: 'fist', nf: [-6, 5], na: -76, ff: [0, 14], fa: -60, head: [0, 1, -26], wind: [0, -4] }),
    down: q({ hip: [2, 46], lean: 8, rot: 140, nh: [-12, 34], fh: [12, 30], nf: [-4, 19], na: -70, ff: [4, 23], fa: -70, head: [0, 1, -18], wind: [0, 9] }),
  },
  airBlock: q({ hip: [-3, 35], lean: 14, nh: [17, 60], fh: [21, 46], ns: 'flat', fs: 'flat', nf: [-6, 12], na: -40, ff: [6, 20], fa: -20, head: [-2, 0, 10], look: 'grit', wind: [-3, 2] }),
  overclock: {
    wind: [],
    go: [
      q({ hip: [0, 31], lean: -10, twist: 0, nh: [-24, 58], fh: [22, 66], nf: [-10, 4], na: -40, ff: [9, 6], fa: -30, head: [0, 0, -16], look: 'shout', wind: [0, -12] }),
      q({ hip: [0, 30], lean: -4, twist: 0, nh: [-26, 48], fh: [27, 54], nf: [-12, 1], na: -10, ff: [12, 1], head: [0, 0, -10], look: 'shout', wind: [1, -9] }),
      q({ hip: [-1, 28], wind: [2, -3] }),
    ],
  },
  // A bow, one hand on the cape.
  win: [
    q({ hip: [-2, 27], lean: 30, nh: [-24, 46], fh: [6, 30], fs: 'fist', nf: [-13, 0], ff: [10, 0], fa: 12, head: [0, 0, 20], look: 'smile', wind: [2, -2] }),
    q({ hip: [-1, 28.4], lean: 0, nh: [-22, 40], fh: [23, 62], fs: 'point', nf: [-9, 0], ff: [10, 0], head: [0, 0, -8], look: 'smile', wind: [1, 0] }),
    q({ hip: [-1, 28.4], lean: 2, nh: [-23, 38], fh: [25, 58], fs: 'point', nf: [-9, 0], ff: [10, 0], head: [0, 0, -4], look: 'smile', wind: [2, 1] }),
  ],
  moves: {
    // Hard Refresh: once round himself with the claws out.
    light4: {
      wind: [q({ hip: [-3, 21], lean: 24, twist: -1, nh: [-26, 30], fh: [-6, 26], nf: [-15, 0], ff: [10, 0], look: 'grit', wind: [-3, 1] })],
      hit: [q({ hip: [6, 24], lean: 22, twist: 1, chin: true, nh: [36, 42], ns: 'open', fh: [-26, 52], fs: 'open', nf: [-21, 4], na: -40, ff: [18, 0], head: [-3, 0, -10], look: 'shout', wind: [9, -2], smear: [{ kind: 'arc', at: [4, 40], r: 60, from: -210, to: 6, w: 26, flat: 0.42, ...BLUE }, { kind: 'arc', at: [4, 52], r: 50, from: -180, to: 0, w: 8, flat: 0.34, ...DEEP }, { kind: 'arc', at: [4, 28], r: 50, from: -180, to: 0, w: 8, flat: 0.34, ...DEEP }] })],
      rest: [q({ hip: [4, 22], lean: 24, twist: 0.6, nh: [20, 28], fh: [-16, 40], nf: [-18, 0], ff: [16, 0], wind: [3, 3] })],
    },
    // Redirect: this time it isn't a parcel.
    heavy3: {
      wind: [
        q({ hip: [-4, 22], lean: 6, twist: -0.8, prop: PROP.wreck, nh: [-18, 34], ns: 'grip', fh: [22, 48], nf: [-18, 0], ff: [14, 0], look: 'grit', wind: [-1, 1] }),
        q({ hip: [-7, 25], lean: -16, twist: -1, prop: PROP.wreck, nh: [-12, 68], ns: 'grip', fh: [20, 54], nf: [-18, 0], ff: [17, 9], fa: 24, look: 'shout', wind: [-3, 0] }),
      ],
      hit: [q({ hip: [9, 19], lean: 34, twist: 1, chin: true, prop: PROP.wreck, nh: [37, 34], ns: 'grip', fh: [-22, 46], nf: [-24, 3], na: -44, ff: [25, 0], head: [-3, 1, -12], look: 'shout', wind: [10, -3], smear: [{ kind: 'arc', at: [4, 42], r: 62, from: 150, to: 0, w: 32, ...BLUE }, { kind: 'arc', at: [4, 42], r: 34, from: 140, to: 0, w: 7, ...DEEP }] })],
      rest: [q({ hip: [6, 17], lean: 40, twist: 0.8, prop: PROP.wreck, nh: [28, 25], ns: 'grip', fh: [-16, 34], nf: [-22, 0], ff: [22, 0], look: 'grit', wind: [4, 4] }), q({ hip: [1, 24], lean: 14, wind: [2, 2] })],
    },
    // Three arrows out of three claws.
    shot: {
      wind: [q({ hip: [-4, 23], lean: -8, twist: -1, nh: [-25, 54], ns: 'open', fh: [24, 46], nf: [-16, 0], ff: [14, 4], fa: 14, wind: [-2, 1] })],
      hit: [q({ hip: [3, 24], lean: 20, twist: 1, chin: true, nh: [36, 48], ns: 'open', fh: [-22, 36], nf: [-19, 1], na: -26, ff: [17, 0], head: [-3, 0, -6], look: 'shout', wind: [6, -1], smear: [{ kind: 'arc', at: [4, 46], r: 40, from: 120, to: -30, w: 15, ...DEEP }] })],
      rest: [q({ hip: [1, 26], lean: 10, twist: 0.4, nh: [20, 36], fh: [4, 40], wind: [2, 1] })],
    },
    // Both claws into the floor: wires run out from there.
    special: {
      wind: [q({ hip: [-2, 30], lean: -12, twist: 0, nh: [-14, 68], fh: [16, 72], ns: 'open', fs: 'open', nf: [-12, 3], na: -30, ff: [12, 4], fa: -10, look: 'grit', head: [0, 0, -8], wind: [0, 3] })],
      hit: [q({ hip: [0, 13], lean: 58, twist: 0, nh: [12, 13], fh: [32, 14], ns: 'open', fs: 'open', nf: [-22, 0], ff: [14, 0], head: [0, 2, -8], look: 'shout', wind: [2, -11], smear: [{ kind: 'arc', at: [4, 34], r: 44, from: 100, to: -36, w: 14, ...DEEP }] })],
      rest: [q({ hip: [-1, 20], lean: 26, nh: [-8, 26], fh: [22, 28], nf: [-16, 0], ff: [14, 0], wind: [1, 4] })],
    },
    // Thread Pool: he doesn't hold the rope any more. He points.
    beam: {
      wind: [q({ hip: [-5, 23], lean: -10, twist: -0.6, nh: [-24, 28], fh: [15, 30], fs: 'fist', nf: [-18, 0], ff: [15, 0], look: 'grit', wind: [-2, -4] })],
      hit: [q({ hip: [1, 22], lean: 12, twist: -0.8, farOver: true, nh: [-28, 40], ns: 'open', fh: [40, 47], fs: 'flat', nf: [-22, 0], na: -10, ff: [19, 0], head: [-1, 0, -4], look: 'shout', wind: [9, -4], smear: [{ kind: 'streak', a: [-10, 46], b: [42, 47], w: 14, ...BLUE }] })],
      rest: [q({ hip: [0, 24], lean: 12, nh: [-18, 32], fh: [26, 38], wind: [3, 2] })],
    },
    // Site Takedown: marks you, opens everything, ties it together, and pulls.
    final: {
      wind: [q({ hip: [-4, 24], lean: -6, twist: -0.8, nh: [-24, 36], ns: 'open', fh: [16, 60], fs: 'fist', nf: [-16, 0], ff: [14, 0], look: 'focus', wind: [0, -4] })],
      hit: [
        q({ hip: [2, 25], lean: 12, twist: -0.6, farOver: true, nh: [-22, 34], fh: [38, 47], fs: 'point', nf: [-18, 0], ff: [16, 0], look: 'focus', wind: [6, -2], smear: [{ kind: 'streak', a: [-6, 46], b: [44, 48], w: 10, ...BLUE }] }),
        CLICK, CLACK, CLICK, CLACK, CLICK, CLACK,
        // He takes hold of all of it,
        q({ hip: [-5, 21], lean: -20, twist: 0, chin: true, nh: [12, 52], ns: 'grip', fh: [22, 46], fs: 'grip', nf: [-16, 0], ff: [19, 0], fa: 24, head: [1, 0, 8], look: 'grit', wind: [-2, -5] }),
        // and pulls, with all of himself.
        q({ hip: [-8, 16], lean: -36, twist: 0, chin: true, nh: [-14, 20], ns: 'grip', fh: [4, 18], fs: 'grip', nf: [10, 0], na: 24, ff: [20, 0], fa: 30, head: [2, 0, 18], look: 'shout', wind: [-3, -9], smear: [{ kind: 'arc', at: [2, 40], r: 46, from: 84, to: -50, w: 20, ...BLUE }] }),
      ],
      rest: [
        q({ hip: [-5, 17], lean: 10, nh: [2, 20], fh: [12, 18], ns: 'grip', fs: 'grip', nf: [-10, 0], ff: [17, 0], look: 'grit', head: [0, 0, 8], wind: [0, 5] }),
        q({ hip: [-1, 27], lean: -2, nh: [-14, 40], fh: [20, 34], look: 'calm', wind: [2, 1] }),
      ],
      miss: [q({ hip: [0, 25], lean: 16, nh: [-12, 28], fh: [22, 34], fs: 'point', look: 'down', head: [1, -1, 16], wind: [1, 3] })],
    },
  },
};
