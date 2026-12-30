// Baud's blows on the ground. The body turns first, the arm follows, the cable comes after, and the receiver last of all.

import type { Book } from './book';
import { DEEP, f, n, p, TONE } from './poses-baud-kit';

export const BAUD_MOVES: Book['moves'] = {
  // Straight out from the shoulder, like a fencer.
  light1: {
    wind: [n([[-20, 30], [-27, 22]], { hip: [-3, 28], lean: -3, twist: -0.7, nh: [-15, 42], fh: [16, 44], look: 'focus' }, -80)],
    hit: [n([[42, 48], [51, 48]], { chin: true, hip: [3, 27], lean: 9, twist: 1, nh: [28, 45], nf: [-13, 1], na: -20, ff: [13, 0], head: [-2, 0, 0], look: 'focus', wind: [3, 0], smear: [{ kind: 'streak', a: [-12, 47], b: [58, 49], w: 12, ...TONE }] }, 0)],
    rest: [n([[30, 34], [38, 30]], { hip: [0, 28], lean: 5, twist: 0.5, nh: [18, 44], nf: [-10, 0], ff: [11, 0] }, -40)],
  },
  // From across her body, low.
  light2: {
    wind: [n([[2, 70], [-12, 72], [-22, 62]], { hip: [-3, 27], lean: 2, twist: 0.7, nh: [14, 58], ns: 'grip', look: 'focus' }, -120)],
    hit: [n([[40, 27], [53, 32]], { hip: [4, 25], lean: 18, twist: -0.4, nh: [24, 34], head: [-1, 0, -4], nf: [-15, 1], na: -20, ff: [15, 0], look: 'grit', wind: [4, 1], smear: [{ kind: 'arc', at: [4, 44], r: 64, from: 118, to: -12, w: 12, flat: 0.62, ...TONE }] }, 14)],
    rest: [n([[14, 20], [4, 12]], { hip: [1, 26], lean: 14, nh: [12, 28], nf: [-12, 0], ff: [13, 0] }, 200)],
  },
  // The other hand, down over the shoulder.
  light3: {
    wind: [f([[-20, 84], [-34, 74]], { hip: [-5, 27], lean: -10, twist: -0.4, fh: [-4, 74], fs: 'grip', nf: [-13, 0], ff: [10, 3], fa: 16, look: 'grit' }, -110)],
    hit: [f([[46, 49], [57, 41]], { hip: [5, 25], lean: 18, twist: -0.8, fh: [32, 46], fs: 'grip', head: [-2, 1, -4], nf: [-17, 2], na: -34, ff: [17, 0], look: 'shout', wind: [5, 1], smear: [{ kind: 'arc', at: [4, 44], r: 70, from: 132, to: 0, w: 14, flat: 0.8, ...TONE }] }, -34)],
    rest: [f([[36, 22], [42, 12]], { hip: [2, 25], lean: 18, twist: -0.3, fh: [24, 36], nf: [-13, 0], ff: [15, 0] }, -60)],
  },
  // Turns right round on her heel; the coat stands out, the cable is as long as it gets.
  light4: {
    wind: [
      n([[-4, 38], [-22, 40], [-34, 34]], { hip: [-3, 26], lean: 8, twist: 1, nh: [15, 40], nf: [-6, 0], ff: [8, 0], look: 'focus', wind: [-3, 1] }, 190),
      n([[-34, 50], [-46, 58]], { hip: [-2, 27], lean: -4, twist: -1, nh: [-20, 44], fh: [16, 40], nf: [-10, 2], na: -30, ff: [8, 0], look: 'grit', wind: [-8, 3] }, 150),
    ],
    hit: [n([[54, 46], [67, 45]], { chin: true, hip: [8, 23], lean: 24, twist: 1, nh: [39, 42], head: [-3, 2, -8], nf: [-20, 2], na: -40, ff: [21, 0], look: 'shout', wind: [12, 4], smear: [{ kind: 'arc', at: [2, 44], r: 82, from: -178, to: 4, w: 20, flat: 0.34, back: true, ...DEEP }, { kind: 'streak', a: [6, 44], b: [68, 46], w: 10, ...TONE }] }, -2)],
    rest: [n([[44, 24], [56, 14]], { hip: [5, 24], lean: 20, twist: 0.5, nh: [27, 36], nf: [-16, 0], na: -14, ff: [18, 0], wind: [4, 2] }, -10), n([[22, 24], [28, 14]], { hip: [1, 27], lean: 8, nh: [14, 36], nf: [-10, 0], ff: [11, 0] }, -80)],
  },
  // Up on her toes for it, and down like a hammer on a bell.
  heavy: {
    wind: [
      n([[-28, 68], [-38, 54]], { hip: [-5, 28], lean: -8, twist: -1, nh: [-18, 60], fh: [16, 46], ff: [10, 0], look: 'grit' }, -100),
      n([[-20, 98], [-38, 92], [-50, 76]], { hip: [-6, 30], lean: -14, twist: -0.8, nh: [-10, 80], fh: [18, 52], fs: 'open', nf: [-12, 0], ff: [10, 6], fa: 22, look: 'grit', head: [0, 0, 4], wind: [0, -1] }, -120),
    ],
    hit: [n([[51, 36], [62, 26]], { hip: [10, 23], lean: 26, twist: 1, chin: true, nh: [37, 40], head: [-3, 1, -4], nf: [-18, 2], na: -40, ff: [22, 0], look: 'shout', wind: [8, 3], smear: [{ kind: 'arc', at: [4, 36], r: 74, from: 142, to: -16, w: 18, ...TONE }] }, -50)],
    rest: [n([[48, 12], [58, 5]], { hip: [8, 20], lean: 34, twist: 0.7, nh: [30, 26], nf: [-16, 0], na: -20, ff: [20, 0], look: 'grit', wind: [2, 3] }, 0), n([[26, 22], [32, 12]], { hip: [2, 26], lean: 14, nh: [17, 34], nf: [-12, 0], ff: [14, 0] }, -80)],
  },
  // A lasso: over her head, then lower on the way back round.
  heavy2: {
    wind: [
      n([[4, 104], [-24, 100], [-36, 88]], { hip: [-2, 28], lean: -4, twist: 0.2, nh: [8, 84], ns: 'grip', fh: [16, 40], look: 'focus', wind: [1, 1] }, -150),
      n([[26, 102], [-2, 108], [-30, 98]], { hip: [-2, 28], lean: -6, twist: -0.4, nh: [6, 86], ns: 'grip', fh: [18, 44], look: 'grit', wind: [2, 1] }, -140),
    ],
    hit: [
      n([[40, 82], [58, 66]], { hip: [2, 28], lean: 4, twist: 0.3, nh: [18, 78], ns: 'grip', fh: [-14, 40], nf: [-12, 0], ff: [12, 0], look: 'shout', wind: [5, 1], smear: [{ kind: 'arc', at: [0, 78], r: 78, from: 190, to: -8, w: 13, flat: 0.3, back: true, ...TONE }] }, -30),
      n([[46, 28], [60, 34]], { hip: [7, 23], lean: 24, twist: -0.6, nh: [28, 32], fh: [-6, 58], fs: 'open', nf: [-18, 1], na: -26, ff: [19, 0], head: [-1, 0, -6], look: 'shout', wind: [9, 3], smear: [{ kind: 'arc', at: [0, 42], r: 80, from: -196, to: -8, w: 18, flat: 0.32, back: true, ...DEEP }] }, 12),
    ],
    rest: [n([[24, 16], [10, 8]], { hip: [4, 24], lean: 18, twist: -0.4, nh: [20, 28], nf: [-14, 0], ff: [16, 0], look: 'focus' }, 180)],
  },
  // Both hands. She swings the line from the far end of the exchange.
  heavy3: {
    wind: [
      n([[-28, 24], [-46, 10]], { hip: [-6, 22], lean: -2, twist: -1, nh: [-16, 32], ns: 'grip', fh: [-10, 28], fs: 'grip', nf: [-15, 0], ff: [10, 0], look: 'grit' }, -170),
      n([[-26, 96], [-46, 78]], { hip: [-6, 31], lean: -22, twist: -0.4, nh: [-10, 82], ns: 'grip', fh: [2, 80], fs: 'grip', nf: [-10, 2], na: -40, ff: [12, 10], fa: 30, look: 'grit', head: [0, 0, 4], wind: [-3, -3] }, -120),
    ],
    hit: [n([[52, 28], [66, 12]], { hip: [13, 18], lean: 44, twist: 0.5, nh: [40, 30], ns: 'grip', fh: [36, 24], fs: 'grip', chin: true, head: [-4, 2, -12], nf: [-20, 3], na: -50, ff: [25, 0], look: 'shout', wind: [12, 8], smear: [{ kind: 'arc', at: [2, 34], r: 82, from: 152, to: -22, w: 24, ...DEEP }] }, -44)],
    rest: [n([[48, 6], [62, 4]], { hip: [11, 16], lean: 46, twist: 0.4, nh: [32, 16], ns: 'grip', fh: [28, 14], fs: 'grip', nf: [-17, 0], na: -26, ff: [22, 0], look: 'grit', head: [0, 0, -4], wind: [3, 3] }, 0), n([[24, 18], [32, 8]], { hip: [3, 24], lean: 20, nh: [18, 30], nf: [-13, 0], ff: [15, 0] }, -70)],
  },
  // Round, and round, and round again. She doesn't even look up until it is time.
  smash: {
    wind: [
      n([[2, 104], [-22, 102], [-34, 94]], { hip: [-2, 27], lean: -2, nh: [10, 84], ns: 'grip', fh: [-9, 34], look: 'calm', wind: [1, 0] }, -160),
      n([[-10, 104], [-24, 92], [-8, 84], [18, 88]], { hip: [-2, 26], lean: -2, nh: [4, 86], ns: 'grip', fh: [-9, 34], look: 'calm', wind: [-2, 2] }, 10),
      n([[26, 104], [40, 94], [24, 84], [-6, 90]], { hip: [-3, 25], lean: -4, nh: [10, 86], ns: 'grip', fh: [-9, 34], nf: [-13, 0], ff: [9, 0], look: 'focus', wind: [3, 3] }, 170),
      n([[-12, 106], [-26, 94], [-4, 84], [24, 90]], { hip: [-4, 24], lean: -6, nh: [2, 86], ns: 'grip', fh: [14, 40], nf: [-15, 0], ff: [10, 0], look: 'focus', wind: [-4, 4] }, 20),
      n([[28, 106], [44, 94], [24, 84], [-10, 90]], { hip: [-6, 23], lean: -8, twist: -0.4, nh: [8, 84], ns: 'grip', fh: [16, 44], nf: [-17, 0], ff: [11, 0], look: 'grit', wind: [5, 5] }, 165),
      n([[-26, 98], [-48, 88], [-60, 66]], { hip: [-9, 24], lean: -26, twist: -1, nh: [-14, 78], ns: 'grip', fh: [18, 56], fs: 'open', nf: [-17, 0], ff: [14, 8], fa: 30, look: 'grit', head: [1, 0, 8], wind: [-6, -2] }, -100),
    ],
    hit: [n([[57, 26], [68, 18]], { chin: true, hip: [16, 15], lean: 48, twist: 1, nh: [46, 28], fh: [-12, 46], fs: 'open', head: [-5, 2, -14], nf: [-24, 4], na: -56, ff: [30, 0], look: 'shout', wind: [15, 10], smear: [{ kind: 'arc', at: [6, 32], r: 79, from: 170, to: -20, w: 32, ...DEEP }, { kind: 'arc', at: [6, 34], r: 56, from: 150, to: -4, w: 10, ...TONE }] }, -46)],
    rest: [n([[52, 5], [66, 4]], { hip: [14, 14], lean: 48, twist: 0.8, nh: [36, 16], fh: [-10, 40], nf: [-20, 0], na: -30, ff: [27, 0], look: 'grit', wind: [4, 4] }, 0), n([[36, 10], [44, 5]], { hip: [6, 20], lean: 26, nh: [22, 24], nf: [-15, 0], ff: [18, 0], look: 'calm' }, 0)],
  },
  // Pick up: out of the floor and over her head.
  launch: {
    wind: [n([[-22, 6], [-38, 4]], { hip: [-3, 17], lean: 28, twist: -0.6, nh: [-13, 16], fh: [16, 34], nf: [-14, 0], ff: [11, 0], look: 'focus', head: [0, 0, -4] }, 180)],
    hit: [n([[36, 80], [38, 92]], { hip: [5, 33], lean: -10, twist: 0.8, nh: [26, 72], fh: [-14, 32], nf: [-8, 3], na: -50, ff: [9, 1], fa: -14, head: [-2, 0, -22], look: 'shout', wind: [2, -8], smear: [{ kind: 'arc', at: [-2, 48], r: 62, from: -58, to: 54, w: 18, ...TONE }] }, 84)],
    rest: [n([[18, 90], [2, 88]], { hip: [2, 30], lean: -4, twist: 0.4, nh: [16, 72], nf: [-9, 0], na: -10, ff: [9, 0], look: 'calm', head: [0, 0, -10] }, 200)],
  },
  // Engaged. The receiver in her hand like a door knocker: high, low, high, and shut.
  mixA: {
    wind: [n([[-8, 48], [-6, 52]], { hip: [-3, 27], lean: 0, twist: -0.8, nh: [-10, 56], ns: 'grip', look: 'grit' }, 60)],
    hit: [
      n([[37, 53]], { chin: true, hip: [4, 26], lean: 12, twist: 1, nh: [33, 52], ns: 'grip', head: [-4, 0, 0], nf: [-14, 1], na: -20, ff: [14, 0], look: 'focus', wind: [3, 0], smear: [{ kind: 'streak', a: [0, 52], b: [46, 53], w: 9, ...TONE }] }, 0),
      n([[33, 35]], { hip: [5, 23], lean: 22, twist: 0.7, nh: [29, 36], ns: 'grip', nf: [-16, 1], na: -20, ff: [16, 0], look: 'grit', wind: [4, 1], smear: [{ kind: 'arc', at: [10, 48], r: 34, from: 70, to: -34, w: 10, ...TONE }] }, -8),
      f([[35, 60]], { hip: [6, 26], lean: 14, twist: -0.8, fh: [31, 58], fs: 'grip', nearUnder: false, nh: [-12, 40], nf: [-15, 0], ff: [16, 0], look: 'focus', wind: [4, 1], smear: [{ kind: 'streak', a: [2, 52], b: [46, 60], w: 9, ...TONE }] }, 6),
      n([[45, 40]], { chin: true, hip: [11, 23], lean: 24, twist: 1, nh: [41, 40], ns: 'grip', fh: [35, 32], fs: 'open', farOver: false, head: [-3, 1, -6], nf: [-19, 2], na: -40, ff: [23, 0], look: 'shout', wind: [9, 3], smear: [{ kind: 'streak', a: [-16, 40], b: [52, 40], w: 24, ...DEEP }] }, -4),
    ],
    rest: [n([[30, 26], [36, 18]], { hip: [5, 25], lean: 14, twist: 0.4, nh: [22, 36], nf: [-14, 0], ff: [17, 0], look: 'calm' }, -70)],
  },
  // Long distance: cast like a fishing line. What flies on is drawn in fx-baud-lines.ts.
  mixB: {
    wind: [
      n([[-30, 78], [-46, 64]], { hip: [-6, 28], lean: -16, twist: -1, nh: [-16, 70], fh: [20, 56], fs: 'point', ff: [11, 2], fa: 14, nf: [-13, 0], look: 'focus' }, -100),
      n([[-28, 88], [-50, 86], [-64, 72]], { hip: [-8, 27], lean: -24, twist: -1, nh: [-18, 74], fh: [20, 58], fs: 'point', ff: [12, 8], fa: 30, nf: [-14, 0], look: 'grit', head: [2, 0, 10], wind: [-2, -1] }, -120),
    ],
    hit: [n(null, { chin: true, hip: [9, 25], lean: 20, twist: 1, nh: [36, 46], ns: 'point', fh: [-18, 50], fs: 'open', head: [-3, 1, -4], nf: [-18, 3], na: -46, ff: [22, 0], look: 'shout', wind: [10, 2], smear: [{ kind: 'arc', at: [2, 44], r: 52, from: 150, to: 8, w: 13, ...DEEP }] })],
    rest: [n([[44, 44], [54, 30], [44, 18]], { hip: [2, 27], lean: 0, twist: -0.3, nh: [20, 48], ns: 'grip', nf: [-11, 0], ff: [12, 0], look: 'calm' }, 200), n([[16, 26], [22, 16]], { hip: [-2, 28], lean: -4, twist: -0.6, nh: [2, 40], ns: 'grip' }, -90)],
  },
  // Redial: the line goes round him, and she reels it in, hand over hand.
  mixC: {
    wind: [n([[-22, 58], [-34, 50]], { hip: [-4, 27], lean: -8, twist: -0.8, nh: [-15, 56], fh: [18, 46], look: 'focus' }, -120)],
    hit: [n([[46, 52], [66, 60], [78, 48], [64, 36], [52, 44], [62, 53]], { chin: true, hip: [4, 26], lean: 10, twist: 0.9, nh: [30, 44], ns: 'open', nf: [-13, 0], ff: [14, 0], head: [-2, 0, 0], look: 'focus', wind: [3, 0], smear: [{ kind: 'arc', at: [60, 47], r: 22, from: 210, to: -80, w: 7, flat: 0.7, ...TONE }] }, -30)],
    rest: [
      n([[14, 44], [40, 45], [48, 40]], { hip: [-9, 24], lean: -20, twist: -0.8, nh: [-13, 42], ns: 'grip', fh: [18, 46], fs: 'grip', ff: [13, 2], fa: 24, nf: [-15, 0], look: 'grit', wind: [-5, 1] }, -20),
      n([[4, 32], [28, 40], [34, 32]], { hip: [-5, 26], lean: -10, twist: -0.4, nh: [-8, 36], ns: 'grip', fh: [22, 40], fs: 'grip', nf: [-13, 0], ff: [10, 0], look: 'calm' }, -70),
    ],
  },
  // Call waiting: she bends down, puts it at his feet, and straightens up.
  mixD: {
    wind: [n([[14, 62], [20, 56]], { hip: [-2, 27], lean: 4, nh: [10, 66], ns: 'grip', fh: [-8, 34], look: 'calm', head: [0, 0, 6] }, -60)],
    hit: [n([[42, 9], [47, 6]], { hip: [2, 16], lean: 50, twist: 0.8, nh: [34, 18], ns: 'open', fh: [-14, 30], fs: 'open', head: [1, 1, -8], nf: [-16, 1], na: -30, ff: [15, 0], look: 'calm', wind: [3, -2], smear: [{ kind: 'arc', at: [8, 34], r: 46, from: 62, to: -38, w: 13, ...TONE }] }, 0)],
    rest: [p({ hip: [-3, 27], lean: -6, nh: [-7, 61], ns: 'flat', nearUnder: false, look: 'smile', head: [0, 0, -4], nf: [-10, 0], ff: [8, 0] })],
  },
  // Flat over the floor.
  sweep: {
    wind: [n([[-26, 14], [-42, 8]], { hip: [-4, 16], lean: 22, twist: -1, nh: [-18, 24], fh: [18, 30], nf: [-14, 0], ff: [12, 0], look: 'focus' }, 180)],
    hit: [n([[40, 5], [59, 4]], { hip: [2, 13], lean: 36, twist: 0.9, nh: [24, 10], fh: [-16, 34], fs: 'open', head: [0, 1, -10], nf: [-17, 2], na: -40, ff: [17, 0], look: 'grit', wind: [4, -1], smear: [{ kind: 'arc', at: [2, 10], r: 78, from: -200, to: -4, w: 13, flat: 0.14, back: true, ...TONE }] }, 0)],
    rest: [n([[14, 4], [-6, 3], [-20, 5]], { hip: [-1, 17], lean: 24, twist: -0.2, nh: [16, 16], nf: [-13, 0], ff: [14, 0], look: 'calm' }, 170)],
  },
  // An open hand in the face, and the cable behind her like a scarf.
  lunge: {
    wind: [f(null, { hip: [0, 25], lean: 14, twist: 0.6, fh: [2, 48], fs: 'open', nh: [-12, 36], nf: [-14, 0], na: -14, ff: [13, 0], look: 'focus', wind: [6, 1] })],
    hit: [n([[-28, 44], [-46, 50], [-56, 44]], { farOver: true, hip: [6, 24], lean: 28, twist: -0.8, fh: [45, 42], fs: 'open', nh: [-15, 38], ns: 'grip', head: [-2, 1, -10], nf: [-24, 5], na: -52, ff: [16, 0], look: 'shout', wind: [13, 4], smear: [{ kind: 'streak', a: [-40, 44], b: [49, 43], w: 16, ...TONE }] }, 190)],
    rest: [f([[30, 30], [36, 20]], { hip: [4, 25], lean: 16, twist: -0.3, fh: [23, 42], nf: [-14, 0], ff: [16, 0], wind: [4, 2] }, -80)],
  },
  // Right of way: shoulder first, with the whole coat.
  ram: {
    wind: [n([[-20, 24], [-28, 14]], { hip: [-6, 23], lean: -6, twist: -0.6, nh: [-14, 36], fh: [8, 40], nf: [-17, 0], ff: [10, 5], fa: 22, look: 'grit', wind: [-2, 2] }, -80)],
    hit: [n([[-26, 34], [-48, 40], [-60, 30]], { hip: [13, 22], lean: 42, twist: 1, nh: [6, 34], ns: 'fist', nb: -1, fh: [2, 28], head: [-5, -1, -8], nf: [-26, 6], na: -58, ff: [20, 0], look: 'grit', wind: [16, 7], smear: [{ kind: 'streak', a: [-54, 40], b: [32, 44], w: 34, back: true, ...DEEP }] }, 200)],
    rest: [p({ hip: [6, 25], lean: 16, twist: 0.4, nh: [-8, 32], nf: [-15, 0], na: -10, ff: [18, 0], wind: [6, 3], look: 'focus' })],
  },
};
