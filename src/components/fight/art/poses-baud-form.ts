// Baud in Broadband. She has let go of the floor: a hand's breadth above it, coat open, patch cords swinging, and the whip in
// her hand is a braid of glass that never quite lies still.

import { lay } from './baud-cable';
import type { Book } from './book';
import type { Pose, V } from './pose';
import { DEEP, EMPTY, G, TONE } from './poses-baud-kit';

type Path = readonly V[];
/** The whip in her far hand, or in her near one. */
const far = (path: Path, end?: number) => lay({ near: false, path, end });
const near = (path: Path, end?: number) => lay({ near: true, path, end });

const B: Pose = {
  ...G, hip: [-1, 33], lean: -2, twist: 0, head: [0, 0, -2], nh: [-16, 38], fh: [22, 40], ns: 'open', fs: 'grip', nf: [-6, 4], ff: [3, 5], na: -34, fa: -26, look: 'calm', nearUnder: false,
  // Once round her ankles, and up again behind her.
  prop: far([[34, 28], [28, 11], [4, 4], [-22, 8], [-34, 22]], 100), wind: [1, 1],
};
const p = (d: Partial<Pose>): Pose => ({ ...B, ...d });
const n = (path: Path, d: Partial<Pose>, end?: number): Pose => p({ ns: 'grip', fs: 'open', prop: near(path, end), ...d });
const f = (path: Path, d: Partial<Pose>, end?: number): Pose => p({ farOver: true, prop: far(path, end), ...d });

export const BAUD_FORM: Book['form'] = {
  guard: B,
  idle: [B, p({ hip: [-1, 34.4], nh: [-17, 40], fh: [23, 42], nf: [-6, 5.4], ff: [3, 6.4], wind: [2, 2.4], prop: far([[36, 31], [31, 13], [6, 5], [-22, 7], [-36, 19]], 112) })],
  walk: [
    p({ hip: [2, 33], lean: 10, nf: [-12, 6], na: -44, ff: [-4, 5], fa: -36, nh: [-17, 38], fh: [22, 42], wind: [5, 2], prop: far([[24, 26], [6, 14], [-20, 12], [-42, 20]], 150) }),
    p({ hip: [2, 34], lean: 11, nf: [-13, 8], na: -46, ff: [-5, 6], fa: -36, nh: [-18, 40], fh: [22, 44], wind: [7, 3], prop: far([[26, 28], [8, 14], [-20, 15], [-44, 14]], 176) }),
  ],
  back: [
    p({ hip: [-3, 33], lean: -10, nf: [2, 5], na: -20, ff: [10, 6], fa: -14, nh: [-16, 42], fh: [18, 48], wind: [-4, 1], prop: far([[32, 44], [44, 32], [52, 18]], -50) }),
    p({ hip: [-3, 34], lean: -11, nf: [4, 6], na: -20, ff: [12, 8], fa: -14, nh: [-16, 44], fh: [18, 50], wind: [-5, 2], prop: far([[34, 48], [46, 38], [55, 25]], -40) }),
  ],
  crouch: p({ hip: [-1, 24], lean: 16, nh: [-18, 24], fh: [20, 22], nf: [-9, 0], na: -20, ff: [7, 0], fa: -10, look: 'focus', wind: [0, -3], prop: far([[30, 12], [18, 4], [-8, 3], [-26, 6]], 170) }),
  jump: [
    p({ hip: [0, 34], lean: 0, nh: [-22, 30], fh: [20, 28], nf: [-3, 3], na: -60, ff: [3, 7], fa: -54, look: 'focus', wind: [0, -6], prop: far([[27, 20], [24, 11]], -100) }),
    p({ hip: [0, 34], lean: 4, nh: [-22, 50], fh: [24, 52], nf: [-8, 12], na: -40, ff: [4, 14], fa: -30, wind: [2, 3], prop: far([[36, 46], [38, 28], [24, 14], [4, 6]], 190) }),
    p({ hip: [0, 34], lean: -2, nh: [-22, 62], fh: [23, 64], nf: [-5, 5], na: -44, ff: [4, 6], fa: -40, wind: [3, 10], prop: far([[30, 78], [22, 92]], 116) }),
  ],
  land: p({ hip: [-1, 26], lean: 10, nh: [-20, 30], fh: [22, 30], nf: [-8, 1], na: -20, ff: [7, 1], fa: -20, look: 'focus', wind: [0, 7], prop: far([[34, 24], [40, 8], [24, 3]], 180) }),
  dash: [
    p({ hip: [3, 31], lean: 24, nh: [-16, 34], fh: [4, 34], nf: [-16, 8], na: -54, ff: [-8, 5], fa: -48, look: 'focus', wind: [8, 2], prop: far([[-14, 24], [-38, 26]], 180) }),
    p({ hip: [6, 30], lean: 44, head: [1, 2, -24], nh: [-20, 38], ns: 'flat', fh: [-8, 30], nf: [-28, 14], na: -64, ff: [-20, 8], fa: -60, look: 'focus', wind: [15, 4], prop: far([[-26, 24], [-46, 30], [-62, 24]], 186) }),
    p({ hip: [3, 33], lean: 14, nh: [-17, 38], fh: [21, 42], nf: [-11, 6], na: -44, ff: [-3, 5], fa: -36, wind: [7, 3], prop: far([[26, 26], [8, 13], [-16, 14], [-36, 22]], 160) }),
  ],
  backdash: [
    p({ hip: [-5, 32], lean: -14, nh: [-10, 44], fh: [17, 52], nf: [4, 5], na: -10, ff: [13, 8], fa: 0, wind: [-6, 1], look: 'focus', prop: far([[32, 50], [48, 44]], -10) }),
    p({ hip: [-7, 32], lean: -24, nh: [2, 46], fh: [16, 56], nf: [12, 11], na: 0, ff: [20, 15], fa: 10, head: [0, 0, 14], wind: [-12, 3], look: 'focus', prop: far([[34, 60], [52, 54], [64, 58]], 10) }),
    p({ hip: [-4, 32], lean: -6, nh: [-14, 40], fh: [20, 45], wind: [-4, 3], prop: far([[34, 42], [44, 30], [44, 18]], -80) }),
  ],
  // The braid, taut between both hands.
  block: p({ hip: [-5, 31], lean: -6, nh: [12, 32], ns: 'grip', fh: [18, 66], nf: [-12, 1], na: -10, ff: [7, 2], fa: -4, look: 'focus', head: [-2, 0, 4], prop: far([[17, 50], [13, 34], [12, 22]], -84) }),
  charge: [
    p({ hip: [-1, 34], lean: -6, nh: [-20, 26], fh: [21, 28], nf: [-5, 5], na: -44, ff: [3, 6], fa: -40, head: [0, 0, -14], look: 'down', wind: [2, -5], prop: far([[34, 16], [22, 4], [-10, 3], [-34, 10], [-38, 26]], 90) }),
    p({ hip: [-1, 35], lean: -7, nh: [-21, 25], fh: [22, 27], nf: [-5, 6], na: -44, ff: [3, 7], fa: -40, head: [0, 0, -16], look: 'down', wind: [3, -8], prop: far([[37, 20], [28, 6], [-8, 2], [-36, 6], [-42, 22]], 100) }),
  ],
  win: [
    p({ hip: [-1, 34], lean: -4, nh: [-16, 40], fh: [20, 58], nf: [-6, 5], ff: [4, 8], look: 'smile', head: [-1, 0, -4], prop: far([[30, 66], [38, 52], [28, 40]], 200) }),
    p({ hip: [-1, 35.5], lean: -4, nh: [-17, 42], fh: [21, 61], nf: [-6, 6], ff: [4, 10], look: 'smile', head: [-1, 0, 0], prop: far([[33, 68], [42, 55], [34, 41]], 210) }),
  ],
  fly: {
    hover: [
      p({ hip: [0, 34], nh: [-20, 44], fh: [23, 48], nf: [-5, 5], na: -46, ff: [2, 8], fa: -40, wind: [2, 5], prop: far([[38, 36], [34, 14], [8, 2], [-22, 4], [-38, 18]], 104) }),
      p({ hip: [0, 32.6], nh: [-21, 40], fh: [24, 44], nf: [-5, 4], na: -46, ff: [2, 7], fa: -40, wind: [3, 8], prop: far([[40, 34], [37, 13], [10, 0], [-22, 0], [-40, 13]], 112) }),
    ],
    ahead: p({ hip: [-2, 38], lean: 58, head: [1, 4, -40], nh: [-18, 42], ns: 'flat', fh: [30, 52], nf: [-32, 24], na: -70, ff: [-26, 32], fa: -70, look: 'focus', wind: [14, 2], prop: far([[42, 54], [50, 56]], 4) }),
    back: p({ hip: [-2, 32], lean: -20, head: [0, 0, 14], nh: [-8, 42], fh: [18, 54], nf: [12, 12], na: 0, ff: [20, 18], fa: 6, look: 'calm', wind: [-10, 3], prop: far([[34, 52], [50, 42], [60, 44]], 14) }),
    up: p({ hip: [0, 34], lean: 0, head: [0, 0, -20], nh: [-13, 30], ns: 'flat', fh: [15, 76], nf: [-3, 2], na: -66, ff: [2, 5], fa: -64, look: 'focus', wind: [0, -9], prop: far([[18, 86], [18, 94]], 90) }),
    down: p({ hip: [0, 42], lean: 14, head: [1, -1, 16], nh: [-22, 66], fh: [22, 68], nf: [-6, 14], na: -50, ff: [2, 17], fa: -46, look: 'focus', wind: [3, 14], prop: far([[30, 82], [22, 98]], 116) }),
  },
  chase: [
    p({ hip: [6, 34], lean: 66, head: [2, 4, -40], nh: [-16, 40], ns: 'flat', fh: [-10, 34], nf: [-32, 24], na: -74, ff: [-28, 32], fa: -74, look: 'focus', wind: [16, 2], prop: far([[-30, 30], [-50, 34], [-64, 30]], 184) }),
    n([[-26, 80], [-42, 72]], { hip: [0, 35], lean: -12, nh: [-14, 70], fh: [26, 60], nf: [-6, 10], na: -40, ff: [6, 16], fa: -20, look: 'focus', wind: [-6, 6] }, -110),
  ],
  // Both hands on the receiver, and the coat straight back.
  strain: [
    f([[41, 49]], { hip: [-5, 30], lean: 16, nh: [31, 44], ns: 'grip', fh: [36, 49], nf: [-22, 6], na: -40, ff: [6, 2], fa: -10, look: 'shout', head: [-1, 0, 0], wind: [10, 4] }, 2),
    f([[38, 49]], { hip: [-7, 29], lean: 12, nh: [28, 44], ns: 'grip', fh: [33, 49], nf: [-24, 6], na: -40, ff: [6, 2], fa: -10, look: 'grit', head: [-1, 0, 4], wind: [13, 6] }, 2),
  ],
  moves: {
    // Out and back again before he has seen the first one.
    light1: {
      wind: [n([[-24, 34], [-34, 28]], { hip: [-3, 32], lean: -4, twist: -0.6, nh: [-14, 44], fh: [16, 46], look: 'focus' }, 200)],
      hit: [
        n([[44, 54], [57, 52]], { hip: [2, 32], lean: 8, twist: 1, chin: true, nh: [28, 48], fh: [-10, 38], nf: [-10, 5], na: -40, ff: [6, 3], look: 'focus', wind: [5, 1], smear: [{ kind: 'streak', a: [-12, 50], b: [66, 53], w: 12, ...TONE }] }, -2),
        n([[42, 34], [56, 44]], { hip: [4, 31], lean: 14, twist: -0.4, nh: [28, 38], fh: [-12, 40], nf: [-13, 6], na: -44, ff: [8, 3], look: 'focus', wind: [7, 2], smear: [{ kind: 'arc', at: [6, 46], r: 66, from: 40, to: -6, w: 12, flat: 0.6, ...DEEP }] }, 24),
      ],
      rest: [n([[28, 26], [16, 16]], { hip: [1, 32], lean: 4, nh: [18, 36], fh: [-10, 38], wind: [3, 2] }, 200)],
    },
    // Three cuts from top to bottom out of one turn of the wrist, then all of her behind the fourth.
    light4: {
      wind: [n([[-26, 86], [-44, 80]], { hip: [-5, 32], lean: -14, twist: -0.8, nh: [-14, 72], fh: [16, 52], look: 'grit', wind: [-4, 2] }, -130)],
      hit: [
        n([[36, 80], [56, 74], [65, 66]], { hip: [1, 34], lean: 0, twist: 0.4, nh: [20, 74], fh: [-12, 46], look: 'focus', nf: [-8, 5], ff: [5, 6], wind: [4, 0], smear: [{ kind: 'arc', at: [0, 50], r: 70, from: 126, to: 20, w: 13, ...TONE }] }, -30),
        n([[44, 58], [66, 47]], { hip: [3, 32], lean: 8, twist: 0.8, chin: true, nh: [30, 52], fh: [-14, 42], look: 'focus', nf: [-11, 5], ff: [7, 4], wind: [6, 2], smear: [{ kind: 'arc', at: [0, 46], r: 80, from: 160, to: 2, w: 13, flat: 0.4, back: true, ...DEEP }] }, -8),
        n([[40, 18], [58, 14], [65, 22]], { hip: [4, 30], lean: 18, twist: 0.2, nh: [27, 28], fh: [-14, 48], look: 'grit', nf: [-14, 5], ff: [9, 3], wind: [7, 3], smear: [{ kind: 'arc', at: [0, 44], r: 70, from: -36, to: -14, flat: 0.8, w: 13, ...TONE }] }, 24),
        n([[53, 47], [67, 46]], { hip: [10, 29], lean: 36, twist: 1, chin: true, nh: [40, 45], fh: [-14, 56], head: [-3, 2, -16], look: 'shout', nf: [-20, 9], na: -54, ff: [-8, 5], fa: -48, wind: [13, 5], smear: [{ kind: 'arc', at: [2, 46], r: 83, from: -190, to: 2, w: 26, flat: 0.44, back: true, ...DEEP }, { kind: 'streak', a: [-10, 44], b: [76, 47], w: 14, ...TONE }] }, 0),
      ],
      rest: [n([[42, 24], [54, 14]], { hip: [4, 32], lean: 12, nh: [27, 34], fh: [-12, 40], look: 'calm', wind: [6, 3] }, -20), p({ hip: [1, 32], lean: 2, wind: [3, 2] })],
    },
    // Both hands, from straight overhead into the floor; what it sends down there comes up again under him.
    heavy3: {
      wind: [
        n([[-14, 104], [-32, 98]], { hip: [-3, 38], lean: -20, twist: 0.1, nh: [-4, 88], fh: [7, 86], fs: 'grip', nf: [-8, 12], na: -50, ff: [6, 16], fa: -20, head: [0, 0, 0], look: 'grit', wind: [1, -5] }, -140),
        n([[-20, 104], [-40, 92], [-50, 74]], { hip: [-4, 40], lean: -28, twist: 0.1, nh: [-10, 86], fh: [1, 86], fs: 'grip', nf: [-12, 16], na: -50, ff: [6, 20], fa: -10, head: [1, 0, 6], look: 'grit', wind: [-2, -7] }, -110),
      ],
      hit: [
        n([[40, 14], [50, 5]], { hip: [5, 17], lean: 50, twist: 0.5, chin: true, nh: [30, 20], fh: [26, 16], fs: 'grip', nf: [-17, 2], na: -46, ff: [16, 0], fa: 0, head: [-3, 1, -14], look: 'shout', wind: [6, 12], smear: [{ kind: 'arc', at: [0, 32], r: 62, from: 128, to: -30, w: 24, ...DEEP }] }, -20),
        n([[42, 8], [52, 4]], { hip: [3, 18], lean: 46, twist: 0.4, chin: true, nh: [29, 15], fh: [25, 11], fs: 'grip', nf: [-17, 2], na: -46, ff: [15, 0], fa: 0, head: [-2, 1, -20], look: 'shout', wind: [7, 16] }, 0),
      ],
      rest: [n([[28, 18], [34, 8]], { hip: [0, 28], lean: 12, nh: [20, 30], fh: [-10, 36], nf: [-9, 2], ff: [6, 2], look: 'calm', wind: [2, 4] }, -70)],
    },
    airMix: {
      wind: [n([[-24, 92], [-40, 84]], { hip: [-3, 36], lean: -16, nh: [-12, 78], fh: [18, 64], nf: [-4, 14], ff: [10, 20], look: 'grit', wind: [-3, -3] }, -120)],
      hit: [
        n([[36, 74], [52, 64], [60, 54]], { hip: [1, 36], lean: 4, twist: 0.5, nh: [22, 72], fh: [-14, 48], nf: [-8, 12], na: -40, ff: [4, 16], fa: -30, look: 'focus', wind: [4, 2], smear: [{ kind: 'arc', at: [0, 46], r: 72, from: 116, to: 8, w: 13, ...TONE }] }, -36),
        n([[38, 14], [54, 10], [60, 18]], { hip: [2, 35], lean: 16, twist: -0.4, nh: [27, 26], fh: [-10, 52], nf: [-12, 14], na: -44, ff: [0, 14], fa: -40, look: 'focus', wind: [6, 6], smear: [{ kind: 'arc', at: [0, 44], r: 66, from: -36, to: -12, w: 13, ...TONE }] }, 30),
        n([[52, 40], [67, 38]], { hip: [6, 36], lean: 50, twist: 1, chin: true, nh: [40, 41], fh: [-12, 56], head: [-2, 3, -30], nf: [-26, 22], na: -66, ff: [-18, 30], fa: -66, look: 'shout', wind: [15, 5], smear: [{ kind: 'arc', at: [2, 40], r: 82, from: 186, to: -2, w: 26, flat: 0.5, back: true, ...DEEP }] }, 0),
      ],
      rest: [n([[36, 20], [32, 8]], { hip: [2, 34], lean: 14, nh: [26, 34], fh: [-12, 42], nf: [-10, 10], ff: [2, 12], wind: [5, 5] }, -120)],
    },
    // She doesn't need the receiver for it any more. She only has to speak.
    shot: {
      wind: [p({ hip: [-4, 32], lean: -12, nh: [-18, 50], fh: [10, 58], fs: 'flat', look: 'down', head: [0, 0, 8], wind: [0, -3], prop: EMPTY })],
      hit: [n([[-34, 48], [-46, 34], [-40, 18]], { hip: [2, 32], lean: 14, nh: [-22, 54], fh: [25, 60], fs: 'open', head: [1, 1, -8], nf: [-12, 6], na: -44, ff: [5, 3], look: 'shout', wind: [8, 2], smear: [{ kind: 'arc', at: [16, 54], r: 30, from: -76, to: 76, w: 9, ...TONE }] }, -70)],
      rest: [n([[-26, 28], [-32, 14]], { hip: [0, 32], lean: 2, nh: [-16, 40], fh: [22, 46], wind: [3, 2] }, -100)],
    },
    // The whip flat on the floor, right and left and right: every time a line runs off to him.
    special: {
      wind: [n([[-16, 100], [-34, 92]], { hip: [-2, 37], lean: -12, nh: [-8, 82], fh: [18, 60], nf: [-6, 8], ff: [4, 12], look: 'focus', wind: [0, -5] }, -130)],
      hit: [
        n([[36, 7], [50, 4]], { hip: [2, 22], lean: 34, twist: 0.9, chin: true, nh: [27, 17], fh: [-14, 46], nf: [-15, 3], na: -44, ff: [11, 0], fa: 0, head: [-1, 1, -10], look: 'shout', wind: [5, 8], smear: [{ kind: 'arc', at: [0, 32], r: 56, from: 110, to: -30, w: 15, ...DEEP }] }, 0),
        f([[38, 8], [50, 4]], { hip: [3, 21], lean: 34, twist: -0.9, fh: [29, 18], nh: [-16, 44], nf: [-15, 3], na: -44, ff: [12, 0], fa: 0, head: [-1, 1, -12], look: 'shout', wind: [7, 10], smear: [{ kind: 'arc', at: [0, 30], r: 58, from: -200, to: -20, w: 14, flat: 0.44, back: true, ...TONE }] }, 0),
      ],
      rest: [p({ hip: [0, 30], lean: 6, nh: [-14, 34], fh: [22, 38], wind: [3, 4] })],
    },
    // Both hands on it, at arm's length, and her coat stands straight back.
    beam: {
      wind: [
        f([[8, 66], [6, 70]], { hip: [-4, 33], lean: -10, nh: [10, 56], ns: 'grip', fh: [13, 61], nf: [-8, 5], ff: [6, 6], look: 'down', head: [0, 0, 8], wind: [1, -4] }, 96),
        f([[-6, 54], [-10, 54]], { hip: [-9, 31], lean: -22, twist: -0.6, nh: [-7, 48], ns: 'grip', fh: [-1, 54], nearUnder: false, nf: [-20, 3], ff: [6, 3], look: 'grit', head: [2, 0, 14], wind: [2, -8] }, 176),
      ],
      hit: [f([[27, 50]], { hip: [-5, 30], lean: 8, nh: [18, 45], ns: 'grip', fh: [23, 50], nf: [-20, 6], na: -40, ff: [8, 2], fa: -10, head: [-2, 0, 0], look: 'shout', wind: [12, 4], smear: [{ kind: 'arc', at: [14, 50], r: 34, from: -84, to: 84, w: 9, ...TONE }] }, 0)],
      rest: [f([[36, 36], [42, 26]], { hip: [-2, 32], lean: -2, nh: [-14, 38], fh: [26, 44], nf: [-10, 4], ff: [5, 4], look: 'calm', wind: [5, 3] }, -60)],
    },
    // Full bandwidth: she lifts the whip like a conductor, and every line there is answers.
    final: {
      wind: [
        n([[18, 24], [6, 10], [-16, 8], [-30, 20]], { hip: [-1, 31], lean: 14, nh: [10, 38], fh: [17, 40], fs: 'fist', look: 'down', head: [0, -1, 20], nf: [-6, 2], ff: [4, 3], wind: [2, -6] }, 90),
        n([[6, 100], [-16, 104], [-36, 92], [-40, 72]], { hip: [0, 40], lean: -14, nh: [4, 88], fh: [18, 66], nf: [-5, 8], na: -60, ff: [3, 12], fa: -56, look: 'grit', head: [0, 0, -18], wind: [3, -10] }, -80),
      ],
      hit: [
        n([[-24, 80], [-46, 74], [-58, 56]], { hip: [-1, 38], lean: 2, nh: [-10, 74], fh: [34, 56], fs: 'flat', nf: [-12, 10], na: -54, ff: [0, 8], fa: -50, look: 'shout', head: [0, 0, -4], wind: [15, 6], smear: [{ kind: 'arc', at: [10, 52], r: 50, from: -86, to: 86, w: 14, ...DEEP }] }, -90),
        n([[52, 62], [66, 60]], { hip: [2, 40], lean: 16, twist: 0.8, nh: [36, 62], fh: [-18, 56], nf: [-22, 16], na: -60, ff: [-12, 12], fa: -56, look: 'shout', head: [-1, 1, -10], wind: [18, 9], smear: [{ kind: 'arc', at: [16, 54], r: 58, from: -86, to: 86, w: 18, ...TONE }] }, 0),
      ],
      rest: [p({ hip: [0, 36], lean: -4, nh: [-18, 44], fh: [23, 46], look: 'down', head: [0, 0, 6], wind: [5, 6] }), p({ hip: [-1, 34], lean: -2, look: 'calm', wind: [2, 3] })],
    },
  },
};
