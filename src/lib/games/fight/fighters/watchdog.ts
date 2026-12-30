// Watchdog: slow feet, long arms, a thick shell. His big blows cost the most, and every miss can be punished. What he
// can't walk up to he pulls in: with a clamp at arm's length (mixC), with a jaw on a chain (special).
import type { FighterSpec, PaidMove, ShotSpec } from '../types';
import { hit, move, onTarget, reach, strike, table } from './parts';

const PAID: PaidMove[] = ['shot', 'special', 'beam', 'super', 'final'];

export const watchdog: FighterSpec = {
  id: 'watchdog',
  health: 1090,
  walk: 1.5,
  back: 1.15,
  jump: 6.1,
  gravity: 0.34,
  airDrift: 1.4,
  dash: { speed: 5.2, time: 18, back: 3.6, backTime: 18 },
  chargeRate: 0.55,
  guardRate: 0.38,
  armour: 0.95,
  hurt: { x: -16, y: 0, w: 32, h: 82 },
  hurtAir: { x: -16, y: 6, w: 32, h: 68 },
  body: 21,
  moves: table({
    light1: {
      total: 21, hits: [strike('light', 5, 8, reach(8, 42, 40, 60), 30, { stun: 18, blockStun: 12, guard: 8 })], motion: [{ at: 0, vx: 1 }, { at: 9, vx: 0 }],
      link: 10, cancel: { from: 9, into: PAID },
    },
    light2: {
      total: 24, hits: [strike('light', 6, 9, reach(8, 46, 36, 58), 33, { stun: 20, blockStun: 15, guard: 9 })], motion: [{ at: 0, vx: 1.8 }, { at: 10, vx: 0 }],
      link: 11, cancel: { from: 10, into: PAID },
    },
    light3: {
      total: 34, hits: [strike('light', 8, 12, reach(6, 54, 30, 66), 38, { stun: 28, blockStun: 16, push: 2.2, guard: 12, stop: 7 })],
      motion: [{ at: 0, vx: 2.2 }, { at: 12, vx: 0 }], cancel: { from: 13, into: PAID },
    },
    // The foot goes off like a bolt.
    light4: {
      total: 46, hits: [strike('blast', 13, 17, reach(4, 52, 26, 62), 63, { push: 8.4 })], motion: [{ at: 0, vx: 0.6 }, { at: 8, vx: 3 }, { at: 16, vx: 0 }],
      cancel: { from: 18, into: [...PAID, 'dash'] },
    },
    // Hits like a door: slow to swing, and it takes a third of the guard with it.
    heavy: {
      total: 45, hits: [strike('heavy', 14, 18, reach(6, 60, 24, 74), 71, { stun: 34, blockStun: 20, push: 4.2, guard: 30, stop: 12 })],
      motion: [{ at: 0, vx: 0 }, { at: 9, vx: 2.8 }, { at: 19, vx: 0 }], hold: { at: 9, into: 'smash' }, cancel: { from: 19, into: PAID },
    },
    // And back again with the other arm, stiff as a barrier.
    heavy2: {
      total: 46, hits: [strike('heavy', 14, 18, reach(6, 74, 34, 68), 64, { stun: 34, blockStun: 20, push: 3.4, guard: 26, stop: 11 })],
      motion: [{ at: 0, vx: 0.6 }, { at: 8, vx: 4 }, { at: 17, vx: 0 }], cancel: { from: 19, into: PAID },
    },
    heavy3: {
      total: 60, hits: [strike('blast', 20, 24, reach(6, 78, 28, 62), 98, { push: 10, guard: 34, stop: 15 })],
      motion: [{ at: 0, vx: 0 }, { at: 14, vx: 5 }, { at: 22, vx: 0 }], cancel: { from: 26, into: [...PAID, 'dash'] },
    },
    // Both fists, from as high as they go. One blow doesn't stop it.
    smash: {
      total: 78, hits: [strike('blast', 34, 38, reach(-2, 74, -2, 72), 155, { push: 10.5, lift: 3.6, guard: 62, stop: 18 })], armour: { from: 6, to: 34, hits: 1 },
      motion: [{ at: 0, vx: 0 }, { at: 28, vx: 4.4 }, { at: 36, vx: 0 }], cancel: { from: 44, into: ['super', 'final', 'dash'] },
    },
    launch: {
      total: 44, hits: [strike('launch', 10, 15, reach(2, 54, 16, 98), 50, { lift: 7 })], motion: [{ at: 0, vx: 2 }, { at: 12, vx: 0 }],
      cancel: { from: 13, into: ['jump', 'super', 'final'] },
    },
    // Bark: three square waves of sound out of the muzzle. The last one shoves.
    mixA: {
      total: 56, motion: [{ at: 0, vx: 1.6 }, { at: 22, vx: 0 }], cancel: { from: 34, into: PAID },
      hits: [
        strike('light', 12, 15, reach(6, 74, 24, 88), 27, { stun: 24, push: 0.6, guard: 7, stop: 4 }),
        strike('light', 20, 23, reach(6, 78, 24, 88), 27, { stun: 24, push: 0.6, guard: 7, stop: 4 }),
        strike('heavy', 28, 32, reach(6, 82, 24, 88), 42, { stun: 36, push: 7.2, guard: 12 }),
      ],
    },
    // Guard Duty: takes a blow behind its forearms, throws them open, and leaves a trap where nobody should be standing.
    mixB: {
      total: 58, armour: { from: 0, to: 13, hits: 1 }, motion: [{ at: 0, vx: 1.4 }, { at: 9, vx: 3.4 }, { at: 16, vx: 0 }],
      hits: [strike('trip', 14, 18, reach(0, 62, 14, 74), 65, { push: 3.6, lift: 3.4, guard: 22, stop: 10 })],
      spawn: [{ at: 32, shot: 'watchdog:post', x: 46, y: 9 }], cancel: { from: 38, into: PAID },
    },
    // Heel: the clamp shuts on him and brings him to where he was told to stand.
    mixC: {
      total: 46, motion: [{ at: 0, vx: 1 }, { at: 8, vx: 0 }], cancel: { from: 24, into: [...PAID, 'jump'] },
      hits: [
        strike('light', 11, 15, reach(6, 84, 22, 62), 34, { stun: 34, blockStun: 20, push: 0, pull: 44, guard: 14, stop: 10 }),
        strike('heavy', 20, 23, reach(0, 70, 14, 74), 40, { stun: 38, push: 0, pull: 40, guard: 12, stop: 8 }),
      ],
    },
    // Stay Down: one foot, straight through him into the board.
    mixD: {
      total: 54, hits: [strike('spike', 18, 22, reach(0, 60, -2, 80), 86, { guard: 30, stop: 15 })], motion: [{ at: 0, vx: 1 }, { at: 10, vx: 3.6 }, { at: 18, vx: 0 }],
      cancel: { from: 26, into: PAID },
    },
    sweep: {
      total: 38, hits: [strike('trip', 10, 14, reach(2, 62, 0, 24), 62, { push: 1.6 })], motion: [{ at: 0, vx: 1.6 }, { at: 13, vx: 0 }], cancel: { from: 16, into: PAID },
    },
    // Shoulder first, and he doesn't stop quickly.
    lunge: {
      total: 40, hits: [strike('heavy', 8, 17, reach(4, 44, 18, 72), 101, { stun: 28, guard: 22, push: 5 })], motion: [{ at: 0, vx: 5 }, { at: 19, vx: 1.8 }, { at: 27, vx: 0 }],
      cancel: { from: 19, into: PAID },
    },
    // Thrusters on, both fists ahead. Only another big thing gets in its way.
    ram: {
      total: 62, hits: [strike('blast', 16, 32, reach(0, 64, 20, 72), 130, { push: 9.6, guard: 30, stop: 14 })], armour: { from: 8, to: 30, hits: 1 },
      motion: [{ at: 0, vx: 0.4 }, { at: 14, vx: 7.4 }, { at: 30, vx: 2.4 }, { at: 40, vx: 0 }], cancel: { from: 34, into: ['super', 'final'] },
    },
    airLight: {
      total: 21, hits: [strike('light', 5, 10, reach(2, 49, 12, 62), 35, { stun: 22, push: 1, lift: 2.4 })],
      link: 10, cancel: { from: 9, into: PAID },
    },
    airLight2: {
      total: 23, hits: [strike('light', 6, 11, reach(0, 56, 16, 76), 36, { stun: 24, push: 1, lift: 2.8 })],
      link: 11, cancel: { from: 10, into: PAID },
    },
    airLight3: {
      total: 30, hits: [strike('light', 7, 12, reach(0, 52, 12, 66), 46, { stun: 26, push: 1.6, lift: 3.2, stop: 7 })],
      link: 13, cancel: { from: 13, into: PAID },
    },
    airHeavy: { total: 34, hits: [strike('spike', 9, 16, reach(-4, 50, -10, 62), 108)], cancel: { from: 18, into: ['super', 'final'] } },
    // Go Get It: takes hold, once round, and lets go.
    airMix: {
      total: 44, hits: [strike('blast', 14, 19, reach(-4, 70, 4, 86), 109, { push: 10.5, lift: 2.6, stop: 14 })], motion: [{ at: 0, vx: 0.8, vy: 2.6 }],
      cancel: { from: 21, into: [...PAID, 'dash'] },
    },
    shot: {
      total: 42, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 15, shot: 'watchdog:ring', x: 34, y: 40 }], hold: { at: 10, into: 'beam' },
      cancel: { from: 21, into: ['super', 'final'] },
    },
    // Fetch: the jaw flies out on its chain and comes home with whoever it has caught.
    special: {
      total: 58, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 14, shot: 'watchdog:fetch', x: 60, y: 40 }], cancel: { from: 36, into: ['super', 'final'] },
    },
    // Heartbeat: the doors open and the pulse runs out of them.
    beam: { total: 92, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 18, shot: 'watchdog:heart', x: 12, y: 40 }], cancel: { from: 74, into: ['super', 'final'] } },
    // The timer reaches 0 at step 22. The reset holds for 52 steps, then he has to cool down.
    super: {
      total: 114, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 22, shot: 'watchdog:reset', x: 10, y: 44 }], safe: { from: 0, to: 24 },
    },
    // Only in the form; as itself it never gets here.
    final: {
      total: 176, follow: { from: 34, whiffTotal: 74 }, safe: { from: 0, to: 16 }, armour: { from: 16, to: 34, hits: 3 },
      motion: [{ at: 0, vx: 0 }, { at: 14, vx: 9 }, { at: 30, vx: 0 }, { at: 36, warp: { to: 'front', gap: 58 } }],
      // The clamp, four strokes of the press, and what is in the chest.
      hits: [
        strike('super', 16, 30, reach(0, 84, 6, 84), 70, { stun: 60, push: 0, guard: 30, stop: 12 }),
        onTarget(60, 70, { stop: 9, stun: 60 }), onTarget(82, 70, { stop: 9, stun: 60 }), onTarget(104, 80, { stop: 11, stun: 60 }),
        onTarget(128, 60, { stop: 4 }), onTarget(134, 60, { stop: 4 }), onTarget(140, 170, { stun: 40, push: 10, lift: 5, stop: 18 }),
      ],
    },
  }),
  // Off the leash it is no longer slow, and its arms are longer than they look.
  form: {
    speed: 1.34, power: 1.08, armour: 0.88, heal: 0.06,
    moves: {
      // Foot, fist, fist: without putting the foot down in between.
      light4: move('light4', {
        total: 50, motion: [{ at: 0, vx: 1.4 }, { at: 8, vx: 3.4 }, { at: 26, vx: 0 }], cancel: { from: 28, into: [...PAID, 'dash'] },
        hits: [
          strike('light', 9, 11, reach(2, 54, 24, 64), 27, { stun: 24, push: 1.6, stop: 5 }), strike('light', 15, 17, reach(4, 80, 28, 62), 30, { stun: 24, push: 1.6, stop: 5 }),
          strike('blast', 22, 26, reach(4, 84, 22, 62), 55, { push: 10, stop: 14 }),
        ],
      }),
      heavy3: move('heavy3', {
        total: 56, hits: [strike('blast', 17, 22, reach(4, 88, 18, 66), 120, { push: 11.5, guard: 44, stop: 18 })], armour: { from: 4, to: 17, hits: 1 },
        motion: [{ at: 0, vx: 0.4 }, { at: 11, vx: 6.4 }, { at: 19, vx: 0 }], cancel: { from: 25, into: [...PAID, 'dash'] },
      }),
      // The board tears open in front of it.
      smash: move('smash', {
        total: 72, hits: [strike('blast', 28, 32, reach(-2, 82, -2, 76), 156, { push: 10, lift: 4.4, guard: 70, stop: 18 })], armour: { from: 2, to: 28, hits: 2 },
        motion: [{ at: 0, vx: 0 }, { at: 22, vx: 5 }, { at: 30, vx: 0 }], spawn: [{ at: 31, shot: 'watchdog:rift', x: 78, y: 16 }], cancel: { from: 40, into: ['final', 'super', 'dash'] },
      }),
      ram: move('ram', {
        total: 56, armour: { from: 4, to: 34, hits: 2 }, motion: [{ at: 0, vx: 0.6 }, { at: 10, vx: 9.4 }, { at: 32, vx: 2.6 }, { at: 40, vx: 0 }], cancel: { from: 36, into: [...PAID, 'dash'] },
        hits: [strike('blast', 11, 34, reach(0, 72, 14, 76), 139, { push: 11, guard: 36, stop: 15 })],
      }),
      shot: move('shot', {
        total: 40, hits: [], motion: [{ at: 0, vx: 0 }], hold: { at: 10, into: 'beam' }, cancel: { from: 26, into: ['super', 'final'] },
        spawn: [{ at: 12, shot: 'watchdog:ring', x: 32, y: 40 }, { at: 18, shot: 'watchdog:ring', x: 32, y: 40 }, { at: 24, shot: 'watchdog:ring', x: 32, y: 40 }],
      }),
      // Two jaws, further, and they don't ask.
      special: move('special', {
        total: 52, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 11, shot: 'watchdog:fetch2', x: 60, y: 38 }], cancel: { from: 30, into: ['super', 'final', 'jump', 'dash'] },
      }),
      beam: move('beam', { total: 84, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 14, shot: 'watchdog:heart2', x: 12, y: 36 }], cancel: { from: 72, into: ['final', 'super'] } }),
    },
  },
};

/** What leaves him. */
export const watchdogShots: Record<string, ShotSpec> = {
  /** Reset Pulse: slow and tall. Something to walk behind; jump over it early. */
  'watchdog:ring': { kind: 'watchdog:ring', sort: 'bolt', w: 18, h: 50, speed: 2.7, life: 110, hits: 1, clash: true, hit: hit('shot', 66, { stun: 26, blockStun: 18, push: 3.2, guard: 18, stop: 7 }) },
  /** The jaw on its chain. */
  'watchdog:fetch': {
    kind: 'watchdog:fetch', sort: 'blade', w: 26, h: 26, speed: 8.6, life: 44, returns: 17, hits: 1, clash: false,
    hit: hit('shot', 59, { stun: 44, blockStun: 16, push: 0, pull: 46, guard: 16, stop: 11 }),
  },
  'watchdog:fetch2': {
    kind: 'watchdog:fetch2', sort: 'blade', w: 30, h: 42, speed: 11.4, life: 40, returns: 15, hits: 1, clash: false,
    hit: hit('shot', 78, { stun: 52, blockStun: 18, push: 0, pull: 46, guard: 24, stop: 13 }),
  },
  /** A bear trap on the floor. It needs a moment to open, and it does not let go quickly. */
  'watchdog:post': {
    kind: 'watchdog:post', sort: 'trap', w: 26, h: 18, speed: 0, life: 260, delay: 22, hits: 1, ground: true, clash: false,
    hit: hit('light', 42, { stun: 46, blockStun: 16, push: 0, guard: 12, stop: 10, slow: { to: 0.5, for: 110 } }),
  },
  /** Out of the chest, with a pulse in it. */
  'watchdog:heart': {
    kind: 'watchdog:heart', sort: 'beam', w: 236, h: 24, speed: 0, life: 50, hits: 7, every: 6, attached: true, grow: 9, clash: false, struggle: true, hit: hit('beam', 26, { push: 1.8, guard: 8 }),
  },
  'watchdog:heart2': {
    kind: 'watchdog:heart2', sort: 'beam', w: 250, h: 38, speed: 0, life: 54, hits: 9, every: 5, attached: true, grow: 7, clash: false, struggle: true, hit: hit('beam', 26, { push: 1.9, guard: 9 }),
  },
  /** The floor, coming up. */
  'watchdog:rift': { kind: 'watchdog:rift', sort: 'wave', w: 26, h: 34, speed: 5.6, life: 34, hits: 1, ground: true, clash: false, hit: hit('launch', 56, { lift: 6, guard: 22 }) },
  /** Hard Reset: everything in front of him, off and on again. */
  'watchdog:reset': { kind: 'watchdog:reset', sort: 'beam', w: 260, h: 64, speed: 0, life: 52, hits: 8, every: 6, attached: true, grow: 8, clash: false, hit: hit('super', 56, { push: 1.4, guard: 7 }) },
};
