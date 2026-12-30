// Adam as Root. He doesn't hop about any more: he stands wide and open, glides where he used to run, and uses both
// arms, because both of them are weapons now.

import type { Book } from './book';
import type { Pose } from './pose';
import { HOT, p as from } from './poses-adam-base';

const LIVE = { c: 'green', core: 'white' } as const;
const G: Pose = from({
  hip: [-2, 27], lean: 4, twist: 0.25, nh: [-10, 29], ns: 'open', fh: [25, 50], fs: 'open', nf: [-17, 0], ff: [14, 0], head: [0, 0, 2], wind: [2, -1],
});
const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });

export const ADAM_ROOT: NonNullable<Book['form']> = {
  guard: G,
  idle: [G, p({ hip: [-2, 25.6], lean: 6, nh: [-12, 27], fh: [26, 47], head: [0, -0.4, 3], wind: [3, 1] })],
  walk: [
    p({ hip: [2, 25], lean: 14, nf: [-17, 3], na: -30, ff: [18, 1], fa: 8, nh: [-8, 28], fh: [26, 46], wind: [4, 0] }),
    p({ hip: [2, 26.6], lean: 12, nf: [-2, 5], na: -10, ff: [6, 1], nh: [-10, 28], fh: [26, 48], wind: [4, 1] }),
    p({ hip: [2, 25], lean: 14, nf: [18, 1], na: 8, ff: [-15, 3], fa: -30, nh: [-12, 28], fh: [25, 46], wind: [4, 0] }),
    p({ hip: [2, 26.6], lean: 12, nf: [7, 1], ff: [-1, 5], fa: -10, nh: [-10, 28], fh: [26, 48], wind: [4, 1] }),
  ],
  back: [
    p({ hip: [-4, 26], lean: -6, nf: [-18, 1], na: 6, ff: [13, 1], fa: 12, nh: [-2, 34], fh: [25, 56], wind: [-3, 0] }),
    p({ hip: [-4, 27.4], lean: -8, nf: [-7, 1], ff: [2, 5], nh: [-3, 34], fh: [25, 57], wind: [-3, 1] }),
    p({ hip: [-4, 26], lean: -6, nf: [8, 1], na: 10, ff: [-17, 1], nh: [-4, 34], fh: [24, 56], wind: [-3, 0] }),
    p({ hip: [-4, 27.4], lean: -8, nf: [-3, 5], ff: [-6, 1], nh: [-3, 34], fh: [25, 57], wind: [-3, 1] }),
  ],
  // He glides on a cushion of current, upright, one shoulder first.
  dash: [
    p({ hip: [2, 22], lean: 22, twist: -0.4, nh: [-20, 32], fh: [22, 36], nf: [-14, 3], na: -20, ff: [12, 3], look: 'grit', wind: [5, 0] }),
    p({ hip: [6, 21], lean: 34, twist: -0.7, nh: [-24, 40], fh: [24, 28], nf: [-18, 4], na: -14, ff: [14, 3], fa: 4, head: [0, 2, -16], look: 'grit', wind: [9, 1] }),
    p({ hip: [2, 23], lean: 16, nh: [-16, 34], fh: [25, 42], nf: [-15, 1], ff: [16, 0], fa: 12, wind: [4, 1] }),
  ],
  backdash: [
    p({ hip: [-6, 23], lean: -16, nh: [10, 40], ns: 'open', fh: [24, 54], nf: [-14, 3], na: 10, ff: [16, 3], fa: 20, wind: [-4, 0] }),
    p({ hip: [-7, 23], lean: -24, nh: [16, 40], ns: 'open', fh: [24, 58], nf: [-12, 4], na: 16, ff: [18, 5], fa: 26, head: [0, 0, 14], look: 'grit', wind: [-8, 1] }),
    p({ hip: [-4, 23], lean: 2, nh: [0, 34], fh: [24, 48], nf: [-17, 0], ff: [14, 0], wind: [-3, 2] }),
  ],
  // Fist against fist: he is his own circuit.
  charge: [
    p({ hip: [-1, 21], lean: 4, twist: 0, nh: [16, 41], ns: 'fist', fh: [27, 41], fs: 'fist', nf: [-20, 0], ff: [18, 0], head: [0, -1, 14], look: 'grit', wind: [2, -5] }),
    p({ hip: [-1, 20], lean: 6, twist: 0, nh: [17, 39], ns: 'fist', fh: [27, 39], fs: 'fist', nf: [-20, 0], ff: [18, 0], head: [0, -1, 16], look: 'shout', wind: [4, -7] }),
  ],
  fly: {
    hover: [
      p({ hip: [-1, 35], lean: 0, nh: [-15, 31], fh: [21, 34], fs: 'open', nf: [-6, 7], na: -44, ff: [4, 15], fa: -30, wind: [3, 3] }),
      p({ hip: [-1, 36.6], lean: 2, nh: [-16, 33], fh: [22, 36], fs: 'open', nf: [-7, 9], na: -48, ff: [3, 16], fa: -34, wind: [4, 5] }),
    ],
    ahead: p({ hip: [-4, 38], lean: 74, twist: 0.2, nh: [-26, 44], ns: 'fist', fh: [-22, 34], fs: 'fist', nf: [-33, 33], na: -84, ff: [-33, 27], fa: -84, head: [2, 6, -46], look: 'grit', wind: [10, 0] }),
    back: p({ hip: [2, 35], lean: -18, nh: [15, 24], fh: [27, 48], fs: 'open', nf: [13, 8], na: 10, ff: [20, 16], fa: 14, head: [0, 0, 12], wind: [-8, 2] }),
    up: p({ hip: [0, 38], lean: -6, nh: [-19, 36], ns: 'fist', fh: [12, 28], fs: 'fist', nf: [-4, 7], na: -74, ff: [2, 9], fa: -70, head: [0, 1, -26], look: 'grit', wind: [2, -7] }),
    down: p({ hip: [4, 50], lean: 0, rot: 142, nh: [-16, 58], ns: 'fist', fh: [18, 60], fs: 'fist', nf: [-3, 22], na: -76, ff: [3, 24], fa: -76, head: [0, 1, -20], look: 'grit', wind: [1, -8] }),
  },
  // One finger up: root is one user, and it is him.
  win: [
    p({ hip: [-1, 28.4], lean: -4, twist: 0.3, nh: [13, 74], ns: 'point', fh: [13, 29], fs: 'fist', nf: [-10, 0], ff: [10, 0], look: 'smile', head: [0, 0, -6], wind: [3, 0] }),
    p({ hip: [-1, 27.6], lean: -2, twist: 0.3, nh: [14, 71], ns: 'point', fh: [13, 28], fs: 'fist', nf: [-10, 0], ff: [10, 0], look: 'smile', head: [0, 0, -2], wind: [5, 2] }),
  ],
  // Out of the light: he has thrown both arms down, and the jacket is gone from his chest.
  overclock: {
    wind: [G],
    go: [
      p({ hip: [0, 19], lean: 12, twist: 0, nh: [-26, 16], ns: 'fist', fh: [28, 18], fs: 'fist', nf: [-22, 0], ff: [21, 0], head: [0, 1, -10], look: 'shout', wind: [4, -8], smear: [{ kind: 'arc', at: [0, 40], r: 40, from: 70, to: -34, w: 13, ...LIVE }, { kind: 'arc', at: [0, 40], r: 40, from: 110, to: 214, w: 13, back: true, ...LIVE }] }),
      p({ hip: [0, 21], lean: 6, twist: 0, nh: [-26, 21], ns: 'fist', fh: [27, 23], fs: 'fist', nf: [-22, 0], ff: [21, 0], head: [0, 1, -14], look: 'shout', wind: [6, -9] }),
      p({ hip: [-1, 25], lean: 2, nh: [-16, 27], fh: [24, 40], nf: [-19, 0], ff: [17, 0], head: [0, 0, 6], look: 'focus', wind: [4, -4] }),
    ],
  },
  moves: {
    // Reboot, as Root: both fists as one hammer, all the way round.
    light4: {
      wind: [
        p({ hip: [-4, 24], lean: 6, twist: -1, nh: [-24, 44], ns: 'fist', fh: [-14, 50], fs: 'fist', farOver: true, nf: [-17, 0], ff: [14, 2], fa: 14, look: 'grit' }),
        p({ hip: [-8, 23], lean: -10, twist: -1, nh: [-32, 50], ns: 'fist', fh: [-24, 58], fs: 'fist', farOver: true, nf: [-18, 0], ff: [13, 6], fa: 26, head: [1, 0, 6], look: 'grit', wind: [-2, 1] }),
      ],
      hit: [p({ hip: [16, 21], lean: 24, twist: 0.4, nh: [50, 38], ns: 'fist', fh: [52, 50], fs: 'fist', farOver: true, nf: [-24, 2], na: -46, ff: [30, 0], head: [-4, 2, -10], look: 'shout', wind: [11, 0], smear: [{ kind: 'arc', at: [8, 45], r: 60, from: 205, to: -4, w: 26, flat: 0.42, ...LIVE }] })],
      rest: [
        p({ hip: [15, 20], lean: 26, twist: 0.2, nh: [42, 28], ns: 'fist', fh: [44, 38], fs: 'fist', farOver: true, nf: [-20, 0], na: -20, ff: [29, 0], look: 'grit', wind: [4, 2] }),
        p({ hip: [4, 24], lean: 14, nh: [10, 30], fh: [26, 40], nf: [-16, 0], ff: [18, 0] }),
      ],
    },
    // Force Push, as Root: two arms that cut across each other. What they started goes on without them.
    heavy3: {
      wind: [
        p({ hip: [-6, 20], lean: 18, twist: 0, nh: [-22, 26], ns: 'flat', fh: [4, 24], fs: 'flat', nf: [-19, 0], ff: [15, 0], look: 'grit', wind: [2, 1] }),
        p({ hip: [-9, 24], lean: -18, twist: -0.4, nh: [-32, 22], ns: 'flat', fh: [8, 80], fs: 'flat', nf: [-19, 0], ff: [14, 5], fa: 22, head: [1, 0, 4], look: 'shout', wind: [-3, 2] }),
      ],
      hit: [p({ hip: [16, 19], lean: 34, twist: 0.2, nh: [44, 62], ns: 'flat', fh: [48, 22], fs: 'flat', farOver: true, nf: [-26, 3], na: -54, ff: [30, 0], head: [-5, 2, -14], look: 'shout', wind: [12, 1], smear: [{ kind: 'arc', at: [2, 28], r: 56, from: -40, to: 46, w: 20, ...LIVE }, { kind: 'arc', at: [2, 58], r: 56, from: 58, to: -40, w: 20, ...LIVE }] })],
      rest: [
        p({ hip: [14, 19], lean: 28, nh: [38, 56], fh: [40, 24], farOver: true, nf: [-22, 0], na: -24, ff: [28, 0], look: 'grit', wind: [5, 2] }),
        p({ hip: [3, 24], lean: 12, nh: [6, 34], fh: [25, 42], nf: [-17, 0], ff: [18, 0] }),
      ],
    },
    // Solder Shot, as Root: he only throws his hand up. Three beads come off it.
    shot: {
      wind: [p({ hip: [-4, 23], lean: 12, twist: -0.9, nh: [-20, 18], ns: 'fist', fh: [27, 31], nf: [-18, 0], ff: [15, 0], look: 'grit', wind: [1, 1] })],
      hit: [p({ chin: true, hip: [4, 25], lean: 4, twist: 1, nh: [30, 60], ns: 'open', fh: [-18, 36], fs: 'fist', nf: [-19, 1], na: -20, ff: [18, 0], head: [-1, 0, -4], look: 'shout', wind: [5, -2], smear: [{ kind: 'arc', at: [2, 44], r: 42, from: -120, to: 30, w: 16, ...HOT }] })],
      rest: [p({ hip: [1, 25], lean: 4, twist: 0.6, nh: [18, 56], fh: [0, 38], nf: [-17, 0], ff: [16, 0] })],
    },
    // Flux Trap, as Root: one stamp, and it is everywhere.
    special: {
      wind: [p({ hip: [-4, 29], lean: -10, twist: 0.4, nh: [-20, 44], ns: 'fist', fh: [22, 56], fs: 'fist', nf: [14, 26], na: 20, ff: [-4, 0], head: [1, 0, 12], look: 'grit', wind: [0, 3] })],
      hit: [p({ hip: [6, 19], lean: 24, twist: 0.3, nh: [-20, 34], ns: 'fist', fh: [18, 26], fs: 'fist', nf: [24, 0], ff: [-18, 0], na: 0, head: [0, -1, 18], look: 'shout', wind: [2, -8], smear: [{ kind: 'streak', a: [18, 52], b: [24, 4], w: 26, ...HOT }] })],
      rest: [p({ hip: [2, 22], lean: 14, nh: [-14, 30], fh: [22, 36], nf: [18, 0], ff: [-15, 0], look: 'focus', wind: [2, -3] })],
    },
    // Serial Burst, as Root: he doesn't even brace himself.
    beam: {
      wind: [
        p({ hip: [-3, 25], lean: 6, twist: -0.6, nh: [-14, 40], ns: 'fist', fh: [14, 34], fs: 'fist', nf: [-18, 0], ff: [15, 0], head: [0, 0, 6], look: 'grit', wind: [2, -4] }),
        p({ hip: [-4, 25], lean: -4, twist: -0.8, nh: [-18, 34], ns: 'fist', fh: [13, 38], fs: 'open', nf: [-19, 0], ff: [16, 0], head: [0, 0, 4], look: 'focus', wind: [3, -6] }),
      ],
      hit: [p({ hip: [0, 26], lean: 2, twist: -0.8, fh: [36, 48], fs: 'open', farOver: true, nh: [-18, 28], ns: 'fist', nf: [-21, 0], ff: [18, 0], head: [-1, 0, 0], look: 'shout', wind: [9, -4] })],
      rest: [p({ hip: [-1, 26], lean: 4, twist: -0.4, fh: [28, 42], farOver: true, nh: [-14, 28], ns: 'fist', nf: [-18, 0], ff: [16, 0], look: 'focus' })],
    },
    final: {
      wind: [
        p({ hip: [-1, 23], lean: 16, twist: 0, nh: [18, 44], ns: 'fist', fh: [9, 48], fs: 'fist', nf: [-18, 0], ff: [17, 0], head: [0, -2, 24], look: 'grit', wind: [2, -4] }),
        p({ hip: [0, 34], lean: -16, twist: 0, nh: [-6, 86], ns: 'fist', fh: [10, 84], fs: 'fist', nf: [-10, 9], na: -40, ff: [10, 13], fa: -20, head: [1, 0, -8], look: 'shout', wind: [2, 4] }),
      ],
      hit: [
        // Into the floor with both, up to the elbow.
        p({ hip: [2, 14], lean: 58, twist: 0, nh: [22, 8], ns: 'fist', fh: [36, 10], fs: 'fist', farOver: true, nf: [-20, 0], na: -20, ff: [16, 0], head: [-2, 3, -22], look: 'shout', wind: [4, -10], smear: [{ kind: 'arc', at: [-2, 40], r: 50, from: 100, to: -40, w: 22, ...LIVE }] }),
        // Then he conducts it: one hand up, the other down, and the other way round.
        p({ hip: [-2, 27], lean: -8, twist: 0.6, nh: [20, 78], ns: 'open', fh: [16, 26], fs: 'fist', chin: true, nf: [-19, 0], ff: [17, 0], head: [0, 0, -12], look: 'shout', wind: [5, -6], smear: [{ kind: 'arc', at: [2, 48], r: 42, from: -60, to: 62, w: 13, ...LIVE }] }),
        p({ hip: [0, 24], lean: 12, twist: -0.6, nh: [-16, 24], ns: 'fist', fh: [26, 74], fs: 'open', farOver: true, nf: [-19, 0], ff: [18, 0], head: [0, 0, -14], look: 'shout', wind: [6, -5], smear: [{ kind: 'arc', at: [2, 46], r: 44, from: -50, to: 48, w: 13, ...LIVE }] }),
        // The main switch.
        p({ chin: true, hip: [6, 15], lean: 48, twist: 1, nh: [38, 12], ns: 'fist', fh: [-24, 46], fs: 'open', nf: [-24, 2], na: -40, ff: [22, 0], head: [-3, 3, -18], look: 'shout', wind: [8, -9], smear: [{ kind: 'arc', at: [0, 42], r: 56, from: 112, to: -34, w: 28, ...LIVE }, { kind: 'arc', at: [0, 42], r: 36, from: 100, to: -30, w: 8, ...HOT }] }),
      ],
      rest: [
        p({ hip: [2, 18], lean: 34, nh: [26, 16], ns: 'fist', fh: [-14, 34], nf: [-20, 0], ff: [18, 0], head: [0, 0, 10], look: 'grit', wind: [4, -4] }),
        p({ hip: [-1, 26], lean: 0, nh: [-14, 28], fh: [22, 42], nf: [-17, 0], ff: [15, 0], look: 'calm', wind: [3, 0] }),
      ],
      miss: [p({ hip: [0, 16], lean: 44, nh: [14, 12], ns: 'fist', fh: [24, 14], fs: 'fist', nf: [-18, 0], ff: [16, 0], head: [1, -1, 24], look: 'hurt', wind: [2, 2] })],
    },
  },
};
