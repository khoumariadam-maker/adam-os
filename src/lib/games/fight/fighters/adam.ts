// Adam: the all-rounder. Medium speed, medium reach, nothing missing, and the fastest charge of them all.
import type { Draft } from './parts';
import type { FighterSpec, MoveId, PaidMove, ShotSpec } from '../types';
import { hit, move, onTarget, reach, strike, table } from './parts';

const PAID: PaidMove[] = ['shot', 'special', 'beam', 'super', 'final'];

const moves: Record<MoveId, Draft> = {
  // Glove, iron, glove, boot: straight, low, a shove, and out of the door.
  light1: {
    total: 17, hits: [strike('light', 4, 6, reach(6, 41, 44, 60), 24)], motion: [{ at: 0, vx: 1.2 }, { at: 7, vx: 0 }],
    link: 8, cancel: { from: 7, into: PAID },
  },
  light2: {
    total: 19, hits: [strike('light', 5, 7, reach(6, 44, 34, 54), 26, { stun: 18 })], motion: [{ at: 0, vx: 1.9 }, { at: 8, vx: 0 }],
    link: 9, cancel: { from: 8, into: PAID },
  },
  light3: {
    total: 27, hits: [strike('light', 6, 9, reach(4, 48, 32, 58), 33, { stun: 24, blockStun: 12, push: 1.8, guard: 9, stop: 6 })],
    motion: [{ at: 0, vx: 2.6 }, { at: 10, vx: 0 }], link: 11, cancel: { from: 10, into: PAID },
  },
  light4: {
    total: 38, hits: [strike('blast', 9, 12, reach(4, 58, 28, 60), 50)], motion: [{ at: 0, vx: 2.4 }, { at: 10, vx: 0 }],
    cancel: { from: 13, into: ['dash', ...PAID] },
  },
  heavy: {
    total: 38, hits: [strike('heavy', 12, 15, reach(6, 58, 28, 62), 76, { push: 3 })], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 3 }, { at: 16, vx: 0 }],
    link: 17, cancel: { from: 16, into: PAID },
  },
  heavy2: {
    total: 40, hits: [strike('heavy', 11, 14, reach(4, 62, 36, 64), 68, { push: 2.6, stun: 30 })], motion: [{ at: 0, vx: 3 }, { at: 15, vx: 0 }],
    link: 17, cancel: { from: 16, into: PAID },
  },
  heavy3: {
    total: 50, hits: [strike('blast', 15, 18, reach(6, 68, 28, 62), 94, { guard: 26 })], motion: [{ at: 0, vx: 0 }, { at: 10, vx: 4.6 }, { at: 18, vx: 0 }],
    cancel: { from: 19, into: ['dash', ...PAID] },
  },
  // Hard Fault: starts where `heavy` was let into, so all of this comes on top. One blow doesn't stop him.
  smash: {
    total: 72, hits: [strike('blast', 30, 33, reach(0, 68, 0, 72), 140, { guard: 52, stop: 16, blockStun: 24, push: 10 })],
    motion: [{ at: 0, vx: 0 }, { at: 25, vx: 5.4 }, { at: 32, vx: 0 }], armour: { from: 4, to: 30, hits: 1 }, cancel: { from: 36, into: ['dash', 'super', 'final'] },
  },
  launch: {
    total: 38, hits: [strike('launch', 8, 12, reach(2, 46, 20, 92), 50)], motion: [{ at: 0, vx: 2.2 }, { at: 10, vx: 0 }],
    cancel: { from: 11, into: ['jump', 'dash', 'super', 'final'] },
  },
  // Short Circuit: held by the collar for three shocks; the fourth throws both of them back.
  mixA: {
    total: 58,
    hits: [
      strike('light', 8, 10, reach(2, 52, 38, 66), 18, { stun: 24, push: 0.3, stop: 4 }), strike('light', 15, 16, reach(0, 60, 30, 70), 14, { stun: 22, push: 0.2, stop: 4 }),
      strike('light', 22, 23, reach(0, 60, 30, 70), 14, { stun: 24, push: 0.2, stop: 4 }), strike('blast', 31, 33, reach(0, 64, 20, 76), 39, { push: 7 }),
    ],
    motion: [{ at: 0, vx: 3.2 }, { at: 9, vx: 0 }, { at: 31, vx: -2.6 }, { at: 40, vx: 0 }], cancel: { from: 34, into: ['dash', ...PAID] },
  },
  // Full Bridge: the longest thing he does with his hands. It throws him up from as far as he was pushed.
  mixB: {
    total: 48, hits: [strike('launch', 13, 17, reach(4, 86, 28, 62), 74, { push: 2, lift: 6.4, stop: 12 })], motion: [{ at: 0, vx: 1 }, { at: 9, vx: 3 }, { at: 15, vx: 0 }],
    cancel: { from: 17, into: ['jump', 'dash', ...PAID] },
  },
  // Cold Joint: hardly hurts, but the solder on his leg has set, and he is going nowhere for a while.
  mixC: {
    total: 40, hits: [strike('light', 9, 12, reach(2, 58, 4, 34), 38, { stun: 46, push: 0.4, guard: 12, stop: 9, slow: { to: 0.4, for: 130 } })],
    motion: [{ at: 0, vx: 3 }, { at: 11, vx: 0 }], cancel: { from: 14, into: ['jump', 'dash', ...PAID] },
  },
  // Reflow: a hot spring of solder out of the floor. The pool stays, and burns whoever comes down in it.
  mixD: {
    total: 56, hits: [strike('launch', 14, 18, reach(0, 58, 0, 70), 67, { lift: 6, push: 0.5, stop: 11 })], motion: [{ at: 0, vx: 2.8 }, { at: 10, vx: 0 }],
    spawn: [{ at: 14, shot: 'adam:pool', x: 38, y: 0 }], cancel: { from: 20, into: ['jump', 'dash', 'super', 'final'] },
  },
  sweep: {
    total: 32, hits: [strike('trip', 7, 11, reach(0, 56, 0, 20), 38)], motion: [{ at: 0, vx: 1.6 }, { at: 11, vx: 0 }],
    cancel: { from: 13, into: ['special', 'super', 'final'] },
  },
  lunge: {
    total: 34, hits: [strike('heavy', 7, 13, reach(4, 50, 28, 58), 65, { stun: 26, push: 3, guard: 14, stop: 8 })], motion: [{ at: 0, vx: 5.8 }, { at: 14, vx: 1.6 }, { at: 20, vx: 0 }],
    cancel: { from: 14, into: PAID },
  },
  ram: {
    total: 50, hits: [strike('blast', 14, 22, reach(-4, 44, 14, 66), 79, { push: 8 })], motion: [{ at: 0, vx: 0.6 }, { at: 9, vx: 7.4 }, { at: 23, vx: 2 }, { at: 30, vx: 0 }],
    cancel: { from: 23, into: ['dash', 'super', 'final'] },
  },
  airLight: {
    total: 18, hits: [strike('light', 4, 8, reach(2, 42, 14, 60), 25, { stun: 20, push: 1.2, lift: 2.4 })],
    link: 9, cancel: { from: 8, into: PAID },
  },
  airLight2: {
    total: 19, hits: [strike('light', 5, 9, reach(0, 44, 24, 80), 25, { stun: 21, push: 1.2, lift: 2.8 })],
    link: 10, cancel: { from: 9, into: PAID },
  },
  airLight3: {
    total: 24, hits: [strike('light', 6, 10, reach(-2, 50, 26, 66), 34, { stun: 24, push: 1.6, lift: 3, stop: 7 })],
    link: 11, cancel: { from: 10, into: ['dash', ...PAID] },
  },
  airHeavy: { total: 30, hits: [strike('spike', 8, 13, reach(0, 46, -8, 66), 72)], cancel: { from: 13, into: ['dash', 'super', 'final'] } },
  airMix: {
    total: 38, hits: [strike('blast', 9, 13, reach(0, 60, 24, 64), 79)], motion: [{ at: 7, vx: 2.6, vy: 1.4 }],
    cancel: { from: 13, into: ['dash', 'super', 'final'] },
  },
  shot: {
    total: 34, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 11, shot: 'adam:solder', x: 30, y: 50 }],
    cancel: { from: 16, into: ['super', 'final'] },
  },
  special: { total: 34, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'adam:flux', x: 46, y: 0 }], cancel: { from: 20, into: ['super', 'final'] } },
  beam: {
    total: 82, hits: [], motion: [{ at: 0, vx: 0 }, { at: 15, vx: -0.6 }, { at: 40, vx: 0 }], spawn: [{ at: 15, shot: 'adam:serial', x: 38, y: 50 }],
    cancel: { from: 60, into: ['super', 'final'] },
  },
  // The glove goes into the floor at 12. Three waves of current run along the traces and carry him with them.
  super: {
    total: 88, hits: [], motion: [{ at: 0, vx: 0 }],
    spawn: [{ at: 12, shot: 'adam:eruption', x: 8, y: 0 }, { at: 21, shot: 'adam:eruption', x: 8, y: 0 }, { at: 30, shot: 'adam:eruption', x: 8, y: 0 }],
    safe: { from: 0, to: 14 },
  },
  // Mains Voltage: a fuse runs along the floor. If it gets there, he stands between two poles, and Adam has the switch.
  final: {
    total: 140, float: true, follow: { from: 34, whiffTotal: 76 }, safe: { from: 0, to: 20 }, motion: [{ at: 0, vx: 0 }, { at: 12, vy: 0 }],
    spawn: [{ at: 14, shot: 'adam:fuse', x: 14, y: 0 }],
    hits: [
      onTarget(46, 40, { lift: 3, push: 0 }), onTarget(54, 40, { lift: 2.4, push: 0 }), onTarget(62, 40, { lift: 2.4, push: 0 }), onTarget(70, 40, { lift: 2.4, push: 0 }),
      onTarget(78, 40, { lift: 2.4, push: 0 }), onTarget(86, 40, { lift: 9, push: 0 }), onTarget(104, 330, { stun: 50, push: 9, lift: 5, stop: 18 }),
    ],
  },
};

export const adam: FighterSpec = {
  id: 'adam',
  health: 1000,
  walk: 2.1,
  back: 1.6,
  jump: 6.5,
  gravity: 0.34,
  airDrift: 1.8,
  dash: { speed: 6.2, time: 16, back: 5, backTime: 17 },
  chargeRate: 0.72,
  guardRate: 0.25,
  armour: 1,
  hurt: { x: -12, y: 0, w: 24, h: 77 },
  hurtAir: { x: -13, y: 8, w: 26, h: 62 },
  body: 17,
  moves: table(moves),
  form: {
    speed: 1.18, power: 1.11, armour: 0.92, heal: 0.06,
    moves: {
      // Both fists as one hammer.
      light4: move('light4', {
        total: 38, hits: [strike('blast', 9, 13, reach(0, 68, 28, 64), 63, { push: 10 })], motion: [{ at: 0, vx: 3 }, { at: 11, vx: 0 }],
        cancel: { from: 14, into: ['dash', ...PAID] },
      }),
      // What his arms cut goes on along the floor without him.
      heavy3: move('heavy3', {
        total: 48, hits: [strike('blast', 15, 19, reach(0, 72, 6, 84), 99, { guard: 28 })], motion: [{ at: 0, vx: 0 }, { at: 10, vx: 4.6 }, { at: 18, vx: 0 }],
        spawn: [{ at: 17, shot: 'adam:surge', x: 58, y: 0 }], cancel: { from: 20, into: ['dash', ...PAID] },
      }),
      // Three beads: high, level, low.
      shot: move('shot', {
        total: 32, hits: [], motion: [{ at: 0, vx: 0 }],
        spawn: [{ at: 11, shot: 'adam:beadUp', x: 34, y: 64 }, { at: 11, shot: 'adam:bead', x: 40, y: 52 }, { at: 11, shot: 'adam:beadDown', x: 36, y: 40 }],
        cancel: { from: 15, into: ['super', 'final'] },
      }),
      // One stamp, three pools, one after the other.
      special: move('special', {
        total: 38, hits: [strike('trip', 12, 14, reach(4, 40, 0, 26), 32)], motion: [{ at: 0, vx: 0 }],
        spawn: [{ at: 12, shot: 'adam:flux', x: 44, y: 0 }, { at: 18, shot: 'adam:flux', x: 88, y: 0 }, { at: 24, shot: 'adam:flux', x: 132, y: 0 }],
        cancel: { from: 26, into: ['super', 'final'] },
      }),
      // Sending and receiving at once: two waves on one line.
      beam: move('beam', {
        total: 84, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 13, shot: 'adam:duplex', x: 47, y: 48 }], cancel: { from: 62, into: ['super', 'final'] },
      }),
    },
  },
};

const pool = { sort: 'trap', speed: 0, ground: true, clash: false } as const;

/** What leaves him. */
export const adamShots: Record<string, ShotSpec> = {
  /** Solder Shot: straight, quick, honest. */
  'adam:solder': { kind: 'adam:solder', sort: 'bolt', w: 14, h: 12, speed: 4.6, life: 70, hits: 1, clash: true, hit: hit('shot', 52) },
  /** Flux Trap: a wet patch. Whoever stands in it burns three times, and his boots stick. */
  'adam:flux': { kind: 'adam:flux', ...pool, w: 44, h: 26, life: 260, delay: 16, hits: 3, every: 9, hit: hit('shot', 25, { stun: 24, push: 0.2, guard: 7, stop: 4, slow: { to: 0.6, for: 50 } }) },
  /** What Reflow leaves behind: smaller, already hot, soon cold. */
  'adam:pool': { kind: 'adam:pool', ...pool, w: 36, h: 20, life: 96, delay: 34, hits: 1, hit: hit('shot', 27, { lift: 3, push: 0.6 }) },
  /** Serial Burst. */
  'adam:serial': { kind: 'adam:serial', sort: 'beam', w: 250, h: 28, speed: 0, life: 44, grow: 9, hits: 6, every: 6, attached: true, struggle: true, clash: false, hit: hit('beam', 23) },
  /** The same as Root: taller, and longer in the air. */
  'adam:duplex': { kind: 'adam:duplex', sort: 'beam', w: 270, h: 42, speed: 0, life: 50, grow: 7, hits: 7, every: 6, attached: true, struggle: true, clash: false, hit: hit('beam', 25) },
  /** The three beads of Root's shot. */
  'adam:bead': { kind: 'adam:bead', sort: 'bolt', w: 14, h: 12, speed: 6.2, life: 60, hits: 1, clash: true, hit: hit('shot', 40) },
  'adam:beadUp': { kind: 'adam:beadUp', sort: 'bolt', w: 12, h: 12, speed: 5.8, rise: 1.5, life: 60, hits: 1, clash: true, hit: hit('shot', 31) },
  'adam:beadDown': { kind: 'adam:beadDown', sort: 'bolt', w: 12, h: 12, speed: 5.8, rise: -0.7, life: 60, hits: 1, clash: true, hit: hit('shot', 31) },
  /** Goes on along the floor when Root's Force Push is over. */
  'adam:surge': { kind: 'adam:surge', sort: 'wave', w: 30, h: 60, speed: 6.4, life: 30, hits: 1, ground: true, clash: true, hit: hit('shot', 41, { lift: 3, push: 4, guard: 14 }) },
  /** One wave of Adam's super. Two hits each, a little push so the next wave finds him. */
  'adam:eruption': { kind: 'adam:eruption', sort: 'wave', w: 40, h: 92, speed: 5.6, life: 44, delay: 3, hits: 2, every: 4, ground: true, clash: false, hit: hit('super', 70, { lift: 2.6, push: 1.6, guard: 8 }) },
  /** Mains Voltage finds its way. Its stun is long enough for the poles to come up. */
  'adam:fuse': { kind: 'adam:fuse', sort: 'wave', w: 44, h: 70, speed: 9.6, life: 28, hits: 1, ground: true, clash: false, hit: hit('super', 60, { stun: 70, push: 0, guard: 20, stop: 10 }) },
};
