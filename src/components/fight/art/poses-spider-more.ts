// The rest of what Pixel Spider can do: the four mixes, the air, and everything the meter pays for.

import type { Book } from './book';
import { BLUE, p, PALE, throwAt } from './poses-spider-base';
import { PROP } from './spider-props';

export const SPIDER_REST: Book['moves'] = {
  // Back Button: over your head, and a kick from the side you came from.
  mixA: {
    wind: [
      p({ hip: [4, 28], lean: 60, nh: [26, 40], fh: [30, 46], nf: [-16, 6], na: -40, ff: [-4, 2], fa: -40, look: 'focus', wind: [2, 3] }),
      p({ hip: [2, 40], lean: 50, rot: 130, nh: [14, 40], fh: [16, 46], ns: 'grip', fs: 'grip', nf: [8, 24], ff: [14, 28], look: 'focus', wind: [3, -2] }),
      p({ hip: [-4, 14], lean: 44, nh: [-14, 10], fh: [10, 12], nf: [-14, 0], ff: [8, 0], look: 'grit', wind: [0, 4] }),
    ],
    hit: [p({ hip: [2, 25], lean: -62, twist: -0.4, nh: [-26, 11], fh: [-6, 48], nf: [41, 50], na: 58, ff: [4, 0], look: 'shout', head: [2, 0, -8], wind: [5, 0], smear: [{ kind: 'arc', at: [0, 26], r: 48, from: -40, to: 30, w: 18, back: true, ...PALE }] })],
    rest: [p({ hip: [1, 18], lean: 8, nh: [-16, 14], fh: [12, 34], nf: [20, 8], na: 10, ff: [-6, 0], look: 'focus', wind: [1, 3] })],
  },
  // Infinite Scroll: one leg, and it doesn't stop.
  mixB: {
    wind: [p({ hip: [-2, 27], lean: -10, nh: [-12, 34], fh: [14, 46], nf: [-6, 0], ff: [12, 24], fa: -10, look: 'focus' })],
    hit: [
      p({ hip: [2, 26], lean: -30, nh: [-22, 34], fh: [6, 46], nf: [-5, 0], ff: [41, 41], fa: 34, look: 'shout', wind: [3, 0], smear: [{ kind: 'streak', a: [4, 30], b: [44, 42], w: 15, back: true, ...PALE }] }),
      p({ hip: [2, 25], lean: -22, nh: [-20, 38], fh: [10, 44], nf: [-5, 0], ff: [43, 20], fa: 6, look: 'shout', wind: [3, 1], smear: [{ kind: 'streak', a: [4, 26], b: [46, 20], w: 15, back: true, ...BLUE }] }),
      p({ hip: [1, 27], lean: -42, nh: [-26, 28], fh: [0, 44], nf: [-5, 0], ff: [34, 62], fa: 62, look: 'shout', wind: [3, -2], smear: [{ kind: 'streak', a: [2, 32], b: [37, 64], w: 15, back: true, ...PALE }] }),
      p({ hip: [2, 26], lean: -28, nh: [-21, 36], fh: [8, 47], nf: [-5, 0], ff: [44, 34], fa: 24, look: 'grit', wind: [3, 0], smear: [{ kind: 'streak', a: [4, 28], b: [47, 34], w: 15, back: true, ...BLUE }] }),
      p({ hip: [7, 32], lean: -36, twist: 0.8, nf: [47, 46], na: 34, ff: [-2, 10], fa: -44, nh: [-18, 36], fh: [-18, 46], look: 'shout', wind: [7, -1], smear: [{ kind: 'arc', at: [4, 38], r: 52, from: -176, to: 8, w: 21, flat: 0.6, back: true, ...BLUE }] }),
    ],
    rest: [p({ hip: [4, 20], lean: 22, twist: 0.4, nf: [20, 0], na: 8, ff: [-10, 0], nh: [-6, 28], fh: [16, 26], look: 'focus', wind: [1, 3] })],
  },
  // Pop-Up: he stamps on the board, and something opens under you.
  mixC: {
    wind: [p({ hip: [-3, 27], lean: -8, nh: [-14, 28], fh: [12, 28], ns: 'fist', fs: 'fist', nf: [-7, 0], ff: [13, 28], fa: 24, look: 'grit', wind: [0, 2] })],
    hit: [p({ hip: [2, 17], lean: 4, twist: 0, nh: [-12, 58], fh: [21, 62], nf: [-19, 0], ff: [22, 0], head: [0, 0, -12], look: 'shout', wind: [0, -6], smear: [{ kind: 'streak', a: [22, 38], b: [22, 2], w: 16, back: true, ...BLUE }, { kind: 'arc', at: [10, 24], r: 42, from: -30, to: 74, w: 9, ...PALE }] })],
    rest: [p({ hip: [0, 22], lean: 6, nh: [-14, 40], fh: [22, 46], nf: [-16, 0], ff: [17, 0], look: 'smile', head: [0, 0, -14] })],
  },
  // Drag and Drop: caught on a thread, brought here, and let go: downwards.
  mixD: {
    wind: [p({ hip: [-5, 21], lean: 2, twist: -1, nh: [-24, 40], ns: 'grip', fh: [20, 42], nf: [-16, 0], ff: [14, 0], look: 'focus' })],
    hit: [
      p({ hip: [4, 21], lean: 24, twist: 1, chin: true, prop: PROP.taut, nh: [34, 42], ns: 'grip', fh: [-12, 32], nf: [-20, 1], na: -26, ff: [18, 0], head: [-3, 1, -6], look: 'focus', wind: [4, 0], smear: [{ kind: 'streak', a: [-20, 40], b: [42, 43], w: 12, ...PALE }] }),
      p({ hip: [8, 15], lean: 58, twist: 0.7, chin: true, nh: [33, 8], ns: 'grip', fh: [28, 12], fs: 'grip', nf: [-24, 2], na: -40, ff: [20, 0], head: [-2, 2, -14], look: 'shout', wind: [6, -7], smear: [{ kind: 'arc', at: [2, 34], r: 54, from: 128, to: -26, w: 24, ...BLUE }] }),
    ],
    rest: [p({ hip: [5, 15], lean: 46, nh: [20, 12], fh: [22, 16], nf: [-20, 0], ff: [18, 0], look: 'grit', wind: [2, 3] }), p({ hip: [0, 24], lean: 10, nh: [-6, 30], fh: [20, 40], look: 'smile' })],
  },
  airLight: {
    wind: [p({ hip: [-2, 33], lean: 20, nf: [-12, 18], na: -30, ff: [10, 26], nh: [-10, 40], fh: [14, 46], look: 'focus' })],
    hit: [p({ hip: [1, 35], lean: -14, ff: [33, 27], fa: 8, nf: [-10, 22], na: -40, nh: [-18, 44], fh: [12, 56], look: 'focus', wind: [3, 3], smear: [{ kind: 'streak', a: [-6, 44], b: [35, 29], w: 14, back: true, ...PALE }] })],
    rest: [p({ hip: [0, 33], lean: 10, ff: [16, 16], nf: [-10, 14], nh: [-8, 42], fh: [16, 48], look: 'focus' })],
  },
  // Tap: the flat of the hand, from above.
  airLight2: {
    wind: [p({ hip: [-2, 34], lean: -8, twist: -0.8, nh: [-18, 62], fh: [18, 48], nf: [-10, 18], na: -30, ff: [8, 24], look: 'focus' })],
    hit: [p({ hip: [2, 33], lean: 34, twist: 1, chin: true, nh: [37, 42], ns: 'flat', fh: [-14, 48], nf: [-20, 24], na: -60, ff: [-6, 15], fa: -46, head: [-3, 1, -10], look: 'focus', wind: [3, 4], smear: [{ kind: 'arc', at: [2, 44], r: 40, from: 118, to: -4, w: 14, ...PALE }] })],
    rest: [p({ hip: [1, 33], lean: 20, twist: 0.4, nh: [20, 32], fh: [4, 46], nf: [-12, 18], na: -30, ff: [6, 18], look: 'focus' })],
  },
  // Swipe: from one side to the other, legs in one straight line.
  airLight3: {
    wind: [p({ hip: [-2, 36], lean: 24, twist: -0.8, nf: [-10, 24], na: -20, ff: [4, 28], nh: [12, 38], fh: [2, 42], look: 'grit' })],
    hit: [p({ hip: [2, 37], lean: -10, twist: 0.7, nf: [44, 42], na: 8, ff: [-32, 40], fa: -64, nh: [-10, 58], fh: [18, 66], look: 'shout', wind: [5, 0], smear: [{ kind: 'arc', at: [2, 40], r: 48, from: -200, to: 2, w: 16, flat: 0.32, back: true, ...BLUE }] })],
    rest: [p({ hip: [1, 34], lean: 8, nf: [18, 22], ff: [-14, 20], fa: -30, nh: [-10, 44], fh: [16, 50], look: 'focus' })],
  },
  airHeavy: {
    wind: [p({ hip: [-2, 33], lean: -20, nf: [14, 72], na: 70, ff: [-6, 12], fa: -40, nh: [-18, 42], fh: [-4, 60], look: 'grit' })],
    hit: [p({ hip: [3, 35], lean: 26, nf: [27, 8], na: -12, ff: [-12, 22], fa: -50, nh: [-14, 52], fh: [14, 58], look: 'shout', wind: [3, 7], smear: [{ kind: 'arc', at: [-2, 34], r: 44, from: 96, to: -34, w: 18, back: true, ...BLUE }] })],
    rest: [p({ hip: [1, 33], lean: 16, nf: [8, 6], ff: [-8, 14], nh: [-10, 44], fh: [18, 50], look: 'focus' })],
  },
  // New Tab: opens a window in front of him, and it goes where he kicks it, with you on it.
  airMix: {
    wind: [
      p({ hip: [-3, 35], lean: 10, twist: 0.3, nh: [18, 48], fh: [22, 42], ns: 'flat', fs: 'flat', nf: [-10, 18], na: -30, ff: [6, 26], look: 'focus' }),
      p({ hip: [-5, 36], lean: -14, prop: PROP.tab, nh: [-18, 46], fh: [8, 58], nf: [11, 34], na: 10, ff: [-8, 18], fa: -30, look: 'grit', wind: [-2, 0] }),
    ],
    hit: [p({ hip: [4, 36], lean: -48, prop: PROP.tab, nf: [40, 43], na: 24, ff: [2, 20], fa: -50, nh: [-28, 40], fh: [-14, 58], head: [1, 0, -6], look: 'shout', wind: [6, 1], smear: [{ kind: 'streak', a: [-46, 34], b: [40, 44], w: 24, back: true, ...BLUE }] })],
    rest: [p({ hip: [1, 34], lean: 0, nf: [20, 22], ff: [-8, 16], nh: [-14, 42], fh: [14, 52], look: 'focus' })],
  },
  shot: {
    wind: [p({ hip: [-5, 21], lean: 6, twist: -1, nh: [-22, 24], ns: 'grip', fh: [18, 44], nf: [-15, 0], ff: [14, 4], fa: 16, look: 'focus' })],
    hit: [throwAt],
    rest: [p({ hip: [1, 23], lean: 18, twist: 0.4, nh: [20, 48], fh: [2, 34], look: 'calm' })],
  },
  // Trip Wire: down, and a thread from hand to hand over the whole floor in front of him.
  special: {
    wind: [
      p({ hip: [-2, 22], lean: 8, prop: PROP.thread, nh: [-4, 56], fh: [20, 58], ns: 'grip', fs: 'grip', nf: [-16, 0], ff: [14, 0], look: 'focus', head: [0, 0, -8] }),
      p({ hip: [-3, 15], lean: 36, prop: PROP.thread, nh: [6, 24], fh: [18, 26], ns: 'grip', fs: 'grip', nf: [-16, 0], ff: [14, 0], look: 'focus', head: [0, 0, 10] }),
    ],
    hit: [p({ hip: [2, 11], lean: 62, twist: 0.8, chin: true, prop: PROP.thread, nh: [38, 7], ns: 'grip', fh: [-24, 12], fs: 'grip', nf: [-30, 1], na: -30, ff: [14, 0], head: [-2, 4, -18], look: 'focus', wind: [4, 0], smear: [{ kind: 'arc', at: [6, 12], r: 40, from: -200, to: -4, w: 10, flat: 0.2, back: true, ...PALE }] })],
    rest: [p({ hip: [-2, 18], lean: 26, nh: [14, 22], fh: [-2, 24], nf: [-17, 0], ff: [14, 0], look: 'smile', head: [0, 0, -8] })],
  },
  // Thread Pool: the rope comes over one shoulder, the hand in front only shows it the way.
  beam: {
    wind: [
      p({ hip: [-3, 21], lean: 4, twist: -0.8, prop: PROP.rope, nh: [-14, 50], ns: 'grip', fh: [-18, 30], fs: 'grip', nf: [-18, 0], ff: [15, 0], look: 'focus' }),
      p({ hip: [-7, 17], lean: -10, twist: -1, prop: PROP.rope, nh: [-24, 52], ns: 'grip', fh: [-24, 24], fs: 'grip', nf: [-20, 0], ff: [16, 4], fa: 16, look: 'grit', wind: [-3, 2] }),
    ],
    hit: [p({ hip: [3, 18], lean: 24, twist: 0.9, chin: true, prop: PROP.rope, nh: [35, 45], ns: 'flat', fh: [-26, 26], fs: 'grip', nf: [-25, 1], na: -30, ff: [20, 0], head: [-3, 0, -2], look: 'shout', wind: [-6, -3], smear: [{ kind: 'arc', at: [2, 42], r: 34, from: 130, to: 4, w: 12, ...PALE }] })],
    rest: [p({ hip: [0, 20], lean: 26, twist: 0.4, nh: [24, 34], fh: [-8, 28], nf: [-20, 0], ff: [17, 0], look: 'grit', wind: [2, 2] })],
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
};
