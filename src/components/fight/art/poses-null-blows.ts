// Null on the floor. The hands do the hitting, and they don't always stay on the arms; the cloak follows a moment later.

import type { Book } from './book';
import { BIG, FAR_WALL, GONE, NEAR_OFF, NEAR_WALL, RED, TURNED } from './null-parts';
import { CUT, p, PALE, RAW } from './poses-null-kit';

export const BLOWS: Book['moves'] = {
  light1: {
    wind: [p({ hip: [-3, 32], lean: 0, twist: 0.6, fh: [2, 52], nh: [2, 36], look: 'focus' })],
    hit: [p({ hip: [5, 31], lean: 20, twist: -0.3, farOver: true, fh: [38, 45], nh: [-10, 38], nf: [-14, 8], ff: [0, 5], head: [-3, 1, 0], look: 'focus', wind: [4, 0], smear: [{ kind: 'arc', at: [6, 48], r: 40, from: 100, to: 2, w: 11, flat: 0.6, ...CUT }] })],
    rest: [p({ hip: [2, 32], lean: 14, twist: -0.3, fh: [27, 40], nh: [0, 36], look: 'focus' })],
  },
  light2: {
    wind: [p({ hip: [-3, 30], lean: 2, twist: -0.8, nh: [-20, 30], fh: [20, 42], look: 'focus' })],
    hit: [p({ hip: [6, 30], lean: 18, twist: 1, chin: true, nh: [38, 40], fh: [0, 40], nf: [-16, 9], ff: [-2, 5], look: 'focus', head: [-2, 1, 0], wind: [5, 0], smear: [{ kind: 'arc', at: [6, 36], r: 42, from: -130, to: 6, w: 12, flat: 0.6, ...CUT }] })],
    rest: [p({ hip: [3, 31], lean: 14, twist: 0.4, nh: [26, 44], fh: [10, 40], look: 'focus' })],
  },
  light3: {
    wind: [p({ hip: [-5, 31], lean: -8, nh: [-20, 56], fh: [2, 62], look: 'focus', nf: [-4, 5], ff: [10, 5] })],
    hit: [p({ hip: [9, 31], lean: 28, twist: 0.6, chin: true, nh: [43, 40], fh: [40, 54], nf: [-20, 14], ff: [-6, 7], look: 'shout', head: [-3, 2, -6], wind: [7, 1], smear: [{ kind: 'arc', at: [8, 46], r: 46, from: 130, to: -24, w: 18, flat: 0.8, ...CUT }] })],
    rest: [p({ hip: [4, 31], lean: 18, nh: [26, 30], fh: [28, 38], nf: [-14, 8], ff: [0, 5], look: 'focus' })],
  },
  // Exit Code: it falls over backwards, and the whole hem comes up like a spear.
  light4: {
    wind: [
      p({ hip: [-4, 26], lean: 30, twist: 0.4, nh: [14, 22], fh: [20, 26], ns: 'fist', fs: 'fist', nf: [-18, 6], ff: [-8, 3], head: [1, -2, 18], look: 'focus', wind: [2, 0] }),
      p({ hip: [-6, 24], lean: 38, twist: 0.4, nh: [16, 18], fh: [22, 22], ns: 'fist', fs: 'fist', nf: [-24, 10], ff: [-14, 5], head: [1, -3, 24], look: 'grit', wind: [3, 0] }),
    ],
    hit: [p({ hip: [10, 38], lean: -58, nh: [-34, 44], fh: [-22, 32], nb: -1, nf: [50, 40], ff: [40, 52], head: [-2, 2, -26], look: 'shout', wind: [-3, -2], smear: [{ kind: 'arc', at: [4, 48], r: 52, from: -100, to: 4, w: 24, back: true, flat: 0.8, ...CUT }] })],
    rest: [p({ hip: [4, 34], lean: -26, nh: [-20, 36], fh: [4, 40], nf: [24, 18], ff: [22, 24], head: [-1, 1, -12], look: 'focus' }), p({ hip: [0, 27], lean: 16, nh: [2, 26], fh: [18, 32], nf: [-8, 3], ff: [10, 3], look: 'focus', wind: [0, 4] })],
  },
  // Overwrite: the hand comes off the arm and arrives as a wall.
  heavy: {
    wind: [
      p({ hip: [-6, 30], lean: -6, twist: -0.8, nh: [-20, 44], fh: [18, 48], look: 'focus', prop: RED, nf: [-6, 4], ff: [10, 4] }),
      p({ hip: [-8, 30], lean: -12, twist: -1, nh: [-23, 48], fh: [18, 50], look: 'shout', prop: RED, nf: [-4, 4], ff: [12, 5] }),
    ],
    hit: [p({ hip: [12, 29], lean: 28, twist: 1, chin: true, nh: [41, 43], fh: [-4, 38], ns: 'fist', prop: NEAR_WALL, nf: [-20, 14], ff: [-4, 6], look: 'shout', head: [-3, 2, -6], wind: [8, 1], smear: [{ kind: 'streak', a: [-30, 44], b: [54, 45], w: 24, ...CUT }] })],
    rest: [p({ hip: [8, 30], lean: 22, twist: 0.6, nh: [28, 30], fh: [6, 38], prop: RED, nf: [-16, 9], ff: [0, 5], look: 'focus' }), p({ hip: [2, 31], lean: 12, nh: [12, 32], look: 'focus' })],
  },
  // Overrun: the wall runs on, up out of the other sleeve, and lifts him onto his toes.
  heavy2: {
    wind: [p({ hip: [2, 22], lean: 40, twist: 1, chin: true, nh: [26, 34], fh: [-20, 12], nf: [-20, 6], ff: [6, 2], head: [0, 0, 12], look: 'grit', prop: RED })],
    hit: [p({ hip: [10, 36], lean: -8, twist: -1, farOver: true, fh: [36, 56], nh: [-26, 30], prop: FAR_WALL, nf: [-16, 10], ff: [0, 5], head: [-3, 1, -14], look: 'shout', wind: [4, -6], smear: [{ kind: 'arc', at: [4, 42], r: 50, from: -112, to: 26, w: 26, ...CUT }] })],
    rest: [p({ hip: [6, 34], lean: 2, twist: -0.6, fh: [26, 52], nh: [-12, 34], prop: RED, head: [-1, 0, -6], look: 'focus' })],
  },
  // Access Violation: not there, then behind him, both blades crossed.
  heavy3: {
    wind: [
      p({ hip: [0, 24], lean: 30, nh: [16, 24], fh: [20, 28], ns: 'flat', fs: 'flat', nf: [-14, 4], ff: [6, 3], look: 'focus', wind: [2, 0] }),
      p({ hip: [0, 34], lean: 0, nh: [0, 40], fh: [6, 44], look: 'shout', prop: GONE + RED }),
      p({ hip: [-6, 35], lean: -14, twist: 0.2, nh: [-26, 62], fh: [14, 72], ns: 'flat', fs: 'flat', nf: [-4, 7], ff: [10, 9], head: [0, 1, -10], look: 'shout', prop: RED, wind: [0, -4] }),
    ],
    hit: [p({ hip: [12, 27], lean: 44, twist: 1, chin: true, nh: [38, 26], fh: [36, 46], ns: 'flat', fs: 'flat', farOver: false, nf: [-26, 16], ff: [-10, 8], head: [-2, 3, -14], look: 'shout', prop: RED, wind: [8, 2], smear: [{ kind: 'arc', at: [6, 46], r: 56, from: 132, to: -44, w: 22, ...CUT }, { kind: 'arc', at: [8, 46], r: 56, from: -64, to: 40, w: 16, ...CUT }] })],
    rest: [p({ hip: [8, 26], lean: 36, twist: 0.6, nh: [22, 14], fh: [32, 24], ns: 'flat', fs: 'flat', nf: [-20, 9], ff: [-2, 5], head: [0, 1, -4], look: 'focus' }), p({ hip: [2, 30], lean: 14, nh: [8, 28], fh: [22, 34], look: 'focus' })],
  },
  // Stack Smash: block upon block over its head, until it can't hold them any more.
  smash: {
    wind: [
      p({ hip: [-2, 24], lean: 14, nh: [-14, 40], fh: [16, 44], nf: [-14, 3], ff: [12, 3], look: 'focus', prop: RED + NEAR_WALL }),
      p({ hip: [-4, 28], lean: -10, twist: 0.2, nh: [-10, 84], fh: [12, 86], nf: [-12, 4], ff: [10, 3], head: [-1, 0, -16], look: 'grit', prop: RED + NEAR_WALL + FAR_WALL, wind: [0, -4] }),
      p({ hip: [-7, 27], lean: -22, twist: 0.2, nh: [-22, 80], fh: [2, 88], nf: [-10, 4], ff: [14, 4], head: [-2, 0, -24], look: 'shout', prop: RED + NEAR_WALL + FAR_WALL + BIG, wind: [0, -6] }),
    ],
    hit: [p({ hip: [8, 22], lean: 62, twist: 0.8, chin: true, nh: [30, 32], fh: [38, 28], nf: [-26, 20], ff: [-14, 10], head: [-2, 4, -22], look: 'shout', prop: RED + NEAR_WALL + FAR_WALL + BIG, wind: [5, 8], smear: [{ kind: 'arc', at: [0, 40], r: 66, from: 124, to: -22, w: 36, ...CUT }] })],
    rest: [p({ hip: [6, 21], lean: 54, nh: [32, 22], fh: [38, 20], nf: [-22, 9], ff: [-6, 4], head: [0, 2, -10], look: 'grit', prop: RED + NEAR_WALL }), p({ hip: [2, 25], lean: 30, nh: [18, 14], fh: [26, 18], nf: [-14, 4], ff: [6, 3], head: [1, -1, 12], look: 'hurt' })],
  },
  launch: {
    wind: [p({ hip: [-2, 20], lean: 34, nh: [2, 10], fh: [16, 12], nf: [-16, 3], ff: [10, 2], look: 'focus' })],
    hit: [p({ hip: [4, 40], lean: -8, twist: 0.6, nh: [24, 74], fh: [28, 82], nf: [-10, 6], ff: [2, 4], head: [-2, 0, -14], look: 'shout', wind: [2, -8], smear: [{ kind: 'arc', at: [0, 46], r: 46, from: -74, to: 58, w: 18, ...CUT }] })],
    rest: [p({ hip: [2, 36], lean: 0, nh: [18, 58], fh: [24, 62], look: 'focus' })],
  },
  // Off by One: the hand goes one place too far, and comes back with him.
  mixA: {
    wind: [p({ hip: [-4, 31], lean: -4, twist: -0.6, nh: [-16, 46], fh: [14, 48], ns: 'grip', nf: [-6, 5], ff: [8, 5], look: 'focus' }), p({ hip: [-2, 31], lean: 4, twist: 0.4, nh: [58, 78], fh: [4, 42], ns: 'grip', nf: [-10, 5], ff: [4, 4], look: 'focus', prop: NEAR_OFF })],
    hit: [p({ hip: [-6, 30], lean: -20, twist: 0.8, nh: [74, 44], fh: [-8, 44], ns: 'grip', nf: [2, 6], ff: [16, 7], head: [0, 0, -12], look: 'smile', prop: RED + NEAR_OFF + TURNED, wind: [-5, 0], smear: [{ kind: 'arc', at: [58, 60], r: 26, from: 110, to: -40, w: 14, ...CUT }] })],
    rest: [p({ hip: [-6, 30], lean: -14, twist: 0.6, nh: [46, 42], fh: [-4, 42], ns: 'grip', nf: [0, 6], ff: [14, 6], look: 'smile', prop: NEAR_OFF + TURNED }), p({ hip: [-2, 31], lean: 2, nh: [18, 40], fh: [14, 40], look: 'focus' })],
  },
  // Race Condition: whichever of the two gets there first.
  mixB: {
    wind: [p({ hip: [-4, 28], lean: 20, twist: -0.6, nh: [-18, 36], fh: [18, 32], ns: 'flat', nf: [-14, 5], ff: [6, 3], look: 'focus', wind: [3, 0] })],
    hit: [
      p({ hip: [12, 28], lean: 40, twist: 1, chin: true, nh: [40, 34], fh: [-10, 34], ns: 'flat', nf: [-28, 18], ff: [-14, 10], head: [-2, 3, -12], look: 'shout', prop: RED, wind: [9, 1], smear: [{ kind: 'streak', a: [-46, 36], b: [58, 34], w: 18, ...CUT }] }),
      p({ hip: [8, 36], lean: 14, twist: -1, farOver: true, fh: [36, 34], nh: [-24, 54], fs: 'flat', nf: [-20, 18], ff: [-4, 10], head: [-2, 1, -4], look: 'shout', prop: RED, wind: [6, 3], smear: [{ kind: 'arc', at: [6, 46], r: 50, from: 110, to: -30, w: 18, ...CUT }] }),
      p({ hip: [10, 30], lean: 34, twist: 0.4, nh: [36, 26], fh: [38, 54], ns: 'flat', fs: 'flat', nf: [-24, 14], ff: [-8, 7], head: [-2, 2, -10], look: 'shout', prop: RED, wind: [8, 0], smear: [{ kind: 'streak', a: [-42, 58], b: [56, 28], w: 18, ...CUT }, { kind: 'streak', a: [-42, 20], b: [56, 52], w: 18, ...CUT }] }),
    ],
    rest: [p({ hip: [4, 30], lean: 20, nh: [18, 24], fh: [28, 36], ns: 'flat', fs: 'flat', nf: [-14, 7], ff: [0, 4], look: 'focus' })],
  },
  // Double Free: a slap that leaves something on him.
  mixC: {
    wind: [p({ hip: [-4, 31], lean: -10, twist: 0.8, nh: [-8, 34], fh: [-12, 58], nf: [-4, 5], ff: [10, 5], look: 'smile', prop: FAR_WALL })],
    hit: [p({ hip: [10, 30], lean: 22, twist: -0.9, farOver: true, fh: [40, 38], nh: [-20, 26], nf: [-18, 10], ff: [-4, 5], head: [-2, 1, 0], look: 'shout', prop: RED + FAR_WALL, wind: [5, 0], smear: [{ kind: 'streak', a: [-14, 60], b: [52, 36], w: 20, ...RAW }] })],
    rest: [p({ hip: [-2, 31], lean: -12, nh: [-8, 40], fh: [20, 58], fs: 'point', nf: [2, 6], ff: [14, 6], head: [0, 0, -6], look: 'smile' }), p({ hip: [-4, 31], lean: -6, nh: [0, 38], fh: [16, 48], fs: 'fist', nf: [-2, 5], ff: [10, 5], look: 'smile' })],
  },
  // Fork Bomb: one block pressed into the board. It will not stay one.
  mixD: {
    wind: [p({ hip: [-2, 34], lean: -8, twist: -0.4, nh: [-10, 74], fh: [14, 72], ns: 'grip', fs: 'grip', nf: [-8, 6], ff: [8, 6], head: [-1, 1, -18], look: 'shout', prop: RED, wind: [0, -4] })],
    hit: [p({ hip: [4, 17], lean: 58, twist: 0.4, chin: true, nh: [34, 10], fh: [44, 12], ns: 'grip', fs: 'grip', nf: [-26, 12], ff: [-14, 6], head: [-1, 4, -20], look: 'shout', prop: RED, wind: [3, 8], smear: [{ kind: 'arc', at: [2, 36], r: 54, from: 104, to: -30, w: 26, ...CUT }] })],
    rest: [p({ hip: [-4, 26], lean: 10, nh: [6, 44], fh: [20, 44], nf: [-10, 3], ff: [8, 3], head: [0, 0, 4], look: 'smile', wind: [0, 4] })],
  },
  // Underflow: goes through the floor's own edge, hem first.
  sweep: {
    wind: [p({ hip: [-8, 22], lean: 24, twist: 0.4, nh: [-4, 18], fh: [16, 22], nf: [-28, 6], ff: [-20, 3], look: 'focus' })],
    hit: [p({ hip: [-4, 16], lean: -46, nh: [-34, 10], fh: [-18, 24], nf: [50, 5], ff: [44, 10], head: [2, 2, 12], look: 'grit', wind: [-2, 0], smear: [{ kind: 'arc', at: [2, 12], r: 52, from: 196, to: -8, w: 14, flat: 0.26, ...CUT }] })],
    rest: [p({ hip: [-2, 21], lean: -14, nh: [-20, 16], fh: [8, 28], nf: [22, 4], ff: [20, 6], look: 'focus' })],
  },
  // Wild Jump: gone from here, and there again behind him with the arm already up.
  lunge: {
    wind: [p({ hip: [4, 29], lean: 44, nh: [-12, 34], fh: [-4, 32], nf: [-24, 18], ff: [-12, 11], look: 'focus', wind: [8, 1] }), p({ hip: [-4, 33], lean: -12, twist: -1, nh: [-20, 58], fh: [18, 46], look: 'shout', prop: RED })],
    hit: [p({ hip: [7, 30], lean: 24, twist: 1, chin: true, nh: [36, 42], fh: [-6, 38], nf: [-18, 12], ff: [-4, 6], look: 'shout', prop: RED, head: [-3, 1, -4], wind: [6, 1], smear: [{ kind: 'arc', at: [4, 44], r: 44, from: 140, to: -14, w: 19, flat: 0.8, ...CUT }] })],
    rest: [p({ hip: [4, 31], lean: 16, twist: 0.4, nh: [26, 26], fh: [8, 38], look: 'focus' })],
  },
  // Page Fault: sinks into the board, and the board brings him up again under somebody's feet.
  ram: {
    wind: [
      p({ hip: [2, 18], lean: 50, nh: [22, 14], fh: [28, 18], nf: [-22, 6], ff: [-8, 3], head: [0, 1, 6], look: 'focus', wind: [4, 2] }),
      p({ hip: [0, 16], lean: 70, nh: [30, 18], fh: [34, 20], nf: [-26, 6], ff: [-16, 5], look: 'focus', prop: GONE, wind: [6, 0] }),
      p({ hip: [0, 16], lean: 74, nh: [30, 18], fh: [34, 20], nf: [-26, 6], ff: [-16, 5], look: 'focus', prop: GONE + RED, wind: [6, 0] }),
    ],
    hit: [p({ hip: [6, 46], lean: 4, twist: 0.2, nh: [2, 96], fh: [20, 100], ns: 'fist', fs: 'fist', nf: [-4, 6], ff: [6, 3], head: [0, 0, -26], look: 'shout', prop: RED, wind: [0, -10], smear: [{ kind: 'streak', a: [10, 2], b: [14, 112], w: 34, back: true, ...CUT }] })],
    rest: [p({ hip: [4, 42], lean: 0, nh: [-20, 64], fh: [26, 68], nf: [-6, 10], ff: [8, 10], head: [0, 1, -12], look: 'focus', wind: [0, 4] }), p({ hip: [2, 32], lean: 10, nh: [-4, 40], fh: [22, 44], look: 'focus', wind: [0, 5] })],
  },
  // What it throws: one finger, one pointer.
  shot: {
    wind: [p({ hip: [-4, 32], lean: -4, twist: -0.6, nh: [-14, 58], fh: [18, 44], look: 'focus' })],
    hit: [p({ hip: [4, 32], lean: 14, twist: 0.9, chin: true, nh: [30, 50], fh: [-2, 38], ns: 'point', nf: [-14, 7], ff: [2, 4], look: 'focus', head: [-2, 1, 0], wind: [3, 0], smear: [{ kind: 'streak', a: [-6, 52], b: [34, 51], w: 11, ...PALE }] })],
    rest: [p({ hip: [2, 32], lean: 10, nh: [22, 42], fh: [8, 38] })],
  },
};
