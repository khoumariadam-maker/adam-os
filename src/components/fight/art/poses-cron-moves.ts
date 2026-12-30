// What Cron does with the two hands of his clock. Every blow is a time: level is a quarter past, straight up is noon.
// He moves like an escapement: still, still, there.

import type { MoveId } from '@/lib/games/fight';
import type { Swing } from './book';
import type { Pose } from './pose';
import { CRON_MOVES_AIR } from './poses-cron-air';
import { EDGE, p, STAB, THIN } from './poses-cron-stance';

const RAD = Math.PI / 180;
/** Midnight: he stands in the middle of the dial and strikes the hours, the long hand a twelfth further every time. */
export const hours = (extra: Parameters<typeof p>[0] = {}): Pose[] => Array.from({ length: 12 }, (_, i) => {
  const a = 90 - (i + 1) * 30;
  const [x, y] = [Math.cos(a * RAD), Math.sin(a * RAD)];
  const low = y < -0.4;
  return p({
    hip: [3 + x * 4, low ? 23 : 28], lean: x * 12, twist: x > 0 ? 0.9 : -0.6, chin: true, nh: [7 + x * 21, 47 + y * 20], long: a, nb: y > 0.5 ? -1 : 1,
    fh: [6 - x * 20, 46 - y * 16], short: a + 180, nf: [-15 - (low ? 4 : 0), 0], ff: [15 + (low ? 4 : 0), 0], look: i % 3 === 2 ? 'shout' : 'grit', wind: [x * 7, -y * 5],
    smear: [{ kind: 'arc', at: [7, 49], r: 53, from: a + 64, to: a, w: 15, ...EDGE }], ...extra,
  });
});

export const CRON_MOVES: Partial<Record<MoveId, Swing>> = {
  // The short one first: one prick, straight from the shoulder.
  light1: {
    wind: [p({ hip: [-4, 28], lean: -2, twist: 0.5, fh: [7, 45], short: 14, nh: [-15, 35], long: 205, look: 'focus' })],
    hit: [p({ hip: [5, 27], lean: 11, twist: -0.7, farOver: true, fh: [38, 49], short: 2, nh: [-18, 38], long: 196, nf: [-19, 1], na: -18, ff: [18, 0], look: 'focus', wind: [4, 1], smear: [{ kind: 'streak', a: [2, 48], b: [62, 49.6], w: 10, ...STAB }] })],
    rest: [p({ hip: [1, 28], lean: 6, twist: -0.4, farOver: true, fh: [27, 46], short: 22, nh: [-15, 35], look: 'focus' })],
  },
  // The long one comes up from behind his heel.
  light2: {
    wind: [p({ hip: [-4, 26], lean: 4, twist: -0.8, nh: [-20, 28], long: 214, fh: [16, 46], short: 70, look: 'focus' })],
    hit: [p({ hip: [6, 26.4], lean: 10, twist: 1, chin: true, nh: [37, 44], long: 20, fh: [-8, 42], short: 158, nf: [-18, 1], na: -20, ff: [19, 0], look: 'focus', wind: [5, -1], smear: [{ kind: 'arc', at: [6, 42], r: 63, from: -82, to: 14, w: 15, flat: 0.8, ...EDGE }] })],
    rest: [p({ hip: [4, 27], lean: 6, twist: 0.7, nh: [27, 56], long: 58, fh: [2, 42], short: 130, look: 'focus' })],
  },
  // Both, crossed, and open again.
  light3: {
    wind: [p({ hip: [-3, 28], lean: -6, twist: 0.4, chin: true, nh: [16, 62], long: 128, fh: [4, 60], short: 66, look: 'grit' })],
    hit: [p({ hip: [9, 24], lean: 20, twist: 0.7, chin: true, nh: [38, 32], long: -24, fh: [36, 56], short: 30, nf: [-21, 1], na: -26, ff: [22, 0], look: 'grit', wind: [6, 1], smear: [{ kind: 'arc', at: [4, 42], r: 66, from: 96, to: -24, w: 14, ...EDGE }, { kind: 'arc', at: [8, 42], r: 52, from: -74, to: 34, w: 9, ...THIN }] })],
    rest: [p({ hip: [6, 26], lean: 12, twist: 0.4, nh: [24, 28], long: -40, fh: [28, 52], short: 60, ff: [19, 0], look: 'focus' })],
  },
  // Once round on his heel, both hands of the clock in one line.
  light4: {
    wind: [
      p({ hip: [-4, 27], lean: 2, twist: -1, nh: [-22, 42], long: 176, fh: [6, 48], short: 160, farOver: true, look: 'grit', wind: [-4, 1] }),
      p({ hip: [2, 27], lean: 4, twist: 1, nh: [2, 46], long: 200, fh: [-16, 46], short: 184, nf: [-6, 0], ff: [8, 3], look: 'grit', wind: [-9, 3] }),
    ],
    hit: [p({ hip: [11, 25], lean: 14, twist: 0.8, chin: true, nh: [45, 47], long: 0, fh: [-16, 48], short: 178, nf: [-22, 1], na: -30, ff: [24, 0], head: [2, 0, -6], look: 'shout', wind: [13, 3], smear: [{ kind: 'arc', at: [8, 46], r: 72, from: 188, to: 358, w: 24, flat: 0.34, ...EDGE }, { kind: 'arc', at: [8, 50], r: 60, from: 168, to: 40, w: 9, flat: 0.3, back: true, ...THIN }] })],
    rest: [p({ hip: [9, 25], lean: 12, twist: 0.6, nh: [38, 40], long: -18, fh: [-14, 44], short: 190, nf: [-20, 0], ff: [22, 0], look: 'grit', wind: [4, 1] }), p({ hip: [2, 28], lean: 4, nh: [2, 34], long: -50, fh: [16, 44], short: 80, look: 'focus' })],
  },
  // The minute hand falls from ten to, to twenty past.
  heavy: {
    wind: [
      p({ hip: [-5, 28], lean: -8, twist: -0.5, nh: [-16, 60], long: 140, nb: -1, fh: [18, 46], short: 40, look: 'grit' }),
      p({ hip: [-6, 30], lean: -14, twist: -0.4, nh: [-8, 74], long: 152, nb: -1, fh: [20, 48], short: 30, ff: [13, 5], fa: 18, look: 'grit', wind: [-2, -3] }),
    ],
    hit: [p({ hip: [13, 20], lean: 34, twist: 1, chin: true, nh: [42, 24], long: -22, fh: [-12, 40], short: 170, nf: [-24, 2], na: -40, ff: [27, 0], head: [2, 2, -12], look: 'shout', wind: [5, 7], smear: [{ kind: 'arc', at: [6, 32], r: 72, from: 126, to: -18, w: 24, ...EDGE }] })],
    rest: [p({ hip: [12, 19], lean: 36, twist: 0.9, nh: [34, 14], long: -12, fh: [-8, 38], short: 160, nf: [-23, 0], na: -20, ff: [26, 0], look: 'grit', wind: [2, 5] }), p({ hip: [4, 25], lean: 16, nh: [10, 26], long: -30, fh: [18, 40], short: 90, ff: [18, 0], look: 'focus' })],
  },
  // The hour hand is shorter, slower, and says more.
  heavy2: {
    wind: [p({ hip: [0, 18], lean: 34, twist: 0.8, farOver: true, fh: [0, 16], short: 214, nh: [-20, 28], long: 170, nf: [-18, 0], ff: [18, 0], look: 'grit', wind: [2, 3] })],
    hit: [p({ hip: [9, 32], lean: -8, twist: -0.9, farOver: true, fh: [31, 74], short: 66, nh: [-20, 38], long: 214, nf: [-12, 3], na: -40, ff: [16, 0], head: [0, 1, -14], look: 'shout', wind: [3, -8], smear: [{ kind: 'arc', at: [4, 40], r: 60, from: -48, to: 66, w: 26, ...EDGE }] })],
    rest: [p({ hip: [7, 31], lean: -6, twist: -0.7, farOver: true, fh: [22, 80], short: 84, nh: [-18, 36], long: 210, ff: [15, 0], look: 'grit', wind: [1, -3] }), p({ hip: [2, 29], lean: 2, fh: [22, 56], short: 76, nh: [-14, 34], look: 'focus' })],
  },
  // Sixty minutes in one go: blades in one line, heels over the floor.
  heavy3: {
    wind: [
      p({ hip: [-5, 24], lean: 10, twist: -1, nh: [-22, 26], long: 236, fh: [8, 60], short: 56, nf: [-18, 0], ff: [10, 0], look: 'grit', wind: [-2, 2] }),
      p({ hip: [-2, 30], lean: -10, twist: -0.8, nh: [-20, 66], long: 122, nb: -1, fh: [14, 28], short: -58, nf: [-10, 2], na: -36, ff: [14, 10], fa: 10, look: 'grit', wind: [-4, -4] }),
    ],
    hit: [p({ hip: [12, 25], lean: 26, twist: 1, chin: true, nh: [40, 28], long: -38, fh: [-10, 62], short: 142, fb: -1, nf: [-22, 9], na: -58, ff: [26, 0], head: [2, 1, -10], look: 'shout', wind: [10, 8], smear: [{ kind: 'arc', at: [10, 50], r: 57, from: 318, to: -44, w: 21, ...EDGE }] })],
    rest: [p({ hip: [11, 22], lean: 28, twist: 0.9, nh: [32, 16], long: -28, fh: [-10, 44], short: 150, nf: [-22, 0], na: -20, ff: [25, 0], look: 'grit', wind: [4, 5] }), p({ hip: [4, 26], lean: 14, nh: [8, 28], long: -44, fh: [18, 42], short: 84, ff: [17, 0], look: 'focus' })],
  },
  // Mainspring: he is wound up, tooth by tooth, until nothing more goes in.
  smash: {
    wind: [
      p({ hip: [-5, 25], lean: 2, twist: -0.8, nh: [-20, 42], long: 4, fh: [20, 44], short: 90, look: 'focus' }),
      p({ hip: [-9, 21], lean: 0, twist: -1, nh: [-28, 42], long: 2, fh: [16, 44], short: 120, nf: [-21, 0], ff: [13, 0], look: 'focus', wind: [-2, 0] }),
      p({ hip: [-12, 18], lean: -4, twist: -1, nh: [-34, 40], long: 1, fh: [10, 42], short: 170, nf: [-24, 0], ff: [13, 3], fa: 14, head: [1, 0, 6], look: 'grit', wind: [-4, -4] }),
      p({ hip: [-14, 17], lean: -8, twist: -1, nh: [-37, 39], long: 0, fh: [8, 42], short: 178, nf: [-25, 0], ff: [13, 6], fa: 24, head: [1, 0, 8], look: 'shout', wind: [-5, -8] }),
    ],
    hit: [p({ hip: [21, 17], lean: 28, twist: 1, chin: true, nh: [48, 40], long: 0, fh: [-14, 48], short: 176, nf: [-34, 2], na: -54, ff: [40, 0], head: [3, 1, -16], look: 'shout', wind: [16, 2], smear: [{ kind: 'streak', a: [-78, 38], b: [86, 40.6], w: 34, ...STAB }] })],
    rest: [p({ hip: [19, 17], lean: 26, twist: 0.9, nh: [44, 37], long: -4, fh: [-12, 46], short: 180, nf: [-32, 1], na: -36, ff: [36, 0], look: 'grit', wind: [6, 1] }), p({ hip: [7, 24], lean: 14, nh: [18, 30], long: -30, fh: [16, 42], short: 90, ff: [22, 0], look: 'focus' })],
  },
  // Noon: both hands to the top.
  launch: {
    wind: [p({ hip: [-2, 17], lean: 34, twist: 0.3, nh: [6, 12], long: -8, fh: [20, 14], short: -20, nf: [-18, 0], ff: [16, 0], look: 'grit', wind: [0, 4] })],
    hit: [p({ hip: [5, 34], lean: -6, chin: true, nh: [14, 76], long: 86, fh: [22, 74], short: 82, nb: -1, nf: [-8, 3], na: -44, ff: [11, 0], head: [-2, 1, -16], look: 'shout', wind: [0, -14], smear: [{ kind: 'arc', at: [0, 42], r: 68, from: -42, to: 80, w: 24, ...EDGE }] })],
    rest: [p({ hip: [4, 32], lean: -4, chin: true, nh: [10, 76], long: 90, fh: [19, 74], short: 90, nb: -1, ff: [11, 0], head: [-1, 1, -12], look: 'grit', wind: [0, -5] }), p({ hip: [0, 29], lean: 2, nh: [-10, 46], long: 150, fh: [20, 54], short: 74, look: 'focus' })],
  },
  // Quarter Past: one level line from heel to point. Nobody reaches further.
  mixA: {
    wind: [p({ hip: [-9, 22], lean: -4, twist: -1, nh: [-28, 46], long: 0, fh: [20, 47], short: 88, nf: [-20, 0], ff: [10, 6], fa: 20, look: 'focus', wind: [-3, 0] })],
    hit: [p({ hip: [15, 17], lean: 24, twist: 1, chin: true, nh: [48, 42], long: 0, fh: [-22, 52], short: 176, nf: [-34, 0], na: -14, ff: [36, 0], head: [2, 1, -14], look: 'grit', wind: [9, 1], smear: [{ kind: 'streak', a: [-30, 41], b: [87, 42.4], w: 15, ...STAB }] })],
    rest: [p({ hip: [14, 17.6], lean: 22, twist: 1, chin: true, nh: [46, 42], long: 1, fh: [-20, 50], short: 180, nf: [-33, 0], na: -10, ff: [35, 0], look: 'focus', wind: [3, 1] }), p({ hip: [3, 26], lean: 6, nh: [4, 36], long: -30, fh: [18, 44], short: 80, nf: [-18, 0], ff: [18, 0], look: 'calm' })],
  },
  // Five to Twelve: five small ones in a hurry, and then it strikes.
  mixB: {
    wind: [p({ hip: [-4, 26], lean: 4, twist: -0.6, nh: [-14, 46], long: 8, fh: [16, 44], short: 10, look: 'focus' })],
    hit: [
      p({ hip: [6, 25], lean: 12, twist: 1, chin: true, nh: [40, 58], long: 10, fh: [0, 44], short: 20, nf: [-20, 0], ff: [19, 0], look: 'grit', wind: [4, 0], smear: [{ kind: 'streak', a: [6, 52], b: [76, 64], w: 9, ...STAB }] }),
      p({ hip: [7, 25], lean: 12, twist: -0.8, farOver: true, fh: [42, 44], short: -4, nh: [-8, 48], long: 6, nf: [-20, 0], ff: [20, 0], look: 'grit', wind: [4, 1], smear: [{ kind: 'streak', a: [6, 46], b: [66, 42], w: 9, ...STAB }] }),
      p({ hip: [8, 23], lean: 18, twist: 1, chin: true, nh: [40, 30], long: -10, fh: [2, 42], short: 10, nf: [-21, 0], ff: [21, 0], look: 'grit', wind: [5, 0], smear: [{ kind: 'streak', a: [6, 36], b: [76, 24], w: 9, ...STAB }] }),
      p({ hip: [9, 25], lean: 13, twist: -0.8, farOver: true, fh: [43, 58], short: 14, nh: [-8, 44], long: 4, nf: [-20, 0], ff: [22, 0], look: 'grit', wind: [5, 1], smear: [{ kind: 'streak', a: [8, 50], b: [67, 64], w: 9, ...STAB }] }),
      p({ hip: [10, 23], lean: 18, twist: 1, chin: true, nh: [44, 44], long: 0, fh: [0, 42], short: 0, nf: [-22, 0], ff: [23, 0], look: 'shout', wind: [6, 0], smear: [{ kind: 'streak', a: [4, 43], b: [82, 44.4], w: 12, ...STAB }] }),
      p({ hip: [9, 33], lean: -8, twist: 0.4, chin: true, nh: [22, 78], long: 96, nb: -1, fh: [30, 72], short: 120, nf: [-8, 6], na: -44, ff: [15, 0], head: [-1, 1, -18], look: 'shout', wind: [1, -13], smear: [{ kind: 'arc', at: [2, 42], r: 70, from: -40, to: 84, w: 28, ...EDGE }] }),
    ],
    rest: [p({ hip: [7, 31], lean: -4, chin: true, nh: [16, 78], long: 110, nb: -1, fh: [26, 68], short: 100, ff: [14, 0], look: 'grit', wind: [0, -5] }), p({ hip: [1, 28], lean: 4, nh: [-10, 42], long: 170, fh: [20, 48], short: 70, look: 'focus' })],
  },
  // Half Past: the ring behind the blade hooks him in, then both point straight down.
  mixC: {
    wind: [p({ hip: [2, 25], lean: 16, twist: 0.9, chin: true, nh: [34, 52], long: 24, fh: [2, 44], short: 60, nf: [-19, 0], ff: [18, 0], look: 'focus', wind: [3, 0] })],
    hit: [
      p({ hip: [-4, 25], lean: -8, twist: -0.4, nh: [10, 42], long: 34, fh: [20, 34], short: 62, nf: [-20, 0], ff: [12, 5], fa: 22, look: 'grit', wind: [-7, 0], smear: [{ kind: 'arc', at: [2, 46], r: 56, from: 34, to: -52, w: 12, flat: 0.7, ...THIN }] }),
      p({ hip: [9, 17], lean: 32, twist: 0.5, chin: true, nh: [32, 38], long: -86, fh: [40, 36], short: -90, nf: [-20, 2], na: -30, ff: [24, 0], head: [1, 2, -4], look: 'shout', wind: [2, 13], smear: [{ kind: 'arc', at: [6, 40], r: 58, from: 128, to: -30, w: 26, ...EDGE }] }),
    ],
    rest: [p({ hip: [8, 16], lean: 34, twist: 0.4, chin: true, nh: [31, 37], long: -88, fh: [39, 35], short: -90, nf: [-20, 1], na: -26, ff: [23, 0], look: 'grit', wind: [1, 5] }), p({ hip: [2, 25], lean: 14, nh: [8, 32], long: -60, fh: [20, 40], short: 40, look: 'focus' })],
  },
  // Overtime: one cut in passing. Then he winds his hat, and the rest of it happens by itself.
  mixD: {
    wind: [p({ hip: [-4, 23], lean: 14, twist: -0.9, nh: [-20, 34], long: 190, fh: [16, 40], short: 90, nf: [-19, 0], ff: [15, 0], look: 'focus' })],
    hit: [
      p({ hip: [12, 21], lean: 22, twist: 1, chin: true, nh: [42, 48], long: 32, fh: [-10, 36], short: 200, nf: [-26, 1], na: -30, ff: [27, 0], look: 'grit', wind: [9, 2], smear: [{ kind: 'arc', at: [8, 36], r: 66, from: 196, to: 384, w: 20, flat: 0.5, ...EDGE }] }),
      p({ hip: [1, 30], lean: -4, twist: 0.2, nh: [-15, 76], gone: 1, ns: 'fist', nb: -1, fh: [16, 36], short: -40, nf: [-9, 0], ff: [8, 0], head: [0, 0, 8], look: 'calm', wind: [1, 0] }),
      p({ hip: [1, 30], lean: -4, twist: 0.2, nh: [-18, 79], gone: 1, ns: 'grip', nb: -1, fh: [16, 35], short: -50, nf: [-9, 0], ff: [8, 0], head: [0, 0, 10], look: 'calm' }),
      p({ hip: [1, 30], lean: -5, twist: 0.2, nh: [-13, 80], gone: 1, ns: 'fist', nb: -1, fh: [17, 37], short: -30, nf: [-9, 0], ff: [8, 0], head: [0, 0, 8], look: 'smile' }),
    ],
    rest: [p({ hip: [0, 30], lean: -2, nh: [-16, 64], gone: 1, ns: 'open', nb: -1, fh: [18, 40], short: 30, look: 'calm' })],
  },
  // The long hand goes round just over the floor.
  sweep: {
    wind: [p({ hip: [-4, 16], lean: 26, twist: -0.8, nh: [-24, 18], long: 188, fh: [14, 34], short: 80, nf: [-18, 0], ff: [12, 0], look: 'focus' })],
    hit: [p({ hip: [2, 13], lean: 34, twist: 1, chin: true, nh: [31, 9], long: 0, fh: [-14, 40], short: 140, nf: [-26, 0], na: -10, ff: [16, 0], head: [2, 2, -20], look: 'grit', wind: [6, 1], smear: [{ kind: 'arc', at: [2, 9], r: 68, from: 178, to: 352, w: 26, flat: 0.17, ...EDGE }] })],
    rest: [p({ hip: [1, 17], lean: 28, twist: 0.6, nh: [24, 14], long: 14, fh: [0, 34], short: 110, nf: [-20, 0], ff: [15, 0], look: 'focus', wind: [2, 1] })],
  },
  // Early Arrival: out of the dash, the short one first, body in one line.
  lunge: {
    wind: [p({ hip: [2, 23], lean: 20, twist: 0.6, fh: [6, 42], short: 0, farOver: true, nh: [-18, 40], long: 180, nf: [-20, 1], ff: [16, 4], look: 'focus', wind: [7, 1] })],
    hit: [p({ hip: [12, 21], lean: 34, twist: -0.9, farOver: true, fh: [47, 46], short: -2, nh: [-16, 50], long: 172, nf: [-30, 5], na: -52, ff: [26, 0], head: [2, 1, -18], look: 'grit', wind: [12, 2], smear: [{ kind: 'streak', a: [-40, 44], b: [71, 45.6], w: 14, ...STAB }] })],
    rest: [p({ hip: [10, 23], lean: 24, twist: -0.6, farOver: true, fh: [38, 42], short: 14, nh: [-14, 44], long: 184, nf: [-22, 0], ff: [23, 0], look: 'focus', wind: [4, 1] })],
  },
  // Rush Hour: head down, and the whole clock goes first, spinning on its edge.
  ram: {
    wind: [p({ hip: [-6, 22], lean: 24, nh: [-18, 24], long: 200, fh: [4, 28], short: 200, nf: [-20, 0], ff: [12, 0], head: [0, -2, 30], look: 'grit', wind: [-2, 0] })],
    hit: [p({ hip: [10, 23], lean: 58, nh: [-18, 40], long: 172, fh: [-10, 32], short: 186, nf: [-30, 8], na: -62, ff: [18, 0], head: [2, -2, 78], look: 'shout', wind: [16, 3], smear: [{ kind: 'arc', at: [30, 38], r: 34, from: -84, to: 84, w: 13, ...EDGE }, { kind: 'streak', a: [-70, 34], b: [16, 38], w: 30, back: true, ...THIN }] })],
    rest: [p({ hip: [9, 24], lean: 34, nh: [-14, 36], long: 180, fh: [2, 34], short: 190, nf: [-22, 0], ff: [22, 0], head: [1, -1, 30], look: 'grit', wind: [6, 2] }), p({ hip: [2, 27], lean: 10, nh: [-13, 34], fh: [18, 42], look: 'focus' })],
  },
  // A flick of two fingers: one second, thrown.
  shot: {
    wind: [p({ hip: [-4, 28], lean: -4, twist: 0.7, fh: [2, 56], short: 150, farOver: true, nh: [-14, 34], look: 'focus' })],
    hit: [p({ hip: [3, 27], lean: 8, twist: -0.8, farOver: true, fh: [34, 54], short: -30, nh: [-18, 38], long: 190, nf: [-17, 0], na: -10, ff: [15, 0], look: 'focus', wind: [3, 0], smear: [{ kind: 'arc', at: [8, 46], r: 44, from: 128, to: 6, w: 10, ...EDGE }] })],
    rest: [p({ hip: [1, 28], lean: 4, twist: -0.5, farOver: true, fh: [30, 46], short: 10, nh: [-15, 36], look: 'calm' })],
  },
  // Scheduled Task: points at the place, notes the time, and turns to other things.
  special: {
    wind: [p({ hip: [-3, 28], lean: 0, twist: -0.4, farOver: true, fh: [20, 62], short: 84, nh: [-14, 34], look: 'focus' })],
    hit: [p({ hip: [2, 28], lean: 4, twist: -0.8, farOver: true, fh: [36, 52], short: -26, nh: [-16, 36], long: 206, nf: [-14, 0], ff: [13, 0], look: 'calm', wind: [2, 0], smear: [{ kind: 'arc', at: [30, 52], r: 26, from: 88, to: -26, w: 6, ...EDGE }] })],
    rest: [p({ hip: [-2, 30], lean: -5, twist: 0.3, nh: [-12, 32], long: 232, fh: [16, 58], short: 100, head: [0, 0, 10], look: 'smile' })],
  },
  // Time Slice: the long hand level, both hands on it; every tick takes a slice out of what lies ahead.
  beam: {
    wind: [
      p({ hip: [-4, 26], lean: 0, twist: -0.6, nh: [-14, 60], long: 90, fh: [4, 52], gone: 2, fs: 'open', farOver: true, look: 'focus' }),
      p({ hip: [-6, 23], lean: -2, twist: -0.4, nh: [-8, 50], long: 40, fh: [8, 48], gone: 2, fs: 'grip', farOver: true, nf: [-19, 0], ff: [14, 0], look: 'grit', wind: [-2, 0] }),
    ],
    hit: [p({ hip: [-1, 22], lean: 10, twist: 0.5, chin: true, nh: [27, 46], long: 0, fh: [20, 46], gone: 2, fs: 'grip', nf: [-22, 0], ff: [17, 0], head: [0, 0, 0], look: 'grit', wind: [8, 0] })],
    rest: [p({ hip: [-1, 25], lean: 8, nh: [14, 38], long: -30, fh: [16, 44], gone: 2, fs: 'open', nf: [-18, 0], ff: [15, 0], look: 'focus', wind: [3, 0] })],
  },
  // Midnight: both hands of the clock meet at the top, the lights go out, and it strikes twelve.
  super: {
    wind: [
      p({ hip: [-2, 28], lean: -2, nh: [-22, 52], long: 140, fh: [26, 54], short: 40, look: 'calm', wind: [0, -2] }),
      p({ hip: [-1, 32], lean: -6, chin: true, nh: [2, 78], long: 89, fh: [10, 77], short: 91, nb: -1, nf: [-8, 0], ff: [7, 0], head: [-1, 0, -10], look: 'focus', wind: [0, -6] }),
    ],
    hit: [p({ hip: [0, 32], lean: -4, chin: true, nh: [4, 79], long: 90, fh: [11, 78], short: 90, nb: -1, nf: [-7, 0], ff: [6, 0], head: [0, 0, 4], look: 'calm', wind: [0, -9] }), ...hours()],
    rest: [
      p({ hip: [0, 31], lean: -2, twist: 0.2, nh: [-14, 34], long: 226, fh: [15, 36], short: -46, nf: [-8, 0], ff: [7, 0], head: [0, 0, 14], look: 'calm', wind: [2, 0] }),
      p({ hip: [-1, 30], lean: 0, nh: [-13, 34], long: 212, fh: [17, 40], short: 50, look: 'calm' }),
    ],
    miss: [p({ hip: [0, 30], lean: 4, nh: [-12, 40], long: 220, fh: [16, 46], short: 80, head: [2, 0, 10], look: 'down' })],
  },
  ...CRON_MOVES_AIR,
};
