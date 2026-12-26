// Null: gone in the middle of a dash and back behind you. Good hands, good tricks, and less health than anyone.
import type { FighterSpec } from '../types';
import { onTarget, reach, strike, table } from './parts';

export const nil: FighterSpec = {
  id: 'null',
  health: 900,
  walk: 2.1,
  back: 1.9,
  jump: 6.4,
  gravity: 0.33,
  airDrift: 2,
  dash: { speed: 6.2, time: 15, back: 5.4, backTime: 16, ghost: true },
  chargeRate: 0.68,
  guardRate: 0.22,
  armour: 1,
  hurt: { x: -11, y: 0, w: 22, h: 75 },
  hurtAir: { x: -12, y: 8, w: 24, h: 60 },
  body: 16,
  moves: table({
    light1: {
      total: 17, hits: [strike('light', 4, 6, reach(8, 46, 42, 60), 36)], motion: [{ at: 0, vx: 1.4 }, { at: 8, vx: 0 }],
      chain: { from: 9, next: 'light2' }, cancel: { from: 8, into: ['launch', 'shot', 'super'] },
    },
    light2: {
      total: 19, hits: [strike('light', 5, 7, reach(8, 47, 30, 52), 40, { stun: 18, blockStun: 13 })], motion: [{ at: 0, vx: 2 }, { at: 8, vx: 0 }],
      chain: { from: 9, next: 'light3' }, cancel: { from: 8, into: ['launch', 'shot', 'super'] },
    },
    light3: {
      total: 33, hits: [strike('light', 7, 10, reach(4, 52, 34, 68), 57, { stun: 26, blockStun: 12, push: 2.4, guard: 10, stop: 7 })],
      motion: [{ at: 0, vx: 2.4 }, { at: 11, vx: 0 }], cancel: { from: 11, into: ['launch', 'shot', 'super'] },
    },
    // A block of him reaches out much further than the rest.
    heavy: {
      total: 39, hits: [strike('heavy', 12, 15, reach(10, 62, 30, 62), 96)], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 2.6 }, { at: 16, vx: 0 }],
      cancel: { from: 16, into: ['shot', 'super'] },
    },
    launch: {
      total: 38, hits: [strike('launch', 8, 12, reach(0, 46, 18, 94), 58)], motion: [{ at: 0, vx: 2.2 }, { at: 10, vx: 0 }],
      cancel: { from: 11, into: ['jump', 'super'] },
    },
    // Vanishes at 6, stands behind the opponent at 11, swings at 17: long enough to turn round and block.
    lunge: {
      total: 42, hits: [strike('heavy', 17, 20, reach(2, 46, 30, 62), 50, { stun: 24, guard: 12, stop: 8 })],
      motion: [{ at: 0, vx: 4 }, { at: 6, vx: 0 }, { at: 11, warp: { to: 'behind', gap: 32 } }], safe: { from: 6, to: 11 },
      cancel: { from: 21, into: ['shot', 'super'] },
    },
    airLight: {
      total: 18, hits: [strike('light', 4, 8, reach(2, 44, 12, 60), 30, { stun: 20, push: 1.2, lift: 2.4 })],
      chain: { from: 9, next: 'airLight' }, cancel: { from: 8, into: ['airHeavy', 'dash', 'super'] },
    },
    airHeavy: { total: 30, hits: [strike('spike', 8, 13, reach(-2, 46, -10, 66), 66)] },
    shot: { total: 34, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 11, shot: 'pointer', x: 28, y: 52 }], cancel: { from: 16, into: ['super'] } },
    // One slice flies out. If it cuts, eight more land wherever he is, in the rhythm of a stuck key: 2, 2, 3 and the crash.
    super: {
      total: 112, follow: { from: 34, whiffTotal: 62 }, safe: { from: 0, to: 12 }, motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 13, shot: 'slice', x: 20, y: 40 }],
      hits: [
        onTarget(38, 50), onTarget(43, 50), onTarget(54, 50), onTarget(59, 50),
        onTarget(70, 50), onTarget(75, 50), onTarget(80, 50), onTarget(92, 120, { stun: 40, push: 3.4, lift: 5.4, stop: 10 }),
      ],
    },
  }),
};
