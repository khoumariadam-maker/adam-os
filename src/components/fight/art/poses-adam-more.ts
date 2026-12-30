// The rest of Adam's moves: the four mixes, the air, and what the meter pays for.

import type { Swing } from './book';
import { CHIP, HOT, p, PALE } from './poses-adam-base';

const holds = p({ hip: [5, 23], lean: 16, twist: 0.4, nh: [34, 55], ns: 'grip', fh: [31, 40], prop: 1, nf: [-16, 1], na: -14, ff: [17, 0], head: [-3, 1, -4], look: 'grit', wind: [2, -2] });

export const ADAM_REST = {
  // Short Circuit: the glove has him by the collar, and the iron closes the circuit. Three times, then it blows.
  mixA: {
    wind: [p({ hip: [-4, 24], lean: 4, twist: -0.8, nh: [-8, 56], ns: 'open', fh: [6, 34], prop: 1, look: 'grit' })],
    hit: [
      p({ ...holds, chin: true, twist: 1, ns: 'open', nh: [38, 55], fh: [2, 34], look: 'shout', smear: [{ kind: 'streak', a: [-14, 56], b: [42, 55], w: 13, ...CHIP }] }),
      p({ ...holds, smear: [{ kind: 'arc', at: [40, 47], r: 13, from: -160, to: 160, w: 6, ...HOT }] }),
      p({ ...holds, hip: [6, 22], nh: [36, 57], fh: [33, 41], head: [-3, 1, 4], look: 'shout', wind: [2, -4], smear: [{ kind: 'arc', at: [41, 48], r: 16, from: 20, to: 330, w: 7, ...CHIP }] }),
      p({ hip: [-4, 26], lean: -22, twist: -0.3, nh: [27, 60], ns: 'open', fh: [25, 32], fs: 'open', nf: [-20, 0], na: -6, ff: [16, 2], fa: 22, head: [1, 0, 8], look: 'shout', wind: [-6, 2], smear: [{ kind: 'arc', at: [30, 46], r: 25, from: -150, to: 150, w: 12, ...CHIP }, { kind: 'arc', at: [30, 46], r: 12, from: 0, to: 350, w: 9, ...HOT }] }),
    ],
    rest: [p({ hip: [-4, 25], lean: -4, nh: [10, 48], ns: 'open', fh: [22, 40], fs: 'open', nf: [-18, 0], ff: [13, 0], look: 'grit' })],
  },
  // Full Bridge: both arms in one line, so that the current has only one way to go, and it is long.
  mixB: {
    wind: [
      p({ hip: [-4, 21], lean: 6, twist: -0.6, nh: [2, 44], fh: [8, 48], farOver: true, nf: [-18, 0], ff: [16, 0], look: 'grit' }),
      p({ hip: [-5, 19], lean: 0, twist: -0.2, nh: [-4, 48], fh: [2, 42], farOver: true, nf: [-20, 0], ff: [17, 0], look: 'grit', head: [0, -1, 8], wind: [0, -3] }),
    ],
    hit: [p({ chin: true, hip: [4, 17], lean: 6, twist: 1, prop: 3, nh: [36, 42], ns: 'flat', fh: [-32, 45], fs: 'flat', nf: [-26, 0], na: -4, ff: [30, 0], fa: 6, head: [-1, 0, -2], look: 'shout', wind: [6, -4], smear: [{ kind: 'streak', a: [-34, 45], b: [44, 42], w: 9, ...CHIP }] })],
    rest: [
      p({ hip: [3, 19], lean: 8, twist: 0.8, nh: [32, 40], ns: 'open', fh: [-24, 38], nf: [-22, 0], ff: [26, 0], look: 'grit' }),
      p({ hip: [0, 24], lean: 14, nh: [16, 38], fh: [12, 40], nf: [-15, 0], ff: [16, 0] }),
    ],
  },
  // Cold Joint: on one knee, the iron into his shin. What stays there sets at once.
  mixC: {
    wind: [p({ hip: [2, 19], lean: 24, twist: 0.7, prop: 1, farOver: true, fh: [-2, 50], nh: [-12, 30], nf: [-18, 0], ff: [16, 2], look: 'focus', head: [0, 0, 12] })],
    hit: [p({ hip: [8, 13], lean: 34, twist: -0.8, prop: 1, farOver: true, fh: [42, 11], nh: [-16, 42], ns: 'open', nf: [-20, 3], na: -58, ff: [24, 0], head: [-2, 0, 10], look: 'grit', wind: [4, 4], smear: [{ kind: 'arc', at: [8, 32], r: 42, from: 120, to: -30, w: 12, ...PALE }] })],
    rest: [
      p({ hip: [7, 13], lean: 26, twist: -0.5, prop: 1, farOver: true, fh: [32, 24], nh: [-10, 34], nf: [-19, 3], na: -56, ff: [22, 0], look: 'focus' }),
      p({ hip: [2, 22], lean: 18, prop: 1, farOver: true, fh: [22, 36], nh: [0, 38], nf: [-14, 0], ff: [16, 0] }),
    ],
  },
  // Reflow: the iron upright into the floor, with both hands on it. The floor does the rest.
  mixD: {
    wind: [
      p({ hip: [0, 30], lean: -8, twist: 0.2, prop: 1, farOver: true, fh: [8, 74], nh: [2, 70], ns: 'grip', nf: [-8, 2], na: -34, ff: [10, 2], fa: -26, look: 'grit', head: [0, 0, -4], wind: [0, 3] }),
    ],
    hit: [p({ hip: [4, 13], lean: 52, twist: 0.1, prop: 1, farOver: true, fh: [29, 13], fb: -1, nh: [24, 21], ns: 'grip', nf: [-17, 0], na: -16, ff: [16, 0], head: [-1, -1, 22], look: 'grit', wind: [1, -7], smear: [{ kind: 'arc', at: [0, 40], r: 42, from: 92, to: -36, w: 14, ...HOT }] })],
    rest: [
      p({ hip: [3, 14], lean: 40, prop: 1, farOver: true, fh: [27, 20], nh: [18, 24], nf: [-16, 0], ff: [16, 0], head: [0, 1, -6], look: 'shout', wind: [0, -5] }),
      p({ hip: [0, 23], lean: 20, prop: 1, farOver: true, fh: [22, 34], nh: [6, 36], nf: [-14, 0], ff: [14, 0] }),
    ],
  },
  airLight: {
    wind: [p({ hip: [-2, 34], lean: 8, nf: [-10, 16], na: -20, ff: [12, 26], fa: 10, nh: [-8, 44], fh: [18, 52] })],
    hit: [p({ hip: [2, 36], lean: -16, nf: [-6, 18], na: -20, ff: [34, 26], fa: 6, nh: [-14, 44], fh: [10, 58], look: 'shout', wind: [3, 3], smear: [{ kind: 'streak', a: [-2, 44], b: [36, 27], w: 15, back: true, ...PALE }] })],
    rest: [p({ hip: [0, 34], lean: 6, nf: [-8, 14], ff: [16, 18], nh: [-4, 42], fh: [18, 50] })],
  },
  // Jumper Wire: the iron from down between his boots to over his head.
  airLight2: {
    wind: [p({ hip: [-2, 34], lean: 30, twist: 0.4, prop: 1, farOver: true, fh: [0, 26], nh: [-14, 40], nf: [-14, 20], na: -50, ff: [6, 22], fa: -20, look: 'grit' })],
    hit: [p({ hip: [2, 35], lean: -4, twist: -0.8, prop: 1, farOver: true, fh: [32, 64], nh: [-14, 38], nf: [-14, 12], na: -44, ff: [4, 8], fa: -30, head: [-1, 0, -10], look: 'shout', wind: [2, -5], smear: [{ kind: 'arc', at: [2, 46], r: 42, from: -74, to: 36, w: 14, ...HOT }] })],
    rest: [p({ hip: [0, 34], lean: 2, prop: 1, farOver: true, fh: [20, 66], nh: [-8, 42], nf: [-10, 14], na: -20, ff: [8, 14] })],
  },
  // Debounce: a hook with everything behind it, legs flying the other way.
  airLight3: {
    wind: [p({ hip: [-2, 35], lean: -4, twist: -1, nh: [-24, 48], fh: [18, 50], nf: [6, 18], ff: [14, 26], fa: 10, look: 'grit' })],
    hit: [p({ chin: true, hip: [4, 36], lean: 24, twist: 1, nh: [38, 46], fh: [-16, 54], nf: [-22, 26], na: -70, ff: [-12, 14], fa: -60, head: [-3, 1, -8], look: 'shout', wind: [6, 1], smear: [{ kind: 'arc', at: [4, 46], r: 40, from: 200, to: -8, w: 17, flat: 0.45, ...CHIP }] })],
    rest: [p({ hip: [2, 34], lean: 20, twist: 0.8, nh: [24, 34], fh: [-4, 48], nf: [-14, 18], na: -40, ff: [0, 14], fa: -20, look: 'grit' })],
  },
  airHeavy: {
    wind: [p({ hip: [-2, 35], lean: -20, twist: -0.6, nh: [-12, 82], fh: [18, 56], nf: [-12, 16], na: -30, ff: [6, 20], look: 'grit' })],
    hit: [p({ chin: true, hip: [4, 34], lean: 40, twist: 1, nh: [33, 16], fh: [-6, 50], nf: [-16, 26], na: -40, ff: [0, 20], fa: -30, look: 'shout', wind: [4, 6], smear: [{ kind: 'arc', at: [2, 40], r: 45, from: 108, to: -34, w: 18, ...CHIP }] })],
    rest: [p({ hip: [2, 33], lean: 26, twist: 0.4, nh: [20, 20], fh: [6, 48], nf: [-12, 16], ff: [6, 12], look: 'grit' })],
  },
  // Flyback: both boots at once, lying flat in the air.
  airMix: {
    wind: [p({ hip: [-6, 36], lean: 14, twist: 0.4, nf: [8, 30], na: 30, ff: [14, 34], fa: 30, nh: [-6, 34], fh: [12, 40], look: 'grit', head: [0, -1, 16] })],
    hit: [p({ hip: [6, 38], lean: -72, twist: 0.3, nf: [46, 40], na: 80, ff: [45, 51], fa: 84, nh: [-34, 52], ns: 'open', fh: [-16, 66], fs: 'open', head: [4, 6, -30], look: 'shout', wind: [4, -4], smear: [{ kind: 'streak', a: [-34, 40], b: [50, 46], w: 34, back: true, ...CHIP }] })],
    rest: [
      p({ hip: [2, 36], lean: -20, twist: 0.2, nf: [22, 22], na: 20, ff: [26, 30], fa: 20, nh: [-18, 46], fh: [12, 60], look: 'grit' }),
      p({ hip: [0, 33], lean: 10, nf: [-6, 14], ff: [12, 16], nh: [-6, 42], fh: [18, 50] }),
    ],
  },
  shot: {
    wind: [p({ hip: [-5, 25], lean: -8, twist: 0.5, prop: 1, farOver: true, fh: [-7, 64], nh: [12, 42], look: 'grit' })],
    hit: [p({ hip: [4, 25], lean: 18, twist: -0.6, prop: 1, farOver: true, fh: [28, 48], nh: [-12, 38], nf: [-16, 1], na: -20, ff: [15, 0], look: 'shout', wind: [3, 0], smear: [{ kind: 'arc', at: [4, 48], r: 38, from: 120, to: 10, w: 9, ...HOT }] })],
    rest: [p({ hip: [1, 26], lean: 14, prop: 1, farOver: true, fh: [24, 38], nh: [-4, 38] })],
  },
  // Flux Trap: one squeeze out of the bottle, underarm.
  special: {
    wind: [p({ hip: [-6, 20], lean: 22, twist: 0.7, prop: 5, farOver: true, fh: [-20, 24], fs: 'grip', nh: [14, 42], nf: [-16, 0], ff: [14, 3], fa: 18, look: 'focus' })],
    hit: [p({ hip: [4, 18], lean: 36, twist: -0.7, prop: 5, farOver: true, fh: [35, 22], fs: 'grip', nh: [-18, 44], ns: 'open', nf: [-18, 1], na: -26, ff: [19, 0], head: [-1, 0, 12], look: 'focus', wind: [3, 2], smear: [{ kind: 'arc', at: [2, 44], r: 42, from: -140, to: -26, w: 9, ...HOT }] })],
    rest: [p({ hip: [0, 23], lean: 20, prop: 5, farOver: true, fh: [24, 38], fs: 'grip', nh: [-2, 40], nf: [-15, 0], ff: [15, 0], look: 'calm' })],
  },
  // Serial Burst: out of the one glove. The other hand hangs on to his belt, because this thing kicks.
  beam: {
    wind: [
      p({ hip: [-4, 23], lean: 16, twist: -0.8, nh: [-10, 30], fh: [16, 36], nf: [-17, 0], ff: [15, 0], look: 'grit', head: [0, -1, 10], wind: [0, -3] }),
      p({ hip: [-6, 20], lean: 4, twist: -1, nh: [-16, 40], ns: 'open', fh: [8, 28], nf: [-20, 0], ff: [17, 0], look: 'grit', head: [0, -1, 8], wind: [1, -5] }),
    ],
    hit: [p({ chin: true, hip: [-4, 19], lean: -10, twist: 0.9, nh: [33, 48], ns: 'open', fh: [-12, 28], nf: [-24, 0], na: -4, ff: [19, 0], fa: 10, head: [2, 0, 4], look: 'shout', wind: [-7, -2] })],
    rest: [
      p({ hip: [-4, 20], lean: 4, twist: 0.6, nh: [26, 42], ns: 'open', fh: [2, 30], nf: [-20, 0], ff: [17, 0], look: 'grit', wind: [-2, 1] }),
      p({ hip: [-2, 25], lean: 10, nh: [14, 38], fh: [18, 40], nf: [-15, 0], ff: [13, 0] }),
    ],
  },
  super: {
    wind: [
      p({ hip: [-1, 24], lean: 12, twist: 0.4, nh: [10, 40], fh: [20, 42], fs: 'grip', farOver: true, look: 'grit', head: [0, 0, 12] }),
      p({ hip: [0, 33], lean: -12, twist: 0.2, nh: [-10, 82], fh: [18, 58], fs: 'open', nf: [-10, 10], na: -30, ff: [10, 14], fa: 6, look: 'shout', wind: [0, 3] }),
    ],
    hit: [p({ chin: true, hip: [2, 13], lean: 46, twist: 0.8, nh: [27, 7], fh: [-14, 34], fs: 'open', nf: [-18, 1], na: -40, ff: [15, 0], head: [-2, 3, -14], look: 'shout', wind: [2, -8], smear: [{ kind: 'arc', at: [-4, 38], r: 48, from: 104, to: -44, w: 18, ...CHIP }] })],
    rest: [p({ hip: [0, 14], lean: 40, nh: [20, 10], fh: [2, 26], nf: [-16, 0], na: -20, ff: [13, 0], look: 'grit' }), p({ hip: [-1, 22], lean: 20, nh: [10, 32], fh: [18, 36], look: 'focus' })],
  },
} satisfies Record<string, Swing>;
