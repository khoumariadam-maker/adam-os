// Watchdog off the leash: lower, wider, faster, never quite still. The clamps are its hands now, and every blow that
// used to end at the fist goes on for another arm's length.

import type { Book } from './book';
import { FIRE, q, qa, W, up } from './poses-watchdog-kit';
import { FAR, JAW, JETS, LEG, NEAR, OPEN } from './watchdog-parts';

const WILD_DOWN = q({ hip: [2, 17], rot: -90, lean: 0, nh: [-6, 40], fh: [-6, 54], nf: [4, -6], ff: [8, -3], head: [2, 0, 0], look: 'hurt' });

export const WILD_BOOK: NonNullable<Book['form']> = {
  guard: W,
  idle: [W, q({ hip: [-6, 18], lean: 27, nh: [-1, 14], fh: [32, 19], head: [5, 1, 0], wind: [1, 0] }), q({ hip: [-4, 19], lean: 23, twist: 0.12, nh: [2, 14], fh: [29, 21], head: [4, 3, -8] })],
  // Runs with its shoulders, not its knees.
  walk: [
    q({ hip: [0, 17], lean: 36, twist: 0.5, nh: [22, 16], fh: [10, 14], nf: [-22, 3], na: -30, ff: [20, 0], fa: 10, wind: [3, 0] }),
    q({ hip: [1, 21], lean: 32, twist: 0.1, nh: [8, 18], fh: [22, 18], nf: [-2, 8], ff: [4, 0], wind: [4, 1] }),
    q({ hip: [0, 17], lean: 36, twist: -0.4, nh: [-20, 16], fh: [36, 22], nf: [20, 0], na: 10, ff: [-20, 3], fa: -30, wind: [3, 0] }),
    q({ hip: [1, 21], lean: 32, twist: 0, nh: [0, 18], fh: [28, 20], nf: [4, 0], ff: [-2, 8], wind: [4, 1] }),
  ],
  back: [
    q({ hip: [-8, 18], lean: 10, nh: [-4, 24], fh: [28, 32], nf: [-24, 0], ff: [12, 0], fa: 14, wind: [-3, 0] }),
    q({ hip: [-8, 21], lean: 8, nh: [-6, 25], fh: [28, 34], nf: [-10, 0], ff: [-2, 7], wind: [-3, 1] }),
    q({ hip: [-8, 18], lean: 10, nh: [-4, 24], fh: [28, 32], nf: [8, 0], na: 12, ff: [-20, 0], wind: [-3, 0] }),
    q({ hip: [-8, 21], lean: 8, nh: [-6, 25], fh: [28, 34], nf: [-6, 7], ff: [-8, 0], wind: [-3, 1] }),
  ],
  crouch: q({ hip: [-4, 13], lean: 38, nh: [-18, 8], fh: [22, 8] }),
  land: q({ hip: [-2, 12], lean: 40, nh: [10, 6], fh: [32, 6], nf: [-24, 0], ff: [20, 0] }),
  jump: [
    up(6, q({ hip: [0, 30], lean: 16, nh: [-24, 28], fh: [26, 58], nf: [-14, 4], na: -40, ff: [10, 12], fa: -10, prop: JETS })),
    up(6, q({ hip: [0, 31], lean: 24, nh: [-22, 34], fh: [32, 40], nf: [-14, 14], na: -20, ff: [12, 16] })),
    up(6, q({ hip: [0, 30], lean: 14, nh: [-28, 58], fh: [30, 60], nb: -1, nf: [-16, 8], ff: [14, 6], fa: 6 })),
  ],
  dash: [
    q({ hip: [2, 16], lean: 44, nh: [-26, 24], fh: [22, 14], nf: [-24, 0], na: -30, ff: [14, 4], look: 'shout', prop: JAW + JETS, wind: [6, 0] }),
    q({ hip: [6, 22], lean: 66, nh: [-30, 30], fh: [24, 16], nf: [-32, 14], na: -70, ff: [-16, 20], fa: -60, head: [2, 6, -22], look: 'shout', prop: JAW + JETS, wind: [8, 1] }),
    q({ hip: [2, 17], lean: 32, nh: [-8, 14], fh: [32, 18], nf: [-20, 0], na: -14, ff: [20, 0], wind: [4, 0] }),
  ],
  backdash: [
    q({ hip: [-6, 20], lean: 0, nh: [4, 30], fh: [30, 40], nf: [-18, 0], ff: [16, 5], fa: 24, wind: [-4, 0] }),
    q({ hip: [-10, 26], lean: -18, nh: [6, 34], fh: [28, 46], nf: [-6, 12], na: 30, ff: [20, 14], fa: 40, prop: JETS, wind: [-6, 1] }),
    q({ hip: [-8, 15], lean: 30, nh: [-6, 10], fh: [28, 12], nf: [-24, 0], ff: [12, 0], wind: [-3, 0] }),
  ],
  block: q({ hip: [-8, 18], lean: 14, twist: 0.7, nh: [18, 56], fh: [25, 44], nf: [-22, 0], ff: [14, 0], head: [-2, -3, 10] }),
  blockstun: q({ hip: [-13, 17], lean: 4, twist: 0.7, nh: [11, 56], fh: [18, 44], nf: [-24, 0], ff: [12, 0], fa: 8, head: [-3, -2, 6] }),
  bored: [
    q({ hip: [-6, 18], lean: 28, nh: [0, 14], fh: [32, 16], fs: 'open', head: [5, -1, 14], look: 'calm' }),
    q({ hip: [-6, 18], lean: 28, nh: [0, 14], fh: [36, 12], fs: 'open', head: [5, -1, 16], look: 'grit' }),
    q({ hip: [-7, 21], lean: 4, nh: [-16, 18], fh: [28, 18], head: [2, 2, -30], look: 'shout', prop: JAW }),
    q({ hip: [-7, 21], lean: 2, nh: [-18, 20], fh: [28, 20], head: [2, 3, -36], look: 'shout', prop: JAW }),
  ],
  // Rips the current out of the board with both hands.
  charge: [
    q({ hip: [-4, 13], lean: 46, nh: [2, 15], fh: [31, 16], ns: 'grip', fs: 'grip', nf: [-26, 0], ff: [20, 0], head: [4, 5, -22], look: 'shout', prop: JAW, wind: [0, -3] }),
    q({ hip: [-4, 15], lean: 40, nh: [0, 18], fh: [29, 19], ns: 'grip', fs: 'grip', nf: [-26, 0], ff: [20, 0], head: [4, 6, -26], look: 'shout', prop: JAW, wind: [1, -5] }),
  ],
  fly: {
    hover: [
      up(6, q({ hip: [-4, 31], lean: 24, nh: [-20, 20], fh: [32, 24], nf: [-18, 8], na: -20, ff: [10, 10], prop: JETS, wind: [0, -2] })),
      up(6, q({ hip: [-4, 32], lean: 20, nh: [-24, 24], fh: [34, 28], nf: [-19, 11], na: -14, ff: [10, 8], prop: JETS, wind: [1, -3] })),
    ],
    ahead: q({ hip: [-2, 36], lean: 80, nh: [-32, 40], fh: [48, 40], fs: 'point', nf: [-34, 32], na: -84, ff: [-26, 42], fa: -80, head: [0, 9, -34], look: 'shout', prop: JAW + JETS, wind: [8, 0] }),
    back: q({ hip: [2, 33], lean: -10, nh: [10, 30], fh: [34, 48], nf: [12, 14], na: 40, ff: [24, 22], fa: 48, prop: JETS, wind: [-5, 0] }),
    up: up(6, q({ hip: [0, 36], lean: -4, nh: [-28, 26], fh: [16, 80], fb: -1, nf: [-12, 6], na: -26, ff: [4, 12], fa: -20, head: [1, 2, -26], prop: JETS, wind: [0, -6] })),
    down: q({ hip: [0, 36], lean: 56, nh: [20, 14], fh: [36, 20], ns: 'point', fs: 'point', nf: [-20, 36], na: -50, ff: [-6, 42], fa: -40, head: [2, 4, 0], look: 'shout', prop: JAW, wind: [0, 7] }),
  },
  airBlock: up(2, q({ hip: [-6, 31], lean: 16, twist: 0.7, nh: [16, 60], fh: [24, 46], nf: [-10, 16], na: 14, ff: [12, 22], fa: 24, head: [-2, -2, 10], prop: JETS })),
  // The plates keep it a hand above the floor.
  down: up(7, WILD_DOWN),
  chase: [
    q({ hip: [2, 26], lean: 56, nh: [14, 16], fh: [22, 20], nf: [-14, 12], na: -30, ff: [6, 10], head: [-2, 0, 20], prop: JETS }),
    q({ hip: [0, 33], lean: 6, twist: -0.5, nh: [-34, 50], fh: [36, 54], ns: 'point', fs: 'point', nf: [-20, 16], na: -40, ff: [10, 18], look: 'shout', prop: JAW + JETS }),
  ],
  strain: [
    q({ hip: [-4, 13], lean: 30, nh: [-34, 14], fh: [26, 13], ns: 'open', fs: 'open', nf: [-34, 0], na: -20, ff: [18, 0], head: [3, 4, -20], look: 'shout', prop: OPEN + JAW, wind: [5, 0] }),
    q({ hip: [-6, 12], lean: 26, nh: [-35, 17], fh: [26, 12], ns: 'open', fs: 'open', nf: [-34, 0], na: -20, ff: [18, 0], head: [4, 3, -14], look: 'shout', prop: OPEN + JAW, wind: [6, 1] }),
  ],
  // Head back, jaw wide, steam from both stacks: no question whose stage this is.
  win: [
    q({ hip: [-4, 23], lean: -14, nh: [-32, 20], fh: [28, 24], nf: [-20, 0], ff: [16, 0], head: [0, 3, -40], look: 'shout', prop: JAW }),
    q({ hip: [-4, 22], lean: -18, nh: [-34, 24], fh: [30, 28], nf: [-20, 0], ff: [16, 0], head: [-1, 3, -46], look: 'shout', prop: JAW }),
  ],
  overclock: {
    wind: [],
    go: [
      q({ hip: [-2, 27], lean: -20, nh: [-38, 62], fh: [36, 68], nb: -1, fb: -1, nf: [-22, 0], ff: [20, 0], head: [0, 3, -34], look: 'shout', prop: OPEN + JAW, wind: [3, -6] }),
      q({ hip: [-2, 25], lean: -16, nh: [-38, 54], fh: [38, 58], nf: [-22, 0], ff: [20, 0], head: [0, 3, -38], look: 'shout', prop: OPEN + JAW, wind: [2, -4] }),
      q({ hip: [-4, 16], lean: 34, nh: [2, 13], fh: [34, 14], nf: [-24, 0], ff: [20, 0], head: [5, 4, -14], look: 'shout', prop: JAW, wind: [1, 0] }),
    ],
  },
  moves: {
    // Kick and both fists, one after the other, without putting the foot down.
    light4: {
      wind: [q({ hip: [-6, 22], lean: 0, twist: 0.4, nh: [-30, 32], fh: [16, 38], nf: [12, 26], na: 50, ff: [-4, 0] })],
      hit: [
        q({ hip: [6, 27], lean: -34, twist: 0.6, nh: [-32, 24], fh: [4, 50], nf: [36, 40], na: 84, ff: [-4, 0], head: [0, 0, 10], look: 'shout', prop: LEG, smear: [{ kind: 'streak', a: [-10, 26], b: [40, 40], w: 34, back: true, ...FIRE }] }),
        qa(null, 8, { hip: [-11, 20], lean: 12, twist: -0.8, farOver: true, nh: [-30, 30], nf: [16, 10], na: 20, ff: [-16, 0], look: 'shout', prop: FAR, smear: [{ kind: 'streak', a: [-24, 40], b: [56, 42], w: 24, ...FIRE }] }),
        qa(4, null, { hip: [-2, 17], lean: 28, twist: 1, chin: true, fh: [-12, 30], nf: [-32, 2], na: -40, ff: [18, 0], look: 'shout', prop: NEAR + JAW, smear: [{ kind: 'streak', a: [-46, 34], b: [50, 38], w: 34, ...FIRE }] }),
      ],
      rest: [q({ hip: [10, 17], lean: 32, twist: 0.6, nh: [34, 26], fh: [10, 20], nf: [-22, 0], ff: [22, 0] })],
    },
    // Both forearms leave on their pistons at once.
    heavy3: {
      wind: [
        q({ hip: [-10, 15], lean: 16, twist: -0.4, nh: [-36, 34], fh: [-8, 48], fb: -1, nf: [-26, 0], ff: [14, 0], look: 'grit' }),
        q({ hip: [-14, 14], lean: 6, twist: -0.4, nh: [-44, 40], fh: [-18, 52], fb: -1, nf: [-28, 0], ff: [12, 7], fa: 24, look: 'shout', prop: JAW }),
      ],
      hit: [qa(-4, 12, { hip: [2, 16], lean: 40, twist: 0.5, chin: true, nf: [-32, 2], na: -44, ff: [22, 0], head: [-1, 5, -16], look: 'shout', prop: NEAR + FAR + JAW, smear: [{ kind: 'streak', a: [-50, 34], b: [50, 30], w: 30, ...FIRE }, { kind: 'streak', a: [-40, 58], b: [60, 48], w: 26, back: true, ...FIRE }] })],
      rest: [qa(-6, 8, { hip: [2, 16], lean: 38, twist: 0.5, chin: true, nf: [-30, 0], na: -20, ff: [22, 0], prop: NEAR + FAR }), q({ hip: [4, 17], lean: 30, nh: [20, 16], fh: [36, 22], nf: [-22, 0], ff: [20, 0] })],
    },
    // Tears the floor open: one clamp in, and up with it.
    smash: {
      wind: [
        q({ hip: [-6, 20], lean: -10, nh: [-34, 66], fh: [6, 80], nb: -1, fb: -1, ns: 'point', fs: 'point', look: 'shout', prop: JAW }),
        q({ hip: [-8, 24], lean: -26, nh: [-40, 72], fh: [-14, 88], nb: -1, fb: -1, ns: 'point', fs: 'point', nf: [-20, 0], ff: [14, 6], fa: 20, head: [0, 2, -30], look: 'shout', prop: JAW + JETS }),
      ],
      hit: [q({ hip: [14, 12], lean: 66, chin: true, nh: [44, 14], fh: [56, 16], ns: 'grip', fs: 'grip', nf: [-26, 2], na: -46, ff: [22, 0], head: [-2, 9, -30], look: 'shout', prop: JAW, smear: [{ kind: 'arc', at: [6, 34], r: 66, from: 142, to: -24, w: 38, ...FIRE }] })],
      rest: [q({ hip: [13, 13], lean: 60, nh: [42, 14], fh: [54, 16], ns: 'grip', fs: 'grip', nf: [-24, 0], na: -30, ff: [22, 0], head: [0, 7, -20], prop: JAW }), q({ hip: [4, 17], lean: 36, nh: [16, 12], fh: [36, 14], nf: [-22, 0], ff: [20, 0] })],
    },
    ram: {
      wind: [q({ hip: [-8, 13], lean: 50, nh: [-34, 24], fh: [4, 8], nf: [-28, 0], na: -26, ff: [8, 0], head: [3, 6, -26], look: 'shout', prop: JAW + JETS })],
      hit: [q({ hip: [0, 32], lean: 84, nh: [48, 26], fh: [52, 50], ns: 'point', fs: 'point', nf: [-34, 30], na: -88, ff: [-28, 40], fa: -84, head: [0, 10, -34], look: 'shout', prop: JAW + JETS, smear: [{ kind: 'arc', at: [26, 40], r: 50, from: -62, to: 62, w: 16, ...FIRE }], wind: [9, 0] })],
      rest: [q({ hip: [4, 16], lean: 46, nh: [36, 10], fh: [44, 14], nf: [-26, 0], na: -30, ff: [18, 0], prop: JAW })],
    },
    // Beats its own chest open; three rings come out.
    shot: {
      wind: [q({ hip: [-6, 20], lean: 0, nh: [-38, 48], fh: [42, 52], nb: -1, fb: -1, look: 'shout', prop: JAW })],
      hit: [q({ hip: [0, 18], lean: 20, twist: 0.4, nh: [16, 36], fh: [30, 40], nf: [-24, 0], ff: [20, 0], head: [4, 3, -18], look: 'shout', prop: JAW, smear: [{ kind: 'arc', at: [8, 40], r: 40, from: 160, to: 30, w: 12, ...FIRE }] })],
      rest: [q({ hip: [-2, 18], lean: 24, nh: [10, 24], fh: [34, 28] })],
    },
    special: {
      wind: [q({ hip: [-10, 17], lean: 6, twist: 0.3, nh: [-30, 40], fh: [2, 52], ns: 'point', fs: 'point', nf: [-24, 0], ff: [12, 5], fa: 18, look: 'shout', prop: JAW })],
      hit: [qa(-2, 10, { hip: [4, 16], lean: 30, twist: 0.5, farOver: true, ns: 'flat', fs: 'flat', nf: [-26, 0], na: -26, ff: [22, 0], head: [2, 5, -20], look: 'shout', prop: JAW, smear: [{ kind: 'streak', a: [-20, 40], b: [56, 42], w: 30, ...FIRE }] })],
      rest: [q({ hip: [-14, 15], lean: -8, twist: 0.1, farOver: true, nh: [6, 24], fh: [22, 38], ns: 'flat', fs: 'flat', nf: [-28, 0], ff: [8, 8], fa: 30, look: 'grit' }), q({ hip: [-6, 18], lean: 20, nh: [4, 16], fh: [32, 24], ns: 'grip', fs: 'grip' })],
    },
    beam: {
      wind: [q({ hip: [-8, 16], lean: 30, twist: 0.4, nh: [14, 28], fh: [26, 30], nf: [-26, 0], ff: [16, 0], head: [2, 0, 6], look: 'grit' })],
      hit: [q({ hip: [-8, 15], lean: 16, nh: [-40, 26], fh: [28, 13], ns: 'open', fs: 'open', nf: [-32, 0], ff: [18, 0], head: [3, 4, -22], look: 'shout', prop: OPEN + JAW, wind: [5, 0] })],
      rest: [q({ hip: [-8, 15], lean: 26, nh: [-16, 10], fh: [26, 10], nf: [-26, 0], ff: [16, 0], look: 'hurt', prop: OPEN })],
    },
    // Factory Reset. One clamp shuts on him; the rest is pressing.
    final: {
      wind: [
        q({ hip: [-8, 16], lean: 20, nh: [-28, 34], fh: [20, 30], ns: 'point', fs: 'point', nf: [-26, 0], ff: [14, 0], look: 'grit', prop: JAW }),
        q({ hip: [-14, 14], lean: 30, twist: -0.8, nh: [-44, 32], fh: [16, 26], ns: 'point', fs: 'point', nf: [-30, 0], na: -14, ff: [10, 0], head: [3, 5, -24], look: 'shout', prop: JAW + JETS }),
      ],
      hit: [
        qa(6, 40, { hip: [2, 18], lean: 40, twist: 1, chin: true, ns: 'point', fs: 'point', nf: [-30, 6], na: -60, ff: [24, 0], head: [2, 6, -22], look: 'shout', prop: JAW + JETS, smear: [{ kind: 'streak', a: [-56, 32], b: [56, 40], w: 40, ...FIRE }], wind: [8, 0] }),
        // Up, down, up, down: whatever it does with its arms, the press above does too.
        q({ hip: [-4, 24], lean: -18, nh: [-32, 72], fh: [22, 82], nb: -1, fb: -1, nf: [-22, 0], ff: [18, 0], head: [0, 3, -28], look: 'shout', prop: JAW }),
        q({ hip: [2, 14], lean: 48, nh: [32, 8], fh: [44, 10], nf: [-26, 0], ff: [22, 0], head: [2, 6, -18], look: 'shout', prop: JAW, smear: [{ kind: 'arc', at: [2, 38], r: 60, from: 110, to: -30, w: 28, ...FIRE }] }),
        q({ hip: [-8, 17], lean: -6, nh: [-42, 40], fh: [36, 48], ns: 'open', fs: 'open', nf: [-30, 0], ff: [20, 0], head: [0, 4, -26], look: 'shout', prop: OPEN + JAW, wind: [6, -2] }),
      ],
      rest: [q({ hip: [-6, 14], lean: 36, nh: [0, 13], fh: [30, 14], look: 'hurt', head: [4, -1, 12] }), q({ hip: [-6, 18], lean: 28, nh: [0, 15], fh: [31, 19] })],
      miss: [q({ hip: [10, 13], lean: 58, nh: [42, 14], fh: [32, 15], ns: 'grip', fs: 'grip', nf: [-28, 0], na: -30, ff: [18, 0], head: [3, 2, 10], look: 'hurt' })],
    },
  },
};
