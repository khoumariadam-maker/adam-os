// Zero Latency: her skates don't touch the floor any more, the dish follows her by itself, and two rows of solar panels stand
// out of her pack. They tell how fast she is: wide open at rest, folded back when she goes.

import type { Book } from './book';
import { hold, type Hold } from './ping-dish';
import { BEEP, DISH, p } from './poses-ping-kit';

type Wings = NonNullable<Hold['wings']>;
/** The dish by itself at (x, y), and the panels. */
const alone = (x: number, y: number, turn: number, open: number, wings: Wings, more: Partial<Hold> = {}) => hold({ on: 'free', at: [x, y], turn, open, wings, ...more });
const inFar = (turn: number, open: number, wings: Wings, more: Partial<Hold> = {}) => hold({ on: 'far', turn, open, wings, ...more });
const inNear = (turn: number, open: number, wings: Wings, more: Partial<Hold> = {}) => hold({ on: 'near', turn, open, wings, ...more });
const gone = (wings: Wings) => hold({ on: 'away', wings });

const GUARD = p({
  hip: [-2, 32], lean: 8, head: [0, 0, -4], nh: [-18, 34], ns: 'open', fh: [17, 40], nf: [-11, 6], na: -26, ff: [5, 9], fa: -16, look: 'focus', wind: [1, 2],
  prop: alone(28, 30, 4, 0.46, [28, 40], { front: true }),
});

export const PING_FORM: NonNullable<Book['form']> = {
  guard: GUARD,
  idle: [
    GUARD,
    { ...GUARD, hip: [-2, 34], lean: 6, nh: [-19, 37], fh: [17, 43], nf: [-11, 8], na: -34, ff: [5, 11], fa: -22, wind: [1, 4], prop: alone(29, 33, 10, 0.5, [22, 34], { front: true }) },
  ],
  // She doesn't push off any more, she only leans.
  walk: [
    p({ hip: [2, 31], lean: 28, head: [1, 0, -20], nh: [-18, 34], ns: 'flat', fh: [18, 36], nf: [-20, 11], na: -50, ff: [-6, 7], fa: -36, look: 'focus', wind: [7, 2], prop: alone(33, 32, 0, 0.4, [16, 52], { front: true }) }),
    p({ hip: [2, 33], lean: 30, head: [1, 0, -22], nh: [-19, 37], ns: 'flat', fh: [18, 39], nf: [-20, 14], na: -56, ff: [-7, 9], fa: -42, look: 'focus', wind: [8, 3], prop: alone(34, 34, 4, 0.4, [12, 56], { front: true }) }),
  ],
  back: [
    p({ hip: [-3, 31], lean: -12, head: [0, 0, 8], nh: [-16, 40], ns: 'open', fh: [18, 46], nf: [7, 8], na: 12, ff: [14, 14], fa: 18, wind: [-6, 1], prop: alone(26, 34, 14, 0.5, [44, 22], { front: true }) }),
    p({ hip: [-3, 33], lean: -14, head: [0, 0, 10], nh: [-17, 43], ns: 'open', fh: [18, 49], nf: [8, 10], na: 16, ff: [15, 17], fa: 22, wind: [-7, 2], prop: alone(26, 36, 20, 0.5, [48, 18], { front: true }) }),
  ],
  dash: [
    p({ hip: [2, 28], lean: 56, head: [2, 1, -40], nh: [-20, 30], fh: [-12, 38], ns: 'flat', fs: 'flat', nf: [-24, 18], na: -70, ff: [-12, 10], fa: -54, look: 'grit', wind: [10, 1], prop: alone(34, 34, 0, 0.3, [8, 120, 0.6]) }),
    p({ hip: [2, 28], lean: 82, head: [4, 3, -68], nh: [-24, 28], fh: [-18, 36], ns: 'flat', fs: 'flat', nf: [-34, 26], na: -92, ff: [-26, 18], fa: -80, look: 'focus', wind: [16, 0], prop: alone(38, 30, 0, 0.24, [2, 160, 0.4]) }),
    { ...GUARD, lean: -8, head: [0, 0, 4], nf: [4, 8], na: 10, ff: [13, 12], fa: 20, wind: [-7, 2], prop: alone(29, 32, 8, 0.5, [46, 26], { front: true }) },
  ],
  backdash: [
    p({ hip: [-5, 31], lean: -22, head: [1, 0, 14], nh: [-6, 48], fh: [18, 52], nf: [12, 12], na: 30, ff: [18, 20], fa: 38, look: 'focus', wind: [-10, 1], prop: alone(26, 40, 10, 0.4, [60, 8]) }),
    p({ hip: [-7, 32], lean: -44, head: [1, 0, 30], nh: [0, 46], fh: [14, 56], nf: [20, 22], na: 48, ff: [24, 32], fa: 56, look: 'smile', wind: [-16, 2], prop: alone(26, 46, 10, 0.34, [84, 0, 0.6]) }),
    GUARD,
  ],
  // Curled up in the air, the panels turned to the light, and everything runs into her.
  charge: [
    p({ hip: [-1, 36], lean: 16, head: [0, -1, 2], nh: [8, 40], fh: [16, 42], ns: 'fist', fs: 'fist', nf: [-7, 14], na: -20, ff: [9, 17], fa: -8, look: 'grit', wind: [0, -5], prop: alone(4, 92, 90, 0.34, [62, 62]) }),
    p({ hip: [-1, 34], lean: 20, head: [0, -1, 5], nh: [7, 37], fh: [15, 39], ns: 'fist', fs: 'fist', nf: [-8, 12], na: -20, ff: [9, 15], fa: -8, look: 'grit', wind: [1, -8], prop: alone(4, 90, 84, 0.4, [68, 56]) }),
  ],
  fly: {
    hover: [
      { ...GUARD, prop: alone(28, 31, 4, 0.46, [28, 40], { front: true }) },
      { ...GUARD, hip: [-2, 34], nh: [-19, 38], fh: [17, 43], nf: [-12, 9], na: -36, ff: [4, 12], fa: -24, wind: [1, 5], prop: alone(29, 34, 10, 0.5, [18, 30], { front: true }) },
    ],
    ahead: p({ hip: [-2, 36], lean: 84, head: [4, 3, -70], nh: [-26, 34], fh: [-18, 42], ns: 'flat', fs: 'flat', nf: [-36, 36], na: -94, ff: [-30, 26], fa: -84, look: 'smile', wind: [15, 0], prop: alone(34, 40, 0, 0.26, [6, 152, 0.55]) }),
    back: p({ hip: [-2, 34], lean: -34, head: [0, 0, 24], nh: [-18, 32], fh: [16, 54], nf: [20, 26], na: 36, ff: [26, 34], fa: 44, look: 'focus', wind: [-11, 2], prop: alone(26, 48, 10, 0.4, [76, 4, 0.8]) }),
    up: p({ hip: [0, 34], lean: 0, head: [0, 0, -26], nh: [-11, 26], fh: [10, 28], ns: 'flat', fs: 'flat', nf: [-6, 2], na: -84, ff: [3, 5], fa: -80, look: 'smile', wind: [0, -11], prop: alone(4, 88, 90, 0.3, [-34, -34, 0.7]) }),
    down: p({ hip: [0, 42], lean: 30, rot: 84, head: [2, 0, -20], nh: [-12, 44], fh: [-6, 52], ns: 'flat', fs: 'flat', nf: [-12, 16], na: -70, ff: [-3, 12], fa: -60, look: 'focus', wind: [12, 2], prop: gone([20, 140, 0.6]) }),
  },
  // Struck, the panels fold: whatever way up she is, they stay out of the floor.
  launched: p({ hip: [0, 31], lean: -24, rot: -24, head: [-2, 0, -18], nh: [-20, 50], fh: [14, 60], ns: 'open', nf: [6, 8], ff: [17, 14], na: -14, fa: 16, look: 'hurt', wind: [-5, 5], prop: hold({ on: 'back', turn: 8, open: 0.42, rear: true, wings: [66, 50, 0.6] }) }),
  spiked: p({ hip: [0, 42], lean: -12, rot: 162, head: [0, 0, -14], nh: [-18, 66], fh: [18, 70], ns: 'open', nf: [-13, 18], ff: [11, 24], na: -36, fa: 14, look: 'hurt', wind: [2, -9], prop: hold({ on: 'back', turn: 8, open: 0.42, rear: true, wings: [-50, -40, 0.7] }) }),
  down: p({ hip: [4, 10], rot: -86, lean: 0, head: [0, -1, 6], nh: [-10, 26], nb: -1, fh: [12, 30], ns: 'open', nf: [2, -14], ff: [11, -10], look: 'hurt', prop: alone(5, -32, 6, 0.32, [90, 34, 0.7]) }),
  win: [
    p({ hip: [-1, 32], lean: -18, head: [0, 0, 6], nh: [-9, 56], ns: 'flat', nb: -1, fh: [-2, 60], fs: 'flat', fb: -1, nf: [12, 16], na: 24, ff: [20, 24], fa: 30, look: 'smile', wind: [0, 2], prop: alone(-2, 14, 100, 0.34, [30, 42]) }),
    p({ hip: [-1, 34], lean: -20, head: [0, 0, 8], nh: [-9, 58], ns: 'flat', nb: -1, fh: [-2, 62], fs: 'flat', fb: -1, nf: [12, 20], na: 28, ff: [22, 22], fa: 26, look: 'smile', wind: [0, 4], prop: alone(-2, 15, 94, 0.36, [24, 36]) }),
  ],
  moves: {
    // She holds still, the dish goes round.
    light4: {
      wind: [p({ hip: [0, 28], lean: 20, head: [0, 0, -10], nh: [-4, 40], fh: [10, 42], ns: 'fist', fs: 'fist', nf: [-9, 8], na: -20, ff: [7, 8], look: 'grit', prop: alone(-32, 44, 200, 0.24, [50, 60, 0.7]) })],
      hit: [
        p({ hip: [2, 33], lean: 4, nh: [-10, 60], ns: 'open', nb: -1, fh: [22, 46], nf: [-9, 8], na: -30, ff: [6, 10], fa: -16, look: 'focus', prop: alone(46, 38, 20, 0.26, [22, 34], { front: true }), wind: [6, 3], smear: [{ kind: 'arc', at: [2, 44], r: 56, from: 160, to: -6, w: 10, flat: 0.32, ...DISH }] }),
        p({ hip: [2, 34], lean: 0, nh: [-16, 56], ns: 'open', nb: -1, fh: [18, 52], nf: [-8, 9], na: -34, ff: [6, 11], fa: -20, look: 'focus', prop: alone(-40, 50, 170, 0.26, [30, 26]), wind: [-6, 4], smear: [{ kind: 'arc', at: [2, 44], r: 52, from: 0, to: 160, w: 10, flat: 0.3, back: true, ...DISH }] }),
        p({ hip: [2, 33], lean: 6, nh: [-10, 58], ns: 'open', nb: -1, fh: [22, 44], nf: [-9, 8], na: -30, ff: [6, 10], fa: -16, look: 'focus', prop: alone(44, 32, -20, 0.3, [18, 40], { front: true }), wind: [7, 2], smear: [{ kind: 'arc', at: [2, 40], r: 54, from: 170, to: -12, w: 11, flat: 0.4, ...BEEP }] }),
        p({ hip: [6, 31], lean: 30, twist: 1, head: [2, 0, -20], nh: [35, 46], ns: 'flat', fh: [-16, 42], nf: [-22, 16], na: -56, ff: [6, 8], fa: -20, look: 'shout', prop: alone(66, 44, 0, 0.26, [10, 70], { front: true }), wind: [12, 2], smear: [{ kind: 'streak', a: [6, 34], b: [70, 38], w: 10, ...DISH }, { kind: 'streak', a: [6, 54], b: [72, 52], w: 9, ...BEEP }] }),
      ],
      rest: [p({ hip: [3, 31], lean: 14, nh: [22, 40], ns: 'open', fh: [-8, 38], nf: [-14, 9], na: -30, ff: [6, 8], look: 'smile', prop: alone(42, 36, 30, 0.6, [30, 44], { front: true }) })],
    },
    // Up on the jets with him, a turn, and down with both rows of panels like one blade.
    heavy3: {
      wind: [p({ hip: [-2, 20], lean: 40, head: [0, 0, -24], nh: [-18, 28], fh: [14, 26], nf: [-14, 4], na: -30, ff: [8, 3], look: 'grit', prop: alone(24, 18, 40, 0.4, [-20, 60, 0.7], { front: true }) })],
      hit: [
        p({ hip: [4, 34], lean: -20, head: [0, 0, -14], nh: [-18, 28], fh: [16, 78], fs: 'fist', nf: [-10, 6], na: -70, ff: [18, 28], fa: -10, look: 'shout', prop: alone(24, 86, 80, 0.36, [-50, -20, 0.8]), wind: [0, -11], smear: [{ kind: 'arc', at: [2, 44], r: 48, from: -80, to: 74, w: 16, ...BEEP }] }),
        p({ hip: [6, 32], lean: 34, head: [2, 0, -20], nh: [-24, 50], fh: [-12, 58], ns: 'fist', fs: 'fist', nf: [40, 14], na: -20, ff: [-10, 10], fa: -60, look: 'shout', prop: alone(52, 12, -50, 0.34, [64, 76], { front: true }), wind: [6, 12], smear: [{ kind: 'arc', at: [2, 40], r: 58, from: 126, to: -34, w: 24, back: true, ...BEEP }] }),
      ],
      rest: [p({ hip: [4, 24], lean: 34, head: [1, 0, -20], nh: [-20, 40], fh: [16, 16], fs: 'flat', nf: [-14, 5], ff: [14, 4], look: 'focus', prop: alone(-14, 70, 120, 0.5, [50, 60]), wind: [0, 6] })],
    },
    // Both hands, and the panels beat with every parcel.
    mixB: {
      wind: [p({ hip: [-4, 29], lean: 4, nh: [-10, 30], fh: [4, 32], ns: 'grip', fs: 'grip', nf: [-13, 8], na: -20, ff: [6, 9], look: 'smile', prop: alone(0, 90, 60, 0.5, [54, 60]) })],
      hit: [
        p({ hip: [2, 31], lean: 14, twist: 0.8, nh: [32, 48], ns: 'open', fh: [-6, 34], nf: [-14, 10], na: -36, ff: [4, 9], look: 'shout', prop: alone(0, 91, 50, 0.5, [20, 40]), wind: [5, 2], smear: [{ kind: 'streak', a: [4, 46], b: [42, 49], w: 10, ...BEEP }] }),
        p({ hip: [2, 32], lean: 14, twist: -0.7, nh: [-6, 36], fh: [33, 36], farOver: true, nf: [-14, 11], na: -36, ff: [4, 10], look: 'shout', prop: alone(0, 92, 44, 0.5, [36, 54]), wind: [4, 3], smear: [{ kind: 'streak', a: [4, 36], b: [42, 35], w: 10, ...BEEP }] }),
        p({ hip: [2, 32], lean: 10, twist: 0.8, nh: [30, 58], ns: 'open', fh: [-6, 36], nf: [-14, 11], na: -36, ff: [4, 10], look: 'shout', prop: alone(0, 91, 56, 0.5, [16, 34]), wind: [5, 3], smear: [{ kind: 'streak', a: [2, 48], b: [40, 60], w: 10, ...BEEP }] }),
        p({ hip: [6, 30], lean: 32, head: [1, 0, -20], nh: [36, 42], fh: [35, 50], ns: 'open', nf: [-24, 16], na: -60, ff: [-6, 9], fa: -40, look: 'shout', prop: alone(-4, 84, 0, 0.4, [6, 74]), wind: [11, 1], smear: [{ kind: 'streak', a: [-6, 46], b: [48, 47], w: 17, ...BEEP }] }),
      ],
      rest: [p({ hip: [2, 31], lean: 14, nh: [18, 40], fh: [24, 44], ns: 'open', nf: [-14, 9], na: -26, ff: [5, 8], look: 'smile', prop: alone(2, 90, 60, 0.5, [30, 44]) })],
    },
    airMix: {
      wind: [p({ hip: [0, 34], lean: 44, head: [0, -1, 0], nh: [10, 34], fh: [16, 36], nf: [-6, 20], ff: [6, 24], look: 'grit', prop: alone(22, 46, 0, 0.4, [60, 70, 0.6]) })],
      hit: [
        p({ hip: [2, 42], lean: 20, rot: 80, nh: [-16, 46], fh: [18, 52], nf: [-6, 10], na: -40, ff: [14, 20], look: 'grit', prop: alone(26, 76, 60, 0.3, [30, 60, 0.4]), wind: [8, 4], smear: [{ kind: 'arc', at: [2, 42], r: 46, from: 150, to: -10, w: 13, ...BEEP }] }),
        p({ hip: [2, 46], lean: 20, rot: 200, nh: [-16, 50], fh: [18, 56], nf: [-6, 14], na: -40, ff: [14, 24], look: 'grit', prop: alone(-36, 46, 180, 0.3, [-20, -10, 0.5]), wind: [8, 4], smear: [{ kind: 'arc', at: [2, 46], r: 46, from: 30, to: -130, w: 13, ...BEEP }] }),
        p({ hip: [6, 34], lean: -50, head: [1, 0, 34], nh: [-28, 36], fh: [-18, 52], ns: 'open', nf: [40, 34], na: 50, ff: [38, 45], fa: 54, look: 'shout', prop: alone(62, 40, 0, 0.26, [30, 10], { front: true }), wind: [12, 2], smear: [{ kind: 'streak', a: [-22, 30], b: [66, 32], w: 11, ...DISH }, { kind: 'streak', a: [-18, 50], b: [68, 50], w: 11, ...BEEP }] }),
      ],
      rest: [{ ...GUARD, lean: -10, nf: [8, 14], na: 20, ff: [16, 20], fa: 26, look: 'smile', prop: gone([40, 30]) }],
    },
    // One out of each hand: over his head, and at his knees.
    shot: {
      wind: [p({ hip: [-4, 31], lean: -4, twist: -0.8, nh: [-24, 48], ns: 'grip', fh: [10, 40], nf: [-8, 7], na: -20, ff: [9, 12], look: 'focus', prop: inNear(190, 0.34, [44, 30], { rear: true }), wind: [-3, 1] })],
      hit: [
        p({ hip: [2, 34], lean: 6, twist: 1, head: [0, 0, -14], nh: [26, 64], ns: 'open', fh: [-14, 36], fs: 'grip', nf: [-14, 12], na: -44, ff: [6, 12], look: 'shout', prop: inFar(200, 0.3, [14, 40], { rear: true }), wind: [5, 1], smear: [{ kind: 'arc', at: [2, 46], r: 36, from: 180, to: 36, w: 11, ...DISH }] }),
        p({ hip: [4, 30], lean: 34, twist: -0.8, head: [1, 0, -24], nh: [-16, 50], ns: 'open', fh: [35, 32], fs: 'open', farOver: true, nf: [-20, 14], na: -56, ff: [5, 7], look: 'shout', prop: gone([30, 60]), wind: [8, 2], smear: [{ kind: 'arc', at: [4, 36], r: 36, from: -150, to: -4, w: 11, flat: 0.6, ...DISH }] }),
      ],
      rest: [p({ hip: [-1, 32], lean: 0, nh: [-16, 54], ns: 'open', nb: -1, fh: [22, 50], nf: [-10, 7], na: -26, ff: [6, 10], look: 'smile', prop: gone([26, 38]) })],
    },
    // Too fast for panels: they lie along her like fins.
    special: {
      wind: [p({ hip: [-4, 26], lean: 50, head: [1, 0, -36], nh: [-22, 28], fh: [12, 30], nf: [-20, 12], na: -50, ff: [2, 7], look: 'smile', prop: gone([0, 150, 0.4]), wind: [8, 0] })],
      hit: [
        p({ hip: [0, 32], lean: 84, head: [4, 3, -68], nh: [30, 36], fh: [38, 40], ns: 'fist', fs: 'fist', nf: [-34, 32], na: -94, ff: [-28, 22], fa: -84, look: 'focus', prop: gone([4, 158, 0.35]), wind: [16, 0], smear: [{ kind: 'streak', a: [-58, 26], b: [44, 38], w: 20, back: true, ...BEEP }] }),
        p({ hip: [0, 34], lean: -72, head: [-1, 0, 30], nh: [-38, 40], fh: [-32, 48], ns: 'fist', fs: 'fist', nf: [32, 36], na: 70, ff: [28, 26], fa: 60, look: 'grit', prop: gone([150, 20, 0.35]), wind: [-16, 0], smear: [{ kind: 'streak', a: [56, 32], b: [-42, 40], w: 20, back: true, ...BEEP }] }),
        p({ hip: [0, 34], lean: 60, rot: 30, head: [3, 0, -50], nh: [-20, 44], fh: [-14, 52], ns: 'flat', fs: 'flat', nf: [-28, 14], na: -80, ff: [-20, 6], fa: -70, look: 'focus', prop: gone([10, 150, 0.35]), wind: [14, 6], smear: [{ kind: 'streak', a: [-54, 60], b: [42, 24], w: 20, back: true, ...BEEP }] }),
        p({ hip: [2, 34], lean: 24, head: [2, 0, -24], nh: [-20, 34], fh: [22, 70], fs: 'fist', nf: [-18, 10], na: -74, ff: [18, 24], fa: -20, look: 'shout', prop: gone([-10, 30, 0.8]), wind: [6, -9], smear: [{ kind: 'streak', a: [-46, 8], b: [34, 72], w: 20, back: true, ...BEEP }] }),
      ],
      rest: [{ ...GUARD, lean: -10, head: [0, 0, 6], nf: [6, 9], na: 12, ff: [14, 14], fa: 24, look: 'smile', wind: [-9, 2], prop: gone([52, 24]) }],
    },
    // Hangs on both hands behind the dish; the panels give all they have.
    beam: {
      wind: [p({ hip: [-5, 33], lean: 6, head: [0, -1, 0], nh: [4, 44], fh: [10, 46], ns: 'flat', fs: 'grip', farOver: true, nf: [-14, 10], na: -24, ff: [4, 11], look: 'grit', prop: inFar(40, 0.46, [70, 70]), wind: [0, -5] })],
      hit: [p({ hip: [-5, 28], lean: 36, head: [-1, 0, -20], nh: [18, 42], fh: [22, 46], ns: 'flat', fs: 'grip', farOver: true, nf: [-30, 18], na: -60, ff: [-16, 8], fa: -40, look: 'shout', prop: alone(31, 45, 0, 0.42, [10, 64], { front: true }), wind: [13, 1] })],
      rest: [p({ hip: [-3, 31], lean: 10, nh: [8, 42], fh: [16, 44], ns: 'flat', fs: 'grip', farOver: true, nf: [-13, 8], na: -20, ff: [4, 9], look: 'calm', prop: inFar(50, 0.5, [34, 46]) })],
    },
    // Up, once round the world, and home.
    final: {
      wind: [
        p({ hip: [-1, 22], lean: 30, head: [0, 0, -30], nh: [-18, 24], fh: [-10, 30], ns: 'flat', fs: 'flat', nf: [-10, 5], na: -20, ff: [8, 5], look: 'smile', prop: hold({ on: 'back', turn: 8, open: 0.42, rear: true, wings: [70, 70] }), wind: [0, -4] }),
        p({ hip: [0, 36], lean: 0, head: [0, 1, -30], nh: [-11, 28], fh: [8, 82], fs: 'fist', nf: [-6, 3], na: -84, ff: [3, 8], fa: -80, look: 'shout', prop: hold({ on: 'back', turn: 8, open: 0.42, rear: true, wings: [-44, -44, 0.6] }), wind: [0, -14] }),
      ],
      hit: [
        p({ hip: [0, 38], lean: 30, head: [0, 0, 20], nh: [6, 34], fh: [18, 30], fs: 'point', nf: [-12, 22], na: -40, ff: [2, 20], look: 'focus', prop: alone(18, 14, -86, 0.34, [10, 10], { front: true }), wind: [0, 2] }),
        p({ hip: [0, 38], lean: 34, head: [0, 0, 22], nh: [12, 26], fh: [22, 26], ns: 'flat', fs: 'flat', nf: [-14, 24], na: -40, ff: [0, 22], look: 'shout', prop: alone(18, 13, -90, 0.32, [14, 14], { front: true }), wind: [0, -3] }),
        p({ hip: [2, 58], lean: 0, rot: 176, head: [0, 0, -14], nh: [-8, 86], fh: [10, 98], ns: 'fist', fs: 'fist', nf: [-6, 28], na: -80, ff: [4, 32], fa: -76, look: 'shout', prop: alone(6, 110, 90, 0.34, [-60, -60, 0.6], { front: true }), wind: [0, -14] }),
      ],
      rest: [
        p({ hip: [0, 26], lean: 40, head: [0, 0, -10], nh: [-20, 44], fh: [12, 8], fs: 'fist', nf: [-14, 4], ff: [12, 4], look: 'focus', prop: alone(-20, 70, 90, 0.4, [40, 50]), wind: [0, 8] }),
        { ...GUARD, look: 'smile', nh: [-14, 60], nb: -1 },
      ],
    },
  },
};
