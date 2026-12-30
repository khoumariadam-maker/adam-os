// Ping's poses: everything but the blows. She is never still, never quite upright, and always about to be somewhere else;
// the dish is on her back, in her hand or under her skates.

import type { Book } from './book';
import { PING_AIR, PING_PAID } from './poses-ping-air';
import { PING_FORM } from './poses-ping-form';
import { BACK, far, free, G, p } from './poses-ping-kit';
import { PING_MOVES } from './poses-ping-moves';

export const PING: Book = {
  guard: G,
  // Rolls a hand's breadth forward and back, all the time.
  idle: [
    G,
    p({ hip: [1, 24.4], lean: 13, head: [0, -0.6, -5], nh: [9, 33], fh: [21, 38], nf: [-9, 0], ff: [10, 0], wind: [1.5, 1] }),
    p({ hip: [-2, 26.4], lean: 8, nh: [6, 36], fh: [17, 43], nf: [-12, 0], na: -6, ff: [7, 0], wind: [-1, 0] }),
  ],
  // Long strokes, like on ice.
  walk: [
    p({ hip: [3, 24], lean: 24, head: [0, 0, -14], nh: [16, 32], fh: [-6, 38], fs: 'fist', nf: [-20, 3], na: -28, ff: [10, 0], wind: [4, 1] }),
    p({ hip: [2, 27], lean: 18, head: [0, 0, -10], nh: [8, 34], fh: [6, 36], fs: 'fist', nf: [-8, 6], na: -20, ff: [4, 0], wind: [5, 2] }),
    p({ hip: [3, 24], lean: 24, head: [0, 0, -14], nh: [-12, 32], fh: [22, 36], fs: 'fist', nf: [11, 0], ff: [-19, 3], fa: -28, wind: [4, 1] }),
    p({ hip: [2, 27], lean: 18, head: [0, 0, -10], nh: [0, 34], fh: [14, 36], fs: 'fist', nf: [4, 0], ff: [-7, 6], fa: -20, wind: [5, 2] }),
  ],
  // Backwards in small curves, arms out for balance.
  back: [
    p({ hip: [-3, 25], lean: 2, nh: [-16, 44], fh: [22, 46], ns: 'open', nf: [-13, 0], na: 8, ff: [9, 0], fa: 14, wind: [-3, 0] }),
    p({ hip: [-3, 27], lean: 0, nh: [-15, 48], fh: [21, 49], ns: 'open', nf: [-5, 0], ff: [1, 4], fa: 10, wind: [-4, 1] }),
    p({ hip: [-3, 25], lean: 2, nh: [-16, 44], fh: [22, 46], ns: 'open', nf: [8, 0], na: 14, ff: [-14, 0], fa: 8, wind: [-3, 0] }),
    p({ hip: [-3, 27], lean: 0, nh: [-15, 48], fh: [21, 49], ns: 'open', nf: [0, 4], na: 10, ff: [-5, 0], wind: [-4, 1] }),
  ],
  crouch: p({ hip: [-2, 15], lean: 34, head: [0, 0, -20], nh: [-14, 22], fh: [-8, 26], ns: 'flat', fs: 'flat', look: 'grit', nf: [-9, 0], ff: [8, 0], wind: [0, -2] }),
  // One knee up and an arm to the sky; a tuck; then arms and skates wide.
  jump: [
    p({ hip: [0, 30], lean: 4, head: [0, 0, -16], nh: [-12, 26], fh: [12, 70], fs: 'fist', nf: [-6, 3], na: -58, ff: [12, 22], fa: -10, look: 'smile', wind: [0, -5] }),
    p({ hip: [0, 34], lean: 28, head: [1, 0, -20], nh: [12, 34], fh: [18, 34], nf: [-3, 20], na: -20, ff: [9, 22], fa: -6, wind: [1, 2] }),
    p({ hip: [0, 32], lean: -2, nh: [-22, 52], fh: [24, 54], ns: 'open', nf: [-12, 8], na: -16, ff: [11, 7], fa: -4, wind: [1, 9] }),
  ],
  land: p({ hip: [-1, 16], lean: 26, head: [0, 0, -14], nh: [-18, 30], fh: [20, 24], ns: 'open', look: 'focus', nf: [-13, 0], ff: [12, 0], wind: [0, 6] }),
  // Flat out behind the visor.
  dash: [
    p({ hip: [2, 21], lean: 40, head: [1, 1, -28], nh: [-16, 26], fh: [-10, 34], ns: 'flat', fs: 'flat', nf: [-16, 2], na: -30, ff: [11, 0], look: 'grit', wind: [7, 2] }),
    p({ hip: [4, 20], lean: 58, head: [3, 2, -44], nh: [-22, 32], fh: [-16, 40], ns: 'flat', fs: 'flat', nf: [-25, 8], na: -52, ff: [11, 0], fa: 4, look: 'focus', wind: [14, 3] }),
    p({ hip: [1, 24], lean: 14, nh: [-13, 40], fh: [22, 42], ns: 'open', nf: [-10, 0], ff: [14, 0], fa: 26, look: 'focus', wind: [-4, 1] }),
  ],
  // Leans back on her heels, and the jets are at the wrong end, so they brake.
  backdash: [
    p({ hip: [-4, 23], lean: -10, nh: [12, 40], fh: [22, 44], nf: [-10, 0], na: 18, ff: [13, 2], fa: 34, look: 'focus', wind: [-6, 0] }),
    p({ hip: [-7, 26], lean: -24, head: [1, 0, 16], nh: [8, 46], fh: [20, 52], nf: [4, 6], na: 34, ff: [16, 12], fa: 44, look: 'focus', wind: [-12, 3] }),
    p({ hip: [-4, 21], lean: 22, head: [0, 0, -14], nh: [-18, 36], fh: [18, 34], ns: 'open', nf: [-14, 0], ff: [9, 0], look: 'calm', wind: [-3, 3] }),
  ],
  // Small, behind something big and round.
  block: p({ hip: [-4, 20], lean: 16, head: [-1, -1, 2], nh: [10, 34], fh: [15, 30], fs: 'grip', farOver: true, nf: [-13, 0], ff: [8, 0], look: 'grit', prop: free(20, 31, 184, 0.42, { rear: true, front: true }) }),
  blockstun: p({ hip: [-9, 19], lean: 4, head: [-3, -1, 6], nh: [4, 34], fh: [8, 32], fs: 'grip', farOver: true, nf: [-18, 0], ff: [6, 0], fa: 18, look: 'hurt', prop: free(13, 33, 204, 0.5, { rear: true, front: true }), wind: [-6, 1] }),
  airBlock: p({ hip: [-2, 34], lean: 30, head: [-1, -1, -10], nh: [10, 44], fh: [16, 40], fs: 'grip', farOver: true, nf: [-2, 16], na: -10, ff: [12, 18], fa: 10, look: 'grit', prop: free(21, 38, 164, 0.42, { rear: true, front: true }), wind: [1, 3] }),
  hurt: [
    p({ hip: [-5, 25], lean: -26, head: [-3, 0, -24], nh: [-22, 40], fh: [14, 58], ns: 'open', nf: [-12, 0], ff: [11, 3], fa: 28, look: 'hurt', wind: [-6, 3] }),
    p({ hip: [-7, 23], lean: 36, head: [2, -2, 20], nh: [-14, 20], fh: [12, 24], ns: 'open', nf: [-16, 0], ff: [6, 0], look: 'hurt', wind: [-5, 5] }),
  ],
  hurtLow: [
    p({ hip: [-9, 21], lean: 48, head: [1, -2, 4], nh: [6, 20], fh: [14, 26], ns: 'flat', fs: 'flat', nf: [-13, 0], ff: [9, 4], fa: 32, look: 'hurt', wind: [-4, 4] }),
    p({ hip: [-9, 18], lean: 26, head: [0, -1, 22], nh: [4, 14], fh: [-18, 38], nf: [-18, 3], na: -44, ff: [7, 0], look: 'grit', wind: [-6, 3] }),
  ],
  launched: p({ hip: [0, 31], lean: -24, rot: -24, head: [-2, 0, -18], nh: [-20, 50], fh: [14, 60], ns: 'open', nf: [6, 8], ff: [17, 14], na: -14, fa: 16, look: 'hurt', wind: [-5, 5] }),
  blown: [
    p({ hip: [6, 34], lean: 34, rot: -66, head: [3, -2, 26], nh: [24, 50], fh: [32, 46], ns: 'open', nf: [18, 10], ff: [27, 17], na: 14, fa: 20, look: 'hurt', wind: [-11, -3] }),
    p({ hip: [6, 34], lean: 38, rot: -70, head: [3, -2, 20], nh: [28, 44], fh: [28, 52], ns: 'open', nf: [23, 8], ff: [22, 19], na: 18, fa: 12, look: 'hurt', wind: [-12, 0] }),
  ],
  spiked: p({ hip: [0, 42], lean: -12, rot: 162, head: [0, 0, -14], nh: [-18, 66], fh: [18, 70], ns: 'open', nf: [-13, 18], ff: [11, 24], na: -36, fa: 14, look: 'hurt', wind: [2, -9] }),
  tripped: p({ hip: [-2, 22], lean: 24, rot: -62, head: [2, -2, 24], nh: [-18, 30], fh: [16, 52], ns: 'open', nf: [17, 8], ff: [23, 17], na: 36, fa: 48, look: 'shout', wind: [-5, 7] }),
  splat: p({ hip: [-4, 32], lean: -8, twist: 0, head: [-2, 1, -14], nh: [-24, 50], fh: [18, 62], ns: 'open', nf: [-16, 9], ff: [11, 7], na: -44, fa: -34, look: 'out', wind: [-3, 7] }),
  // Her wheels go two ways at once.
  crumple: [
    p({ hip: [-5, 20], lean: 26, head: [1, -2, 16], nh: [-20, 34], fh: [18, 28], ns: 'open', nf: [-20, 0], na: 10, ff: [13, 0], fa: 20, look: 'hurt', wind: [0, 3] }),
    p({ hip: [-4, 10], lean: 10, head: [1, -2, 26], nh: [-14, 12], fh: [12, 10], ns: 'flat', fs: 'flat', nf: [12, 1], na: 24, ff: [20, 1], fa: 30, look: 'down', wind: [0, 5] }),
    p({ hip: [-6, 9], lean: -40, head: [-2, -1, -20], nh: [-24, 10], fh: [2, 6], ns: 'open', nf: [12, 2], na: 40, ff: [21, 2], fa: 48, look: 'out', wind: [0, 6] }),
  ],
  down: p({ hip: [4, 10], rot: -86, lean: 0, head: [0, -1, 6], nh: [-10, 26], nb: -1, fh: [12, 30], ns: 'open', nf: [2, -14], ff: [11, -10], look: 'hurt', prop: free(5, -32, 6, 0.32) }),
  rise: [
    p({ hip: [-7, 10], lean: 34, head: [0, 0, -6], nh: [-18, 7], fh: [8, 24], ns: 'flat', nf: [7, 0], na: 20, ff: [15, 0], fa: 26, look: 'grit', prop: free(27, 9, 40, 0.34) }),
    p({ hip: [-2, 17], lean: 40, head: [0, 0, -20], nh: [-10, 26], fh: [16, 12], fs: 'flat', nf: [-15, 0], ff: [10, 0], look: 'grit', wind: [1, 3] }),
  ],
  // Rolls to and fro and can't stop.
  broken: [
    p({ hip: [-6, 22], lean: 30, head: [3, -3, 24], nh: [-16, 40], fh: [24, 32], ns: 'open', nf: [-16, 0], na: 12, ff: [12, 0], fa: 16, look: 'out', prop: free(6, 78, 100, 0.34) }),
    p({ hip: [-2, 23], lean: -18, head: [-3, -1, -20], nh: [-24, 34], fh: [18, 46], ns: 'open', nf: [-6, 0], na: 8, ff: [16, 3], fa: 36, look: 'out', prop: free(-8, 77, 76, 0.34) }),
  ],
  // The dish up over her head, looking for a signal, and it comes.
  charge: [
    p({ hip: [-1, 22], lean: 2, head: [0, -1, -12], nh: [-8, 62], fh: [11, 63], ns: 'flat', fs: 'flat', nb: -1, fb: -1, nf: [-13, 0], ff: [11, 0], look: 'grit', wind: [0, -5], prop: free(2, 81, 90, 0.34) }),
    p({ hip: [-1, 20.6], lean: 4, head: [0, -1, -10], nh: [-9, 60], fh: [12, 61], ns: 'flat', fs: 'flat', nb: -1, fb: -1, nf: [-14, 0], ff: [12, 0], look: 'grit', wind: [1, -8], prop: free(2, 79, 84, 0.4) }),
  ],
  // Crouches over the dish as over a pot of something, then rides up on it.
  overclock: {
    wind: [
      p({ hip: [-2, 18], lean: 34, head: [0, -1, 8], nh: [12, 28], fh: [20, 28], look: 'down', nf: [-12, 0], ff: [10, 0], prop: free(20, 16, 90, 0.4, { front: true }) }),
      p({ hip: [-1, 28], lean: -10, head: [-1, 0, -24], nh: [-10, 64], fh: [10, 66], ns: 'open', nb: -1, fb: -1, nf: [-9, 0], ff: [9, 0], look: 'shout', prop: free(0, 84, 90, 0.3), wind: [0, -4] }),
      p({ hip: [-2, 16], lean: 44, head: [0, -1, -4], nh: [-20, 26], fh: [-14, 34], ns: 'fist', fs: 'fist', nf: [-14, 0], ff: [11, 0], look: 'grit', prop: BACK, wind: [2, -7] }),
      p({ hip: [-2, 14], lean: 52, head: [0, -2, -2], nh: [-22, 24], fh: [-16, 32], ns: 'fist', fs: 'fist', nf: [-15, 0], ff: [12, 0], look: 'grit', prop: BACK, wind: [3, -11] }),
    ],
    go: [
      p({ hip: [0, 36], lean: -14, head: [0, 1, -24], nh: [-24, 34], fh: [12, 78], ns: 'open', fs: 'fist', nf: [-8, 6], na: -50, ff: [10, 20], fa: -20, look: 'shout', prop: BACK, wind: [2, 12] }),
      p({ hip: [0, 35], lean: -8, head: [0, 1, -18], nh: [-24, 36], fh: [14, 74], ns: 'open', fs: 'fist', nf: [-7, 6], na: -44, ff: [9, 18], fa: -18, look: 'smile', prop: BACK, wind: [2, 9] }),
      p({ hip: [0, 32], lean: 4, nh: [-18, 34], fh: [22, 44], ns: 'open', nf: [-8, 4], na: -20, ff: [7, 6], fa: -10, look: 'smile', prop: BACK, wind: [1, 4] }),
    ],
  },
  // Spins the dish on one finger, waves with the other hand.
  win: [
    p({ hip: [-1, 27], lean: -4, head: [0, 0, -6], nh: [-20, 60], ns: 'open', nb: -1, fh: [22, 60], fs: 'point', look: 'smile', nf: [-9, 0], ff: [8, 0], prop: free(29, 79, 88, 0.3, { front: true }) }),
    p({ hip: [0, 25.6], lean: 0, head: [0, 0, 2], nh: [-24, 56], ns: 'open', nb: -1, fh: [23, 58], fs: 'point', look: 'smile', nf: [-9, 0], ff: [8, 2], fa: 16, prop: free(30, 77, 98, 0.42, { front: true }) }),
    p({ hip: [-1, 27], lean: -4, head: [0, 0, -6], nh: [-17, 62], ns: 'open', nb: -1, fh: [22, 60], fs: 'point', look: 'smile', nf: [-9, 0], ff: [8, 0], prop: free(29, 79, 80, 0.36, { front: true }) }),
  ],
  // Sits on her dish and looks at her wheels.
  lose: [
    p({ hip: [-4, 13], lean: 22, head: [1, -2, 20], nh: [10, 20], fh: [16, 22], ns: 'open', nf: [12, 0], na: 10, ff: [20, 0], fa: 16, look: 'down', prop: free(-6, 5, 90, 0.34) }),
    p({ hip: [-4, 12.4], lean: 27, head: [2, -3, 28], nh: [10, 18], fh: [16, 20], ns: 'open', nf: [12, 0], na: 10, ff: [20, 0], fa: 22, look: 'down', prop: free(-6, 5, 90, 0.34) }),
  ],
  // Comes in backwards and too fast, turns on one toe, salutes.
  enter: [
    p({ hip: [-14, 19], lean: 44, head: [1, 1, -30], nh: [-34, 34], fh: [-28, 40], ns: 'flat', fs: 'flat', nf: [-32, 6], na: -40, ff: [-6, 0], look: 'smile', wind: [13, 3] }),
    p({ hip: [-2, 28], lean: 0, head: [0, 0, 6], nh: [12, 50], fh: [-12, 52], nf: [-2, 0], ff: [12, 18], fa: 20, look: 'smile', prop: far(160, 0.7, { rear: true }), wind: [-9, 4] }),
    p({ hip: [-2, 20], lean: -6, nh: [-22, 36], fh: [22, 40], ns: 'open', nf: [-10, 0], ff: [16, 1], fa: 30, look: 'smile', wind: [-6, 2] }),
    p({ hip: [-1, 26], lean: 4, nh: [-12, 30], fh: [19, 58], fs: 'flat', fb: -1, look: 'smile', nf: [-9, 0], ff: [7, 0] }),
  ],
  // Tosses the dish the way other people toss a coin.
  bored: [
    p({ hip: [-1, 26], lean: 2, head: [0, 0, -2], nh: [-12, 34], fh: [20, 26], look: 'calm', prop: free(25, 35, 90, 0.36, { front: true }) }),
    p({ hip: [-1, 27], lean: -2, head: [0, 0, -18], nh: [-12, 34], fh: [19, 46], look: 'calm', prop: free(21, 82, 60, 0.6) }),
    p({ hip: [-1, 27], lean: -2, head: [0, 0, -20], nh: [-12, 34], fh: [19, 45], look: 'smile', prop: free(20, 84, 130, 0.8) }),
    p({ hip: [-1, 25], lean: 3, head: [0, 0, 0], nh: [-12, 34], fh: [20, 24], look: 'smile', prop: free(25, 33, 90, 0.36, { front: true }) }),
  ],
  // Surfs on the dish while she waits; lies along the wind when she goes.
  fly: {
    hover: [
      p({ hip: [-1, 31], lean: 16, head: [0, 0, -10], nh: [-20, 44], fh: [21, 46], ns: 'open', nf: [-9, 11], na: 6, ff: [9, 11], fa: 6, prop: free(0, 7, 94, 0.3), wind: [2, 2] }),
      p({ hip: [-1, 29], lean: 19, head: [0, 0, -12], nh: [-20, 41], fh: [21, 49], ns: 'open', nf: [-9, 10], na: 0, ff: [9, 9], fa: 0, prop: free(0, 5.5, 88, 0.3), wind: [3, 4] }),
    ],
    ahead: p({ hip: [-2, 36], lean: 70, head: [3, 3, -56], nh: [-22, 34], fh: [42, 41], ns: 'flat', fs: 'fist', farOver: true, nf: [-30, 34], na: -84, ff: [-22, 24], fa: -60, look: 'focus', wind: [13, 1] }),
    back: p({ hip: [-2, 32], lean: -20, head: [0, 0, 12], nh: [-14, 34], fh: [18, 54], nf: [15, 18], na: 20, ff: [21, 25], fa: 28, wind: [-9, 3] }),
    up: p({ hip: [0, 33], lean: 6, head: [0, 0, -24], nh: [-11, 28], fh: [8, 74], fs: 'fist', nf: [-7, 2], na: -74, ff: [2, 6], fa: -70, look: 'smile', wind: [1, -8] }),
    down: p({ hip: [0, 42], lean: 36, rot: 54, head: [2, 0, -10], nh: [-14, 46], fh: [-8, 54], ns: 'flat', fs: 'flat', nf: [-14, 18], na: -60, ff: [-4, 14], fa: -50, look: 'focus', wind: [9, 6] }),
  },
  chase: [
    p({ hip: [6, 30], lean: 72, head: [4, 3, -52], nh: [36, 26], fh: [46, 34], ns: 'fist', fs: 'fist', nf: [-28, 28], na: -84, ff: [-20, 18], fa: -64, look: 'grit', wind: [16, 2] }),
    p({ hip: [0, 34], lean: 14, rot: -16, head: [0, 0, -4], nh: [-20, 52], fh: [22, 42], ns: 'open', nf: [-6, 16], na: 10, ff: [14, 14], fa: 26, look: 'smile', wind: [-9, 4] }),
  ],
  strain: [
    p({ hip: [-7, 19], lean: 32, head: [-1, 1, -10], nh: [14, 40], fh: [17, 44], fs: 'grip', ns: 'flat', farOver: true, nf: [-24, 0], na: -14, ff: [9, 0], look: 'shout', prop: free(30, 44, 0, 0.4, { front: true }), wind: [9, 2] }),
    p({ hip: [-9, 18], lean: 28, head: [-2, 0, -4], nh: [12, 38], fh: [15, 42], fs: 'grip', ns: 'flat', farOver: true, nf: [-25, 0], na: -14, ff: [9, 0], look: 'grit', prop: free(28, 43, -2, 0.42, { front: true }), wind: [11, 4] }),
  ],
  moves: { ...PING_MOVES, ...PING_AIR, ...PING_PAID },
  form: PING_FORM,
};
