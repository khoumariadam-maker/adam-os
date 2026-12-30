// Null: gone in the middle of a dash and back behind you. Good hands, good tricks, and less health than anyone. Half of
// what he does happens where he isn't: a hand that arrives from the wrong side, a double, a block that goes off later.
import type { FighterSpec, PaidMove, ShotSpec } from '../types';
import { hit, move, onTarget, reach, strike, table } from './parts';

const PAID: PaidMove[] = ['shot', 'special', 'beam', 'super', 'final'];

export const nil: FighterSpec = {
  id: 'null',
  health: 900,
  walk: 2.1,
  back: 1.9,
  jump: 6.4,
  gravity: 0.33,
  airDrift: 2,
  dash: { speed: 6.2, time: 15, back: 5.4, backTime: 16, ghost: true },
  chargeRate: 0.65,
  guardRate: 0.22,
  armour: 1,
  hurt: { x: -11, y: 0, w: 22, h: 75 },
  hurtAir: { x: -12, y: 8, w: 24, h: 60 },
  body: 16,
  moves: table({
    light1: {
      total: 17, hits: [strike('light', 4, 6, reach(8, 48, 38, 62), 31)], motion: [{ at: 0, vx: 1.4 }, { at: 8, vx: 0 }],
      link: 9, cancel: { from: 8, into: PAID },
    },
    light2: {
      total: 19, hits: [strike('light', 5, 7, reach(8, 49, 28, 54), 33, { stun: 18, blockStun: 13 })], motion: [{ at: 0, vx: 2 }, { at: 8, vx: 0 }],
      link: 9, cancel: { from: 8, into: PAID },
    },
    light3: {
      total: 31, hits: [strike('light', 7, 10, reach(4, 54, 32, 68), 40, { stun: 26, blockStun: 14, push: 2, guard: 10, stop: 7 })],
      motion: [{ at: 0, vx: 2.4 }, { at: 11, vx: 0 }], cancel: { from: 11, into: PAID },
    },
    // Lies back in the air, and the hem comes round like a spear.
    light4: {
      total: 42, hits: [strike('blast', 12, 16, reach(2, 56, 26, 62), 61, { push: 8.4 })], motion: [{ at: 0, vx: 1 }, { at: 8, vx: 3.2 }, { at: 16, vx: 0 }],
      cancel: { from: 17, into: [...PAID, 'dash'] },
    },
    // A block of him reaches out much further than the rest.
    heavy: {
      total: 39, hits: [strike('heavy', 12, 15, reach(10, 64, 28, 64), 88, { stun: 30 })], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 2.6 }, { at: 16, vx: 0 }],
      cancel: { from: 16, into: PAID },
    },
    heavy2: {
      total: 41, hits: [strike('heavy', 12, 16, reach(4, 64, 28, 88), 80, { stun: 34, push: 1.6 })], motion: [{ at: 0, vx: 0.8 }, { at: 8, vx: 3.8 }, { at: 16, vx: 0 }],
      cancel: { from: 17, into: PAID },
    },
    // Leaves at 7, is behind him at 12 and cuts at 18: back the way he came from.
    heavy3: {
      total: 54, hits: [strike('blast', 18, 22, reach(-4, 72, 6, 78), 108, { push: 10, guard: 30, stop: 15 })], safe: { from: 7, to: 13 },
      motion: [{ at: 0, vx: 0 }, { at: 12, warp: { to: 'behind', gap: 36 } }], cancel: { from: 24, into: [...PAID, 'dash'] },
    },
    // One block after another, until there are too many.
    smash: {
      total: 74, hits: [strike('blast', 32, 36, reach(-2, 82, -2, 70), 159, { push: 10, lift: 4, guard: 58, stop: 17 })], armour: { from: 8, to: 32, hits: 1 },
      motion: [{ at: 0, vx: 0 }, { at: 27, vx: 4.6 }, { at: 34, vx: 0 }], cancel: { from: 42, into: ['super', 'final', 'dash'] },
    },
    launch: {
      total: 38, hits: [strike('launch', 8, 12, reach(0, 48, 14, 98), 57)], motion: [{ at: 0, vx: 2.2 }, { at: 10, vx: 0 }],
      cancel: { from: 11, into: ['jump', 'super', 'final'] },
    },
    // Off by One: the hand goes past him and comes back, with him in it.
    mixA: {
      total: 44, motion: [{ at: 0, vx: 0 }], cancel: { from: 21, into: [...PAID, 'jump'] },
      hits: [strike('heavy', 14, 18, reach(8, 90, 26, 66), 58, { stun: 42, blockStun: 18, push: 0, pull: 30, guard: 16, stop: 11 })],
    },
    // Race Condition: from here, from there, and from both at once.
    mixB: {
      total: 60, safe: { from: 13, to: 26 }, cancel: { from: 34, into: [...PAID, 'dash'] },
      motion: [{ at: 0, vx: 1.4 }, { at: 6, vx: 5 }, { at: 12, vx: 0 }, { at: 14, warp: { to: 'behind', gap: 34 } }, { at: 23, warp: { to: 'behind', gap: 34 } }],
      hits: [
        strike('light', 9, 12, reach(2, 60, 22, 62), 35, { stun: 34, push: 0.4, guard: 8, stop: 7 }),
        strike('light', 18, 21, reach(0, 58, 22, 70), 37, { stun: 34, push: 0.4, guard: 8, stop: 7 }),
        strike('blast', 28, 32, reach(0, 64, 14, 72), 64, { push: 9, guard: 18, stop: 13 }),
      ],
    },
    // Double Free: the first one is a slap. The second one he forgot about.
    mixC: {
      total: 34, motion: [{ at: 0, vx: 1.2 }, { at: 12, vx: 0 }], cancel: { from: 18, into: [...PAID, 'dash'] },
      hits: [strike('heavy', 9, 13, reach(4, 64, 24, 66), 45, { stun: 46, push: 0.2, guard: 10, stop: 7 })],
      spawn: [{ at: 14, shot: 'null:free', x: 0, y: 38, from: 'foe' }],
    },
    // Fork Bomb: down into the board with him, and one block stays behind to have children.
    mixD: {
      total: 46, hits: [strike('spike', 14, 18, reach(-2, 64, -2, 78), 75, { guard: 24, stop: 13 })], motion: [{ at: 0, vx: 0.8 }, { at: 9, vx: 3 }, { at: 16, vx: 0 }],
      spawn: [{ at: 17, shot: 'null:fork', x: 52, y: 9 }], cancel: { from: 24, into: PAID },
    },
    sweep: {
      total: 32, hits: [strike('trip', 8, 12, reach(0, 62, 0, 22), 45)], motion: [{ at: 0, vx: 1.8 }, { at: 11, vx: 0 }], cancel: { from: 14, into: PAID },
    },
    // Vanishes at 6, stands behind the opponent at 11, swings at 17: long enough to turn round and block.
    lunge: {
      total: 42, hits: [strike('heavy', 17, 20, reach(2, 48, 28, 64), 57, { stun: 24, guard: 14, stop: 8 })],
      motion: [{ at: 0, vx: 4 }, { at: 6, vx: 0 }, { at: 11, warp: { to: 'behind', gap: 32 } }], safe: { from: 6, to: 11 },
      cancel: { from: 21, into: PAID },
    },
    // Page Fault: under the board from 7 to 19, and up through it.
    ram: {
      total: 58, hits: [strike('blast', 20, 26, reach(-14, 36, 0, 104), 95, { push: 4.6, lift: 7, guard: 28, stop: 13 })], safe: { from: 7, to: 19 },
      motion: [{ at: 0, vx: 1 }, { at: 7, vx: 8.6 }, { at: 19, vx: 0.6 }, { at: 28, vx: 0 }], cancel: { from: 28, into: ['jump', 'super', 'final'] },
    },
    airLight: {
      total: 18, hits: [strike('light', 4, 8, reach(2, 46, 12, 62), 28, { stun: 20, push: 1.2, lift: 2.4 })],
      link: 9, cancel: { from: 8, into: [...PAID, 'dash'] },
    },
    airLight2: {
      total: 21, hits: [strike('light', 5, 10, reach(-6, 52, 14, 66), 29, { stun: 22, push: 1, lift: 2.7 })],
      link: 10, cancel: { from: 9, into: [...PAID, 'dash'] },
    },
    airLight3: {
      total: 27, hits: [strike('light', 6, 10, reach(0, 72, 24, 62), 37, { stun: 26, push: 1.4, lift: 3.2, stop: 7 })],
      link: 11, cancel: { from: 11, into: [...PAID, 'dash'] },
    },
    airHeavy: { total: 30, hits: [strike('spike', 8, 13, reach(-2, 48, -4, 68), 84)], cancel: { from: 15, into: ['super', 'final'] } },
    // Unhandled: two hands, and what is between them goes off.
    airMix: {
      total: 40, hits: [strike('blast', 13, 18, reach(4, 84, 14, 74), 86, { push: 10, lift: 3, stop: 13 })], motion: [{ at: 0, vx: 0, vy: 2.4 }],
      cancel: { from: 20, into: [...PAID, 'dash'] },
    },
    shot: {
      total: 34, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'null:pointer', x: 34, y: 52 }], cancel: { from: 17, into: ['super', 'final'] },
    },
    // Use After Free: the shape of him stays where it is. He doesn't.
    special: {
      total: 40, hits: [], safe: { from: 9, to: 18 }, spawn: [{ at: 9, shot: 'null:double', x: 0, y: 38 }], cancel: { from: 28, into: ['super', 'final', 'jump', 'dash'] },
      motion: [{ at: 0, vx: 0 }, { at: 15, warp: { to: 'behind', gap: 62 } }],
    },
    // Stack Trace: everything that called everything, all of it at once.
    beam: { total: 90, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 18, shot: 'null:trace', x: 14, y: 54 }], cancel: { from: 74, into: ['super', 'final'] } },
    // One slice flies out. If it cuts, eight more land wherever he is, in the rhythm of a stuck key: 2, 2, 3 and the crash.
    super: {
      total: 112, follow: { from: 34, whiffTotal: 62 }, safe: { from: 0, to: 12 }, motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 13, shot: 'null:slice', x: 20, y: 40 }],
      hits: [
        onTarget(38, 50), onTarget(43, 50), onTarget(54, 50), onTarget(59, 50),
        onTarget(70, 50), onTarget(75, 50), onTarget(80, 50), onTarget(92, 120, { stun: 40, push: 3.4, lift: 5.4, stop: 10 }),
      ],
    },
    // Only in the form. He takes hold of him, turns up on every side at once, pulls out what is inside, and shuts his hand.
    final: {
      total: 180, follow: { from: 34, whiffTotal: 70 }, safe: { from: 0, to: 24 },
      motion: [
        { at: 0, vx: 0 }, { at: 13, warp: { to: 'front', gap: 54 } }, { at: 44, warp: { to: 'behind', gap: 56 } }, { at: 56, warp: { to: 'behind', gap: 56 } },
        { at: 68, warp: { to: 'behind', gap: 56 } }, { at: 80, warp: { to: 'front', gap: 62 } },
      ],
      hits: [
        strike('super', 18, 28, reach(-4, 80, 0, 90), 60, { stun: 60, push: 0, guard: 26, stop: 10 }),
        onTarget(50, 46, { stun: 60, stop: 5 }), onTarget(62, 46, { stun: 60, stop: 5 }), onTarget(74, 46, { stun: 60, stop: 5 }),
        onTarget(94, 60, { stun: 60, stop: 9 }), onTarget(106, 40, { stun: 60, stop: 3 }), onTarget(114, 40, { stun: 60, stop: 3 }), onTarget(122, 40, { stun: 60, stop: 3 }),
        onTarget(144, 190, { stun: 40, push: 8.4, lift: 6, stop: 20 }),
      ],
    },
  }),
  // Segfault: nothing touches him in a dash any more, and one hand is as good as four.
  form: {
    speed: 1.3, power: 1.14, armour: 0.96, heal: 0.06, ghost: true,
    moves: {
      // Exit codes 1, 2 and 3, each from another side.
      light4: move('light4', {
        total: 54, safe: { from: 13, to: 25 }, cancel: { from: 31, into: [...PAID, 'dash'] },
        motion: [{ at: 0, vx: 2 }, { at: 11, vx: 0 }, { at: 14, warp: { to: 'behind', gap: 40 } }, { at: 22, warp: { to: 'behind', gap: 40 } }],
        hits: [
          strike('light', 8, 11, reach(0, 70, 22, 66), 28, { stun: 28, push: 0.4, stop: 5 }), strike('light', 17, 19, reach(0, 70, 22, 66), 28, { stun: 28, push: 0.4, stop: 5 }),
          strike('blast', 25, 29, reach(0, 76, 20, 70), 61, { push: 10, stop: 14 }),
        ],
      }),
      // A storm of hands, and then all of them as one.
      heavy3: move('heavy3', {
        total: 62, motion: [{ at: 0, vx: -2.4 }, { at: 12, vx: 0.4 }, { at: 30, vx: 3 }, { at: 36, vx: 0 }], cancel: { from: 38, into: [...PAID, 'dash'] },
        hits: [
          ...[14, 18, 22, 26].map((t) => strike('light', t, t + 2, reach(4, 84, 14, 86), 20, { stun: 26, push: 0.3, guard: 6, stop: 2 })),
          strike('blast', 32, 36, reach(4, 86, 14, 80), 86, { push: 11, guard: 32, stop: 16 }),
        ],
      }),
      lunge: move('lunge', {
        total: 36, hits: [strike('heavy', 13, 17, reach(0, 70, 16, 74), 75, { stun: 30, guard: 20, stop: 9 })], safe: { from: 3, to: 9 },
        motion: [{ at: 0, vx: 4 }, { at: 3, vx: 0 }, { at: 8, warp: { to: 'behind', gap: 44 } }], cancel: { from: 18, into: [...PAID, 'dash'] },
      }),
      // Three of them, and no two agree on where you are.
      shot: move('shot', {
        total: 36, hits: [], motion: [{ at: 0, vx: 0 }], cancel: { from: 22, into: ['super', 'final', 'dash'] },
        spawn: [{ at: 11, shot: 'null:stray', x: 44, y: 78 }, { at: 15, shot: 'null:pointer', x: 44, y: 52 }, { at: 19, shot: 'null:stray', x: 44, y: 20 }],
      }),
      // Two of him stay, one here and one there, and they are in a hurry.
      special: move('special', {
        total: 36, hits: [], safe: { from: 6, to: 16 }, cancel: { from: 22, into: ['super', 'final', 'jump', 'dash'] },
        spawn: [{ at: 7, shot: 'null:double2', x: 0, y: 38 }, { at: 14, shot: 'null:double2', x: 0, y: 38 }], motion: [{ at: 0, vx: 0 }, { at: 11, warp: { to: 'behind', gap: 58 } }, { at: 17, warp: { to: 'behind', gap: 96 } }],
      }),
      beam: move('beam', { total: 84, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 15, shot: 'null:trace2', x: 16, y: 50 }], cancel: { from: 74, into: ['super', 'final'] } }),
    },
  },
};

/** What leaves him. */
export const nilShots: Record<string, ShotSpec> = {
  /** Dangling Pointer: bends up and down towards the opponent. */
  'null:pointer': { kind: 'null:pointer', sort: 'bolt', w: 14, h: 14, speed: 3.8, life: 86, hits: 1, homing: 1.1, clash: true, hit: hit('shot', 51) },
  'null:stray': { kind: 'null:stray', sort: 'bolt', w: 14, h: 14, speed: 4.6, life: 74, hits: 1, homing: 0.34, clash: true, hit: hit('shot', 35) },
  /** The slice that opens Kernel Panic. */
  'null:slice': { kind: 'null:slice', sort: 'blade', w: 30, h: 46, speed: 9, life: 18, hits: 1, clash: false, hit: hit('super', 70, { stun: 56, push: 0, guard: 14, stop: 8 }) },
  /** Double Free: the second one. It hangs where he was hit, and throws him up. */
  'null:free': { kind: 'null:free', sort: 'trap', w: 46, h: 76, speed: 0, life: 32, delay: 22, hits: 1, clash: false, hit: hit('launch', 53, { lift: 7.2, guard: 14 }) },
  /** Fork Bomb: one block becomes three becomes nine. The first two have a hit left over, always: what is used up has no children. */
  'null:fork': { kind: 'null:fork', sort: 'trap', w: 24, h: 24, speed: 0, life: 18, delay: 8, hits: 2, every: 40, ground: true, clash: false, then: 'null:fork2', hit: hit('trip', 31, { guard: 8 }) },
  'null:fork2': { kind: 'null:fork2', sort: 'trap', w: 66, h: 34, speed: 0, life: 24, delay: 14, hits: 2, every: 40, ground: true, clash: false, then: 'null:fork3', hit: hit('trip', 24, { guard: 7 }) },
  'null:fork3': { kind: 'null:fork3', sort: 'trap', w: 122, h: 48, speed: 0, life: 36, delay: 18, hits: 2, every: 8, ground: true, clash: false, hit: hit('trip', 22, { lift: 3.4, guard: 7 }) },
  /** Use After Free: harmless for a second, then not. */
  'null:double': { kind: 'null:double', sort: 'trap', w: 104, h: 96, speed: 0, life: 74, delay: 60, hits: 1, clash: false, hit: hit('blast', 106, { push: 8, lift: 4, guard: 32, stop: 13 }) },
  'null:double2': { kind: 'null:double2', sort: 'trap', w: 110, h: 100, speed: 0, life: 52, delay: 38, hits: 1, clash: false, hit: hit('blast', 75, { push: 8.4, lift: 4.6, guard: 26, stop: 12 }) },
  'null:trace': { kind: 'null:trace', sort: 'beam', w: 240, h: 26, speed: 0, life: 50, hits: 7, every: 6, attached: true, grow: 8, clash: false, struggle: true, hit: hit('beam', 28, { push: 1.8, guard: 8 }) },
  'null:trace2': { kind: 'null:trace2', sort: 'beam', w: 250, h: 42, speed: 0, life: 54, hits: 9, every: 5, attached: true, grow: 7, clash: false, struggle: true, hit: hit('beam', 25, { push: 1.9, guard: 9 }) },
};
