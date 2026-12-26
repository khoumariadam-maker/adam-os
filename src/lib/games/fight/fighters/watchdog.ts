// Watchdog: slow feet, long arms, a thick shell. His big blows cost the most, and every miss can be punished.
import type { FighterSpec } from '../types';
import { reach, strike, table } from './parts';

export const watchdog: FighterSpec = {
  id: 'watchdog',
  health: 1150,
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
      total: 21, hits: [strike('light', 5, 8, reach(8, 42, 40, 60), 31, { stun: 18, blockStun: 12, guard: 8 })], motion: [{ at: 0, vx: 1 }, { at: 9, vx: 0 }],
      chain: { from: 10, next: 'light2' }, cancel: { from: 9, into: ['launch', 'shot', 'super'] },
    },
    light2: {
      total: 24, hits: [strike('light', 6, 9, reach(8, 46, 36, 58), 34, { stun: 20, blockStun: 15, guard: 9 })], motion: [{ at: 0, vx: 1.8 }, { at: 10, vx: 0 }],
      chain: { from: 11, next: 'light3' }, cancel: { from: 10, into: ['launch', 'shot', 'super'] },
    },
    light3: {
      total: 37, hits: [strike('light', 8, 12, reach(6, 54, 30, 66), 49, { stun: 30, blockStun: 14, push: 2.8, guard: 14, stop: 8 })],
      motion: [{ at: 0, vx: 2.2 }, { at: 12, vx: 0 }], cancel: { from: 13, into: ['launch', 'shot', 'super'] },
    },
    // Hits like a door: slow to swing, and it takes a third of the guard with it.
    heavy: {
      total: 45, hits: [strike('heavy', 14, 18, reach(6, 60, 24, 74), 97, { stun: 32, blockStun: 20, push: 5.4, guard: 32, stop: 12 })],
      motion: [{ at: 0, vx: 0 }, { at: 9, vx: 2.8 }, { at: 19, vx: 0 }], cancel: { from: 19, into: ['shot', 'super'] },
    },
    launch: {
      total: 44, hits: [strike('launch', 10, 15, reach(2, 54, 16, 98), 60, { lift: 7 })], motion: [{ at: 0, vx: 2 }, { at: 12, vx: 0 }],
      cancel: { from: 13, into: ['jump', 'super'] },
    },
    // Shoulder first, and he doesn't stop quickly.
    lunge: {
      total: 40, hits: [strike('heavy', 8, 17, reach(4, 44, 18, 72), 88, { stun: 28, guard: 22, push: 5 })], motion: [{ at: 0, vx: 5 }, { at: 19, vx: 1.8 }, { at: 27, vx: 0 }],
      cancel: { from: 19, into: ['shot', 'super'] },
    },
    airLight: {
      total: 21, hits: [strike('light', 5, 10, reach(2, 49, 12, 62), 29, { stun: 22, push: 1, lift: 2.4 })],
      chain: { from: 10, next: 'airLight' }, cancel: { from: 9, into: ['airHeavy', 'super'] },
    },
    airHeavy: { total: 34, hits: [strike('spike', 9, 16, reach(-4, 50, -10, 62), 90)] },
    shot: { total: 42, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 15, shot: 'ring', x: 34, y: 40 }], cancel: { from: 21, into: ['super'] } },
    // The timer reaches 0 at step 16. The beam holds for 48 steps, then he has to cool down.
    super: {
      total: 104, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 16, shot: 'beam', x: 18, y: 44 }], safe: { from: 0, to: 18 },
    },
  }),
};
