// Baud in the air, and everything that costs her charge: the screech, the line along the floor, the tone, and hanging up.

import type { Book } from './book';
import { DEEP, f, n, p, TONE } from './poses-baud-kit';

/** Ankles together, as one sits on a swing. */
const TUCK = { nf: [-9, 13] as const, ff: [4, 16] as const, na: -26, fa: -14 };

export const BAUD_AIR: Book['moves'] = {
  airLight: {
    wind: [n([[-24, 66], [-32, 56]], { hip: [-2, 34], lean: -4, twist: -0.8, nh: [-14, 62], fh: [16, 48], ...TUCK, look: 'focus' }, -110)],
    hit: [n([[36, 34], [45, 24]], { hip: [2, 34], lean: 18, twist: 0.9, nh: [26, 42], ...TUCK, look: 'focus', wind: [4, 4], smear: [{ kind: 'arc', at: [2, 44], r: 56, from: 110, to: -24, w: 12, ...TONE }] }, -40)],
    rest: [n([[20, 24], [18, 14]], { hip: [1, 33], lean: 10, twist: 0.3, nh: [18, 36], ...TUCK }, -110)],
  },
  // The other way: up from under his chin.
  airLight2: {
    wind: [f([[8, 16], [-4, 8]], { hip: [-2, 33], lean: 16, twist: 0.3, fh: [14, 28], fs: 'grip', nf: [-12, 14], na: -30, ff: [10, 20], fa: 0, look: 'focus' }, 190)],
    hit: [f([[36, 72], [40, 78]], { hip: [2, 35], lean: -10, twist: -0.8, fh: [27, 64], fs: 'grip', nf: [-8, 8], na: -40, ff: [14, 24], fa: 10, head: [0, 0, -10], look: 'shout', wind: [3, -5], smear: [{ kind: 'arc', at: [0, 44], r: 56, from: -48, to: 48, w: 13, ...TONE }] }, 62)],
    rest: [f([[22, 78], [10, 80]], { hip: [1, 34], lean: -4, twist: -0.3, fh: [20, 62], fs: 'grip', ...TUCK }, 190)],
  },
  // A pirouette: once with her back to him, once face to face.
  airLight3: {
    wind: [n([[-24, 40], [-36, 44]], { hip: [-1, 34], lean: 2, twist: -1, nh: [-16, 42], fh: [8, 44], nf: [-5, 5], na: -50, ff: [2, 8], fa: -40, look: 'focus', wind: [-4, 2] }, 160)],
    hit: [
      f([[36, 40], [46, 36]], { hip: [0, 34], lean: 6, twist: 0.9, fh: [27, 44], fs: 'grip', nearUnder: false, nh: [-18, 50], ns: 'open', nf: [-4, 4], na: -54, ff: [3, 7], fa: -44, look: 'focus', wind: [-7, 5], smear: [{ kind: 'arc', at: [0, 40], r: 62, from: 200, to: 4, w: 11, flat: 0.3, back: true, ...TONE }] }, -14),
      n([[42, 38], [47, 38]], { hip: [2, 34], lean: 10, twist: 1, nh: [31, 39], fh: [-16, 50], fs: 'open', nf: [-3, 4], na: -54, ff: [6, 10], fa: -30, look: 'shout', wind: [9, 6], smear: [{ kind: 'arc', at: [0, 38], r: 64, from: -200, to: -4, w: 16, flat: 0.32, back: true, ...DEEP }] }, 4),
    ],
    rest: [n([[24, 24], [16, 18]], { hip: [1, 33], lean: 8, twist: 0.4, nh: [20, 34], ...TUCK, wind: [2, 4] }, 200)],
  },
  // Drop call: folded over, both hands, straight down.
  airHeavy: {
    wind: [n([[-14, 104], [-28, 92]], { hip: [-2, 35], lean: -20, twist: 0.2, nh: [-6, 86], ns: 'grip', fh: [6, 84], fs: 'grip', nf: [-14, 18], na: -40, ff: [4, 22], fa: -20, look: 'grit', head: [0, 0, 2], wind: [0, -3] }, -120)],
    hit: [n([[34, 14], [36, 7]], { hip: [3, 38], lean: 52, twist: 0.4, nh: [30, 22], ns: 'grip', fh: [26, 18], fs: 'grip', head: [-2, 2, -6], nf: [-20, 34], na: -50, ff: [-8, 24], fa: -50, look: 'shout', wind: [4, 13], smear: [{ kind: 'arc', at: [0, 40], r: 58, from: 112, to: -44, w: 22, ...DEEP }] }, -70)],
    rest: [n([[20, 8], [10, 2]], { hip: [2, 34], lean: 30, nh: [20, 20], nf: [-12, 18], na: -30, ff: [2, 14], fa: -20, look: 'grit', wind: [2, 8] }, 200)],
  },
  // Long haul: laid out flat behind the throw.
  airMix: {
    wind: [n([[-28, 58], [-44, 48]], { hip: [-4, 34], lean: -18, twist: -1, nh: [-18, 60], fh: [20, 58], fs: 'open', nf: [-6, 12], na: -20, ff: [16, 24], fa: 20, look: 'grit', wind: [-4, 2] }, -140)],
    hit: [n([[52, 44], [64, 42]], { chin: true, hip: [4, 36], lean: 44, twist: 1, nh: [40, 44], fh: [-14, 56], fs: 'open', head: [-3, 3, -20], nf: [-28, 20], na: -60, ff: [-16, 28], fa: -60, look: 'shout', wind: [12, 4], smear: [{ kind: 'arc', at: [2, 44], r: 78, from: 172, to: 2, w: 18, flat: 0.62, ...DEEP }] }, -4)],
    rest: [n([[34, 22], [32, 12]], { hip: [2, 34], lean: 22, twist: 0.4, nh: [26, 34], nf: [-14, 14], na: -30, ff: [2, 18], fa: -20, wind: [4, 4] }, -110)],
  },
};

const HOLDS_UP = { hip: [-1, 29.6] as const, nh: [18, 74] as const, ns: 'grip' as const, nf: [-8, 0] as const, ff: [7, 0] as const };

export const BAUD_PAID: Book['moves'] = {
  // Handshake: she turns the receiver round and lets him hear it.
  shot: {
    wind: [f([[12, 56], [9, 60]], { hip: [-3, 28], lean: -8, fh: [16, 52], fs: 'grip', look: 'down', head: [0, 0, 8] }, 92)],
    hit: [p({ hip: [3, 27], lean: 12, twist: -0.4, nearUnder: false, nh: [19, 57], ns: 'open', fh: [30, 46], fs: 'grip', farOver: true, head: [-1, 1, -4], nf: [-14, 1], na: -20, ff: [14, 0], look: 'shout', wind: [4, 1], prop: f([[32, 42]], {}, 88).prop, smear: [{ kind: 'arc', at: [22, 50], r: 24, from: -70, to: 70, w: 8, ...TONE }] })],
    rest: [f([[32, 38], [36, 28]], { hip: [0, 28], lean: 4, fh: [24, 45], fs: 'grip', nf: [-10, 0], ff: [11, 0] }, -80)],
  },
  // Party line: down on one knee, and the cable runs off over the floor.
  special: {
    wind: [n([[-14, 80], [-28, 70]], { hip: [-3, 29], lean: -6, twist: -0.6, nh: [-4, 78], fh: [18, 48], fs: 'open', nf: [-10, 0], ff: [10, 0], look: 'focus' }, -110), n([[-22, 88], [-38, 74]], { hip: [-4, 30], lean: -12, twist: -0.8, nh: [-8, 80], fh: [20, 52], fs: 'open', nf: [-11, 0], ff: [11, 5], fa: 20, look: 'grit' }, -110)],
    hit: [{ ...n(null, { hip: [0, 14], lean: 34, twist: 0.8, nh: [27, 8], ns: 'flat', fh: [-15, 40], fs: 'open', head: [0, 1, -12], nf: [-17, 2], na: -46, ff: [15, 0], look: 'shout', wind: [4, 6], smear: [{ kind: 'arc', at: [0, 34], r: 48, from: 100, to: -36, w: 15, ...DEEP }] }) }],
    rest: [n([[34, 14], [20, 5], [34, 3]], { hip: [-2, 19], lean: 14, twist: -0.2, nh: [10, 26], ns: 'grip', fh: [22, 26], fs: 'grip', nf: [-15, 1], na: -30, ff: [12, 0], look: 'calm' }, 0)],
  },
  // Carrier tone: held straight out, one hand on the headset, and she listens to it go.
  beam: {
    wind: [
      f([[10, 62], [8, 66]], { hip: [-3, 27], lean: -10, fh: [15, 58], fs: 'grip', nearUnder: false, nh: [-9, 60], ns: 'flat', look: 'down', head: [0, 0, 6], wind: [1, -2] }, 94),
      f([[4, 60], [2, 64]], { hip: [-7, 24], lean: -16, twist: 0.4, fh: [10, 54], fs: 'grip', nearUnder: false, nh: [-14, 58], ns: 'flat', nf: [-18, 0], ff: [10, 0], look: 'grit', head: [0, 0, 8], wind: [2, -5] }, 94),
    ],
    hit: [f([[27, 48]], { hip: [-3, 24], lean: 10, twist: -0.8, fh: [23, 47], fs: 'grip', nearUnder: false, nh: [-9, 58], ns: 'flat', nf: [-18, 0], na: -10, ff: [16, 0], head: [-2, 0, 0], look: 'focus', wind: [9, 3], smear: [{ kind: 'arc', at: [18, 48], r: 27, from: -80, to: 80, w: 7, ...TONE }] }, 2)],
    rest: [f([[35, 34], [38, 24]], { hip: [-2, 26], lean: 2, fh: [26, 42], fs: 'grip', nf: [-13, 0], ff: [11, 0], look: 'calm' }, -80)],
  },
  // Hang up: it rings and rings. She looks at the receiver, and puts it down.
  super: {
    wind: [n([[17, 71], [16, 74]], { ...HOLDS_UP, nh: [17, 62], lean: 0, look: 'down', head: [0, 0, 4] }, 88)],
    hit: [
      n([[21, 82]], { ...HOLDS_UP, lean: -2, nh: [20, 76], fh: [-9, 34], look: 'calm', head: [0, 0, -8], wind: [2, -3], smear: [{ kind: 'arc', at: [23, 90], r: 22, from: -60, to: 60, w: 5, ...TONE }, { kind: 'arc', at: [23, 90], r: 22, from: 240, to: 120, w: 5, ...TONE }] }, 80),
      n([[17, 82]], { ...HOLDS_UP, lean: -3, nh: [18, 77], fh: [-9, 34], look: 'calm', head: [0, 0, -10], wind: [-1, -4], smear: [{ kind: 'arc', at: [18, 91], r: 27, from: -60, to: 60, w: 5, ...TONE }, { kind: 'arc', at: [18, 91], r: 27, from: 240, to: 120, w: 5, ...TONE }] }, 102),
      n([[33, 13]], { chin: true, hip: [4, 19], lean: 40, twist: 0.9, nh: [31, 18], ns: 'grip', fh: [-12, 40], fs: 'open', head: [-2, 1, -14], nf: [-17, 1], na: -30, ff: [17, 0], look: 'shout', wind: [3, 9], smear: [{ kind: 'arc', at: [0, 40], r: 54, from: 74, to: -36, w: 20, ...DEEP }] }, -4),
    ],
    rest: [
      p({ hip: [-1, 29], lean: 0, nh: [17, 62], ns: 'point', nearUnder: false, look: 'down', head: [0, 0, 6], nf: [-8, 0], ff: [7, 0] }),
      p({ hip: [-1, 29.6], lean: -2, nh: [17, 63], ns: 'point', nearUnder: false, look: 'smile', head: [0, 0, -4] }),
    ],
  },
};
