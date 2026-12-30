// Firewall's poses. It doesn't hurry and it doesn't bounce: the weight stays over the boots, the doors do the
// talking, and it looks calm until something really has to be stopped.

import type { Book } from './book';
import { FIREWALL_FORM } from './poses-firewall-form';
import { FIREWALL_MOVES } from './poses-firewall-moves';
import { p } from './poses-firewall-stance';

const down = p({ hip: [2, 16], rot: -90, lean: 0, nh: [-12, 38], fh: [-2, 52], ns: 'open', fs: 'open', nf: [6, -10], ff: [10, -5], look: 'hurt' });

export const FIREWALL: Book = {
  guard: p({}),
  idle: [p({}), p({ hip: [-2, 24.2], lean: 4, nh: [-7, 23.4], fh: [31, 35.6], head: [2, -0.6, 1] })],
  // One boot, then the other; the coat swings after them.
  walk: [
    p({ hip: [0, 23.6], lean: 7, nf: [-17, 1], na: -16, ff: [17, 0], fa: 10, nh: [1, 25], fh: [26, 34], wind: [2, 0] }),
    p({ hip: [1, 26], lean: 6, nf: [0, 7], na: -4, ff: [5, 0], nh: [-3, 26], fh: [28, 37], wind: [1, 1] }),
    p({ hip: [0, 23.6], lean: 7, nf: [17, 0], na: 10, ff: [-16, 1], fa: -16, nh: [-12, 26], fh: [33, 38], wind: [2, 0] }),
    p({ hip: [1, 26], lean: 6, nf: [4, 0], ff: [1, 7], fa: -4, nh: [-7, 25], fh: [30, 37], wind: [1, 1] }),
  ],
  // Backwards with one door up: it closes as it goes.
  back: [
    p({ hip: [-4, 24], lean: -2, nf: [-18, 0], ff: [13, 0], fa: 12, nh: [-8, 28], fh: [25, 52], wind: [-1, 0] }),
    p({ hip: [-4, 26], lean: -3, nf: [-5, 0], ff: [0, 5], nh: [-7, 29], fh: [25, 53], wind: [-1, 1] }),
    p({ hip: [-4, 24], lean: -2, nf: [11, 0], na: 12, ff: [-15, 0], nh: [-9, 28], fh: [25, 52], wind: [-1, 0] }),
    p({ hip: [-4, 26], lean: -3, nf: [-2, 5], ff: [-4, 0], nh: [-8, 29], fh: [25, 53], wind: [-1, 1] }),
  ],
  crouch: p({ hip: [-2, 17], lean: 22, nh: [-17, 18], fh: [20, 20], look: 'grit' }),
  jump: [
    p({ hip: [0, 31], lean: 6, nf: [-11, 5], na: -34, ff: [11, 13], fa: -8, nh: [-23, 32], fh: [22, 60], look: 'focus', wind: [0, -4] }),
    p({ hip: [0, 33], lean: 10, nf: [-11, 15], na: -14, ff: [12, 18], nh: [-16, 36], fh: [28, 46], look: 'focus', wind: [1, 1] }),
    p({ hip: [0, 32], lean: 2, nf: [-14, 8], na: -8, ff: [13, 6], fa: 8, nh: [-27, 58], fh: [32, 60], look: 'focus', wind: [0, 7] }),
  ],
  land: p({ hip: [-2, 16], lean: 24, nh: [-18, 16], fh: [24, 16], nf: [-17, 0], ff: [16, 0], look: 'grit', wind: [0, 5] }),
  // It leans on the air like on a stuck door.
  dash: [
    p({ hip: [2, 21], lean: 24, nf: [-20, 0], na: -28, ff: [15, 5], fa: 10, nh: [-19, 28], fh: [30, 50], look: 'grit', wind: [4, 0] }),
    p({ hip: [6, 20], lean: 36, twist: -0.3, head: [2, 1, -10], nf: [-25, 6], na: -52, ff: [18, 0], nh: [-22, 26], fh: [36, 48], look: 'grit', wind: [9, 3] }),
    p({ hip: [2, 22], lean: 18, nf: [-17, 0], na: -14, ff: [17, 0], nh: [-14, 25], fh: [32, 42], look: 'focus', wind: [4, 1] }),
  ],
  backdash: [
    p({ hip: [-5, 23], lean: -8, nf: [-17, 0], ff: [15, 4], fa: 20, nh: [-9, 30], fh: [24, 50], look: 'focus', wind: [-4, 0] }),
    p({ hip: [-6, 24], lean: -16, head: [0, 0, 6], nf: [-15, 5], ff: [18, 9], fa: 30, nh: [4, 42], fh: [22, 56], look: 'focus', wind: [-8, 1] }),
    p({ hip: [-5, 19], lean: 14, nf: [-18, 0], ff: [15, 0], nh: [-10, 22], fh: [26, 28], look: 'focus', wind: [-3, 3] }),
  ],
  // The gate, shut: one door beside the other, and only the slit looks over them.
  block: p({ hip: [-5, 22], lean: 5, twist: 0.75, chin: true, nf: [-18, 0], ff: [14, 0], nh: [21, 57], fh: [32, 58], head: [-4, 0, 6], look: 'focus' }),
  blockstun: p({ hip: [-10, 20], lean: -5, twist: 0.75, chin: true, nf: [-20, 0], ff: [13, 0], fa: 8, nh: [15, 55], fh: [25, 57], head: [-4, 0, 2], look: 'grit', wind: [-4, 1] }),
  airBlock: p({ hip: [-2, 33], lean: 16, twist: 0.75, chin: true, nf: [-7, 14], na: -20, ff: [13, 20], fa: 6, nh: [25, 60], fh: [35, 62], head: [-4, 0, 6], look: 'focus', wind: [1, 3] }),
  hurt: [
    p({ hip: [-6, 23], lean: -17, twist: -0.3, head: [-3, 0, -18], nh: [-30, 34], fh: [18, 26], ns: 'open', nf: [-17, 0], ff: [13, 2], fa: 16, look: 'hurt', wind: [-6, 2] }),
    p({ hip: [-9, 22], lean: 10, twist: 0.6, head: [-4, -1, -8], nh: [2, 24], fh: [10, 22], fs: 'open', nf: [-20, 0], ff: [10, 0], look: 'hurt', wind: [-5, 3] }),
  ],
  hurtLow: [
    p({ hip: [-9, 21], lean: 36, head: [4, -3, 18], nh: [6, 18], fh: [12, 24], ns: 'open', fs: 'open', nf: [-18, 0], ff: [9, 0], look: 'hurt', wind: [-4, 4] }),
    p({ hip: [-5, 18], lean: 26, twist: -0.4, head: [5, -2, 26], nh: [-20, 14], fh: [24, 20], fs: 'open', nf: [-18, 0], na: -20, ff: [12, 0], look: 'hurt', wind: [-2, 5] }),
  ],
  launched: p({ hip: [0, 33], lean: -20, rot: -20, nh: [-28, 58], fh: [22, 64], ns: 'open', fs: 'open', nf: [4, 11], ff: [19, 17], na: -14, fa: 8, look: 'hurt', wind: [-4, 4] }),
  // Flat through the air like a door off its hinges, coat straight out behind the boots.
  blown: [
    p({ hip: [-4, 38], lean: 34, rot: -84, head: [3, -1, 26], nh: [30, 24], fh: [38, 34], ns: 'open', fs: 'open', nf: [2, 6], na: 10, ff: [18, 12], fa: 24, look: 'hurt', wind: [-8, -2] }),
    p({ hip: [-4, 38], lean: 40, rot: -88, head: [4, -2, 30], nh: [36, 18], fh: [32, 40], ns: 'open', fs: 'open', nf: [6, 4], na: 26, ff: [14, 14], fa: 8, look: 'hurt', wind: [-8, 3] }),
  ],
  spiked: p({ hip: [0, 50], lean: 14, rot: 150, head: [1, -2, 14], nh: [-22, 72], fh: [24, 66], ns: 'open', fs: 'open', nf: [-10, 24], na: -20, ff: [12, 22], fa: -30, look: 'hurt', wind: [0, -8] }),
  tripped: p({ hip: [-4, 28], lean: 30, rot: -48, head: [0, 0, 12], nh: [-18, 42], fh: [32, 50], ns: 'open', fs: 'open', nf: [12, 16], na: 20, ff: [26, 22], fa: 34, look: 'hurt', wind: [-3, 5] }),
  // Set into the wall like one more brick.
  splat: p({ hip: [-10, 34], lean: -12, head: [-2, -1, 22], nh: [-32, 60], fh: [18, 70], ns: 'open', fs: 'open', nb: -1, fb: -1, nf: [-22, 14], na: -30, ff: [8, 12], fa: 20, look: 'out', wind: [-2, 3] }),
  crumple: [
    p({ hip: [-4, 21], lean: 14, head: [4, -2, 24], nh: [-14, 18], fh: [16, 18], ns: 'open', fs: 'open', nf: [-14, 0], ff: [9, 0], look: 'hurt' }),
    p({ hip: [-2, 14], lean: 12, head: [4, -3, 32], nh: [-18, 12], fh: [18, 12], ns: 'open', fs: 'open', nf: [-16, 1], na: -46, ff: [-6, 1], fa: -40, look: 'out' }),
    p({ hip: [2, 13], lean: 52, head: [4, -3, 20], nh: [10, 4], fh: [26, 6], ns: 'open', fs: 'open', nf: [-20, 3], na: -60, ff: [-10, 3], fa: -60, look: 'out' }),
  ],
  down,
  rise: [
    p({ hip: [-6, 14], lean: 32, nh: [-22, 9], fh: [22, 10], ns: 'open', fs: 'open', nf: [6, 0], ff: [17, 0], look: 'hurt' }),
    p({ hip: [-4, 17], lean: 36, nh: [6, 12], fh: [24, 14], nf: [-18, 0], na: -12, ff: [14, 0], look: 'grit' }),
  ],
  // The doors hang open and there is nothing behind them.
  broken: [
    p({ hip: [-4, 21], lean: 18, head: [4, -2, 24], nh: [-10, 14], fh: [23, 16], ns: 'open', fs: 'open', nf: [-14, 0], ff: [12, 0], look: 'down', prop: 3 }),
    p({ hip: [-7, 23], lean: -10, head: [-2, 0, -16], nh: [-24, 20], fh: [12, 18], ns: 'open', fs: 'open', nf: [-16, 0], ff: [12, 0], fa: 6, look: 'hurt', prop: 3 }),
  ],
  // Both arms down like bellows, both doors open: it draws the air in.
  charge: [
    p({ hip: [-2, 19], lean: 10, nh: [-24, 22], fh: [28, 22], nf: [-19, 0], ff: [18, 0], head: [2, 0, 10], look: 'grit', prop: 3, wind: [0, -5] }),
    p({ hip: [-2, 17.6], lean: 13, nh: [-26, 19], fh: [30, 19], nf: [-19, 0], ff: [18, 0], head: [2, -1, 13], look: 'grit', prop: 3, wind: [1, -8] }),
  ],
  overclock: {
    // It bows over its own bolt, holds it shut with both hands, and cannot hold it any more.
    wind: [
      p({ hip: [-2, 20], lean: 20, nh: [8, 28], fh: [20, 30], ns: 'grip', fs: 'grip', farOver: true, look: 'focus', head: [2, -1, 14] }),
      p({ hip: [-2, 17], lean: 30, twist: 0.3, nh: [10, 24], fh: [18, 26], ns: 'grip', fs: 'grip', farOver: true, nf: [-18, 0], ff: [16, 0], look: 'grit', head: [2, -2, 20], wind: [0, -4] }),
      p({ hip: [-2, 15], lean: 36, twist: 0.3, nh: [10, 22], fh: [18, 24], ns: 'grip', fs: 'grip', farOver: true, nf: [-19, 0], ff: [17, 0], look: 'shout', head: [2, -3, 24], prop: 3, wind: [0, -8] }),
    ],
    go: [
      p({ hip: [-1, 26], lean: -14, nh: [-34, 48], fh: [36, 52], ns: 'open', fs: 'open', nf: [-20, 0], ff: [19, 0], head: [-1, 2, -18], look: 'shout', prop: 3, wind: [0, -12] }),
      p({ hip: [-1, 25], lean: -11, nh: [-34, 42], fh: [36, 46], nf: [-20, 0], ff: [19, 0], head: [-1, 2, -14], look: 'shout', prop: 3, wind: [1, -12] }),
      p({ hip: [-2, 24], lean: 3, nh: [-14, 27], fh: [32, 36], nf: [-17, 0], ff: [16, 0], look: 'focus', prop: 3, wind: [0, -6] }),
    ],
  },
  // Arms folded, doors shut. Nothing else to see here.
  win: [
    p({ hip: [-2, 25.6], lean: -5, twist: 0.4, nh: [17, 42], fh: [8, 38], farOver: false, nf: [-13, 0], ff: [12, 0], head: [1, 1, -6], look: 'smile' }),
    p({ hip: [-2, 24.8], lean: -4, twist: 0.4, nh: [17, 41], fh: [8, 37], farOver: false, nf: [-13, 0], ff: [12, 0], head: [1, 0.6, -3], look: 'smile' }),
    p({ hip: [-2, 25.6], lean: -5, twist: 0.4, nh: [17, 42], fh: [8, 38], farOver: false, nf: [-13, 0], ff: [12, 0], head: [2, -1, 8], look: 'smile' }),
  ],
  // Sits down where it stood, and the fire goes low.
  lose: [
    p({ hip: [-6, 12], lean: 22, nh: [-16, 8], fh: [18, 12], ns: 'open', fs: 'open', nf: [8, 0], na: 14, ff: [20, 0], fa: 20, head: [3, -3, 26], look: 'down' }),
    p({ hip: [-6, 11.4], lean: 25, nh: [-16, 7], fh: [18, 11], ns: 'open', fs: 'open', nf: [8, 0], na: 14, ff: [20, 0], fa: 20, head: [3, -4, 30], look: 'down' }),
  ],
  // A wall, then a wall with a light in it, then it opens its arms and the bolt slides home.
  enter: [
    p({ hip: [-2, 24], lean: 14, twist: 0.6, nh: [13, 48], fh: [26, 46], nf: [-8, 0], ff: [8, 0], head: [0, -4, 24], look: 'out' }),
    p({ hip: [-2, 24], lean: 12, twist: 0.6, nh: [13, 49], fh: [26, 47], nf: [-8, 0], ff: [8, 0], head: [0, -3, 18], look: 'down' }),
    p({ hip: [-2, 25], lean: -4, nh: [-20, 34], fh: [32, 44], nf: [-14, 0], ff: [13, 0], head: [1, 1, -8], look: 'calm', prop: 3 }),
  ],
  // Opens one door and looks whether the fire is still in.
  bored: [
    p({ hip: [-2, 24.6], lean: 6, twist: 0.4, nh: [15, 44], fh: [26, 32], nf: [-12, 0], ff: [12, 0], head: [2, -1, 16], look: 'down', prop: 1, chin: true }),
    p({ hip: [-2, 24.2], lean: 8, twist: 0.4, nh: [15, 45], fh: [24, 40], fs: 'open', nf: [-12, 0], ff: [12, 0], head: [2, -2, 20], look: 'down', prop: 1, chin: true }),
    p({ hip: [-2, 25], lean: 2, twist: 0.2, nh: [14, 40], fh: [28, 34], nf: [-12, 0], ff: [12, 0], head: [1, 0, -4], look: 'calm', chin: true }),
  ],
  // The heat out of its doors carries it: arms down, coat full of air.
  fly: {
    hover: [
      p({ hip: [0, 33], lean: 4, nh: [-23, 26], fh: [27, 28], nf: [-9, 10], na: -26, ff: [9, 13], fa: -20, look: 'focus', prop: 3, wind: [2, 4] }),
      p({ hip: [0, 34], lean: 5, nh: [-24, 28], fh: [28, 30], nf: [-10, 9], na: -30, ff: [8, 12], fa: -24, look: 'focus', prop: 3, wind: [2, 7] }),
    ],
    ahead: p({ hip: [0, 36], lean: 30, rot: 26, head: [2, 2, -30], nh: [-28, 32], fh: [2, 24], nf: [-12, 8], na: -50, ff: [4, 8], fa: -46, look: 'grit', prop: 3, wind: [10, 3] }),
    back: p({ hip: [0, 34], lean: -12, rot: -12, head: [0, 0, 10], nh: [20, 34], fh: [34, 42], nf: [2, 9], na: -10, ff: [16, 16], fa: 10, look: 'focus', prop: 3, wind: [-8, 3] }),
    up: p({ hip: [0, 34], lean: 2, head: [1, 2, -14], nh: [-19, 22], fh: [21, 24], nf: [-6, 6], na: -50, ff: [6, 9], fa: -44, look: 'grit', prop: 3, wind: [1, -9] }),
    down: p({ hip: [0, 32], lean: 18, head: [2, -1, 14], nh: [-28, 52], fh: [32, 58], nf: [-9, 14], na: 0, ff: [13, 16], fa: 8, look: 'focus', prop: 3, wind: [1, 11] }),
  },
  // Through the smoke, and there it is above him, one fist already up.
  chase: [
    p({ hip: [2, 28], lean: 34, nf: [-18, 8], na: -40, ff: [8, 14], nh: [-22, 30], fh: [30, 58], look: 'grit', wind: [8, 2] }),
    p({ hip: [0, 34], lean: 8, twist: -0.6, nf: [-10, 15], na: -20, ff: [12, 20], nh: [-24, 76], fh: [30, 50], look: 'grit', wind: [2, 5] }),
  ],
  // Leaning into its own fire, boots pushed back over the floor.
  strain: [
    p({ hip: [-5, 20], lean: 16, twist: 0.9, chin: true, nh: [41, 45], fh: [32, 62], fs: 'grip', nf: [-23, 0], na: -14, ff: [16, 0], head: [-2, 0, 4], look: 'shout', prop: 3, wind: [7, 0] }),
    p({ hip: [-6, 19.4], lean: 18, twist: 0.9, chin: true, nh: [40, 44], fh: [31, 61], fs: 'grip', nf: [-23, 0], na: -14, ff: [16, 0], head: [-2, 0, 5], look: 'shout', prop: 3, wind: [8, 2] }),
  ],
  moves: FIREWALL_MOVES,
  form: FIREWALL_FORM,
};
