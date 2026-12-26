// Pixel Spider: the quickest feet and hands, and the least behind each hit. Many small hits instead of one big one.
import type { FighterSpec } from '../types';
import { onTarget, reach, strike, table } from './parts';

export const spider: FighterSpec = {
  id: 'spider',
  health: 1000,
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
  moves: table({
    light1: {
      total: 15, hits: [strike('light', 4, 5, reach(6, 41, 42, 58), 27)], motion: [{ at: 0, vx: 1.6 }, { at: 6, vx: 0 }],
      chain: { from: 7, next: 'light2' }, cancel: { from: 6, into: ['launch', 'shot', 'super'] },
    },
    // Two kicks in one swing.
    light2: {
      total: 20, hits: [strike('light', 4, 5, reach(6, 44, 26, 48), 18, { stop: 4 }), strike('light', 9, 10, reach(6, 45, 44, 66), 20)],
      motion: [{ at: 0, vx: 2.2 }, { at: 11, vx: 0 }], chain: { from: 12, next: 'light3' }, cancel: { from: 11, into: ['launch', 'shot', 'super'] },
    },
    light3: {
      total: 28, hits: [strike('light', 5, 8, reach(2, 47, 30, 62), 45, { stun: 23, blockStun: 12, push: 2.4, guard: 9, stop: 7 })],
      motion: [{ at: 0, vx: 3 }, { at: 9, vx: 0 }], cancel: { from: 9, into: ['launch', 'shot', 'super'] },
    },
    // A spinning double kick: the second one does the pushing.
    heavy: {
      total: 36, hits: [strike('heavy', 10, 12, reach(4, 50, 30, 58), 38, { push: 1, stun: 20, guard: 9, stop: 6 }), strike('heavy', 17, 19, reach(4, 52, 36, 70), 58, { guard: 11 })],
      motion: [{ at: 0, vx: 1 }, { at: 6, vx: 2.8 }, { at: 20, vx: 0 }], cancel: { from: 20, into: ['shot', 'super'] },
    },
    launch: {
      total: 34, hits: [strike('launch', 7, 11, reach(2, 45, 18, 94), 54, { lift: 7.3 })], motion: [{ at: 0, vx: 2.6 }, { at: 9, vx: 0 }],
      cancel: { from: 10, into: ['jump', 'super'] },
    },
    lunge: {
      total: 36, hits: [strike('heavy', 6, 12, reach(4, 46, 24, 54), 47, { stun: 22, blockStun: 14, guard: 11, stop: 7 })], motion: [{ at: 0, vx: 7 }, { at: 12, vx: 1.4 }, { at: 18, vx: 0 }],
      cancel: { from: 12, into: ['shot', 'super'] },
    },
    airLight: {
      total: 16, hits: [strike('light', 4, 7, reach(0, 41, 10, 58), 29, { stun: 20, push: 1.2, lift: 2.4 })],
      chain: { from: 8, next: 'airLight' }, cancel: { from: 7, into: ['airHeavy', 'dash', 'super'] },
    },
    airHeavy: { total: 28, hits: [strike('spike', 7, 12, reach(-4, 42, -12, 64), 70)] },
    shot: { total: 30, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 9, shot: 'packet', x: 28, y: 48 }], cancel: { from: 14, into: ['super'] } },
    // The thread needs up to 26 steps to cross the widest gap. Only if it stuck does he let go of the floor:
    // six passes through the opponent, from a new corner each time, and one drop from above.
    super: {
      total: 118, float: true, follow: { from: 40, whiffTotal: 66 }, safe: { from: 0, to: 8 },
      spawn: [{ at: 9, shot: 'thread', x: 24, y: 50 }],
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
  }),
};
