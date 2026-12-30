// Baud's poses: everything but the blows. She keeps her back straight and one hand behind it, whatever happens; the cable
// and the coat do the moving. In the air the receiver tows her.

import { lay } from './baud-cable';
import type { Book } from './book';
import type { Pose, V } from './pose';
import { BAUD_FORM } from './poses-baud-form';
import { BAUD_AIR, BAUD_PAID } from './poses-baud-air';
import { BAUD_MOVES } from './poses-baud-moves';
import { EMPTY, G, p } from './poses-baud-kit';

/** The cable out of the near hand, or out of the far one. */
const near = (path: readonly V[], end?: number) => lay({ near: true, path, end });
const far = (path: readonly V[], end?: number) => lay({ near: false, path, end });
/** Pulled tight between her hands: from the near one to the far one. */
const taut = (to: V) => lay({ near: true, path: [to], open: true });

const down = p({ hip: [4, 11], rot: -88, lean: 0, head: [0, -1, 8], nh: [4, 26], nb: -1, fh: [6, 42], ns: 'open', fs: 'open', nf: [2, -15], ff: [9, -12], look: 'hurt', nearUnder: false, prop: far([[16, 40], [21, 26], [18, 14]], -90) });

export const BAUD: Book = {
  guard: G,
  idle: [G, p({ hip: [-1, 28.8], lean: 2, fh: [22, 42], head: [0, -0.4, 2], wind: [0.8, 0.6] })],
  // She has never hurried for anyone.
  walk: [
    p({ hip: [0, 28], lean: 4, nf: [-11, 1], na: -22, ff: [12, 0], fa: 12, wind: [1.6, 0] }),
    p({ hip: [0, 30], lean: 3, nf: [-1, 4], na: -8, ff: [3, 0], wind: [2.4, 0.6] }),
    p({ hip: [0, 28], lean: 4, nf: [12, 0], na: 12, ff: [-10, 1], fa: -22, wind: [1.6, 0] }),
    p({ hip: [0, 30], lean: 3, nf: [3, 0], ff: [-1, 4], fa: -8, wind: [2.4, 0.6] }),
  ],
  back: [
    p({ hip: [-2, 28.4], lean: -3, nf: [-13, 0], na: 6, ff: [8, 0], fa: 10, fh: [20, 47], wind: [-1.6, 0] }),
    p({ hip: [-2, 30], lean: -3, nf: [-4, 0], ff: [0, 4], fh: [20, 48], wind: [-2, 0.6] }),
    p({ hip: [-2, 28.4], lean: -3, nf: [7, 0], na: 10, ff: [-11, 0], fa: 4, fh: [20, 47], wind: [-1.6, 0] }),
    p({ hip: [-2, 30], lean: -3, nf: [-1, 4], ff: [-3, 0], fh: [20, 48], wind: [-2, 0.6] }),
  ],
  crouch: p({ hip: [-1, 18], lean: 20, fh: [22, 26], nh: [-13, 26], look: 'focus', wind: [0, -1] }),
  // Up with the receiver, over, and down under the coat as under an umbrella.
  jump: [
    p({ hip: [0, 31], lean: 2, nf: [-4, 1], na: -46, ff: [5, 8], fa: -20, nh: [-12, 34], fh: [14, 76], prop: far([[17, 90], [20, 98]], 72), wind: [0, -3], look: 'focus' }),
    p({ hip: [0, 33], lean: 8, nf: [-7, 14], na: -24, ff: [7, 18], fa: -6, nh: [-13, 40], fh: [24, 56], prop: far([[34, 54], [40, 44]], -70), wind: [1, 1] }),
    p({ hip: [0, 32], lean: -2, nf: [-6, 6], na: -20, ff: [5, 4], fa: -14, nh: [-20, 48], fh: [22, 54], ns: 'open', nearUnder: false, prop: far([[30, 66], [28, 78]], 96), wind: [2, 9] }),
  ],
  land: p({ hip: [-1, 20], lean: 18, nh: [-14, 28], fh: [22, 32], look: 'focus', nf: [-10, 0], ff: [9, 0], wind: [0, 5] }),
  // A brisk glide: the receiver ahead, the coat behind.
  dash: [
    p({ hip: [2, 27], lean: 12, nf: [-13, 2], na: -30, ff: [12, 0], fa: 6, fh: [26, 46], prop: far([[38, 48], [44, 47]], -6), wind: [4, 1], look: 'focus' }),
    p({ hip: [5, 25], lean: 24, head: [0, 1, -8], nf: [-20, 5], na: -46, ff: [12, 1], fa: 4, nh: [-14, 34], fh: [32, 46], prop: far([[46, 50], [54, 48]], -6), wind: [11, 4], look: 'focus' }),
    p({ hip: [2, 27], lean: 8, nf: [-10, 0], ff: [12, 0], fa: 10, fh: [25, 43], prop: far([[34, 38], [38, 28]], -80), wind: [5, 2], look: 'calm' }),
  ],
  backdash: [
    p({ hip: [-5, 27], lean: -8, nf: [-14, 0], na: -14, ff: [10, 2], fa: 20, fh: [20, 52], nh: [-4, 60], ns: 'open', nearUnder: false, wind: [-4, 0], look: 'focus' }),
    p({ hip: [-6, 30], lean: -12, head: [0, 0, 6], nf: [-9, 6], na: -8, ff: [13, 8], fa: 26, fh: [18, 56], nh: [-6, 62], ns: 'open', nearUnder: false, wind: [-9, 2], look: 'focus' }),
    p({ hip: [-4, 26], lean: 4, nf: [-11, 0], ff: [9, 0], fh: [21, 44], wind: [-3, 3], look: 'calm' }),
  ],
  // The cable pulled tight between two fists: nothing gets through.
  block: p({ hip: [-4, 27], lean: -2, nh: [12, 68], fh: [21, 36], ns: 'grip', fs: 'grip', nf: [-13, 0], ff: [8, 0], head: [-2, -1, 8], look: 'grit', nearUnder: false, prop: taut([25, 38]) }),
  blockstun: p({ hip: [-8, 25], lean: -10, nh: [5, 67], fh: [15, 37], ns: 'grip', fs: 'grip', nf: [-16, 0], ff: [8, 0], fa: 10, head: [-3, -1, 6], look: 'grit', nearUnder: false, prop: taut([19, 40]), wind: [-4, 1] }),
  airBlock: p({ hip: [-2, 32], lean: 6, nh: [16, 66], fh: [24, 38], ns: 'grip', fs: 'grip', nf: [-8, 14], na: -20, ff: [10, 22], fa: 4, head: [-2, -1, 8], look: 'grit', nearUnder: false, prop: taut([28, 40]), wind: [2, 3] }),
  hurt: [
    p({ hip: [-5, 27], lean: -20, twist: -0.3, head: [-3, 0, -20], nh: [-20, 42], fh: [17, 58], ns: 'open', fs: 'open', nf: [-14, 0], ff: [9, 0], fa: 14, look: 'hurt', wind: [-5, 3], nearUnder: false, prop: far([[28, 66], [36, 62]], -20) }),
    p({ hip: [-7, 25], lean: 30, head: [2, -2, 18], nh: [-2, 24], fh: [15, 30], ns: 'open', nf: [-15, 0], ff: [7, 0], look: 'hurt', wind: [-4, 4], nearUnder: false, prop: far([[24, 26], [31, 20]], -30) }),
  ],
  hurtLow: [
    p({ hip: [-8, 22], lean: 38, head: [1, -2, 10], nh: [8, 18], fh: [18, 40], ns: 'flat', fs: 'open', nf: [-14, 0], ff: [10, 4], fa: 26, look: 'grit', wind: [-3, 5], nearUnder: false, prop: far([[28, 42], [36, 34]], -60) }),
    p({ hip: [-9, 19], lean: 16, head: [1, -2, 20], nh: [6, 10], fh: [-14, 34], ns: 'open', fs: 'open', nf: [-17, 2], na: -40, ff: [9, 0], look: 'hurt', wind: [-5, 3], nearUnder: false, prop: far([[-24, 40], [-30, 30]], -100) }),
  ],
  launched: p({ hip: [0, 33], lean: -18, rot: -25, head: [-2, 0, -14], nh: [-18, 56], fh: [16, 60], ns: 'open', fs: 'open', nf: [4, 7], ff: [14, 13], na: -20, fa: 6, look: 'hurt', wind: [-4, 4], nearUnder: false, prop: far([[24, 72], [20, 84]], 100) }),
  blown: [
    p({ hip: [6, 36], lean: 26, rot: -62, head: [3, -2, 26], nh: [22, 52], fh: [30, 48], ns: 'open', fs: 'open', nf: [16, 10], ff: [24, 16], na: 10, fa: 16, look: 'hurt', wind: [-9, -3], nearUnder: false, prop: far([[42, 46], [54, 50]], 10) }),
    p({ hip: [6, 36], lean: 30, rot: -66, head: [3, -2, 22], nh: [26, 46], fh: [27, 54], ns: 'open', fs: 'open', nf: [20, 7], ff: [20, 18], na: 14, fa: 12, look: 'hurt', wind: [-10, -1], nearUnder: false, prop: far([[40, 56], [54, 54]], -10) }),
  ],
  spiked: p({ hip: [0, 46], lean: -8, rot: 158, head: [0, 0, -10], nh: [-14, 72], fh: [16, 76], ns: 'open', fs: 'open', nf: [-10, 20], ff: [8, 26], na: -30, fa: 10, look: 'hurt', wind: [2, -7], nearUnder: false, prop: far([[24, 60], [26, 46]], -90) }),
  tripped: p({ hip: [-2, 24], lean: 20, rot: -58, head: [2, -2, 24], nh: [-14, 36], fh: [18, 52], ns: 'open', fs: 'open', nf: [14, 6], ff: [20, 14], na: 30, fa: 40, look: 'shout', wind: [-4, 6], nearUnder: false, prop: far([[26, 64], [36, 66]], 20) }),
  splat: p({ hip: [-4, 34], lean: -6, twist: 0, head: [-2, 1, -12], nh: [-24, 58], fh: [18, 66], ns: 'open', fs: 'open', nf: [-12, 8], ff: [8, 6], na: -40, fa: -30, look: 'out', wind: [-3, 6], nearUnder: false, prop: far([[24, 78], [16, 90]], 140) }),
  // Down on her knees, straight-backed to the last, then over.
  crumple: [
    p({ hip: [-4, 24], lean: 14, head: [1, -2, 18], nh: [4, 30], fh: [16, 24], ns: 'open', fs: 'open', nf: [-10, 0], ff: [8, 0], look: 'hurt', wind: [0, 2], nearUnder: false, prop: far([[21, 14], [28, 8]], -20) }),
    p({ hip: [-3, 14], lean: 4, head: [1, -2, 26], nh: [-10, 22], fh: [14, 14], ns: 'open', fs: 'open', nf: [-15, 3], na: -70, ff: [-8, 2], fa: -70, look: 'down', wind: [0, 4], prop: far([[20, 6], [28, 3]], 0) }),
    p({ hip: [2, 11], lean: 62, head: [3, -4, 40], nh: [16, 8], fh: [24, 6], ns: 'open', fs: 'open', nf: [-16, 3], na: -80, ff: [-10, 2], fa: -80, look: 'out', wind: [0, 3], nearUnder: false, prop: far([[34, 5], [40, 3]], 0) }),
  ],
  down,
  rise: [
    p({ hip: [-6, 11], lean: 26, nh: [-14, 3], fh: [16, 26], ns: 'flat', nf: [6, 0], ff: [14, 0], look: 'hurt', nearUnder: false }),
    p({ hip: [-3, 18], lean: 26, nh: [6, 20], fh: [20, 34], ns: 'flat', nf: [-13, 2], na: -40, ff: [8, 0], look: 'grit', nearUnder: false }),
  ],
  broken: [
    p({ hip: [-3, 25], lean: 18, head: [3, -3, 26], nh: [8, 58], fh: [18, 22], ns: 'open', fs: 'open', nf: [-10, 0], ff: [8, 0], look: 'out', nearUnder: false, prop: far([[26, 12], [34, 6]], -10) }),
    p({ hip: [-6, 26], lean: -8, head: [-3, -1, -14], nh: [-15, 26], fh: [10, 24], ns: 'open', fs: 'open', nf: [-14, 0], ff: [7, 0], fa: 8, look: 'out', nearUnder: false, prop: far([[16, 12], [24, 5]], -10) }),
  ],
  // Both hands on the headset, eyes shut: she is listening for the line.
  charge: [
    p({ hip: [-1, 28], lean: -2, nh: [-7, 61], fh: [16, 53], ns: 'flat', fs: 'point', nf: [-10, 0], ff: [9, 0], head: [0, -1, 8], look: 'down', wind: [0, -4], nearUnder: false, prop: EMPTY }),
    p({ hip: [-1, 27], lean: -1, nh: [-7, 60], fh: [16, 52], ns: 'flat', fs: 'point', nf: [-10, 0], ff: [9, 0], head: [0, -1, 11], look: 'down', wind: [2, -7], nearUnder: false, prop: EMPTY }),
  ],
  // She plugs herself in: the cord up high, looks at it, and into the board on her chest.
  overclock: {
    wind: [
      p({ hip: [-1, 27], lean: 4, nh: [16, 40], ns: 'grip', fh: [22, 46], fs: 'grip', farOver: true, look: 'down', head: [0, -1, 14], nearUnder: false, prop: EMPTY }),
      p({ hip: [0, 32], lean: -6, twist: 0.4, nh: [20, 84], ns: 'grip', fh: [-10, 36], nf: [-6, 1], na: -30, ff: [6, 1], fa: -20, head: [-1, 0, -18], look: 'focus', nearUnder: false, prop: near([[4, 98], [-18, 90], [-30, 66]], -110), wind: [2, 1] }),
      p({ hip: [-1, 25], lean: 22, nh: [10, 38], ns: 'grip', fh: [15, 32], fs: 'grip', farOver: true, nf: [-11, 0], ff: [10, 0], head: [1, -1, 20], look: 'grit', nearUnder: false, prop: EMPTY, wind: [3, -5] }),
      p({ hip: [-1, 23], lean: 28, nh: [9, 40], ns: 'grip', fh: [14, 34], fs: 'grip', farOver: true, nf: [-12, 0], ff: [11, 0], head: [1, -2, 26], look: 'grit', nearUnder: false, prop: EMPTY, wind: [4, -9] }),
    ],
    go: [
      p({ hip: [0, 33], lean: -10, nh: [-28, 58], fh: [28, 60], ns: 'open', fs: 'open', nf: [-8, 5], na: -36, ff: [8, 5], fa: -30, head: [0, 1, -20], look: 'shout', nearUnder: false, prop: EMPTY, wind: [6, 12] }),
      p({ hip: [0, 33], lean: -6, nh: [-28, 50], fh: [29, 52], ns: 'open', fs: 'open', nf: [-7, 4], na: -36, ff: [7, 4], fa: -30, head: [0, 1, -12], look: 'focus', nearUnder: false, prop: EMPTY, wind: [5, 9] }),
      p({ hip: [-1, 30], lean: 0, nh: [-20, 40], fh: [26, 48], ns: 'open', fs: 'open', nf: [-7, 0], ff: [7, 0], look: 'calm', nearUnder: false, prop: EMPTY, wind: [2, 3] }),
    ],
  },
  // The call is for somebody else. She waits, one foot tapping.
  win: [
    p({ hip: [-1, 29.4], lean: -2, nh: [-8, 60], ns: 'grip', fh: [15, 36], fs: 'fist', head: [-1, 0, -4], look: 'smile', nf: [-6, 0], ff: [7, 0], nearUnder: false, prop: near([[-3, 52], [-7, 53]], 84) }),
    p({ hip: [-1, 29], lean: -2, nh: [-8, 60], ns: 'grip', fh: [15, 35], fs: 'fist', head: [-1, 0, 2], look: 'smile', nf: [-6, 0], ff: [7, 0], fa: 18, nearUnder: false, prop: near([[-3, 52], [-7, 53]], 84) }),
  ],
  lose: [
    p({ hip: [-4, 11], lean: 6, nh: [8, 18], fh: [16, 20], ns: 'open', fs: 'open', nf: [14, 0], na: 20, ff: [20, 0], fa: 24, look: 'down', head: [1, -2, 18], nearUnder: false, prop: far([[24, 12], [30, 4]], 0) }),
    p({ hip: [-4, 10.6], lean: 9, nh: [8, 17], fh: [16, 19], ns: 'open', fs: 'open', nf: [14, 0], na: 20, ff: [20, 0], fa: 24, look: 'down', head: [2, -3, 26], nearUnder: false, prop: far([[24, 12], [30, 4]], 0) }),
  ],
  // Walks on as if to work, lays the cable over her arm, and pushes her glasses up.
  enter: [
    p({ hip: [-8, 28], lean: 6, nf: [-20, 1], na: -20, ff: [6, 0], fa: 12, nh: [2, 30], fh: [10, 32], nearUnder: false, prop: near([[8, 20], [10, 12]], -90), wind: [2, 0] }),
    p({ hip: [-2, 29.6], lean: 6, nf: [-7, 0], ff: [6, 0], nh: [22, 56], ns: 'grip', fh: [24, 40], look: 'down', head: [0, -1, 14], nearUnder: false, prop: near([[30, 44], [28, 30], [30, 22]], -90) }),
    p({ hip: [-1, 29.6], lean: 0, nf: [-7, 0], ff: [6, 0], nh: [16, 61], ns: 'point', nearUnder: false, look: 'down', head: [0, 0, 6] }),
    p({ hip: [-1, 29.6], lean: -1, nf: [-7, 0], ff: [6, 0], nh: [16, 62], ns: 'point', nearUnder: false, look: 'calm', head: [0, 0, -2] }),
  ],
  // Winds the cord round one finger, looks at the clock on the wall.
  bored: [
    p({ nh: [17, 50], ns: 'point', nearUnder: false, look: 'down', head: [0, -1, 12], prop: near([[27, 42], [22, 34], [27, 24]], -90) }),
    p({ nh: [16, 46], ns: 'point', nearUnder: false, look: 'down', head: [0, -1, 14], prop: near([[20, 38], [28, 33], [26, 24]], -90) }),
    p({ nh: [17, 50], ns: 'point', nearUnder: false, look: 'calm', head: [-1, 1, -14], prop: near([[27, 42], [22, 34], [27, 24]], -90) }),
    p({ nh: [16, 46], ns: 'point', nearUnder: false, look: 'calm', head: [-1, 1, -16], prop: near([[20, 38], [28, 33], [26, 24]], -90) }),
  ],
  // On her own cable: she stands on a coil of it in the air, or the receiver pulls her along.
  fly: {
    hover: [
      p({ hip: [0, 33], lean: 0, nf: [-4, 5], na: -20, ff: [5, 4], fa: -14, fh: [23, 46], nh: [-12, 36], prop: far([[29, 30], [20, 6], [0, 0], [-17, 3], [-10, 8]], 60), wind: [1, 3] }),
      p({ hip: [0, 32], lean: 1, nf: [-4, 4], na: -20, ff: [5, 3], fa: -14, fh: [23, 44], nh: [-12, 35], prop: far([[29, 28], [21, 4], [0, -1], [-18, 4], [-11, 10]], 60), wind: [2, 5] }),
    ],
    ahead: p({ hip: [-4, 36], lean: 46, head: [1, 3, -26], nf: [-32, 26], na: -60, ff: [-26, 18], fa: -56, nh: [-12, 40], fh: [30, 52], prop: far([[42, 55], [52, 57]], 6), wind: [12, 3], look: 'focus' }),
    back: p({ hip: [-2, 30], lean: -16, head: [0, 0, 10], nf: [10, 14], na: 10, ff: [18, 18], fa: 14, nh: [-16, 40], fh: [16, 60], prop: far([[26, 66], [38, 60]], -24), wind: [-8, 4] }),
    up: p({ hip: [0, 34], lean: -4, head: [0, 0, -22], nf: [-6, 2], na: -60, ff: [1, 6], fa: -56, nh: [-9, 34], fh: [12, 82], prop: far([[13, 94], [14, 100]], 86), wind: [1, -6], look: 'focus' }),
    down: p({ hip: [0, 40], lean: 24, head: [2, -2, 20], nf: [-10, 24], na: -40, ff: [4, 28], fa: -20, nh: [-14, 50], fh: [22, 30], prop: far([[27, 22], [29, 16]], -76), wind: [2, 12], look: 'focus' }),
  },
  // Down the line, and out of it.
  chase: [
    p({ hip: [6, 32], lean: 58, head: [2, 4, -30], nf: [-28, 22], na: -66, ff: [-22, 30], fa: -66, nh: [30, 52], fh: [38, 50], ns: 'flat', fs: 'flat', nearUnder: false, prop: EMPTY, wind: [14, 2], look: 'focus' }),
    p({ hip: [0, 34], lean: 4, nf: [-8, 14], na: -20, ff: [8, 20], fa: 0, nh: [-14, 70], ns: 'grip', fh: [22, 46], fs: 'open', nearUnder: false, prop: near([[-28, 72], [-38, 62]], -80), wind: [-6, 4], look: 'focus' }),
  ],
  strain: [
    p({ hip: [-4, 22], lean: 20, nh: [-5, 55], ns: 'flat', fh: [29, 49], fs: 'grip', nf: [-20, 0], na: -14, ff: [14, 0], head: [-1, 1, 0], look: 'shout', nearUnder: false, prop: far([[31, 52]], 4), wind: [7, 2] }),
    p({ hip: [-6, 21], lean: 16, nh: [-8, 54], ns: 'flat', fh: [27, 50], fs: 'grip', nf: [-20, 0], na: -14, ff: [14, 0], head: [-1, 0, 4], look: 'grit', nearUnder: false, prop: far([[29, 53]], 6), wind: [9, 4] }),
  ],
  moves: { ...BAUD_MOVES, ...BAUD_AIR, ...BAUD_PAID },
  form: BAUD_FORM,
};
