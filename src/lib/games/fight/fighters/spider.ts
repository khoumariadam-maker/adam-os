// Pixel Spider: the quickest feet and hands, and the least behind each hit. Many small hits instead of one big one, nearly
// everything goes over into a dash, and his thread sticks, slows and pulls.
import type { Draft } from './parts';
import type { FighterSpec, MoveId, PaidMove, ShotSpec } from '../types';
import { hit, move, onTarget, reach, strike, table } from './parts';

const PAID: PaidMove[] = ['shot', 'special', 'beam', 'super', 'final'];
const LAST: PaidMove[] = ['super', 'final'];

/** How high each kick of Infinite Scroll goes: from, to. */
const KICKS: ReadonlyArray<readonly [number, number]> = [[28, 56], [8, 38], [40, 76], [20, 48], [8, 38], [40, 76]];

const moves: Record<MoveId, Draft> = {
  light1: {
    total: 15, hits: [strike('light', 4, 5, reach(6, 43, 38, 58), 27)], motion: [{ at: 0, vx: 1.6 }, { at: 6, vx: 0 }],
    link: 7, cancel: { from: 6, into: PAID },
  },
  // Two kicks in one swing.
  light2: {
    total: 20, hits: [strike('light', 4, 5, reach(6, 46, 24, 48), 17, { stop: 4 }), strike('light', 9, 10, reach(6, 47, 38, 66), 19, { stun: 23 })],
    motion: [{ at: 0, vx: 2.4 }, { at: 11, vx: 0 }], link: 12, cancel: { from: 11, into: PAID },
  },
  light3: {
    total: 27, hits: [strike('light', 5, 8, reach(2, 51, 30, 62), 36, { stun: 24, blockStun: 12, push: 1.8, guard: 9, stop: 6 })],
    motion: [{ at: 0, vx: 3 }, { at: 9, vx: 0 }], link: 10, cancel: { from: 9, into: ['dash', ...PAID] },
  },
  light4: {
    total: 38, hits: [strike('blast', 9, 13, reach(0, 56, 26, 64), 55)], motion: [{ at: 0, vx: 1 }, { at: 6, vx: 4.6 }, { at: 14, vx: 1 }, { at: 20, vx: 0 }],
    cancel: { from: 13, into: ['dash', ...PAID] },
  },
  // A spinning double kick: the second one does the pushing.
  heavy: {
    total: 36, hits: [strike('heavy', 11, 13, reach(4, 52, 28, 60), 32, { push: 1, stun: 20, guard: 9, stop: 6 }), strike('heavy', 18, 20, reach(4, 55, 34, 70), 47, { push: 2.6, guard: 11 })],
    motion: [{ at: 0, vx: 1 }, { at: 7, vx: 2.8 }, { at: 21, vx: 0 }], link: 22, cancel: { from: 21, into: ['dash', ...PAID] },
  },
  heavy2: {
    total: 38, hits: [strike('heavy', 11, 15, reach(6, 60, 18, 66), 66, { push: 2.4, stun: 30 })], motion: [{ at: 0, vx: 3.2 }, { at: 14, vx: 0 }],
    link: 18, cancel: { from: 17, into: ['dash', ...PAID] },
  },
  heavy3: {
    total: 48, hits: [strike('blast', 15, 18, reach(8, 78, 24, 60), 89, { guard: 24 })], motion: [{ at: 0, vx: 0 }, { at: 11, vx: 4 }, { at: 18, vx: 0 }],
    cancel: { from: 19, into: ['dash', ...PAID] },
  },
  // 404. The only slow thing he does: thirty steps of winding, and one blow doesn't stop him.
  smash: {
    total: 68, hits: [strike('blast', 28, 31, reach(0, 70, 4, 74), 147, { guard: 50, stop: 16, blockStun: 24, push: 10 })],
    motion: [{ at: 0, vx: 0 }, { at: 23, vx: 6.4 }, { at: 30, vx: 0 }], armour: { from: 4, to: 28, hits: 1 }, cancel: { from: 34, into: ['dash', ...LAST] },
  },
  launch: {
    total: 34, hits: [strike('launch', 7, 11, reach(2, 45, 18, 94), 51, { lift: 7.3 })], motion: [{ at: 0, vx: 2.6 }, { at: 9, vx: 0 }],
    cancel: { from: 10, into: ['jump', 'dash', ...LAST] },
  },
  // Back Button: over his head; the kick comes from the other side, and there is time to go on from there.
  mixA: {
    total: 38, hits: [strike('heavy', 15, 18, reach(2, 56, 26, 66), 55, { push: 1.4, stun: 34, stop: 8 })], safe: { from: 6, to: 11 },
    motion: [{ at: 0, vx: 2.6 }, { at: 9, warp: { to: 'behind', gap: 36, y: 0 }, vx: 0 }], cancel: { from: 18, into: ['jump', 'dash', ...PAID] },
  },
  // Infinite Scroll: six on one leg, and a seventh that ends it.
  mixB: {
    total: 62,
    hits: [
      ...[8, 12, 16, 20, 24, 28].map((at, i) => strike('light', at, at + 1, reach(0, 58, ...KICKS[i]), 14, { stun: 16, push: 0.5, guard: 3, stop: 2 })),
      strike('blast', 36, 39, reach(0, 64, 26, 68), 49, { push: 7 }),
    ],
    motion: [{ at: 0, vx: 2.2 }, { at: 9, vx: 1 }, { at: 30, vx: 3 }, { at: 37, vx: 0 }], cancel: { from: 40, into: ['dash', ...PAID] },
  },
  // Pop-Up: under both boots of whoever is near, not only in front of his foot.
  mixC: {
    total: 36, hits: [strike('launch', 10, 14, reach(0, 66, 0, 78), 53, { lift: 6.6, push: 0.3 })], motion: [{ at: 0, vx: 1.8 }, { at: 10, vx: 0 }],
    cancel: { from: 14, into: ['jump', 'dash', ...PAID] },
  },
  // Drag and Drop: a thread that reaches as far as nothing else of his, a pull, and the floor.
  mixD: {
    total: 56, hits: [strike('launch', 9, 12, reach(0, 100, 24, 62), 28, { pull: 34, lift: 5.2, push: 0, stop: 7 }), strike('spike', 27, 31, reach(-6, 58, 0, 96), 70, { push: 1.6 })],
    motion: [{ at: 0, vx: 0 }, { at: 22, vx: 2 }, { at: 28, vx: 0 }], cancel: { from: 32, into: ['dash', ...PAID] },
  },
  // Dead Link: a loop round the ankles. Trips from further off than a leg does.
  sweep: {
    total: 33, hits: [strike('trip', 8, 12, reach(0, 70, 0, 18), 42)], motion: [{ at: 0, vx: 0 }], cancel: { from: 14, into: ['special', ...LAST] },
  },
  lunge: {
    total: 34, hits: [strike('heavy', 6, 12, reach(4, 46, 24, 54), 58, { stun: 25, blockStun: 14, push: 2.4, guard: 11, stop: 7 })], motion: [{ at: 0, vx: 7 }, { at: 12, vx: 1.4 }, { at: 18, vx: 0 }],
    cancel: { from: 12, into: ['jump', 'dash', ...PAID] },
  },
  // Traffic Spike: rolls through, hits all the way.
  ram: {
    total: 52,
    hits: [
      ...[11, 15, 19].map((at) => strike('light', at, at + 2, reach(-10, 36, 4, 58), 21, { stun: 18, push: 3.2, guard: 5, stop: 3 })),
      strike('blast', 25, 29, reach(0, 56, 22, 58), 52, { push: 8 }),
    ],
    motion: [{ at: 0, vx: 0.8 }, { at: 8, vx: 7.6 }, { at: 20, vx: 4.4 }, { at: 28, vx: 1 }, { at: 34, vx: 0 }], cancel: { from: 29, into: ['dash', ...LAST] },
  },
  airLight: {
    total: 16, hits: [strike('light', 4, 7, reach(0, 43, 10, 58), 26, { stun: 20, push: 1.2, lift: 2.4 })],
    link: 8, cancel: { from: 7, into: ['dash', ...PAID] },
  },
  airLight2: {
    total: 17, hits: [strike('light', 4, 7, reach(0, 48, 24, 84), 26, { stun: 21, push: 1.1, lift: 2.6 })],
    link: 8, cancel: { from: 7, into: ['dash', ...PAID] },
  },
  airLight3: {
    total: 22, hits: [strike('light', 5, 9, reach(-34, 52, 22, 66), 35, { stun: 24, push: 1.4, lift: 3.2, stop: 7 })],
    link: 10, cancel: { from: 9, into: ['dash', ...PAID] },
  },
  airHeavy: { total: 28, hits: [strike('spike', 7, 12, reach(-4, 44, -12, 64), 68)], cancel: { from: 12, into: ['dash', ...LAST] } },
  airMix: {
    total: 36, hits: [strike('blast', 9, 13, reach(0, 66, 18, 68), 74)], motion: [{ at: 0, vy: 1 }, { at: 8, vx: 3, vy: 1.2 }], cancel: { from: 13, into: ['dash', ...LAST] },
  },
  shot: { total: 30, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 11, shot: 'spider:packet', x: 28, y: 46 }], cancel: { from: 14, into: ['dash', ...LAST] } },
  special: {
    total: 32, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'spider:trip', x: 74, y: 0 }], cancel: { from: 18, into: ['dash', ...LAST] },
  },
  beam: {
    total: 78, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 14, shot: 'spider:pool', x: 38, y: 46 }], cancel: { from: 58, into: LAST },
  },
  // The thread needs up to 26 steps to cross the widest gap. Only if it stuck does he let go of the floor:
  // six passes through the opponent, from a new corner each time, and one drop from above.
  super: {
    total: 118, float: true, follow: { from: 40, whiffTotal: 66 }, safe: { from: 0, to: 8 },
    spawn: [{ at: 9, shot: 'spider:thread', x: 24, y: 50 }],
    motion: [
      { at: 0, vx: 0 },
      { at: 42, warp: { to: 'front', gap: 40, y: 58 }, vx: 9, vy: -5 },
      { at: 50, warp: { to: 'behind', gap: 44, y: 4 }, vx: 9, vy: 5 },
      { at: 58, warp: { to: 'front', gap: 44, y: 4 }, vx: 9, vy: 5 },
      { at: 66, warp: { to: 'behind', gap: 40, y: 58 }, vx: 9, vy: -5 },
      { at: 74, warp: { to: 'front', gap: 40, y: 58 }, vx: 9, vy: -5 },
      { at: 84, warp: { to: 'front', gap: 14, y: 84 }, vx: 0, vy: 0 },
      { at: 90, vx: 0, vy: -10 },
      { at: 98, vx: 0 },
    ],
    hits: [
      onTarget(46, 56), onTarget(54, 56), onTarget(62, 56), onTarget(70, 56), onTarget(78, 56),
      onTarget(94, 110, { stun: 40, push: 3, lift: 5, stop: 10 }),
    ],
  },
  // Site Takedown: an arrow marks whoever it touches. Then six windows open round them, one click each, a thread on every
  // one, and he pulls.
  final: {
    total: 142, float: true, follow: { from: 36, whiffTotal: 74 }, safe: { from: 0, to: 20 }, motion: [{ at: 0, vx: 0, vy: 0 }],
    spawn: [{ at: 13, shot: 'spider:mark', x: 40, y: 48 }],
    hits: [
      ...[46, 53, 60, 67, 74].map((at) => onTarget(at, 34, { lift: 2.6, push: 0, stop: 4 })), onTarget(81, 30, { lift: 2.6, push: 0, stop: 4 }), onTarget(91, 20, { lift: 8, push: 0, stop: 3 }),
      onTarget(104, 310, { stun: 50, push: 2, lift: 4, stop: 18 }),
    ],
  },
};

export const spider: FighterSpec = {
  id: 'spider',
  health: 1020,
  walk: 2.6,
  back: 2.1,
  jump: 6.9,
  gravity: 0.36,
  airDrift: 2.3,
  dash: { speed: 6.7, time: 14, back: 5.8, backTime: 15 },
  chargeRate: 0.6,
  guardRate: 0.25,
  armour: 1,
  hurt: { x: -12, y: 0, w: 24, h: 73 },
  hurtAir: { x: -13, y: 8, w: 26, h: 56 },
  body: 17,
  moves: table(moves),
  form: {
    speed: 1.22, power: 1.08, armour: 0.94, heal: 0.06,
    moves: {
      // Claws, once all the way round: behind him as well.
      light4: move('light4', {
        total: 36, hits: [strike('light', 8, 9, reach(-44, 30, 28, 62), 24, { stun: 20, push: 0.2, stop: 4 }), strike('blast', 12, 15, reach(0, 68, 24, 66), 60, { push: 9 })],
        motion: [{ at: 0, vx: 3.4 }, { at: 12, vx: 0 }], cancel: { from: 16, into: ['dash', ...PAID] },
      }),
      // A whole window on the thread.
      heavy3: move('heavy3', {
        total: 48, hits: [strike('blast', 15, 19, reach(4, 86, 10, 66), 105, { guard: 30, push: 10 })], motion: [{ at: 0, vx: 0 }, { at: 10, vx: 4.6 }, { at: 18, vx: 0 }],
        cancel: { from: 20, into: ['dash', ...PAID] },
      }),
      // Three arrows that turn after you.
      shot: move('shot', {
        total: 30, hits: [], motion: [{ at: 0, vx: 0 }],
        spawn: [{ at: 11, shot: 'spider:cursorUp', x: 34, y: 62 }, { at: 11, shot: 'spider:cursor', x: 40, y: 48 }, { at: 11, shot: 'spider:cursorDown', x: 36, y: 32 }],
        cancel: { from: 14, into: ['dash', ...LAST] },
      }),
      // Two wires, one behind the other, and longer ones.
      special: move('special', {
        total: 34, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'spider:mesh', x: 66, y: 0 }, { at: 18, shot: 'spider:mesh', x: 152, y: 0 }],
        cancel: { from: 20, into: ['dash', ...LAST] },
      }),
      beam: move('beam', {
        total: 80, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 13, shot: 'spider:pipe', x: 44, y: 47 }], cancel: { from: 60, into: LAST },
      }),
    },
  },
};

const sticky = { to: 0.55, for: 100 };
const wire = { sort: 'trap', speed: 0, ground: true, clash: false, h: 16, hits: 1 } as const;

/** What leaves him. */
export const spiderShots: Record<string, ShotSpec> = {
  /** Sticky Packet: hurts little, but whoever wears it walks at half speed. */
  'spider:packet': { kind: 'spider:packet', sort: 'bolt', w: 12, h: 12, speed: 5.4, life: 56, hits: 1, clash: true, hit: hit('shot', 38, { slow: sticky }) },
  /** Trip Wire: hardly hurts. It holds. */
  'spider:trip': { kind: 'spider:trip', ...wire, w: 76, life: 420, delay: 10, hit: hit('shot', 26, { stun: 58, push: 0, guard: 14, stop: 8, slow: { to: 0.5, for: 90 } }) },
  'spider:mesh': { kind: 'spider:mesh', ...wire, w: 80, life: 420, delay: 8, hit: hit('shot', 32, { stun: 60, push: 0, guard: 16, stop: 8, slow: { to: 0.45, for: 110 } }) },
  /** Thread Pool: many threads, one rope. */
  'spider:pool': { kind: 'spider:pool', sort: 'beam', w: 240, h: 26, speed: 0, life: 42, grow: 8, hits: 7, every: 5, attached: true, struggle: true, clash: false, hit: hit('beam', 21, { slow: sticky }) },
  'spider:pipe': { kind: 'spider:pipe', sort: 'beam', w: 264, h: 40, speed: 0, life: 48, grow: 7, hits: 8, every: 5, attached: true, struggle: true, clash: false, hit: hit('beam', 24, { slow: sticky }) },
  /** The arrows of his form. */
  'spider:cursor': { kind: 'spider:cursor', sort: 'bolt', w: 14, h: 14, speed: 6.4, life: 52, homing: 0.22, hits: 1, clash: true, hit: hit('shot', 34, { slow: { to: 0.7, for: 60 } }) },
  'spider:cursorUp': { kind: 'spider:cursorUp', sort: 'bolt', w: 14, h: 14, speed: 5.6, rise: 3, life: 60, homing: 0.24, hits: 1, clash: true, hit: hit('shot', 29) },
  'spider:cursorDown': { kind: 'spider:cursorDown', sort: 'bolt', w: 14, h: 14, speed: 5.2, rise: -0.4, life: 60, homing: 0.12, hits: 1, clash: true, hit: hit('shot', 29) },
  /** Pixel Spider's super thread. Its stun is long enough for the whole dance to start. */
  'spider:thread': { kind: 'spider:thread', sort: 'bolt', w: 22, h: 10, speed: 8.4, life: 28, hits: 1, clash: false, hit: hit('super', 60, { stun: 60, push: 0, guard: 14, stop: 8 }) },
  /** The arrow of Site Takedown. */
  'spider:mark': { kind: 'spider:mark', sort: 'bolt', w: 24, h: 30, speed: 10, life: 24, homing: 0.6, hits: 1, clash: false, hit: hit('super', 60, { stun: 70, push: 0, guard: 20, stop: 10 }) },
};
