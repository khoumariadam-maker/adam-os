// Cron: the longest reach on foot, and blows that arrive after he has left. Each hit is small; what he has put in the
// calendar is not.
import type { FighterSpec, ShotSpec } from '../types';
import { cronForm } from './cron-form';
import { hit, onTarget, reach, strike, table } from './parts';

/** The strokes of midnight: one every seven steps, the last one alone. */
const STROKES = Array.from({ length: 11 }, (_, i) => 44 + i * 7);

export const cron: FighterSpec = {
  id: 'cron',
  health: 975,
  walk: 2.1,
  back: 1.7,
  jump: 7,
  gravity: 0.33,
  airDrift: 2,
  dash: { speed: 6.6, time: 15, back: 5.2, backTime: 16 },
  chargeRate: 0.6,
  guardRate: 0.3,
  armour: 1,
  hurt: { x: -11, y: 0, w: 22, h: 78 },
  hurtAir: { x: -12, y: 8, w: 24, h: 66 },
  body: 15,
  moves: table({
    light1: {
      total: 17, hits: [strike('light', 5, 7, reach(6, 63, 40, 58), 29, { stun: 17, push: 1.4, stop: 4 })], motion: [{ at: 0, vx: 1.6 }, { at: 8, vx: 0 }],
      link: 8, cancel: { from: 8, into: ['shot', 'special', 'super'] },
    },
    light2: {
      total: 21, hits: [strike('light', 6, 9, reach(4, 72, 24, 64), 35, { stun: 20, push: 1.5, stop: 5 })], motion: [{ at: 0, vx: 2 }, { at: 9, vx: 0 }],
      link: 10, cancel: { from: 10, into: ['shot', 'special', 'super'] },
    },
    light3: {
      total: 25, hits: [strike('light', 7, 10, reach(2, 72, 12, 82), 39, { stun: 24, push: 1.6, guard: 9, stop: 6 })], motion: [{ at: 0, vx: 2.6 }, { at: 10, vx: 0 }],
      link: 12, cancel: { from: 11, into: ['shot', 'special', 'super'] },
    },
    light4: {
      total: 42, hits: [strike('blast', 12, 15, reach(-8, 82, 30, 64), 65, { push: 8.6 })], motion: [{ at: 0, vx: 1 }, { at: 8, vx: 3.4 }, { at: 15, vx: 0 }],
      cancel: { from: 17, into: ['dash', 'super'] },
    },
    heavy: {
      total: 38, hits: [strike('heavy', 13, 16, reach(4, 78, 6, 84), 83, { stun: 32, push: 2.4 })], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 3 }, { at: 16, vx: 0 }],
      link: 18, cancel: { from: 17, into: ['shot', 'special', 'super'] },
    },
    heavy2: {
      total: 40, hits: [strike('heavy', 11, 15, reach(0, 60, 14, 98), 78, { stun: 36, push: 1.6 })], motion: [{ at: 0, vx: 2.4 }, { at: 11, vx: 1 }, { at: 15, vx: 0 }],
      link: 18, cancel: { from: 17, into: ['shot', 'special', 'super'] },
    },
    heavy3: {
      total: 54, hits: [strike('blast', 17, 22, reach(-20, 74, 0, 106), 108, { stop: 13 })], motion: [{ at: 0, vx: 0 }, { at: 12, vx: 4.4 }, { at: 22, vx: 0 }],
      cancel: { from: 24, into: ['dash', 'super'] },
    },
    // Wound up to the last tooth; then the longest straight line in the game.
    smash: {
      total: 78, hits: [strike('blast', 30, 35, reach(0, 96, 26, 58), 180, { stun: 50, blockStun: 24, push: 12, guard: 52, stop: 16 })],
      motion: [{ at: 0, vx: -0.8 }, { at: 14, vx: 0 }, { at: 27, vx: 8.6 }, { at: 34, vx: 1 }, { at: 40, vx: 0 }], armour: { from: 6, to: 30, hits: 1 }, cancel: { from: 38, into: ['dash'] },
    },
    launch: {
      total: 40, hits: [strike('launch', 9, 13, reach(-2, 62, 8, 114), 59)], motion: [{ at: 0, vx: 2.4 }, { at: 11, vx: 0 }],
      cancel: { from: 12, into: ['jump', 'super'] },
    },
    // The thrust, and a mark that goes off where he was standing.
    mixA: {
      total: 56, hits: [strike('heavy', 12, 16, reach(6, 94, 30, 54), 65, { stun: 44, push: 1.2, stop: 10 })], motion: [{ at: 0, vx: 0 }, { at: 9, vx: 6 }, { at: 16, vx: 0 }],
      spawn: [{ at: 14, shot: 'cron:quarter', x: 6, y: 42, from: 'foe' }], cancel: { from: 40, into: ['dash', 'super'] },
    },
    // Five to go, then it strikes, and he goes up with it.
    mixB: {
      total: 70, motion: [{ at: 0, vx: 3 }, { at: 30, vx: 2.4 }, { at: 42, vx: 0 }],
      hits: [
        ...[7, 13, 19, 25, 31].map((at, i) => strike('light', at, at + 2, reach(0, 78, [48, 34, 14, 48, 32][i], [74, 56, 44, 74, 56][i]), 13, { stun: 22, push: 1.5, stop: 3, guard: 4 })),
        strike('launch', 40, 44, reach(-4, 66, 4, 116), 57, { lift: 7.2, stop: 12 }),
      ],
      cancel: { from: 46, into: ['jump', 'super'] },
    },
    // Hooks him close, and drives both points down.
    mixC: {
      total: 54, motion: [{ at: 0, vx: 1 }, { at: 9, vx: 0 }, { at: 19, vx: 3 }, { at: 25, vx: 0 }],
      hits: [
        strike('heavy', 7, 11, reach(4, 78, 22, 70), 30, { stun: 36, push: 0, pull: 36, stop: 6 }),
        strike('spike', 24, 28, reach(-2, 62, -8, 96), 91, { push: 1.8 }),
      ],
      cancel: { from: 31, into: ['jump', 'super'] },
    },
    // One cut. The other three come when he has already turned to his hat.
    mixD: {
      total: 64, hits: [strike('heavy', 9, 12, reach(0, 78, 8, 72), 44, { stun: 50, push: 1, stop: 8 })], motion: [{ at: 0, vx: 1.4 }, { at: 6, vx: 5 }, { at: 12, vx: 0 }],
      spawn: [{ at: 18, shot: 'cron:late1', x: -4, y: 50, from: 'foe' }, { at: 24, shot: 'cron:late2', x: 4, y: 36, from: 'foe' }, { at: 30, shot: 'cron:late3', x: 0, y: 44, from: 'foe' }],
      cancel: { from: 52, into: ['dash', 'super'] },
    },
    sweep: { total: 31, hits: [strike('trip', 8, 11, reach(0, 72, -2, 20), 40)], motion: [{ at: 0, vx: 1.6 }, { at: 11, vx: 0 }], cancel: { from: 13, into: ['special', 'super'] } },
    lunge: {
      total: 34, hits: [strike('heavy', 7, 14, reach(4, 74, 32, 58), 54, { stun: 26, push: 3, guard: 14, stop: 7 })], motion: [{ at: 0, vx: 6.4 }, { at: 14, vx: 1.6 }, { at: 21, vx: 0 }],
      cancel: { from: 15, into: ['shot', 'special', 'super'] },
    },
    ram: {
      total: 54, hits: [strike('blast', 11, 22, reach(0, 64, 8, 72), 81, { guard: 26, stop: 12 })], motion: [{ at: 0, vx: 0.6 }, { at: 8, vx: 7.6 }, { at: 23, vx: 1.8 }, { at: 31, vx: 0 }],
      cancel: { from: 24, into: ['dash', 'super'] },
    },
    airLight: { total: 18, hits: [strike('light', 4, 8, reach(0, 64, 18, 62), 24, { stun: 23, push: 1.2, lift: 2.6 })], link: 9, cancel: { from: 8, into: ['shot', 'super'] } },
    airLight2: { total: 21, hits: [strike('light', 5, 9, reach(0, 72, 10, 82), 28, { stun: 24, push: 1.2, lift: 2.8 })], link: 10, cancel: { from: 9, into: ['shot', 'super'] } },
    airLight3: { total: 26, hits: [strike('light', 6, 10, reach(-20, 62, 12, 104), 32, { stun: 28, push: 1, lift: 4.2, stop: 7 })], link: 12, cancel: { from: 11, into: ['shot', 'super'] } },
    airHeavy: { total: 34, hits: [strike('spike', 9, 17, reach(-4, 48, -6, 80), 87)], motion: [{ at: 8, vy: -3 }] },
    airMix: { total: 38, hits: [strike('blast', 9, 14, reach(0, 88, 28, 66), 66)], motion: [{ at: 7, vx: 5 }, { at: 15, vx: 1.6 }], cancel: { from: 16, into: ['dash', 'super'] } },
    shot: { total: 32, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'cron:tick', x: 44, y: 52 }], cancel: { from: 16, into: ['super'] } },
    // In fifty steps, here.
    special: { total: 36, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 13, shot: 'cron:task', x: 0, y: 44, from: 'foe' }] },
    beam: { total: 86, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 18, shot: 'cron:slice', x: 26, y: 46 }] },
    super: {
      total: 156, follow: { from: 38, whiffTotal: 66 }, safe: { from: 0, to: 20 }, motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 14, shot: 'cron:dark', x: 0, y: 48, from: 'foe' }],
      hits: [...STROKES.map((at) => onTarget(at, 38, { stun: 40, push: 0, stop: 3 })), onTarget(130, 130, { stun: 48, push: 6, lift: 5.4, stop: 16 })],
    },
    // Two hundred steps for a second that isn't there: twelve strokes, then he steps back in and ends it.
    final: {
      total: 196, follow: { from: 44, whiffTotal: 80 }, safe: { from: 0, to: 26 }, motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 18, shot: 'cron:overflow', x: 0, y: 48, from: 'foe' }],
      hits: [...Array.from({ length: 12 }, (_, i) => onTarget(56 + i * 7, 40, { stun: 50, push: 0, stop: 3 })), onTarget(154, 250, { stun: 50, push: 8, lift: 5.6, stop: 18 })],
    },
  }),
  form: cronForm,
};

const LATE = { stun: 34, push: 0.4, lift: 0, guard: 6, stop: 5 };

/** What he leaves behind. Marks have a second hit they never use: a shot that has none left is gone, and the cut should stay to be seen. */
export const cronShots: Record<string, ShotSpec> = {
  /** Tick: straight, quick and thin. */
  'cron:tick': { kind: 'cron:tick', sort: 'bolt', w: 22, h: 10, speed: 5.6, life: 80, hits: 1, clash: true, hit: hit('shot', 34, { push: 2 }) },
  /** The mark of a Quarter Past. */
  'cron:quarter': { kind: 'cron:quarter', sort: 'blade', w: 64, h: 62, speed: 0, life: 32, delay: 22, hits: 2, every: 99, clash: false, hit: hit('shot', 29, { stun: 40, push: 7.4, lift: 3.6, guard: 12, stop: 10 }) },
  /** Overtime, three of them; the last one lifts. */
  'cron:late1': { kind: 'cron:late1', sort: 'blade', w: 58, h: 56, speed: 0, life: 20, delay: 14, hits: 2, every: 99, clash: false, hit: hit('shot', 14, LATE) },
  'cron:late2': { kind: 'cron:late2', sort: 'blade', w: 58, h: 56, speed: 0, life: 22, delay: 16, hits: 2, every: 99, clash: false, hit: hit('shot', 14, LATE) },
  'cron:late3': { kind: 'cron:late3', sort: 'blade', w: 66, h: 70, speed: 0, life: 26, delay: 18, hits: 2, every: 99, clash: false, hit: hit('shot', 25, { stun: 40, push: 6.4, lift: 4, guard: 12, stop: 10 }) },
  /** Scheduled Task: fifty steps on a small dial on the floor, then a column of cuts. */
  'cron:task': { kind: 'cron:task', sort: 'trap', w: 50, h: 100, speed: 0, life: 64, delay: 50, hits: 2, every: 99, clash: false, hit: hit('shot', 69, { stun: 44, blockStun: 20, push: 2, lift: 6, guard: 24, stop: 12 }) },
  /** Time Slice: the thinnest beam, and the longest. */
  'cron:slice': { kind: 'cron:slice', sort: 'beam', w: 280, h: 26, speed: 0, life: 46, hits: 8, every: 5, attached: true, grow: 6, clash: false, struggle: true, hit: hit('beam', 15) },
  'cron:dark': { kind: 'cron:dark', sort: 'trap', w: 100, h: 116, speed: 0, life: 24, delay: 10, hits: 2, every: 99, clash: false, hit: hit('super', 40, { stun: 90, push: 0, guard: 26, stop: 10 }) },
  'cron:overflow': { kind: 'cron:overflow', sort: 'trap', w: 120, h: 150, speed: 0, life: 26, delay: 10, hits: 2, every: 99, clash: false, hit: hit('super', 60, { stun: 100, push: 0, guard: 30, stop: 12 }) },
  /** The form: three seconds at a time, and they come back. */
  'cron:tock1': { kind: 'cron:tock1', sort: 'bolt', w: 22, h: 10, speed: 6.2, rise: 0.9, life: 110, hits: 1, clash: true, returns: 34, hit: hit('shot', 18, { push: 1.4 }) },
  'cron:tock2': { kind: 'cron:tock2', sort: 'bolt', w: 22, h: 10, speed: 6.6, life: 110, hits: 1, clash: true, returns: 34, hit: hit('shot', 18, { push: 1.4 }) },
  'cron:tock3': { kind: 'cron:tock3', sort: 'bolt', w: 22, h: 10, speed: 6.2, rise: -0.7, life: 110, hits: 1, clash: true, returns: 34, hit: hit('shot', 18, { push: 1.4 }) },
  /** The copy that comes a moment after him and does the same again. */
  'cron:echo': { kind: 'cron:echo', sort: 'blade', w: 92, h: 92, speed: 0, life: 24, delay: 16, hits: 2, every: 99, clash: false, hit: hit('shot', 25, { stun: 36, push: 5, lift: 3.4, guard: 12, stop: 8 }) },
  'cron:job': { kind: 'cron:job', sort: 'trap', w: 54, h: 110, speed: 0, life: 50, delay: 36, hits: 2, every: 99, clash: false, hit: hit('shot', 44, { stun: 44, blockStun: 20, push: 1, lift: 6, guard: 20, stop: 9 }) },
  'cron:cut': { kind: 'cron:cut', sort: 'beam', w: 310, h: 46, speed: 0, life: 50, hits: 10, every: 4, attached: true, grow: 5, clash: false, struggle: true, hit: hit('beam', 14) },
};
