// Ping's blows on the ground. Skates, knees and the rim of the dish; she turns through most of them.

import type { Book } from './book';
import { AWAY, BACK, BEEP, DISH, far, free, near, p } from './poses-ping-kit';

export const PING_MOVES: Book['moves'] = {
  // Two knuckles, as on a door.
  light1: {
    wind: [p({ hip: [0, 25], lean: 6, twist: -0.3, nh: [2, 42], fh: [8, 44], fs: 'fist', nf: [-11, 0], ff: [9, 0], look: 'focus', wind: [1, 0] })],
    hit: [p({ hip: [7, 23], lean: 24, twist: -0.7, head: [1, 0, -16], nh: [-6, 36], fh: [37, 46], fs: 'fist', farOver: true, nf: [-14, 1], na: -20, ff: [15, 0], look: 'focus', wind: [5, 1], smear: [{ kind: 'streak', a: [14, 45], b: [44, 47], w: 7, ...BEEP }] })],
    rest: [p({ hip: [3, 25], lean: 14, nh: [4, 38], fh: [23, 42], nf: [-10, 0], ff: [11, 0] })],
  },
  // Shin, then ribs.
  light2: {
    wind: [p({ hip: [1, 25], lean: -2, nh: [10, 42], fh: [-4, 42], fs: 'fist', nf: [-2, 8], na: -20, ff: [4, 0], look: 'focus' })],
    hit: [
      p({ hip: [3, 23], lean: -10, head: [0, 0, 10], nh: [-10, 44], fh: [16, 44], fs: 'fist', nf: [33, 12], na: 14, ff: [2, 0], look: 'grit', wind: [2, 1], smear: [{ kind: 'arc', at: [2, 26], r: 38, from: -96, to: -22, w: 9, ...BEEP }] }),
      p({ hip: [4, 27], lean: -30, head: [1, 0, 24], nh: [-20, 38], fh: [-10, 50], ns: 'open', nf: [0, 0], ff: [38, 45], fa: 26, look: 'shout', wind: [-2, 4], smear: [{ kind: 'arc', at: [4, 26], r: 42, from: -50, to: 30, w: 10, ...BEEP }] }),
    ],
    rest: [p({ hip: [2, 26], lean: 4, nh: [2, 40], fh: [16, 42], nf: [-6, 0], ff: [16, 8], fa: 10 })],
  },
  // The rim, flat across him.
  light3: {
    wind: [p({ hip: [-2, 23], lean: 14, twist: -0.9, head: [0, 0, -6], nh: [-20, 44], ns: 'grip', fh: [16, 42], nf: [-13, 0], ff: [10, 0], look: 'grit', prop: near(200, 0.3, { rear: true }), wind: [2, 0] })],
    hit: [p({ hip: [7, 22], lean: 22, twist: 1, head: [1, 0, -14], nh: [31, 44], ns: 'grip', fh: [-10, 38], fs: 'fist', nf: [-15, 1], na: -24, ff: [16, 0], look: 'grit', prop: near(6, 0.2), wind: [6, 2], smear: [{ kind: 'arc', at: [6, 44], r: 48, from: 150, to: -4, w: 12, flat: 0.34, ...DISH }] })],
    rest: [p({ hip: [4, 24], lean: 14, twist: 0.7, nh: [20, 34], ns: 'grip', fh: [8, 42], nf: [-11, 0], ff: [12, 0], prop: near(-30, 0.5) })],
  },
  // Twice round, the dish at arm's length.
  light4: {
    wind: [p({ hip: [0, 21], lean: 26, twist: -1, head: [0, 0, -6], nh: [-22, 34], ns: 'grip', fh: [10, 32], nf: [-12, 0], ff: [10, 0], look: 'grit', prop: near(210, 0.4, { rear: true }), wind: [3, -2] })],
    hit: [
      p({ hip: [1, 28], lean: -4, twist: 0.6, head: [0, 0, 4], nh: [-24, 46], ns: 'grip', fh: [20, 48], nf: [0, 0], ff: [-14, 20], fa: -30, look: 'focus', prop: near(176, 0.24, { rear: true }), wind: [-9, 5], smear: [{ kind: 'arc', at: [2, 44], r: 48, from: 0, to: 190, w: 12, flat: 0.3, back: true, ...DISH }] }),
      p({ hip: [8, 22], lean: 26, twist: 1, head: [2, 0, -18], nh: [35, 44], ns: 'grip', fh: [-14, 48], nf: [-18, 4], na: -40, ff: [16, 0], look: 'shout', prop: near(4, 0.34), wind: [10, 3], smear: [{ kind: 'arc', at: [6, 43], r: 54, from: 178, to: -4, w: 17, flat: 0.4, ...DISH }] }),
    ],
    rest: [p({ hip: [5, 21], lean: 30, twist: 0.8, head: [0, 0, -16], nh: [26, 26], ns: 'grip', fh: [-12, 42], nf: [-14, 0], ff: [14, 0], look: 'focus', prop: near(-50, 0.5), wind: [-3, 2] }), p({ hip: [2, 25], lean: 12, nh: [12, 36], fh: [18, 42], prop: BACK })],
  },
  // The whole dish in his face.
  heavy: {
    wind: [
      p({ hip: [-4, 23], lean: -4, nh: [-6, 42], fh: [4, 44], ns: 'flat', fs: 'flat', nf: [-13, 0], ff: [8, 0], look: 'focus', prop: far(20, 0.5) }),
      p({ hip: [-8, 20], lean: -12, head: [-1, -1, 8], nh: [-12, 38], fh: [-2, 42], ns: 'flat', fs: 'flat', farOver: true, nf: [-17, 0], ff: [9, 0], fa: 20, look: 'grit', prop: far(14, 0.5), wind: [-3, -1] }),
    ],
    hit: [p({ hip: [10, 20], lean: 34, head: [1, 0, -20], nh: [35, 36], fh: [38, 46], ns: 'flat', fs: 'flat', farOver: true, nf: [-19, 2], na: -34, ff: [18, 0], look: 'shout', prop: free(46, 41, 2, 0.42, { front: true }), wind: [9, 1], smear: [{ kind: 'streak', a: [2, 56], b: [44, 58], w: 6, ...DISH }, { kind: 'streak', a: [-2, 30], b: [44, 32], w: 6, ...DISH }] })],
    rest: [p({ hip: [6, 21], lean: 24, head: [0, 0, -12], nh: [22, 34], fh: [26, 42], ns: 'flat', fs: 'flat', farOver: true, nf: [-14, 0], ff: [15, 0], look: 'focus', prop: far(10, 0.42) })],
  },
  // Back onto one hand, a skate up into his ribs; then both of them, and the nozzles go off.
  heavy2: {
    wind: [p({ hip: [-2, 15], lean: -14, twist: -0.4, head: [0, 0, 8], nh: [-22, 6], ns: 'flat', fh: [14, 30], nf: [-10, 0], ff: [12, 0], fa: 20, look: 'grit', wind: [-3, 0] })],
    hit: [
      p({ hip: [1, 21], lean: -62, head: [2, 1, 46], nh: [-26, 5], ns: 'flat', fh: [2, 46], fs: 'open', nf: [38, 46], na: 36, ff: [10, 1], look: 'grit', wind: [0, 5], smear: [{ kind: 'arc', at: [2, 22], r: 46, from: -40, to: 34, w: 12, ...BEEP }] }),
      p({ hip: [6, 28], lean: -84, head: [2, 2, 62], nh: [-22, 5], ns: 'flat', fh: [-28, 8], fs: 'flat', nf: [44, 42], na: 40, ff: [42, 54], fa: 48, look: 'shout', wind: [10, 5], smear: [{ kind: 'streak', a: [10, 34], b: [62, 42], w: 11, ...BEEP }, { kind: 'streak', a: [10, 48], b: [60, 58], w: 10, ...BEEP }] }),
    ],
    rest: [p({ hip: [2, 17], lean: 16, head: [0, 0, 0], nh: [-18, 16], ns: 'flat', fh: [20, 30], nf: [-9, 0], ff: [16, 1], fa: 18, look: 'focus', wind: [0, 5] })],
  },
  // Up on her toes, over the top, flat on his head.
  heavy3: {
    wind: [
      p({ hip: [-2, 18], lean: 26, nh: [-6, 30], fh: [6, 30], ns: 'grip', fs: 'grip', nf: [-13, 0], ff: [9, 0], look: 'grit', prop: free(0, 22, 90, 0.4, { front: true }) }),
      p({ hip: [2, 34], lean: -20, head: [-1, 0, -8], nh: [-12, 68], fh: [-4, 72], ns: 'grip', fs: 'grip', nb: -1, fb: -1, nf: [-4, 8], na: -50, ff: [8, 14], fa: -30, look: 'shout', prop: free(-16, 82, 130, 0.36), wind: [-2, 5] }),
    ],
    hit: [p({ hip: [10, 20], lean: 56, head: [2, 0, -30], nh: [34, 22], fh: [38, 26], ns: 'grip', fs: 'grip', farOver: true, nf: [-16, 6], na: -46, ff: [15, 0], look: 'shout', prop: free(46, 17, -76, 0.34, { front: true }), wind: [7, 9], smear: [{ kind: 'arc', at: [6, 34], r: 54, from: 124, to: -22, w: 20, ...DISH }] })],
    rest: [p({ hip: [7, 17], lean: 48, head: [1, -1, -22], nh: [30, 16], fh: [34, 18], ns: 'grip', fs: 'grip', nf: [-13, 0], ff: [14, 0], look: 'focus', prop: free(44, 13, -84, 0.32, { front: true }), wind: [0, 4] }), p({ hip: [2, 22], lean: 24, nh: [12, 30], fh: [22, 34], prop: near(-20, 0.5) })],
  },
  // The jets howl; she digs her toes in and can hardly hold them. Then she lets go, dish first.
  smash: {
    wind: [
      p({ hip: [-4, 20], lean: 30, head: [0, 0, -14], nh: [-10, 36], fh: [16, 36], nf: [-14, 2], na: -20, ff: [9, 0], look: 'focus', prop: free(22, 30, 180, 0.42, { rear: true, front: true }), fs: 'grip', wind: [3, 1] }),
      p({ hip: [-9, 15], lean: 48, head: [1, 0, -34], nh: [-28, 18], ns: 'flat', fh: [10, 32], fs: 'grip', farOver: true, nf: [-26, 3], na: -50, ff: [8, 0], fa: 24, look: 'grit', prop: free(20, 21, 176, 0.42, { rear: true, front: true }), wind: [10, 2] }),
    ],
    hit: [p({ hip: [12, 26], lean: 66, head: [2, 2, -46], nh: [-6, 30], ns: 'fist', fh: [40, 38], fs: 'grip', farOver: true, nf: [-22, 22], na: -80, ff: [-10, 10], fa: -60, look: 'shout', prop: free(45, 33, 176, 0.36, { rear: true, front: true }), wind: [15, 1], smear: [{ kind: 'streak', a: [-34, 48], b: [48, 58], w: 9, ...BEEP }, { kind: 'streak', a: [-38, 28], b: [50, 38], w: 12, ...DISH }, { kind: 'streak', a: [-30, 10], b: [44, 16], w: 8, ...BEEP }] })],
    rest: [
      p({ hip: [6, 19], lean: 14, head: [0, 0, -8], nh: [-18, 42], ns: 'open', fh: [24, 34], fs: 'grip', nf: [-10, 0], na: 10, ff: [22, 0], fa: 28, look: 'focus', prop: free(28, 32, 170, 0.5, { rear: true, front: true }), wind: [-9, 3] }),
      p({ hip: [2, 24], lean: 8, nh: [-8, 38], fh: [20, 36], prop: BACK, wind: [-3, 1] }),
    ],
  },
  // The dish scoops him off the floor.
  launch: {
    wind: [p({ hip: [-2, 15], lean: 40, twist: -0.6, head: [0, 0, -16], nh: [-14, 12], ns: 'grip', fh: [18, 34], nf: [-14, 0], ff: [11, 0], look: 'grit', prop: near(-60, 0.4), wind: [1, -3] })],
    hit: [p({ hip: [6, 31], lean: -14, twist: 0.8, head: [0, 1, -20], nh: [27, 64], ns: 'grip', fh: [-14, 32], fs: 'fist', nf: [-7, 1], na: -46, ff: [14, 14], fa: -10, look: 'shout', prop: near(72, 0.4), wind: [0, -9], smear: [{ kind: 'arc', at: [2, 44], r: 46, from: -84, to: 62, w: 17, ...DISH }] })],
    rest: [p({ hip: [4, 28], lean: 2, head: [0, 0, -14], nh: [14, 60], ns: 'grip', fh: [-10, 34], nf: [-8, 0], ff: [9, 0], look: 'smile', prop: near(80, 0.4), wind: [0, 4] })],
  },
  // A parcel in his arms, a pat on it, and away backwards.
  mixA: {
    wind: [p({ hip: [-2, 24], lean: 4, nh: [-10, 32], ns: 'grip', fh: [14, 40], look: 'smile', nf: [-12, 0], ff: [8, 0] })],
    hit: [
      p({ hip: [8, 22], lean: 26, twist: 0.6, head: [1, 0, -16], nh: [36, 40], ns: 'flat', fh: [30, 46], fs: 'flat', nf: [-14, 2], na: -26, ff: [17, 0], look: 'smile', wind: [5, 1], smear: [{ kind: 'streak', a: [6, 38], b: [44, 42], w: 9, ...BEEP }] }),
      p({ hip: [0, 25], lean: -14, head: [0, 0, 6], nh: [-16, 50], ns: 'open', fh: [22, 56], fs: 'open', nf: [-6, 2], na: 16, ff: [15, 3], fa: 30, look: 'smile', wind: [-8, 2] }),
    ],
    rest: [p({ hip: [-4, 22], lean: 10, head: [0, 0, 4], nh: [-3, 53], ns: 'flat', nb: -1, fh: [12, 54], fs: 'flat', fb: -1, nf: [-14, 0], ff: [6, 0], look: 'hurt', wind: [-3, 1] })],
  },
  // One after the other out of the bag.
  mixB: {
    wind: [p({ hip: [-3, 22], lean: 10, twist: -0.8, nh: [-14, 26], ns: 'grip', fh: [16, 44], nf: [-13, 0], ff: [10, 0], look: 'smile' })],
    hit: [
      p({ hip: [3, 23], lean: 18, twist: 0.8, nh: [32, 48], ns: 'open', fh: [-8, 28], nf: [-13, 1], na: -14, ff: [14, 0], look: 'shout', wind: [4, 1], smear: [{ kind: 'arc', at: [4, 42], r: 32, from: 150, to: 12, w: 8, ...BEEP }] }),
      p({ hip: [2, 22], lean: 16, twist: -0.7, nh: [-10, 28], ns: 'grip', fh: [32, 38], fs: 'open', farOver: true, nf: [-13, 0], ff: [13, 0], look: 'grit', wind: [3, 0], smear: [{ kind: 'arc', at: [4, 34], r: 32, from: -120, to: 6, w: 8, ...BEEP }] }),
      p({ hip: [3, 26], lean: 8, twist: 0.8, nh: [28, 58], ns: 'open', fh: [-6, 30], nf: [-12, 2], na: -20, ff: [12, 0], look: 'shout', wind: [4, 3], smear: [{ kind: 'arc', at: [2, 46], r: 32, from: 160, to: 24, w: 8, ...BEEP }] }),
      p({ hip: [8, 21], lean: 32, head: [1, 0, -20], nh: [36, 40], fh: [35, 48], ns: 'open', nf: [-17, 3], na: -30, ff: [17, 0], look: 'shout', wind: [8, 2], smear: [{ kind: 'streak', a: [0, 44], b: [46, 45], w: 14, ...BEEP }] }),
    ],
    rest: [p({ hip: [4, 22], lean: 20, nh: [18, 34], fh: [24, 38], ns: 'open', nf: [-12, 0], ff: [14, 0], look: 'smile' })],
  },
  // Out of her hand, round him, and she leans back as it brings him.
  mixC: {
    wind: [p({ hip: [-3, 22], lean: 8, twist: -1, nh: [-22, 38], ns: 'grip', fh: [18, 42], nf: [-14, 0], ff: [10, 0], look: 'focus', prop: near(190, 0.4, { rear: true }) })],
    hit: [
      p({ hip: [6, 23], lean: 22, twist: 1, head: [1, 0, -14], nh: [34, 46], ns: 'flat', fh: [-10, 40], nf: [-15, 2], na: -24, ff: [16, 0], look: 'focus', prop: AWAY, wind: [6, 2], smear: [{ kind: 'arc', at: [2, 42], r: 36, from: 170, to: 6, w: 9, flat: 0.5, ...DISH }] }),
      p({ hip: [-5, 21], lean: -16, twist: 0.4, head: [0, 0, 8], nh: [18, 44], ns: 'open', fh: [-14, 40], fs: 'fist', nf: [-17, 0], ff: [10, 0], fa: 24, look: 'grit', prop: AWAY, wind: [-6, 1] }),
    ],
    rest: [p({ hip: [-3, 23], lean: -4, nh: [15, 42], ns: 'grip', fh: [-8, 40], nf: [-14, 0], ff: [9, 0], fa: 10, look: 'smile', prop: near(20, 0.5) })],
  },
  // Here, there, here again.
  mixD: {
    wind: [p({ hip: [0, 27], lean: 0, nh: [6, 46], fh: [12, 48], ns: 'open', nf: [-3, 1], na: -30, ff: [3, 1], fa: -30, look: 'smile', wind: [0, 3] })],
    hit: [
      p({ hip: [2, 22], lean: 20, twist: 0.8, nh: [34, 36], fh: [2, 42], nf: [-13, 0], ff: [13, 0], look: 'focus', wind: [-9, 1], smear: [{ kind: 'streak', a: [4, 36], b: [42, 36], w: 8, ...BEEP }] }),
      p({ hip: [0, 27], lean: -22, head: [0, 0, 18], nh: [-18, 42], ns: 'open', fh: [6, 50], nf: [34, 34], na: 24, ff: [-2, 0], look: 'grit', wind: [9, 2], smear: [{ kind: 'arc', at: [0, 26], r: 38, from: -60, to: 14, w: 9, ...BEEP }] }),
      p({ hip: [2, 29], lean: 10, twist: -0.8, nh: [-8, 40], fh: [24, 56], fs: 'fist', farOver: true, nf: [-6, 2], na: -30, ff: [15, 22], fa: 6, look: 'focus', wind: [-8, 4], smear: [{ kind: 'arc', at: [4, 38], r: 30, from: -80, to: 40, w: 9, ...BEEP }] }),
      p({ hip: [8, 22], lean: 30, twist: 1, head: [2, 0, -20], nh: [36, 48], ns: 'grip', fh: [-14, 44], nf: [-18, 4], na: -40, ff: [16, 0], look: 'shout', prop: near(12, 0.36), wind: [10, 3], smear: [{ kind: 'arc', at: [6, 40], r: 50, from: -110, to: 16, w: 16, ...DISH }] }),
    ],
    rest: [p({ hip: [4, 23], lean: 16, nh: [22, 40], ns: 'grip', fh: [-8, 38], nf: [-13, 0], ff: [13, 0], look: 'smile', prop: near(30, 0.5) })],
  },
  // Down on one hip, both skates ahead.
  sweep: {
    wind: [p({ hip: [-4, 17], lean: 10, nh: [-18, 24], fh: [14, 32], ns: 'open', nf: [-10, 0], ff: [10, 0], look: 'focus', wind: [2, 0] })],
    hit: [p({ hip: [-4, 9], lean: -34, head: [2, 0, 26], nh: [-26, 8], ns: 'flat', fh: [6, 38], nf: [32, 4], na: 34, ff: [26, 12], fa: 30, look: 'grit', prop: BACK, wind: [9, 4], smear: [{ kind: 'streak', a: [-10, 5], b: [44, 7], w: 9, ...BEEP }] })],
    rest: [p({ hip: [-2, 13], lean: 6, nh: [-20, 8], ns: 'flat', fh: [14, 30], nf: [-8, 0], ff: [18, 0], fa: 16, look: 'focus', prop: BACK })],
  },
  // Knee first, jets on.
  lunge: {
    wind: [p({ hip: [-2, 18], lean: 36, head: [0, 0, -22], nh: [-18, 28], fh: [12, 34], nf: [-16, 2], na: -30, ff: [8, 0], look: 'grit', wind: [5, 1] })],
    hit: [p({ hip: [8, 30], lean: -8, head: [1, 0, 0], nh: [-20, 34], fh: [18, 52], fs: 'fist', nf: [-16, 7], na: -60, ff: [20, 14], fa: -40, look: 'shout', wind: [12, 1], smear: [{ kind: 'streak', a: [-20, 38], b: [40, 38], w: 13, ...BEEP }] })],
    rest: [p({ hip: [4, 22], lean: 20, nh: [-12, 38], fh: [20, 40], ns: 'open', nf: [-12, 0], ff: [16, 0], fa: 20, look: 'focus', wind: [-4, 1] })],
  },
  // On her stomach on the dish, down the street.
  ram: {
    wind: [p({ hip: [-4, 26], lean: 40, head: [0, 0, -20], nh: [6, 30], fh: [14, 32], ns: 'grip', fs: 'grip', nf: [-18, 4], na: -40, ff: [6, 0], look: 'smile', prop: free(12, 18, 60, 0.4, { front: true }), wind: [4, 3] })],
    hit: [
      p({ hip: [-6, 17], lean: 86, head: [4, 3, -72], nh: [20, 12], fh: [26, 14], ns: 'grip', fs: 'grip', nf: [-34, 24], na: -100, ff: [-30, 14], fa: -84, look: 'smile', prop: free(6, 7, 92, 0.3), wind: [15, 2], smear: [{ kind: 'streak', a: [-40, 8], b: [34, 10], w: 9, back: true, ...DISH }] }),
      p({ hip: [-5, 18], lean: 84, head: [4, 3, -70], nh: [21, 13], fh: [27, 15], ns: 'grip', fs: 'grip', nf: [-32, 30], na: -110, ff: [-32, 18], fa: -92, look: 'shout', prop: free(7, 7, 84, 0.32), wind: [16, 4], smear: [{ kind: 'streak', a: [-40, 6], b: [36, 8], w: 9, back: true, ...DISH }] }),
      p({ hip: [8, 30], lean: 20, rot: 0, head: [1, 0, -20], nh: [-22, 46], fh: [14, 58], ns: 'open', nf: [38, 34], na: 20, ff: [34, 22], fa: 12, look: 'shout', prop: free(-8, 6, 100, 0.3), wind: [9, 5], smear: [{ kind: 'streak', a: [-4, 24], b: [50, 32], w: 15, ...BEEP }] }),
    ],
    rest: [p({ hip: [2, 18], lean: 26, nh: [-20, 34], fh: [20, 30], ns: 'open', nf: [-10, 0], ff: [16, 0], fa: 16, look: 'focus', prop: free(-20, 20, 60, 0.5), wind: [-5, 3] })],
  },
};
