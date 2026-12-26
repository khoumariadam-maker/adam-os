// Adam: the all-rounder. Medium speed, medium reach, nothing missing, and the fastest charge of the four.
import type { FighterSpec } from '../types';
import { reach, strike, table } from './parts';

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
  moves: table({
    // Glove, iron, glove: straight, low, then a shove that ends the string.
    light1: {
      total: 17, hits: [strike('light', 4, 6, reach(6, 41, 44, 60), 32)], motion: [{ at: 0, vx: 1.2 }, { at: 7, vx: 0 }],
      chain: { from: 8, next: 'light2' }, cancel: { from: 7, into: ['launch', 'shot', 'super'] },
    },
    light2: {
      total: 19, hits: [strike('light', 5, 7, reach(6, 44, 34, 54), 34, { stun: 17 })], motion: [{ at: 0, vx: 1.9 }, { at: 8, vx: 0 }],
      chain: { from: 9, next: 'light3' }, cancel: { from: 8, into: ['launch', 'shot', 'super'] },
    },
    light3: {
      total: 32, hits: [strike('light', 6, 9, reach(4, 48, 36, 62), 48, { stun: 26, blockStun: 12, push: 2.4, guard: 10, stop: 7 })],
      motion: [{ at: 0, vx: 2.6 }, { at: 10, vx: 0 }], cancel: { from: 10, into: ['launch', 'shot', 'super'] },
    },
    heavy: {
      total: 38, hits: [strike('heavy', 12, 15, reach(6, 56, 34, 66), 92)], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 3 }, { at: 16, vx: 0 }],
      cancel: { from: 16, into: ['shot', 'super'] },
    },
    launch: {
      total: 38, hits: [strike('launch', 8, 12, reach(2, 46, 20, 92), 58)], motion: [{ at: 0, vx: 2.2 }, { at: 10, vx: 0 }],
      cancel: { from: 11, into: ['jump', 'super'] },
    },
    lunge: {
      total: 34, hits: [strike('heavy', 7, 13, reach(4, 50, 32, 60), 72, { stun: 24, guard: 14, stop: 8 })], motion: [{ at: 0, vx: 5.8 }, { at: 14, vx: 1.6 }, { at: 20, vx: 0 }],
      cancel: { from: 14, into: ['shot', 'super'] },
    },
    airLight: {
      total: 18, hits: [strike('light', 4, 8, reach(2, 42, 14, 60), 30, { stun: 20, push: 1.2, lift: 2.4 })],
      chain: { from: 9, next: 'airLight' }, cancel: { from: 8, into: ['airHeavy', 'super'] },
    },
    airHeavy: { total: 30, hits: [strike('spike', 8, 13, reach(0, 46, -8, 66), 74)] },
    shot: { total: 34, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 11, shot: 'solder', x: 30, y: 50 }], cancel: { from: 16, into: ['super'] } },
    // The glove goes into the floor at 12. Three waves of current run along the traces and carry him with them.
    super: {
      total: 88, hits: [], motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 12, shot: 'eruption', x: 8, y: 0 }, { at: 21, shot: 'eruption', x: 8, y: 0 }, { at: 30, shot: 'eruption', x: 8, y: 0 }],
      safe: { from: 0, to: 14 },
    },
  }),
};
