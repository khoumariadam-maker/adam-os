// Watchdog's poses. Slow, square, and every blow starts in the hips: he moves like something with a lot of weight in it.
// Here: everything that is no attack. The blows are in poses-watchdog-blows.ts and -far.ts, the form in -form.ts.

import type { Book, Swing } from './book';
import { BLOWS } from './poses-watchdog-blows';
import { FAR_MOVES } from './poses-watchdog-far';
import { WILD_BOOK } from './poses-watchdog-form';
import { G, p, up, upAll } from './poses-watchdog-kit';
import { JAW, JETS, OPEN } from './watchdog-parts';

const down = p({ hip: [2, 17], rot: -90, lean: 0, nh: [-6, 40], fh: [-6, 54], nf: [4, -6], ff: [8, -3], look: 'hurt', prop: 1 });

/** The blows of the air, a little off the floor of the drawing. */
const raised = Object.fromEntries((['airLight', 'airLight2', 'airLight3', 'airHeavy', 'airMix'] as const).map((m) => [m, upAll(7, FAR_MOVES[m]!)] as [string, Swing]));

export const WATCHDOG: Book = {
  guard: G,
  idle: [G, p({ hip: [-2, 21.6], lean: 7, nh: [-4, 22], fh: [24, 30], prop: 2 })],
  walk: [
    p({ hip: [0, 22], lean: 9, nf: [-15, 1], na: -16, ff: [16, 0], fa: 8, nh: [4, 24], fh: [18, 30] }),
    p({ hip: [0, 24], lean: 8, nf: [0, 6], ff: [4, 0], nh: [0, 24], fh: [22, 31] }),
    p({ hip: [0, 22], lean: 9, nf: [16, 0], na: 8, ff: [-15, 1], fa: -16, nh: [-8, 24], fh: [26, 32] }),
    p({ hip: [0, 24], lean: 8, nf: [4, 0], ff: [0, 6], nh: [-4, 24], fh: [22, 32] }),
  ],
  back: [
    p({ hip: [-3, 22], lean: 0, nf: [-16, 0], ff: [13, 0], fa: 8, nh: [-2, 28], fh: [22, 36] }),
    p({ hip: [-3, 24], lean: -1, nf: [-4, 0], ff: [0, 5], nh: [-2, 29], fh: [22, 37] }),
    p({ hip: [-3, 22], lean: 0, nf: [11, 0], na: 8, ff: [-14, 0], nh: [-2, 28], fh: [22, 36] }),
    p({ hip: [-3, 24], lean: -1, nf: [-2, 5], ff: [-3, 0], nh: [-2, 29], fh: [22, 37] }),
  ],
  crouch: p({ hip: [-2, 15], lean: 20, nh: [-16, 18], fh: [18, 16], look: 'grit' }),
  jump: [
    up(2, p({ hip: [0, 28], lean: 4, nf: [-10, 4], na: -30, ff: [10, 10], fa: -10, nh: [-20, 34], fh: [20, 56] })),
    up(2, p({ hip: [0, 30], lean: 10, nf: [-10, 12], na: -14, ff: [11, 16], nh: [-12, 34], fh: [24, 44] })),
    up(2, p({ hip: [0, 29], lean: 2, nf: [-13, 6], na: -8, ff: [12, 4], fa: 6, nh: [-22, 54], fh: [26, 56] })),
  ],
  land: p({ hip: [-2, 14], lean: 24, nh: [-14, 18], fh: [22, 16], nf: [-16, 0], ff: [15, 0], look: 'grit' }),
  dash: [
    p({ hip: [2, 20], lean: 24, nf: [-18, 0], na: -24, ff: [14, 4], fa: 8, nh: [-16, 26], fh: [26, 34], look: 'grit' }),
    p({ hip: [6, 19], lean: 34, nf: [-22, 4], na: -40, ff: [16, 1], nh: [-18, 28], fh: [28, 28], look: 'grit' }),
    p({ hip: [2, 21], lean: 18, nf: [-15, 0], na: -10, ff: [16, 0], nh: [-10, 24], fh: [26, 32] }),
  ],
  backdash: [
    p({ hip: [-5, 22], lean: -8, nf: [-16, 0], ff: [14, 3], fa: 18, nh: [-4, 30], fh: [20, 38] }),
    p({ hip: [-6, 23], lean: -14, nf: [-14, 5], ff: [15, 7], fa: 24, nh: [-6, 32], fh: [18, 42] }),
    p({ hip: [-4, 18], lean: 14, nf: [-16, 0], ff: [14, 0], nh: [-6, 22], fh: [20, 26] }),
  ],
  // Both forearms together: a gate that shuts.
  block: p({ hip: [-5, 20], lean: 8, twist: 0.7, nf: [-17, 0], ff: [13, 0], nh: [17, 55], fh: [22, 46], head: [-2, -1, 6], look: 'grit' }),
  blockstun: p({ hip: [-9, 19], lean: 0, twist: 0.7, nf: [-19, 0], ff: [12, 0], fa: 6, nh: [12, 55], fh: [17, 46], head: [-3, -1, 4], look: 'grit' }),
  hurt: [
    p({ hip: [-5, 22], lean: -16, twist: -0.3, head: [-2, 0, -14], nh: [-26, 32], fh: [16, 26], nf: [-16, 0], ff: [13, 2], fa: 14, look: 'hurt', prop: 1 }),
    p({ hip: [-8, 20], lean: 28, head: [3, -2, 14], nh: [-6, 14], fh: [20, 18], nf: [-17, 0], ff: [11, 0], look: 'hurt', prop: 1 }),
  ],
  launched: p({ hip: [0, 32], lean: -18, rot: -20, nh: [-24, 56], fh: [22, 60], ns: 'open', fs: 'open', nf: [4, 10], ff: [18, 16], na: -14, fa: 8, look: 'hurt', prop: 1 }),
  down,
  rise: [
    p({ hip: [-6, 13], lean: 30, nh: [-20, 8], fh: [18, 10], ns: 'open', nf: [6, 0], ff: [16, 0], look: 'hurt', prop: 2 }),
    p({ hip: [-4, 16], lean: 36, nh: [6, 10], fh: [20, 14], nf: [-16, 0], na: -10, ff: [13, 0], look: 'grit', prop: 2 }),
  ],
  broken: [
    p({ hip: [-4, 20], lean: 20, head: [3, -2, 22], nh: [-2, 14], fh: [20, 14], ns: 'open', fs: 'open', nf: [-13, 0], ff: [11, 0], look: 'out', prop: 0 }),
    p({ hip: [-6, 22], lean: -8, head: [-2, 0, -14], nh: [-20, 20], fh: [10, 18], ns: 'open', fs: 'open', nf: [-15, 0], ff: [12, 0], look: 'out', prop: 0 }),
  ],
  // He plugs a fist into the board and lets the current come up.
  charge: [
    p({ hip: [-2, 16], lean: 30, twist: 0.4, nh: [16, 14], fh: [10, 30], nf: [-17, 0], ff: [17, 0], head: [2, 1, -4], look: 'grit', prop: 1 }),
    p({ hip: [-2, 15], lean: 31, twist: 0.4, nh: [16, 14], fh: [10, 28], nf: [-17, 0], ff: [17, 0], head: [2, 2, -6], look: 'grit', prop: 2 }),
  ],
  // Fists together like two gears, then the whole machine opens up.
  overclock: {
    wind: [
      p({ hip: [-1, 17], lean: 18, nh: [-22, 36], fh: [30, 38], look: 'grit', prop: 2 }),
      p({ hip: [-1, 15], lean: 22, twist: 0.6, nh: [16, 34], fh: [28, 34], look: 'grit', prop: 1 }),
    ],
    go: [
      p({ hip: [-1, 22], lean: -8, nh: [-30, 52], fh: [32, 54], nf: [-18, 0], ff: [18, 0], head: [0, 2, -10], look: 'shout', prop: OPEN + JAW }),
      p({ hip: [-1, 21], lean: -6, nh: [-30, 48], fh: [32, 50], nf: [-18, 0], ff: [18, 0], head: [0, 2, -12], look: 'shout', prop: OPEN + JAW }),
      p({ hip: [-2, 21], lean: 4, nh: [-14, 28], fh: [28, 34], nf: [-16, 0], ff: [16, 0], look: 'focus', prop: 9 }),
    ],
  },
  win: [
    p({ hip: [-2, 24], lean: -4, nh: [-16, 26], fh: [20, 66], look: 'smile', prop: 9 }),
    p({ hip: [-2, 23], lean: -2, nh: [-16, 25], fh: [20, 70], look: 'smile', prop: 9 }),
  ],
  // Folds up and switches off.
  lose: [
    p({ hip: [-4, 15], lean: 34, nh: [-4, 10], fh: [16, 10], ns: 'open', fs: 'open', nf: [-14, 0], ff: [12, 0], head: [3, -4, 26], look: 'out', prop: 0 }),
    p({ hip: [-4, 14], lean: 36, nh: [-4, 9], fh: [16, 9], ns: 'open', fs: 'open', nf: [-14, 0], ff: [12, 0], head: [3, -5, 30], look: 'out', prop: 0 }),
  ],
  // Starts up: lights off, on, and he straightens.
  enter: [
    p({ hip: [-4, 15], lean: 34, nh: [-4, 10], fh: [16, 10], nf: [-14, 0], ff: [12, 0], head: [3, -4, 26], look: 'out', prop: 0 }),
    p({ hip: [-4, 16], lean: 30, nh: [-6, 12], fh: [18, 12], nf: [-14, 0], ff: [12, 0], head: [3, -2, 14], look: 'hurt', prop: 1 }),
    p({ hip: [-2, 24], lean: -4, nh: [-18, 28], fh: [22, 32], head: [0, 1, -8], look: 'calm', prop: 2 }),
  ],
  // Lets the seconds run on the display, scratches behind one ear, looks round for whoever it is waiting for.
  bored: [
    p({ hip: [-2, 22], lean: 4, nh: [-4, 24], fh: [20, 44], fs: 'open', head: [1, -1, 16], look: 'calm', prop: 9 }),
    p({ hip: [-3, 22], lean: 2, twist: -0.3, nh: [-24, 62], ns: 'open', nb: -1, fh: [20, 30], head: [2, 0, 10], look: 'calm', prop: 8 }),
    p({ hip: [-3, 22], lean: 3, twist: -0.3, nh: [-20, 68], ns: 'open', nb: -1, fh: [20, 30], head: [3, -1, 18], look: 'smile', prop: 7 }),
    p({ hip: [-2, 23], lean: -4, nh: [-8, 24], fh: [22, 30], head: [-3, 1, -12], look: 'focus', prop: 6 }),
  ],
  // It does not fly, it is held up: four thrusters and a lot of noise.
  fly: {
    hover: [
      up(3, p({ hip: [-2, 34], lean: 10, nh: [-20, 32], fh: [26, 36], nf: [-12, 12], na: -14, ff: [12, 14], fa: 4, look: 'focus', prop: JETS + 3 })),
      up(3, p({ hip: [-2, 35], lean: 7, nh: [-22, 36], fh: [27, 40], nf: [-13, 14], na: -10, ff: [12, 12], fa: 8, look: 'focus', prop: JETS + 2 })),
    ],
    ahead: p({ hip: [-2, 35], lean: 62, nh: [-20, 26], fh: [22, 26], nf: [-30, 28], na: -76, ff: [-24, 36], fa: -70, head: [-3, 7, -26], look: 'grit', prop: JETS + 3 }),
    back: p({ hip: [2, 32], lean: -16, nh: [6, 34], fh: [28, 46], nf: [10, 12], na: 34, ff: [24, 18], fa: 40, head: [1, -1, 6], look: 'focus', prop: JETS + 3 }),
    up: p({ hip: [0, 36], lean: 2, nh: [-20, 28], fh: [18, 78], nf: [-8, 13], na: -20, ff: [8, 18], fa: -12, head: [0, 1, -16], look: 'grit', prop: JETS + 3 }),
    down: p({ hip: [0, 34], lean: 22, nh: [-30, 54], fh: [30, 58], nb: -1, nf: [-14, 14], na: 10, ff: [16, 14], fa: 10, head: [2, -1, 14], look: 'grit', prop: 3 }),
  },
  airBlock: p({ hip: [-4, 33], lean: 12, twist: 0.7, nh: [15, 58], fh: [21, 46], nf: [-6, 18], na: 10, ff: [12, 24], fa: 20, head: [-2, -2, 8], look: 'grit', prop: JETS + 2 }),
  // Folds into a crate, and comes out of it swinging.
  chase: [
    p({ hip: [2, 32], lean: 48, nh: [14, 28], fh: [20, 32], nf: [-10, 17], na: -20, ff: [8, 16], head: [-3, -1, 24], look: 'grit', prop: JETS + 1 }),
    p({ hip: [0, 32], lean: -10, twist: -0.5, nh: [-28, 56], fh: [26, 50], nf: [-14, 14], na: -20, ff: [14, 18], look: 'shout', prop: JETS }),
  ],
  // Leans into its own beam with everything it weighs.
  strain: [
    p({ hip: [-2, 15], lean: 24, nh: [-30, 20], fh: [20, 15], ns: 'open', nf: [-28, 0], na: -20, ff: [20, 0], head: [0, 2, -10], look: 'grit', prop: OPEN + JAW }),
    p({ hip: [-4, 14], lean: 20, nh: [-32, 23], fh: [19, 14], ns: 'open', nf: [-28, 0], na: -20, ff: [20, 0], head: [1, 1, -4], look: 'shout', prop: OPEN + JAW }),
  ],
  // Bent over the blow like a tin can.
  hurtLow: [
    p({ hip: [-8, 19], lean: 40, twist: 0.2, head: [4, -1, 22], nh: [12, 18], fh: [16, 26], ns: 'open', fs: 'open', nf: [-18, 0], ff: [10, 0], look: 'hurt', prop: 1 }),
    p({ hip: [-10, 21], lean: 22, twist: -0.4, head: [3, -2, 26], nh: [-30, 30], fh: [8, 14], fs: 'open', nf: [-14, 0], ff: [10, 5], fa: 30, look: 'hurt', prop: 1 }),
  ],
  // A safe thrown out of a window, sideways.
  blown: [
    p({ hip: [4, 36], lean: 26, rot: -88, nh: [24, 30], fh: [40, 36], ns: 'open', fs: 'open', nf: [-4, 14], na: -10, ff: [18, 16], fa: 14, head: [3, -3, 30], look: 'hurt', prop: 1 }),
    p({ hip: [4, 36], lean: 30, rot: -94, nh: [32, 24], fh: [36, 44], ns: 'open', fs: 'open', nf: [8, 14], na: 10, ff: [8, 13], fa: -6, head: [3, -3, 34], look: 'hurt', prop: 1 }),
  ],
  spiked: up(6, p({ hip: [0, 47], lean: 10, rot: -164, nh: [-22, 74], fh: [24, 78], ns: 'open', fs: 'open', nf: [-14, 20], na: -20, ff: [12, 24], fa: 10, look: 'hurt', prop: 1 })),
  tripped: p({ hip: [-2, 26], lean: 16, rot: -46, nh: [-26, 40], fh: [28, 52], ns: 'open', fs: 'open', nf: [18, 20], na: 40, ff: [28, 26], fa: 50, head: [0, 0, 18], look: 'hurt', prop: 1 }),
  // Pressed flat: arms, legs and all, and a dent the shape of a robot.
  splat: p({ hip: [-8, 32], lean: -14, nh: [-32, 66], fh: [18, 72], nb: -1, fb: -1, ns: 'open', fs: 'open', nf: [-22, 10], na: -30, ff: [12, 14], fa: 30, head: [-3, -2, -22], look: 'hurt', prop: 1 }),
  // The knees go first, then the lights.
  crumple: [
    p({ hip: [-6, 18], lean: -10, nh: [-24, 26], fh: [16, 22], ns: 'open', fs: 'open', nf: [-16, 0], ff: [10, 0], head: [-2, 0, -18], look: 'hurt', prop: 1 }),
    p({ hip: [-6, 11], lean: 22, nh: [-12, 6], fh: [18, 8], ns: 'open', fs: 'open', nf: [-26, 1], na: -50, ff: [10, 0], head: [3, -4, 28], look: 'out', prop: 0 }),
    p({ hip: [-2, 14], lean: 62, nh: [14, 7], fh: [34, 7], ns: 'open', fs: 'open', nf: [-26, 6], na: -70, ff: [-14, 6], fa: -60, head: [2, -6, 20], look: 'out', prop: 0 }),
  ],
  moves: { ...BLOWS, ...FAR_MOVES, ...raised },
  form: WILD_BOOK,
};
