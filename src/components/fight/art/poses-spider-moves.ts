// How Pixel Spider hits on the ground: his strings, the held one, and what comes out of a run. Kicks where others
// punch, and a thread wherever his legs don't reach.

import type { Book } from './book';
import { BLUE, p, PALE } from './poses-spider-base';
import type { Pose, V } from './pose';
import { PROP } from './spider-props';

/** Rolled up small and turned by `rot` degrees round the middle of the ball, which stays where it is; so do the trails behind it. */
function roll(rot: number, i: number): Pose {
  const [c, sn] = [Math.cos((rot * Math.PI) / 180), Math.sin((rot * Math.PI) / 180)];
  const [mx, my] = [4, 34];
  // From his hips to the middle of the ball, before turning.
  const [ox, oy] = [12, 7];
  const hip: V = [mx - ox * c - oy * sn, my + ox * sn - oy * c];
  const at = (x: number, y: number): V => [hip[0] + x, hip[1] + y];
  /** A place in the picture, turned back, because everything in a pose turns with him. */
  const still = (x: number, y: number): V => at((x - hip[0]) * c - (y - hip[1]) * sn, (x - hip[0]) * sn + (y - hip[1]) * c);
  return p({
    hip, lean: 74, rot, nh: at(10, -8), fh: at(15, -4), ns: 'grip', fs: 'grip', nf: at(4, -18), na: -20, ff: at(11, -15), fa: -10, look: 'grit', head: [-2, -4, 62],
    smear: [{ kind: 'streak', a: still(-62, 34 - i * 4), b: still(6, 32), w: 34, back: true, ...BLUE }, { kind: 'arc', at: still(mx, my), r: 33, from: rot + 150, to: rot - 90, w: 8, back: true, ...PALE }],
  });
}

export const SPIDER_STRIKES: Book['moves'] = {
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
  // Hard Refresh: both feet at once, and all of him behind them.
  light4: {
    wind: [
      p({ hip: [-4, 15], lean: 40, nh: [-16, 22], fh: [4, 14], nf: [-16, 0], ff: [8, 0], look: 'grit', head: [0, 0, 4] }),
      p({ hip: [-1, 31], lean: -18, nh: [-20, 44], fh: [6, 56], nf: [12, 26], na: 20, ff: [17, 32], fa: 20, look: 'grit', wind: [-1, -3] }),
    ],
    hit: [p({ hip: [5, 40], lean: -78, nf: [41, 40], na: 78, ff: [42, 50], fa: 84, nh: [-26, 28], fh: [-12, 24], head: [0, 0, -22], look: 'shout', wind: [8, 1], smear: [{ kind: 'streak', a: [-58, 46], b: [44, 46], w: 40, back: true, ...BLUE }] })],
    rest: [
      p({ hip: [4, 32], lean: -30, nf: [24, 14], na: 20, ff: [18, 10], nh: [-22, 40], fh: [10, 52], look: 'focus', wind: [2, 4] }),
      p({ hip: [0, 13], lean: 38, nh: [-14, 22], fh: [16, 5], nf: [-16, 0], ff: [14, 0], look: 'focus', wind: [0, 4] }),
    ],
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
  // Hyperlink: over his hands, and both heels come down where you stand.
  heavy2: {
    wind: [
      p({ hip: [4, 24], lean: 80, nh: [28, 16], fh: [32, 18], nf: [-18, 6], na: -40, ff: [4, 0], head: [0, 0, 10], look: 'focus', wind: [2, 2] }),
      p({ hip: [6, 37], lean: 162, nh: [14, 5], fh: [20, 5], nf: [-22, 51], na: -120, ff: [-10, 61], fa: -130, head: [0, -26, 150], look: 'grit', wind: [0, -8] }),
    ],
    hit: [p({ hip: [16, 45], lean: 206, nh: [4, 10], fh: [10, 10], nf: [50, 38], na: 64, ff: [48, 50], fa: 60, head: [3, -24, 200], look: 'shout', wind: [2, -9], smear: [{ kind: 'arc', at: [10, 24], r: 45, from: 158, to: 14, w: 17, back: true, ...PALE }] })],
    rest: [p({ hip: [10, 16], lean: -14, nh: [-8, 20], fh: [8, 40], nf: [28, 0], ff: [18, 0], look: 'focus', wind: [1, 4] }), p({ hip: [2, 20], lean: 22, nf: [-10, 0], ff: [16, 0], nh: [-4, 28], fh: [20, 34], look: 'focus' })],
  },
  // Redirect: a parcel on a long thread, all the way round, and wherever you were going, you go there now.
  heavy3: {
    wind: [
      p({ hip: [-3, 22], lean: 10, twist: -0.7, prop: PROP.flail, nh: [-24, 46], ns: 'grip', fh: [20, 42], nf: [-17, 0], ff: [14, 0], look: 'focus' }),
      p({ hip: [-6, 24], lean: -14, twist: -1, prop: PROP.flail, nh: [-20, 66], ns: 'grip', fh: [20, 50], nf: [-17, 0], ff: [16, 8], fa: 22, look: 'grit', wind: [-2, -1] }),
    ],
    hit: [p({ hip: [9, 20], lean: 30, twist: 1, chin: true, prop: PROP.flail, nh: [48, 41], ns: 'grip', fh: [-20, 42], nf: [-22, 2], na: -40, ff: [25, 0], head: [-3, 1, -8], look: 'shout', wind: [8, -1], smear: [{ kind: 'arc', at: [6, 44], r: 64, from: 148, to: -2, w: 20, ...PALE }] })],
    rest: [p({ hip: [6, 18], lean: 38, twist: 0.7, prop: PROP.flail, nh: [24, 18], ns: 'grip', fh: [-14, 32], nf: [-20, 0], ff: [22, 0], look: 'grit', wind: [3, 3] }), p({ hip: [1, 23], lean: 18, nh: [8, 34], fh: [20, 34], look: 'focus' })],
  },
  // 404: he winds thread round his fist until it is as big as his head. What it lands on is not found again.
  smash: {
    wind: [
      p({ hip: [-2, 21], lean: 18, twist: -0.4, prop: PROP.ball + 7, nh: [2, 22], ns: 'fist', fh: [14, 40], fs: 'grip', nf: [-17, 0], ff: [14, 0], head: [0, 0, 14], look: 'down' }),
      p({ hip: [-4, 22], lean: 2, twist: -0.9, prop: PROP.ball + 10, nh: [-24, 28], ns: 'fist', fh: [22, 46], nf: [-17, 0], ff: [16, 0], look: 'focus', wind: [-1, 1] }),
      p({ hip: [-6, 19], lean: -10, twist: -1, prop: PROP.ball + 13, nh: [-28, 40], ns: 'fist', fh: [22, 52], nf: [-18, 0], ff: [16, 5], fa: 18, look: 'grit', wind: [-2, 2] }),
      p({ hip: [-9, 17], lean: -20, twist: -1, prop: PROP.ball + 16, nh: [-33, 46], ns: 'fist', fh: [18, 58], nf: [-20, 0], ff: [16, 12], fa: 28, head: [0, 0, 8], look: 'grit', wind: [-2, 3] }),
    ],
    hit: [p({ hip: [12, 17], lean: 46, twist: 1, chin: true, prop: PROP.ball + 16, nh: [38, 26], ns: 'fist', fh: [-22, 46], nf: [-26, 4], na: -46, ff: [24, 0], head: [-3, 2, -20], look: 'shout', wind: [10, -2], smear: [{ kind: 'arc', at: [6, 40], r: 52, from: 168, to: -12, w: 30, ...BLUE }] })],
    rest: [
      p({ hip: [10, 14], lean: 54, twist: 0.8, prop: PROP.ball + 16, nh: [32, 14], ns: 'fist', fh: [-14, 28], nf: [-24, 1], na: -20, ff: [22, 0], look: 'grit', wind: [4, 4] }),
      p({ hip: [3, 21], lean: 24, prop: PROP.ball + 9, nh: [14, 20], ns: 'fist', fh: [22, 30], nf: [-16, 0], ff: [16, 0], look: 'focus' }),
    ],
  },
  launch: {
    wind: [p({ hip: [-3, 13], lean: 40, nh: [-12, 14], fh: [10, 10], nf: [-13, 0], ff: [10, 0], look: 'grit' })],
    hit: [p({ hip: [3, 38], lean: -34, rot: -14, twist: 0.4, nf: [31, 62], na: 62, ff: [6, 14], fa: -40, nh: [-22, 32], fh: [-8, 58], look: 'shout', head: [0, 0, 10], wind: [2, -7], smear: [{ kind: 'arc', at: [2, 46], r: 45, from: -80, to: 60, w: 17, back: true, ...BLUE }] })],
    rest: [p({ hip: [1, 30], lean: -6, nf: [14, 26], na: 10, ff: [-4, 0], nh: [-14, 38], fh: [12, 50], look: 'focus', wind: [0, 3] })],
  },
  // Dead Link: a loop of thread, flat over the floor, and a pull.
  sweep: {
    wind: [p({ hip: [-5, 15], lean: 24, twist: -1, nh: [-26, 20], ns: 'grip', fh: [16, 26], nf: [-18, 0], ff: [12, 0], look: 'focus', head: [0, 0, 8] })],
    hit: [p({ hip: [5, 12], lean: 46, twist: 1, chin: true, prop: PROP.lasso, nh: [32, 10], ns: 'grip', fh: [-18, 30], nf: [-26, 1], na: -36, ff: [18, 0], head: [-2, 1, -10], look: 'focus', wind: [5, 1], smear: [{ kind: 'arc', at: [4, 13], r: 62, from: -200, to: -6, w: 18, flat: 0.15, back: true, ...PALE }] })],
    rest: [p({ hip: [-5, 15], lean: -4, twist: -0.5, prop: PROP.lasso, nh: [4, 24], ns: 'grip', fh: [8, 28], fs: 'grip', nf: [-19, 0], ff: [14, 0], fa: 14, look: 'grit', wind: [-3, 2] })],
  },
  lunge: {
    wind: [p({ hip: [0, 22], lean: 30, nf: [-18, 2], na: -40, ff: [10, 12], nh: [-14, 34], fh: [-8, 30], look: 'grit', wind: [5, 1] })],
    hit: [p({ hip: [2, 27], lean: -34, ff: [37, 36], fa: 12, nf: [10, 22], na: -30, nh: [-22, 32], fh: [4, 50], look: 'shout', head: [1, 0, 12], wind: [9, 0], smear: [{ kind: 'streak', a: [-44, 38], b: [36, 38], w: 20, back: true, ...PALE }] })],
    rest: [p({ hip: [1, 17], lean: 20, ff: [17, 0], fa: 10, nf: [-13, 0], nh: [-10, 26], fh: [16, 28], look: 'focus', wind: [3, 2] })],
  },
  // Traffic Spike: rolled up, three times round, and out of the ball come both hands.
  ram: {
    wind: [
      p({ hip: [-4, 14], lean: 48, nh: [-18, 22], fh: [6, 10], nf: [-18, 0], ff: [8, 0], look: 'grit', head: [0, 0, 6] }),
      p({ hip: [0, 22], lean: 66, nh: [10, 14], fh: [16, 18], ns: 'grip', fs: 'grip', nf: [-10, 8], na: -40, ff: [2, 4], fa: -30, look: 'grit', head: [0, 0, 30], wind: [3, 0] }),
    ],
    // The last one is 310 degrees, written so that he goes on forwards out of it.
    hit: [90, 200, -50].map(roll).concat([
      p({ hip: [6, 21], lean: 40, twist: 0.2, nh: [38, 34], ns: 'flat', fh: [40, 45], fs: 'flat', nf: [-24, 3], na: -44, ff: [18, 0], head: [-1, 2, -18], look: 'shout', wind: [9, -1], smear: [{ kind: 'streak', a: [-30, 34], b: [44, 40], w: 26, back: true, ...BLUE }] }),
    ]),
    rest: [p({ hip: [5, 17], lean: 34, nh: [24, 26], fh: [28, 34], nf: [-20, 0], ff: [18, 0], look: 'grit', wind: [3, 3] }), p({ hip: [1, 22], lean: 18, look: 'focus' })],
  },
};
