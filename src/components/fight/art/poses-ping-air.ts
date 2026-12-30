// Ping in the air, and what she pays for.

import type { Book } from './book';
import { AWAY, BEEP, DISH, far, free, near, p } from './poses-ping-kit';

export const PING_AIR: Book['moves'] = {
  // First hop: one skate, straight out.
  airLight: {
    wind: [p({ hip: [0, 34], lean: 14, nh: [4, 40], fh: [16, 44], nf: [2, 20], na: 0, ff: [8, 24], fa: 0, look: 'focus' })],
    hit: [p({ hip: [4, 33], lean: -22, head: [1, 0, 16], nh: [-18, 42], ns: 'open', fh: [10, 54], fs: 'fist', nf: [38, 28], na: 12, ff: [-4, 18], fa: -30, look: 'focus', wind: [3, 3], smear: [{ kind: 'streak', a: [4, 32], b: [46, 30], w: 9, ...BEEP }] })],
    rest: [p({ hip: [1, 33], lean: 4, nh: [-6, 42], fh: [16, 44], nf: [12, 18], ff: [-2, 16], fa: -20 })],
  },
  // Second hop: the other one, up over her head.
  airLight2: {
    wind: [p({ hip: [0, 32], lean: 30, nh: [-14, 34], fh: [16, 34], nf: [-6, 14], na: -20, ff: [-4, 22], fa: -30, look: 'grit' })],
    hit: [p({ hip: [4, 36], lean: -56, head: [2, 0, 34], nh: [-28, 34], ns: 'open', fh: [-14, 58], nf: [-4, 12], na: -50, ff: [26, 72], fa: 66, look: 'shout', wind: [-2, -6], smear: [{ kind: 'arc', at: [2, 38], r: 42, from: -70, to: 62, w: 12, ...BEEP }] })],
    rest: [p({ hip: [1, 34], lean: -10, nh: [-18, 44], fh: [14, 50], ns: 'open', nf: [-4, 14], na: -20, ff: [18, 32], fa: 24 })],
  },
  // Last hop: head over skates past him, three times.
  airLight3: {
    wind: [p({ hip: [0, 32], lean: 50, head: [0, -1, 10], nh: [10, 28], fh: [14, 26], nf: [-4, 20], na: -20, ff: [4, 24], look: 'grit' })],
    hit: [
      p({ hip: [2, 36], lean: 50, rot: 70, head: [0, -1, 14], nh: [14, 40], fh: [18, 36], nf: [-4, 6], na: -40, ff: [6, 20], fa: 0, look: 'grit', wind: [6, 6], smear: [{ kind: 'arc', at: [2, 36], r: 34, from: 160, to: 10, w: 9, ...BEEP }] }),
      p({ hip: [2, 36], lean: 50, rot: 190, head: [0, -1, 14], nh: [14, 40], fh: [18, 36], nf: [-8, 8], na: -40, ff: [4, 22], fa: 0, look: 'grit', wind: [6, 6], smear: [{ kind: 'arc', at: [2, 36], r: 36, from: 40, to: -110, w: 9, ...BEEP }] }),
      p({ hip: [4, 35], lean: 10, rot: 20, head: [0, 0, -6], nh: [-22, 50], fh: [-12, 58], ns: 'open', nf: [30, 24], na: 0, ff: [36, 34], fa: 8, look: 'shout', wind: [2, 9], smear: [{ kind: 'arc', at: [2, 34], r: 42, from: 120, to: -16, w: 13, ...BEEP }] }),
    ],
    rest: [p({ hip: [1, 33], lean: 12, nh: [-16, 46], fh: [18, 46], ns: 'open', nf: [6, 14], ff: [16, 18], look: 'smile' })],
  },
  // On the dish, and down with it.
  airHeavy: {
    wind: [
      p({ hip: [0, 38], lean: 20, head: [0, 0, 0], nh: [0, 30], fh: [12, 30], ns: 'grip', fs: 'grip', nf: [-2, 26], ff: [8, 28], look: 'smile', prop: free(6, 20, 90, 0.4, { front: true }), wind: [0, 4] }),
      p({ hip: [0, 40], lean: 4, nh: [-20, 58], fh: [18, 62], ns: 'open', nf: [-3, 26], ff: [9, 26], look: 'grit', prop: free(3, 20, 90, 0.34), wind: [0, 7] }),
    ],
    hit: [p({ hip: [4, 23], lean: 24, head: [1, 0, 0], nh: [-18, 50], fh: [10, 56], ns: 'open', nf: [2, -3], na: -4, ff: [15, -3], fa: -4, look: 'shout', prop: free(9, -5, 90, 0.34), wind: [0, 13], smear: [{ kind: 'streak', a: [-6, 62], b: [-1, 2], w: 10, back: true, ...DISH }, { kind: 'streak', a: [24, 62], b: [19, 2], w: 10, back: true, ...DISH }] })],
    rest: [p({ hip: [1, 30], lean: 10, nh: [-20, 44], fh: [20, 46], ns: 'open', nf: [-3, 10], ff: [10, 11], prop: free(3, 6, 90, 0.34) })],
  },
  // Air mail: both skates in the back of the dish, and off it goes with him.
  airMix: {
    wind: [
      p({ hip: [-4, 34], lean: 40, head: [0, 0, -10], nh: [14, 36], fh: [18, 40], ns: 'flat', fs: 'flat', nf: [2, 22], ff: [8, 28], look: 'grit', prop: free(24, 36, 0, 0.36, { front: true }) }),
    ],
    hit: [p({ hip: [8, 32], lean: -64, head: [1, 0, 44], nh: [-28, 38], fh: [-20, 50], ns: 'open', nf: [40, 30], na: 60, ff: [40, 41], fa: 60, look: 'shout', prop: free(54, 37, 0, 0.3, { front: true }), wind: [10, 2], smear: [{ kind: 'streak', a: [-14, 26], b: [60, 28], w: 9, ...DISH }, { kind: 'streak', a: [-10, 44], b: [62, 47], w: 9, ...BEEP }] })],
    rest: [p({ hip: [2, 34], lean: -20, head: [0, 0, 10], nh: [-22, 42], fh: [12, 52], ns: 'open', nf: [18, 18], na: 20, ff: [22, 28], fa: 24, look: 'smile', prop: AWAY, wind: [-3, 4] })],
  },
};

export const PING_PAID: Book['moves'] = {
  // Wound up from behind her back, let go off one skate; then a hand up for when it comes home.
  shot: {
    wind: [
      p({ hip: [-3, 23], lean: 4, twist: -0.6, nh: [-10, 40], ns: 'grip', fh: [18, 44], nf: [-13, 0], ff: [9, 0], look: 'focus', prop: near(170, 0.5, { rear: true }) }),
      p({ hip: [-5, 20], lean: 10, twist: -1, head: [0, 0, -2], nh: [-24, 34], ns: 'grip', fh: [20, 48], fs: 'flat', nf: [-17, 0], ff: [11, 0], fa: 20, look: 'focus', prop: near(200, 0.34, { rear: true }), wind: [-2, -1] }),
    ],
    hit: [p({ hip: [6, 25], lean: 26, twist: 1, head: [1, 0, -18], nh: [34, 46], ns: 'open', fh: [-14, 38], fs: 'fist', nf: [-20, 14], na: -54, ff: [12, 0], look: 'shout', prop: AWAY, wind: [6, 3], smear: [{ kind: 'arc', at: [2, 42], r: 38, from: 196, to: 6, w: 12, flat: 0.5, ...DISH }] })],
    rest: [p({ hip: [0, 25], lean: 2, nh: [20, 56], ns: 'open', fh: [-10, 36], nf: [-12, 0], ff: [9, 0], look: 'calm', prop: AWAY })],
  },
  // Hop, hop, hop: lying along the wind, back over her shoulder, and out.
  special: {
    wind: [p({ hip: [-4, 15], lean: 46, head: [1, 0, -34], nh: [-22, 22], fh: [16, 3], fs: 'flat', nf: [-20, 2], na: -34, ff: [6, 0], look: 'smile', wind: [6, 0] })],
    hit: [
      p({ hip: [2, 32], lean: 76, head: [3, 3, -56], nh: [-18, 30], ns: 'flat', fh: [40, 44], fs: 'fist', nf: [-32, 26], na: -84, ff: [-24, 18], fa: -70, look: 'focus', wind: [15, -1], smear: [{ kind: 'streak', a: [-44, 26], b: [40, 44], w: 16, back: true, ...BEEP }] }),
      p({ hip: [-2, 34], lean: -54, head: [-1, 0, 20], nh: [-36, 44], ns: 'fist', fh: [-26, 54], fs: 'fist', nf: [28, 30], na: 50, ff: [22, 20], fa: 40, look: 'grit', wind: [-15, 2], smear: [{ kind: 'streak', a: [42, 38], b: [-40, 40], w: 16, back: true, ...BEEP }] }),
      p({ hip: [2, 34], lean: 40, rot: 30, head: [2, 0, -40], nh: [-20, 50], ns: 'flat', fh: [-12, 58], fs: 'flat', nf: [-20, 6], na: -70, ff: [32, 20], fa: -10, look: 'shout', wind: [12, 7], smear: [{ kind: 'streak', a: [-40, 58], b: [40, 24], w: 16, back: true, ...BEEP }] }),
    ],
    rest: [p({ hip: [-2, 18], lean: 20, nh: [-22, 34], fh: [20, 26], ns: 'open', nf: [-10, 0], na: 10, ff: [18, 0], fa: 26, look: 'smile', wind: [-7, 2] })],
  },
  // Braced behind the dish; the beam comes out of the middle of it.
  beam: {
    wind: [
      p({ hip: [-2, 24], lean: 6, nh: [6, 42], fh: [14, 44], ns: 'flat', fs: 'grip', farOver: true, nf: [-12, 0], ff: [9, 0], look: 'focus', prop: far(60, 0.5) }),
      p({ hip: [-6, 20], lean: 14, head: [0, -1, 4], nh: [2, 40], fh: [10, 42], ns: 'flat', fs: 'grip', farOver: true, nf: [-18, 0], ff: [10, 0], look: 'grit', prop: far(20, 0.42), wind: [1, -4] }),
    ],
    hit: [p({ hip: [-4, 20], lean: 26, head: [-1, 0, -10], nh: [16, 41], fh: [20, 45], ns: 'flat', fs: 'grip', farOver: true, nf: [-22, 0], na: -12, ff: [12, 0], look: 'shout', prop: free(30, 44, 0, 0.4, { front: true }), wind: [10, 2] })],
    rest: [p({ hip: [-2, 22], lean: 10, nh: [8, 38], fh: [16, 40], ns: 'flat', fs: 'grip', farOver: true, nf: [-15, 0], ff: [10, 0], look: 'calm', prop: far(40, 0.5), wind: [-2, 1] })],
  },
  // Throws it straight up, then conducts what comes down.
  super: {
    wind: [
      p({ hip: [-1, 17], lean: 28, head: [0, 0, -10], nh: [4, 22], fh: [14, 24], ns: 'flat', fs: 'flat', nf: [-13, 0], ff: [10, 0], look: 'smile', prop: free(12, 16, 90, 0.4, { front: true }) }),
      p({ hip: [0, 32], lean: -10, head: [0, 1, -26], nh: [-6, 68], fh: [10, 70], ns: 'open', nb: -1, fb: -1, nf: [-7, 1], na: -40, ff: [6, 1], fa: -40, look: 'shout', prop: free(3, 94, 90, 0.32), wind: [0, -7] }),
    ],
    hit: [
      p({ hip: [0, 27], lean: -6, head: [0, 0, -18], nh: [-16, 40], fh: [20, 62], fs: 'point', nf: [-10, 0], ff: [9, 0], look: 'smile', prop: AWAY, wind: [1, 2] }),
      p({ hip: [1, 25], lean: 6, head: [0, 0, -8], nh: [-14, 58], ns: 'point', nb: -1, fh: [26, 40], fs: 'point', nf: [-10, 0], ff: [10, 0], look: 'smile', prop: AWAY, wind: [2, 1] }),
      p({ hip: [0, 26], lean: 0, head: [0, 0, -14], nh: [16, 58], ns: 'point', fh: [-12, 48], fs: 'point', nf: [-10, 0], ff: [9, 0], look: 'shout', prop: AWAY, wind: [1, 2] }),
      p({ hip: [6, 18], lean: 36, twist: 0.6, head: [1, 0, -16], nh: [30, 22], ns: 'fist', fh: [-16, 40], fs: 'fist', nf: [-17, 0], ff: [15, 0], look: 'shout', prop: AWAY, wind: [4, 6], smear: [{ kind: 'arc', at: [4, 38], r: 38, from: 110, to: -30, w: 13, ...BEEP }] }),
    ],
    rest: [p({ hip: [0, 26], lean: 0, head: [0, 0, -10], nh: [-10, 34], fh: [14, 64], fs: 'open', look: 'smile', nf: [-9, 0], ff: [8, 0], prop: AWAY }), p({ hip: [-1, 26], lean: 0, nh: [-12, 32], fh: [15, 62], fs: 'grip', look: 'smile', nf: [-9, 0], ff: [8, 0], prop: far(80, 0.4), wind: [0, 2] })],
  },
};
