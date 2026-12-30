// Null as a Segfault. The column stands almost still; the hands do what they like, and from much further away. Moves that
// aren't here are the ones it always had.

import type { Book } from './book';
import { BIG, FAR_OFF, GONE, NEAR_OFF, NEAR_WALL, TURNED } from './null-parts';
import { CUT, n, N, RAW } from './poses-null-kit';

/** Three different ways of being hit from nowhere, used by the strings and by the final. */
const RIGHT = n({ hip: [8, 32], lean: 26, nh: [50, 44], fh: [-26, 62], ns: 'flat', nf: [-22, 14], ff: [-14, 9], head: [0, 1, -8], look: 'shout', prop: NEAR_OFF, wind: [8, 0], smear: [{ kind: 'streak', a: [-40, 46], b: [72, 43], w: 20, ...CUT }] });
const ABOVE = n({ hip: [2, 40], lean: -6, nh: [-30, 74], fh: [49, 38], fs: 'flat', nf: [-10, 12], ff: [0, 9], head: [0, 0, 8], look: 'shout', prop: FAR_OFF, wind: [2, 6], smear: [{ kind: 'arc', at: [6, 44], r: 60, from: 128, to: -14, w: 24, ...CUT }] });

export const RAW_BOOK: Book['form'] = {
  guard: N,
  idle: [
    N,
    n({ hip: [-2, 34], nh: [-36, 40], fh: [37, 49], nf: [-5, 7], ff: [3, 6], wind: [1, 0] }),
    n({ hip: [-1, 33], lean: 0, nh: [-31, 37], fh: [40, 58], head: [1, 0, -4], nf: [-8, 6], ff: [0, 5], wind: [2, -3] }),
  ],
  // It slides, upright, and the hands go ahead to open doors.
  walk: [
    n({ hip: [4, 34], lean: 14, nh: [-28, 50], fh: [48, 46], nf: [-16, 9], ff: [-7, 6], wind: [5, 0] }),
    n({ hip: [4, 35], lean: 16, nh: [-22, 40], fh: [44, 58], nf: [-19, 11], ff: [-10, 8], wind: [6, 1] }),
  ],
  back: [
    n({ hip: [-5, 34], lean: -10, nh: [-20, 44], fh: [42, 62], fs: 'flat', nf: [6, 8], ff: [14, 7], wind: [-5, 0] }),
    n({ hip: [-5, 35], lean: -12, nh: [-22, 50], fh: [44, 56], fs: 'flat', nf: [9, 10], ff: [17, 9], wind: [-6, 1] }),
  ],
  crouch: n({ hip: [0, 22], lean: 14, nh: [-32, 16], fh: [36, 18], nf: [-8, 3], ff: [4, 2] }),
  jump: [
    n({ hip: [0, 38], lean: 0, nh: [-26, 28], fh: [26, 90], nf: [-3, 4], ff: [2, 2], wind: [0, -7] }),
    n({ hip: [0, 39], lean: 8, nh: [-34, 50], fh: [38, 62], nf: [-10, 13], ff: [-2, 11], wind: [2, 0] }),
    n({ hip: [0, 38], lean: 0, nh: [-36, 80], fh: [36, 84], nf: [-6, 18], ff: [4, 16], wind: [0, 7] }),
  ],
  land: n({ hip: [0, 24], lean: 10, nh: [-34, 18], fh: [38, 20], nf: [-9, 3], ff: [5, 2], wind: [0, 6] }),
  dash: [
    n({ hip: [4, 34], lean: 30, nh: [-30, 48], fh: [34, 40], nf: [-22, 16], ff: [-14, 11], wind: [8, 0] }),
    n({ hip: [2, 34], lean: 50, nh: [-10, 40], fh: [16, 34], nf: [-28, 22], ff: [-22, 16], prop: GONE, wind: [11, 0] }),
    n({ hip: [2, 34], lean: 12, nh: [-26, 40], fh: [40, 50], nf: [-13, 9], ff: [-5, 7], wind: [4, 0] }),
  ],
  backdash: [
    n({ hip: [-4, 34], lean: -16, nh: [-6, 48], fh: [40, 58], nf: [12, 11], ff: [19, 10], wind: [-7, 0] }),
    n({ hip: [-4, 34], lean: -30, nh: [10, 40], fh: [28, 48], nf: [22, 18], ff: [28, 18], prop: GONE, wind: [-10, 0] }),
    n({ hip: [-2, 33], lean: -4, nh: [-24, 40], fh: [38, 52], nf: [2, 7], ff: [9, 6], wind: [-3, 0] }),
  ],
  // The hands stand in front of it, one over the other. It doesn't even look.
  block: n({ hip: [-8, 32], lean: -4, nh: [24, 30], fh: [26, 60], ns: 'grip', fs: 'grip', head: [-1, 0, 6] }),
  blockstun: n({ hip: [-14, 31], lean: -14, nh: [12, 32], fh: [15, 58], ns: 'grip', fs: 'grip', nf: [-4, 6], ff: [5, 6], head: [-2, 0, 2], look: 'hurt', wind: [-5, 0] }),
  // One hand taps on nothing, as if there were a table.
  bored: [
    n({ nh: [-34, 40], fh: [40, 26], fs: 'point', head: [1, 0, 10], look: 'calm' }),
    n({ nh: [-34, 42], fh: [40, 34], fs: 'point', head: [1, 0, 12], look: 'calm' }),
    n({ nh: [8, 88], fh: [40, 26], ns: 'grip', head: [0, 0, -10], look: 'calm' }),
    n({ nh: [-30, 44], fh: [44, 60], fs: 'fist', head: [0, 0, -16], look: 'smile' }),
  ],
  charge: [
    n({ hip: [0, 34], lean: -2, nh: [-40, 26], fh: [42, 28], ns: 'grip', fs: 'grip', head: [0, 0, -12], look: 'shout', wind: [0, -8] }),
    n({ hip: [0, 36], lean: -2, nh: [-42, 34], fh: [44, 37], ns: 'grip', fs: 'grip', head: [0, 0, -16], look: 'shout', wind: [1, -11] }),
  ],
  fly: {
    hover: [
      n({ hip: [0, 41], lean: 0, nh: [-38, 56], fh: [40, 60], nf: [-4, 14], ff: [2, 12], wind: [0, -3] }),
      n({ hip: [0, 43], lean: 2, nh: [-40, 66], fh: [42, 70], nf: [-6, 16], ff: [0, 14], wind: [1, 3] }),
    ],
    // The hands fly in front, and pull.
    ahead: n({ hip: [-6, 48], lean: 74, nh: [48, 40], fh: [54, 58], ns: 'grip', fs: 'grip', nf: [-32, 44], ff: [-32, 50], head: [-2, 7, -26], look: 'shout', wind: [11, 0] }),
    back: n({ hip: [4, 42], lean: -28, nh: [40, 36], fh: [46, 58], ns: 'flat', fs: 'flat', nf: [24, 22], ff: [30, 26], head: [1, 0, 10], wind: [-9, 0] }),
    up: n({ hip: [0, 40], lean: 0, nh: [-20, 86], fh: [20, 94], ns: 'grip', fs: 'grip', nf: [-3, 10], ff: [2, 8], head: [0, 0, -14], wind: [0, -12] }),
    down: n({ hip: [0, 48], lean: 4, nh: [-22, 18], fh: [22, 20], ns: 'grip', fs: 'grip', nf: [-6, 30], ff: [6, 30], head: [1, -1, 20], wind: [0, 12] }),
  },
  airBlock: n({ hip: [-6, 42], lean: 0, nh: [24, 40], fh: [26, 70], ns: 'grip', fs: 'grip', nf: [4, 18], ff: [12, 20], head: [-1, 0, 8], wind: [-3, 0] }),
  chase: [
    n({ hip: [0, 42], lean: 20, nh: [10, 40], fh: [20, 50], nf: [-10, 18], ff: [0, 14], prop: GONE, wind: [8, 0] }),
    n({ hip: [-4, 44], lean: -14, nh: [-40, 78], fh: [44, 70], ns: 'grip', fs: 'grip', nf: [-2, 18], ff: [6, 18], head: [0, 0, -10], look: 'shout', wind: [0, 4] }),
  ],
  strain: [
    n({ hip: [-14, 31], lean: 20, nh: [-44, 46], fh: [30, 22], ns: 'grip', fs: 'grip', nf: [-30, 14], ff: [-23, 9], head: [3, 0, 0], look: 'shout', wind: [12, 0] }),
    n({ hip: [-16, 30], lean: 24, nh: [-46, 38], fh: [28, 28], ns: 'grip', fs: 'grip', nf: [-32, 17], ff: [-25, 12], head: [4, 0, 4], look: 'grit', wind: [14, 2] }),
  ],
  win: [
    n({ hip: [0, 38], lean: -4, nh: [-26, 84], fh: [28, 86], look: 'smile', nf: [-4, 9], ff: [3, 8], wind: [0, -4] }),
    n({ hip: [0, 40], lean: -4, nh: [-12, 88], fh: [14, 90], look: 'smile', nf: [-6, 11], ff: [1, 10], wind: [1, 0] }),
  ],
  lose: [
    n({ hip: [0, 18], lean: 26, nh: [-30, 9], fh: [32, 9], nf: [-6, 3], ff: [4, 2], head: [2, -8, 34], look: 'out' }),
    n({ hip: [0, 17], lean: 28, nh: [-30, 8], fh: [32, 8], nf: [-6, 3], ff: [4, 2], head: [2, -10, 40], look: 'out' }),
  ],
  down: n({ hip: [2, 21], rot: -90, lean: 0, nh: [-20, 8], fh: [6, 46], nf: [2, -8], ff: [6, -8], look: 'hurt' }),
  // The scene goes on here: every piece flies apart, waits, and comes back wrong.
  overclock: {
    wind: [],
    go: [
      n({ hip: [0, 44], lean: 0, nh: [-46, 84], fh: [46, 88], ns: 'grip', fs: 'grip', nf: [-3, 12], ff: [3, 10], head: [0, 4, -22], look: 'shout', prop: GONE, wind: [0, -12] }),
      n({ hip: [0, 42], lean: -4, nh: [-46, 74], fh: [46, 78], ns: 'grip', fs: 'grip', nf: [-3, 11], ff: [3, 9], head: [0, 2, -20], look: 'shout', wind: [0, -10] }),
      n({ hip: [0, 38], lean: -4, nh: [-44, 54], fh: [46, 62], nf: [-4, 9], ff: [3, 7], head: [0, 1, -12], look: 'shout', wind: [0, -5] }),
      n({ hip: [-1, 33], lean: 4, nh: [-36, 34], fh: [40, 48], head: [1, 0, 4], wind: [1, 0] }),
    ],
  },
  moves: {
    light4: {
      wind: [n({ hip: [-4, 33], lean: -10, nh: [-40, 48], fh: [22, 66], ns: 'flat', nf: [0, 6], ff: [8, 6], look: 'shout' })],
      hit: [RIGHT, ABOVE, n({ hip: [8, 30], lean: 30, nh: [49, 30], fh: [50, 60], ns: 'flat', fs: 'flat', nf: [-20, 12], ff: [-12, 8], head: [0, 1, -10], look: 'shout', prop: NEAR_OFF + FAR_OFF, wind: [9, 0], smear: [{ kind: 'streak', a: [-44, 74], b: [72, 28], w: 20, ...CUT }, { kind: 'streak', a: [-44, 16], b: [72, 64], w: 20, ...CUT }] })],
      rest: [n({ hip: [4, 32], lean: 16, nh: [34, 22], fh: [48, 40], ns: 'flat', fs: 'flat', nf: [-12, 7], ff: [-4, 5] })],
    },
    // The hands go wherever there is room.
    heavy3: {
      wind: [n({ hip: [-8, 34], lean: -16, nh: [-46, 62], fh: [-34, 88], ns: 'grip', fs: 'grip', nf: [2, 7], ff: [11, 7], head: [0, 0, -10], look: 'shout', wind: [0, -6] })],
      hit: [
        n({ hip: [2, 33], lean: 12, nh: [62, 74], fh: [30, 24], nf: [-12, 8], ff: [-4, 6], look: 'shout', prop: NEAR_OFF + FAR_OFF, wind: [4, 0], smear: [{ kind: 'streak', a: [-10, 52], b: [66, 76], w: 14, ...CUT }] }),
        n({ hip: [2, 33], lean: 14, nh: [34, 50], fh: [66, 30], ns: 'grip', nf: [-12, 8], ff: [-4, 6], look: 'shout', prop: NEAR_OFF + FAR_OFF, wind: [4, 0], smear: [{ kind: 'streak', a: [-10, 48], b: [68, 30], w: 14, ...RAW }] }),
        n({ hip: [3, 33], lean: 12, nh: [63, 52], fh: [38, 84], fs: 'grip', nf: [-12, 8], ff: [-4, 6], look: 'shout', prop: NEAR_OFF + FAR_OFF, wind: [4, 0], smear: [{ kind: 'streak', a: [-10, 40], b: [68, 52], w: 14, ...CUT }] }),
        n({ hip: [12, 30], lean: 34, nh: [45, 42], fh: [44, 60], nf: [-24, 14], ff: [-16, 10], head: [0, 2, -12], look: 'shout', prop: NEAR_OFF + NEAR_WALL + BIG, wind: [11, 0], smear: [{ kind: 'streak', a: [-46, 48], b: [66, 44], w: 38, ...CUT }] }),
      ],
      rest: [n({ hip: [8, 31], lean: 22, nh: [44, 30], fh: [30, 44], nf: [-16, 9], ff: [-8, 6] }), n({ hip: [2, 32], lean: 10, nh: [0, 30], fh: [40, 48] })],
    },
    lunge: {
      wind: [n({ hip: [2, 34], lean: 30, prop: GONE, nh: [-20, 40], fh: [20, 40], wind: [8, 0] }), n({ hip: [-6, 36], lean: -18, nh: [-44, 78], fh: [26, 58], ns: 'grip', nf: [2, 8], ff: [10, 9], look: 'shout' })],
      hit: [n({ hip: [8, 31], lean: 30, nh: [56, 30], fh: [-28, 50], ns: 'grip', nf: [-20, 12], ff: [-12, 8], head: [0, 1, -8], look: 'shout', wind: [8, 2], prop: NEAR_OFF, smear: [{ kind: 'arc', at: [8, 44], r: 62, from: 136, to: -20, w: 30, ...CUT }] })],
      rest: [n({ hip: [4, 32], lean: 14, nh: [30, 20], fh: [16, 48], nf: [-11, 7], ff: [-3, 5] })],
    },
    // Three fingers, one after the other: up here, over there, down there.
    shot: {
      wind: [n({ hip: [-5, 34], lean: -8, nh: [-42, 60], fh: [4, 74], ns: 'fist', fs: 'point', nf: [0, 7], ff: [8, 7] })],
      hit: [
        n({ hip: [0, 33], lean: 2, nh: [-36, 44], fh: [30, 78], fs: 'point', look: 'shout', prop: FAR_OFF, wind: [2, 0], smear: [{ kind: 'streak', a: [-8, 78], b: [44, 78], w: 10, ...CUT }] }),
        n({ hip: [2, 33], lean: 6, nh: [30, 52], fh: [24, 80], ns: 'point', fs: 'fist', look: 'shout', prop: NEAR_OFF, wind: [3, 0], smear: [{ kind: 'streak', a: [-14, 52], b: [44, 52], w: 10, ...CUT }] }),
        n({ hip: [4, 32], lean: 12, nh: [18, 56], fh: [30, 20], ns: 'fist', fs: 'point', look: 'shout', prop: FAR_OFF, wind: [4, 0], smear: [{ kind: 'streak', a: [-8, 22], b: [44, 20], w: 10, ...CUT }] }),
      ],
      rest: [n({ hip: [1, 33], lean: 6, nh: [-10, 40], fh: [42, 36], fs: 'fist' })],
    },
    special: {
      wind: [n({ hip: [-2, 32], lean: 6, nh: [12, 58], fh: [20, 58], ns: 'grip', fs: 'grip', head: [0, -2, 14], look: 'focus' })],
      hit: [n({ hip: [0, 38], lean: 0, nh: [-46, 60], fh: [46, 60], look: 'shout', prop: GONE, wind: [0, -8] }), n({ hip: [0, 36], lean: -4, nh: [-42, 78], fh: [40, 80], ns: 'grip', fs: 'grip', look: 'shout', prop: GONE, wind: [0, -6] })],
      rest: [n({ hip: [0, 36], lean: -8, nh: [-30, 44], fh: [34, 70], fs: 'point', nf: [-2, 8], ff: [6, 7], head: [0, 0, -8], look: 'smile', wind: [0, 3] })],
    },
    // The hands hold the frame of a screen, and the trace comes through it.
    beam: {
      wind: [
        n({ hip: [-6, 32], lean: 10, nh: [-10, 54], fh: [2, 60], ns: 'grip', fs: 'grip', head: [1, -1, 14] }),
        n({ hip: [-10, 33], lean: -12, nh: [-46, 60], fh: [8, 90], ns: 'grip', fs: 'grip', nf: [0, 7], ff: [9, 7], head: [0, 0, -14], look: 'shout', wind: [3, -6] }),
      ],
      hit: [n({ hip: [-14, 32], lean: 10, nh: [18, 14], fh: [18, 88], ns: 'open', fs: 'open', nf: [-26, 11], ff: [-19, 8], head: [3, 0, 0], look: 'shout', wind: [10, 0] })],
      rest: [n({ hip: [-8, 31], lean: 14, nh: [-6, 20], fh: [22, 40], nf: [-17, 7], ff: [-9, 5], head: [1, -2, 16], look: 'hurt' })],
    },
    final: {
      wind: [
        n({ hip: [-2, 30], lean: 12, nh: [-20, 30], fh: [28, 34], ns: 'grip', fs: 'grip', head: [1, -1, 12] }),
        n({ hip: [0, 36], lean: 0, prop: GONE, wind: [0, -6] }),
        n({ hip: [-6, 36], lean: -16, nh: [-46, 58], fh: [30, 80], ns: 'grip', fs: 'grip', nf: [1, 8], ff: [10, 8], look: 'shout', wind: [0, -4] }),
      ],
      hit: [
        // Caught.
        n({ hip: [4, 34], lean: 20, nh: [50, 34], fh: [50, 66], ns: 'grip', fs: 'grip', nf: [-17, 11], ff: [-9, 8], look: 'shout', prop: NEAR_OFF + FAR_OFF, wind: [6, 0], smear: [{ kind: 'arc', at: [10, 48], r: 58, from: 120, to: -30, w: 24, ...CUT }] }),
        // From every side at once.
        RIGHT, ABOVE, n({ hip: [6, 30], lean: 22, nh: [54, 26], fh: [-30, 70], ns: 'grip', nf: [-18, 11], ff: [-10, 7], look: 'shout', prop: NEAR_OFF, wind: [7, 0], smear: [{ kind: 'arc', at: [6, 40], r: 60, from: -58, to: 24, w: 24, ...CUT }] }),
        // A hand goes in, and pulls.
        n({ hip: [-4, 34], lean: 6, nh: [62, 40], fh: [-34, 72], ns: 'grip', look: 'shout', prop: NEAR_OFF, wind: [2, 0], smear: [{ kind: 'streak', a: [-10, 42], b: [66, 40], w: 14, ...CUT }] }),
        n({ hip: [-10, 35], lean: -10, nh: [40, 48], fh: [-38, 66], ns: 'grip', nf: [-4, 8], ff: [4, 7], look: 'shout', prop: NEAR_OFF + TURNED, wind: [-4, 0] }),
        n({ hip: [-11, 36], lean: -14, nh: [32, 60], fh: [-40, 70], ns: 'grip', nf: [-3, 8], ff: [5, 8], head: [0, 0, -8], look: 'shout', prop: NEAR_OFF + TURNED, wind: [-5, -4] }),
        n({ hip: [-10, 37], lean: -14, nh: [22, 74], fh: [-42, 62], ns: 'grip', nf: [-3, 9], ff: [5, 8], head: [0, 1, -18], look: 'shout', prop: NEAR_OFF + TURNED, wind: [-3, -8] }),
        // It has it. It shuts its hand.
        n({ hip: [-6, 38], lean: -12, nh: [8, 86], fh: [-42, 50], ns: 'fist', nf: [-2, 9], ff: [6, 8], head: [0, 1, -26], look: 'shout', prop: NEAR_OFF, wind: [0, -12] }),
      ],
      rest: [n({ hip: [-4, 36], lean: -8, nh: [22, 62], fh: [-36, 44], nf: [-2, 8], ff: [5, 7], head: [0, 0, -10], look: 'smile', wind: [0, 2] })],
      miss: [n({ hip: [2, 30], lean: 26, nh: [44, 18], fh: [52, 26], head: [2, -3, 22], look: 'hurt' }), n({ hip: [0, 31], lean: 12, nh: [-10, 30], fh: [40, 38], head: [1, -1, 10] })],
    },
  },
};
