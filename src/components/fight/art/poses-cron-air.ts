// Cron's blows in the air. Up there he hangs from nothing, like a hand from its axle.

import type { MoveId } from '@/lib/games/fight';
import type { Swing } from './book';
import { EDGE, p, STAB, THIN } from './poses-cron-stance';

export const CRON_MOVES_AIR: Partial<Record<MoveId, Swing>> = {
  airLight: {
    wind: [p({ hip: [-1, 34], lean: 6, twist: 0.5, farOver: true, fh: [8, 50], short: 10, nh: [-16, 42], long: 190, nf: [-10, 14], na: -20, ff: [10, 18], look: 'focus' })],
    hit: [p({ hip: [3, 34], lean: 22, twist: -0.8, farOver: true, fh: [39, 42], short: -16, nh: [-18, 50], long: 176, nf: [-16, 15], na: -46, ff: [10, 22], fa: 4, look: 'focus', wind: [4, 4], smear: [{ kind: 'streak', a: [4, 52], b: [64, 36], w: 11, ...STAB }] })],
    rest: [p({ hip: [1, 34], lean: 12, twist: -0.4, farOver: true, fh: [30, 46], short: 20, nh: [-16, 44], nf: [-12, 13], na: -24, ff: [10, 18], look: 'focus' })],
  },
  airLight2: {
    wind: [p({ hip: [-2, 34], lean: -2, twist: -0.8, nh: [-18, 62], long: 146, nb: -1, fh: [18, 48], short: 60, nf: [-9, 14], na: -20, ff: [11, 18], look: 'grit' })],
    hit: [p({ hip: [4, 33], lean: 20, twist: 1, chin: true, nh: [38, 40], long: -14, fh: [-10, 50], short: 160, nf: [-15, 14], na: -40, ff: [14, 20], fa: 6, look: 'grit', wind: [5, 5], smear: [{ kind: 'arc', at: [4, 44], r: 66, from: 104, to: -14, w: 18, ...EDGE }] })],
    rest: [p({ hip: [2, 34], lean: 14, twist: 0.6, nh: [26, 30], long: -34, fh: [0, 46], short: 130, nf: [-12, 13], na: -24, ff: [12, 18], look: 'focus' })],
  },
  // A whole turn upwards, blades out like the hands at ten to four.
  airLight3: {
    wind: [p({ hip: [0, 31], lean: 24, twist: 0.6, nh: [10, 24], long: -40, fh: [26, 34], short: -20, nf: [-10, 16], ff: [10, 20], look: 'grit', wind: [0, 4] })],
    hit: [p({ hip: [2, 36], lean: -12, twist: 0.7, chin: true, nh: [28, 66], long: 58, fh: [-14, 40], short: 238, nf: [-4, 10], na: -40, ff: [14, 16], fa: 10, head: [0, 1, -10], look: 'grit', wind: [2, -8], smear: [{ kind: 'arc', at: [4, 52], r: 56, from: -190, to: 58, w: 16, ...EDGE }] })],
    rest: [p({ hip: [1, 35], lean: -4, twist: 0.4, nh: [16, 70], long: 92, fh: [-4, 42], short: 210, nf: [-8, 12], na: -24, ff: [12, 17], look: 'focus' })],
  },
  // Both points down, and all of him behind them.
  airHeavy: {
    wind: [p({ hip: [-1, 38], lean: -8, chin: true, nh: [6, 74], long: -60, fh: [16, 74], short: -64, nb: -1, nf: [-10, 22], na: -20, ff: [12, 26], fa: -10, look: 'grit', wind: [0, -4] })],
    hit: [p({ hip: [2, 42], lean: 24, chin: true, nh: [22, 40], long: -80, fh: [30, 40], short: -78, nf: [-20, 34], na: -50, ff: [-4, 24], fa: -60, head: [1, 2, 6], look: 'shout', wind: [1, 16], smear: [{ kind: 'streak', a: [6, 92], b: [28, 2], w: 32, ...STAB }] })],
    rest: [p({ hip: [1, 36], lean: 18, nh: [18, 36], long: -76, fh: [27, 38], short: -70, nf: [-12, 20], na: -30, ff: [8, 18], look: 'grit', wind: [1, 8] })],
  },
  // Fast Forward: flat in the air, one long line with a point at the end.
  airMix: {
    wind: [p({ hip: [-4, 34], lean: 8, twist: -1, nh: [-26, 44], long: 0, fh: [18, 50], short: 80, nf: [-10, 16], na: -20, ff: [14, 24], fa: 20, look: 'grit', wind: [-3, 1] })],
    hit: [p({ hip: [6, 36], lean: 46, twist: 1, chin: true, nh: [46, 48], long: -2, fh: [-20, 56], short: 172, nf: [-34, 30], na: -72, ff: [-14, 24], fa: -70, head: [2, 2, -26], look: 'shout', wind: [13, 4], smear: [{ kind: 'streak', a: [-60, 48], b: [86, 47.4], w: 24, ...STAB }, { kind: 'streak', a: [-78, 34], b: [-20, 38], w: 8, ...THIN }] })],
    rest: [p({ hip: [3, 34], lean: 22, twist: 0.7, nh: [34, 40], long: -14, fh: [-10, 48], short: 160, nf: [-16, 16], na: -36, ff: [8, 18], look: 'focus', wind: [4, 3] })],
  },
};
