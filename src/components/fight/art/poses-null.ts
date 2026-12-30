// Null's poses. It has no feet: the two "feet" are where the hem of the cloak trails, so it leans, streams and swings like
// cloth in water, and the hands do the talking. Here: everything that is no attack.

import type { Book } from './book';
import { GONE, NEAR_OFF, RED } from './null-parts';
import { BLOWS } from './poses-null-blows';
import { FAR_MOVES } from './poses-null-far';
import { RAW_BOOK } from './poses-null-form';
import { G, p } from './poses-null-kit';

const down = p({ hip: [2, 16], rot: -90, lean: 0, nh: [-4, 28], fh: [-2, 38], nf: [2, -10], ff: [8, -6], look: 'hurt' });

export const NULL: Book = {
  guard: G,
  idle: [
    p({ hip: [0, 33], nh: [6, 38], fh: [20, 44], nf: [-9, 6], ff: [6, 5] }),
    p({ hip: [1, 31], nh: [6, 34], fh: [21, 40], nf: [-12, 4], ff: [3, 3], wind: [1, 1] }),
  ],
  walk: [
    p({ hip: [4, 32], lean: 18, nf: [-14, 7], ff: [0, 4], nh: [4, 34], fh: [22, 40], wind: [3, 1] }),
    p({ hip: [4, 33], lean: 18, nf: [-17, 8], ff: [-3, 5], nh: [5, 35], fh: [22, 41], wind: [4, 2] }),
  ],
  back: [
    p({ hip: [-4, 32], lean: -6, nf: [2, 6], ff: [12, 5], nh: [4, 38], fh: [17, 44], wind: [-3, 1] }),
    p({ hip: [-4, 33], lean: -7, nf: [5, 7], ff: [15, 6], nh: [4, 39], fh: [17, 45], wind: [-4, 2] }),
  ],
  crouch: p({ hip: [0, 22], lean: 20, nf: [-13, 3], ff: [11, 2], nh: [-4, 20], fh: [18, 24], look: 'focus' }),
  jump: [
    p({ hip: [2, 38], lean: 6, nf: [-6, 4], ff: [2, 0], nh: [-8, 34], fh: [16, 60], wind: [0, -5] }),
    p({ hip: [0, 37], lean: 14, nf: [-12, 12], ff: [2, 9], nh: [4, 40], fh: [22, 46], wind: [2, 0] }),
    p({ hip: [0, 34], lean: 4, nf: [-14, 16], ff: [12, 16], nh: [-14, 58], fh: [20, 62], wind: [0, 6] }),
  ],
  land: p({ hip: [0, 23], lean: 18, nf: [-16, 4], ff: [14, 3], nh: [-6, 30], fh: [20, 32], look: 'focus', wind: [0, 5] }),
  dash: [
    p({ hip: [4, 30], lean: 36, nf: [-18, 14], ff: [-6, 8], nh: [-10, 34], fh: [22, 36], look: 'focus', wind: [6, 1] }),
    p({ hip: [8, 28], lean: 52, nf: [-28, 22], ff: [-16, 14], nh: [-16, 34], fh: [-8, 30], look: 'focus', wind: [10, 2] }),
    p({ hip: [4, 31], lean: 22, nf: [-16, 10], ff: [-2, 6], nh: [0, 34], fh: [22, 40], wind: [4, 1] }),
  ],
  backdash: [
    p({ hip: [-4, 31], lean: -12, nf: [8, 8], ff: [18, 8], nh: [2, 42], fh: [16, 48], wind: [-5, 1] }),
    p({ hip: [-7, 30], lean: -24, nf: [16, 14], ff: [26, 16], nh: [6, 40], fh: [16, 46], wind: [-9, 2] }),
    p({ hip: [-3, 31], lean: -2, nf: [0, 6], ff: [12, 6], nh: [4, 38], fh: [18, 44], wind: [-3, 1] }),
  ],
  // Wraps itself in its own sleeves.
  block: p({ hip: [-4, 28], lean: 10, twist: 0.6, nf: [-14, 3], ff: [6, 3], nh: [14, 50], fh: [16, 38], ns: 'fist', fs: 'fist', head: [-2, -2, 12], look: 'focus' }),
  blockstun: p({ hip: [-9, 27], lean: 0, twist: 0.6, nf: [-8, 5], ff: [12, 5], nh: [7, 50], fh: [10, 38], ns: 'fist', fs: 'fist', head: [-3, -2, 8], look: 'hurt', wind: [-4, 1] }),
  hurt: [
    p({ hip: [-5, 31], lean: -24, twist: -0.4, head: [-3, 0, -20], nh: [-20, 44], fh: [12, 36], nf: [2, 7], ff: [14, 8], look: 'hurt', wind: [-5, 3] }),
    p({ hip: [-9, 29], lean: 36, head: [2, -2, 18], nh: [2, 24], fh: [14, 26], nf: [-2, 6], ff: [10, 5], look: 'hurt', wind: [-4, 4] }),
  ],
  launched: p({ hip: [0, 34], lean: -22, rot: -25, head: [-2, 0, -14], nh: [-18, 58], fh: [14, 62], nf: [4, 8], ff: [18, 14], look: 'hurt', wind: [-5, 4] }),
  down,
  rise: [
    p({ hip: [0, 14], lean: 14, nf: [-20, 2], ff: [16, 1], nh: [-14, 8], fh: [18, 8], look: 'hurt', head: [1, -2, 18] }),
    p({ hip: [0, 25], lean: 18, nf: [-14, 3], ff: [10, 2], nh: [-8, 24], fh: [18, 28], look: 'focus', head: [1, -1, 10] }),
  ],
  broken: [
    p({ hip: [-3, 28], lean: 22, head: [3, -3, 26], nh: [4, 20], fh: [16, 22], nf: [-14, 4], ff: [4, 3], look: 'out' }),
    p({ hip: [-6, 30], lean: -12, head: [-3, -1, -16], nh: [-16, 28], fh: [6, 26], nf: [-4, 5], ff: [12, 5], look: 'out' }),
  ],
  // Drops through the floor a little and pulls the current up with both hands.
  charge: [
    p({ hip: [0, 29], lean: 4, nh: [-16, 24], fh: [21, 24], nf: [-14, 3], ff: [12, 3], head: [1, -2, 14], look: 'focus', wind: [1, -4] }),
    p({ hip: [0, 30], lean: 4, nh: [-17, 29], fh: [22, 29], nf: [-13, 3], ff: [11, 3], head: [1, -2, 12], look: 'focus', wind: [2, -7] }),
  ],
  // Folds to almost nothing, then unfolds to twice the size.
  overclock: {
    wind: [
      p({ hip: [0, 22], lean: 34, nh: [10, 20], fh: [16, 24], nf: [-12, 3], ff: [8, 3], head: [1, -3, 24], look: 'focus' }),
      p({ hip: [0, 15], lean: 46, nh: [8, 12], fh: [14, 14], nf: [-10, 2], ff: [8, 2], head: [0, -4, 32], look: 'hurt' }),
    ],
    go: [
      p({ hip: [0, 42], lean: -8, nh: [-27, 66], fh: [27, 68], nf: [-19, 10], ff: [18, 10], head: [0, 1, -10], look: 'shout', prop: RED, wind: [0, -8] }),
      p({ hip: [0, 40], lean: -6, nh: [-28, 60], fh: [28, 62], nf: [-19, 8], ff: [18, 8], head: [0, 1, -10], look: 'shout', prop: RED, wind: [1, -8] }),
      p({ hip: [0, 34], lean: 4, nh: [-12, 40], fh: [22, 44], nf: [-13, 5], ff: [9, 4], look: 'focus', prop: RED, wind: [0, -3] }),
    ],
  },
  win: [
    p({ hip: [0, 36], lean: -6, nh: [-16, 48], fh: [20, 50], look: 'smile', nf: [-9, 8], ff: [8, 7] }),
    p({ hip: [0, 39], lean: -4, nh: [-17, 54], fh: [21, 56], look: 'smile', nf: [-11, 10], ff: [6, 9], wind: [1, 2] }),
  ],
  // The cloak sinks: nobody is in it any more.
  lose: [
    p({ hip: [0, 16], lean: 24, nh: [-10, 8], fh: [16, 8], nf: [-20, 1], ff: [16, 1], head: [2, -5, 30], look: 'out' }),
    p({ hip: [0, 15], lean: 26, nh: [-10, 7], fh: [16, 7], nf: [-20, 1], ff: [16, 1], head: [2, -6, 34], look: 'out' }),
  ],
  enter: [
    p({ hip: [0, 13], lean: 26, nh: [-10, 8], fh: [16, 8], nf: [-20, 1], ff: [16, 1], head: [2, -5, 34], look: 'out' }),
    p({ hip: [0, 28], lean: 20, nh: [-6, 22], fh: [14, 24], nf: [-14, 3], ff: [10, 3], head: [2, -3, 26], look: 'hurt', wind: [0, -4] }),
    p({ hip: [0, 37], lean: -6, nh: [-14, 40], fh: [20, 42], nf: [-8, 6], ff: [6, 5], head: [0, 0, -8], look: 'calm', wind: [0, -2] }),
  ],
  // Plays with its own hand: takes it off, looks at it, lets it drop and catches it.
  bored: [
    p({ hip: [0, 33], lean: 2, nh: [14, 46], fh: [18, 42], ns: 'open', fs: 'fist', head: [1, -1, 14], look: 'calm' }),
    p({ hip: [0, 34], lean: -2, nh: [22, 68], fh: [18, 44], ns: 'point', head: [1, 0, -8], look: 'calm', prop: NEAR_OFF }),
    p({ hip: [0, 32], lean: 4, nh: [28, 26], fh: [18, 42], ns: 'open', head: [2, -1, 20], look: 'smile', prop: NEAR_OFF }),
    p({ hip: [0, 33], lean: -8, nh: [-6, 38], fh: [14, 40], head: [-3, 0, -16], look: 'focus' }),
  ],
  // It never stood on the floor anyway.
  fly: {
    hover: [
      p({ hip: [0, 40], lean: 4, nh: [-16, 46], fh: [22, 50], nf: [-10, 12], ff: [2, 9], look: 'calm', wind: [0, -2] }),
      p({ hip: [0, 42], lean: 2, nh: [-18, 52], fh: [23, 56], nf: [-7, 14], ff: [5, 12], look: 'calm', wind: [1, 2] }),
    ],
    ahead: p({ hip: [0, 46], lean: 76, nh: [24, 36], fh: [44, 44], nf: [-28, 44], ff: [-24, 50], head: [-2, 8, -30], look: 'focus', wind: [9, 0] }),
    back: p({ hip: [2, 40], lean: -26, nh: [16, 38], fh: [28, 50], nf: [22, 22], ff: [28, 26], head: [1, 0, 8], look: 'focus', wind: [-8, 0] }),
    up: p({ hip: [0, 44], lean: 0, nh: [-12, 38], fh: [10, 92], fb: -1, nf: [-4, 16], ff: [2, 14], head: [0, 1, -24], look: 'focus', wind: [0, -10] }),
    down: p({ hip: [0, 44], lean: 10, nh: [-24, 78], fh: [22, 82], nb: -1, fb: -1, nf: [-14, 28], ff: [12, 28], head: [1, -2, 24], look: 'focus', wind: [0, 10] }),
  },
  airBlock: p({ hip: [-4, 40], lean: 26, twist: 0.6, nh: [14, 60], fh: [16, 46], ns: 'fist', fs: 'fist', nf: [10, 22], ff: [16, 28], head: [-2, -2, 16], look: 'focus', wind: [-3, 0] }),
  // Squares, and then all at once a claw.
  chase: [
    p({ hip: [4, 42], lean: 40, nh: [14, 40], fh: [20, 44], nf: [-20, 24], ff: [-10, 18], look: 'focus', prop: GONE, wind: [8, 0] }),
    p({ hip: [-2, 42], lean: -20, twist: -0.8, nh: [-22, 74], fh: [24, 58], ns: 'grip', nf: [0, 16], ff: [14, 20], head: [0, 0, -8], look: 'shout', prop: RED, wind: [-3, 3] }),
  ],
  // Its own beam tears at it: the cloak streams away behind.
  strain: [
    p({ hip: [-10, 28], lean: 28, twist: 0.2, nh: [-30, 34], fh: [14, 24], ns: 'grip', fs: 'grip', nf: [-32, 16], ff: [-20, 9], head: [3, 1, 2], look: 'shout', prop: RED, wind: [11, 0] }),
    p({ hip: [-12, 27], lean: 32, twist: 0.2, nh: [-33, 38], fh: [12, 22], ns: 'grip', fs: 'grip', nf: [-34, 20], ff: [-22, 12], head: [4, 0, 6], look: 'grit', prop: RED, wind: [13, 2] }),
  ],
  // The cloak wraps round whatever hit it.
  hurtLow: [
    p({ hip: [-10, 34], lean: 58, twist: 0.2, head: [2, -1, 34], nh: [14, 28], fh: [20, 30], nf: [12, 14], ff: [18, 16], look: 'hurt', wind: [-6, -3] }),
    p({ hip: [-12, 30], lean: 44, twist: -0.5, head: [2, -2, 40], nh: [-24, 24], fh: [18, 18], nf: [6, 10], ff: [16, 12], look: 'hurt', wind: [-5, 0] }),
  ],
  // A sheet in a storm.
  blown: [
    p({ hip: [-4, 44], lean: 40, rot: -84, head: [2, -1, 30], nh: [34, 58], fh: [38, 48], nf: [16, 34], ff: [22, 26], look: 'hurt', wind: [-9, 0] }),
    p({ hip: [-4, 46], lean: 52, rot: -92, head: [3, -2, 38], nh: [42, 48], fh: [40, 36], nf: [22, 28], ff: [28, 36], look: 'hurt', wind: [-11, 3] }),
  ],
  spiked: p({ hip: [0, 52], lean: 6, rot: -172, head: [0, 0, -8], nh: [-18, 88], fh: [18, 92], nb: -1, fb: -1, nf: [-6, 28], ff: [6, 26], look: 'hurt', wind: [0, 12] }),
  tripped: p({ hip: [-2, 34], lean: 24, rot: -58, head: [1, 0, 20], nh: [-14, 60], fh: [26, 64], nf: [14, 16], ff: [22, 22], look: 'hurt', wind: [-4, 6] }),
  // Spread out flat, like something under glass.
  splat: p({ hip: [-10, 38], lean: -8, head: [-3, 0, -24], nh: [-32, 66], fh: [14, 74], nb: -1, fb: -1, nf: [-24, 8], ff: [8, 10], look: 'hurt', wind: [2, 0] }),
  // The air goes out of it, and the cloak finds that out last.
  crumple: [
    p({ hip: [-4, 28], lean: -16, head: [-2, 0, -20], nh: [-22, 30], fh: [12, 28], nf: [-6, 5], ff: [10, 5], look: 'hurt', wind: [0, 3] }),
    p({ hip: [-2, 18], lean: 14, head: [1, -5, 26], nh: [-14, 12], fh: [16, 14], nf: [-18, 3], ff: [14, 3], look: 'hurt', wind: [0, 6] }),
    p({ hip: [0, 11], lean: 44, head: [2, -8, 44], nh: [2, 8], fh: [24, 8], nf: [-22, 3], ff: [14, 3], look: 'out', wind: [0, 4] }),
  ],
  moves: { ...BLOWS, ...FAR_MOVES },
  form: RAW_BOOK,
};
