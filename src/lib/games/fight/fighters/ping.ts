// Ping: the smallest, and never on the ground for long. No blow of hers weighs much, but there are many, and nearly all of them
// go over into a jump or a dash. The dish hits on its way out and on its way home; who catches her on her feet wins quickly.
import type { FighterSpec, MoveSpec, ShotSpec } from '../types';
import { hit, move, reach, strike, table } from './parts';

/** The usual ways out of a ground move, the way up, and what is left after a big one. */
const OUT: NonNullable<MoveSpec['cancel']>['into'] = ['jump', 'dash', 'shot', 'special', 'beam', 'super', 'final'];
const LAST: NonNullable<MoveSpec['cancel']>['into'] = ['jump', 'dash', 'super', 'final'];
/** In the air everything goes over into a dash or into something of the dish's. */
const AIR: NonNullable<MoveSpec['cancel']>['into'] = ['dash', 'shot', 'special', 'beam', 'super', 'final'];

/** All round her: for when she goes through somebody. */
const THROUGH = reach(-24, 30, -4, 72);

export const ping: FighterSpec = {
  id: 'ping',
  health: 980,
  walk: 2.7,
  back: 2.2,
  jump: 7.2,
  gravity: 0.33,
  airDrift: 2.7,
  dash: { speed: 6.8, time: 14, back: 5.9, backTime: 15 },
  chargeRate: 0.62,
  guardRate: 0.24,
  armour: 1,
  hurt: { x: -11, y: 0, w: 22, h: 70 },
  hurtAir: { x: -12, y: 8, w: 24, h: 54 },
  body: 15,
  moves: table({
    // Two knuckles, as on a door.
    light1: {
      total: 15, hits: [strike('light', 4, 5, reach(4, 42, 36, 56), 30)], motion: [{ at: 0, vx: 1.8 }, { at: 6, vx: 0 }], link: 7, cancel: { from: 6, into: OUT },
    },
    // One skate after the other: shin, then ribs.
    light2: {
      total: 20, hits: [strike('light', 4, 5, reach(4, 44, 6, 30), 18, { stop: 4 }), strike('light', 9, 10, reach(4, 46, 30, 58), 21, { stun: 22 })],
      motion: [{ at: 0, vx: 2.4 }, { at: 11, vx: 0 }], link: 12, cancel: { from: 11, into: OUT },
    },
    // The rim of the dish, flat across him.
    light3: {
      total: 25, hits: [strike('light', 6, 9, reach(2, 54, 34, 58), 44, { stun: 25, blockStun: 12, push: 1.6, guard: 8, stop: 6 })], motion: [{ at: 0, vx: 3 }, { at: 10, vx: 0 }],
      link: 11, cancel: { from: 10, into: OUT },
    },
    // Twice round on one skate, the dish at arm's length.
    light4: {
      total: 40, hits: [strike('light', 8, 10, reach(-30, 54, 30, 60), 24, { stun: 20, push: 0.3, stop: 4 }), strike('blast', 15, 18, reach(0, 58, 24, 64), 52)],
      motion: [{ at: 0, vx: 2 }, { at: 8, vx: 3.6 }, { at: 19, vx: 0 }], cancel: { from: 18, into: LAST },
    },
    // The whole dish in his face, both hands behind it.
    heavy: {
      total: 36, hits: [strike('heavy', 12, 15, reach(6, 54, 24, 68), 92, { push: 2.4, stun: 30 })], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 4.4 }, { at: 16, vx: 0 }],
      link: 18, cancel: { from: 17, into: OUT },
    },
    // Weight on one hand, both skates up, and the nozzles go off.
    heavy2: {
      total: 40, hits: [strike('heavy', 11, 13, reach(4, 54, 34, 66), 40, { push: 0.8, stun: 22, guard: 9, stop: 6 }), strike('heavy', 18, 21, reach(4, 62, 28, 72), 49, { push: 2, stun: 31, guard: 11 })],
      motion: [{ at: 0, vx: 2.6 }, { at: 22, vx: 0 }], link: 23, cancel: { from: 22, into: OUT },
    },
    // Up on her toes, over the top, and flat on his head.
    heavy3: {
      total: 50, hits: [strike('blast', 17, 21, reach(2, 62, 0, 84), 110, { push: 9.2 })], motion: [{ at: 0, vx: 0 }, { at: 9, vx: 4.6 }, { at: 21, vx: 0 }],
      cancel: { from: 22, into: LAST },
    },
    // Everything that didn't fit in the bag: the jets howl for half a second, then she comes, dish first.
    smash: {
      total: 78, hits: [strike('blast', 36, 42, reach(-4, 66, 0, 80), 177, { guard: 54, push: 10.4, lift: 3.6, stop: 15, blockStun: 24 })],
      motion: [{ at: 0, vx: -0.4 }, { at: 30, vx: 8.6 }, { at: 40, vx: 2 }, { at: 48, vx: 0 }], armour: { from: 5, to: 35, hits: 1 }, cancel: { from: 44, into: LAST },
    },
    // The dish scoops him off the floor.
    launch: {
      total: 34, hits: [strike('launch', 8, 12, reach(0, 48, 4, 96), 57, { lift: 7.6, push: 0.8 })], motion: [{ at: 0, vx: 2.8 }, { at: 10, vx: 0 }],
      cancel: { from: 11, into: LAST },
    },
    // L L H: she leaves a parcel on him that counts down. At zero it lifts him.
    mixA: {
      total: 36, hits: [strike('heavy', 8, 10, reach(2, 50, 24, 60), 38, { push: 0.2, stun: 42, guard: 9, stop: 6 })], motion: [{ at: 0, vx: 2 }, { at: 9, vx: 0 }, { at: 13, vx: -2.2 }, { at: 22, vx: 0 }],
      spawn: [{ at: 11, shot: 'ping:ttl', x: 0, y: 30, from: 'foe' }], cancel: { from: 26, into: LAST },
    },
    // L L L H: the bag is open. Five parcels, one after the other.
    mixB: {
      total: 58, hits: [], motion: [{ at: 0, vx: 0 }],
      spawn: [0, 1, 2, 3, 4].map((i) => ({ at: 9 + i * 5, shot: i === 4 ? 'ping:parcel' as const : 'ping:packet' as const, x: 30, y: [46, 34, 54, 40, 44][i] })),
      cancel: { from: 34, into: LAST },
    },
    // H L: once round him, and it brings him home.
    mixC: {
      total: 36, hits: [strike('light', 8, 11, reach(4, 86, 30, 60), 29, { push: 0, stun: 24, stop: 4 }), strike('heavy', 16, 19, reach(4, 92, 26, 62), 41, { pull: 30, push: 0, stun: 34, guard: 9, stop: 7 })],
      motion: [{ at: 0, vx: 0 }], cancel: { from: 20, into: OUT },
    },
    // H H L: here, there, here again. He never knows which one arrives.
    mixD: {
      total: 56, safe: { from: 6, to: 30 },
      hits: [
        strike('light', 11, 13, reach(-4, 46, 20, 60), 25, { stun: 26, push: 0, stop: 3 }), strike('light', 19, 21, reach(-4, 46, 20, 60), 25, { stun: 26, push: 0, stop: 3 }),
        strike('light', 27, 29, reach(-4, 46, 20, 60), 25, { stun: 26, push: 0, stop: 3 }), strike('blast', 37, 40, reach(-4, 54, 20, 74), 59, { push: 7, lift: 4.2 }),
      ],
      motion: [{ at: 0, vx: 0 }, { at: 7, warp: { to: 'behind', gap: 30, y: 0 } }, { at: 15, warp: { to: 'behind', gap: 30, y: 0 } }, { at: 23, warp: { to: 'behind', gap: 30, y: 0 } }, { at: 34, vx: 3 }, { at: 40, vx: 0 }],
      cancel: { from: 41, into: LAST },
    },
    // Down on one hip, both skates ahead, a long way over the floor.
    sweep: {
      total: 34, hits: [strike('trip', 7, 14, reach(0, 46, 0, 20), 37)], motion: [{ at: 0, vx: 1 }, { at: 5, vx: 5.4 }, { at: 14, vx: 1 }, { at: 20, vx: 0 }], cancel: { from: 15, into: LAST },
    },
    // Knee first, jets on.
    lunge: {
      total: 32, hits: [strike('heavy', 6, 12, reach(0, 44, 22, 56), 50, { stun: 26, blockStun: 14, push: 2.2, guard: 11, stop: 7 })], motion: [{ at: 0, vx: 7.4 }, { at: 12, vx: 1.4 }, { at: 18, vx: 0 }],
      cancel: { from: 12, into: OUT },
    },
    // On her stomach on the dish, down the street.
    ram: {
      total: 52,
      hits: [
        ...[10, 14, 18].map((at) => strike('light', at, at + 1, reach(-10, 42, 0, 44), 18, { stun: 18, push: 3.4, guard: 5, stop: 3 })),
        strike('blast', 24, 28, reach(-4, 52, 6, 64), 46, { push: 8 }),
      ],
      motion: [{ at: 0, vx: 1 }, { at: 7, vx: 8 }, { at: 20, vx: 4.6 }, { at: 28, vx: 1 }, { at: 34, vx: 0 }], cancel: { from: 28, into: LAST },
    },
    airLight: {
      total: 15, hits: [strike('light', 4, 6, reach(0, 42, 12, 52), 21, { stun: 20, push: 1.1, lift: 2.5 })], link: 7, cancel: { from: 6, into: AIR },
    },
    airLight2: {
      total: 16, hits: [strike('light', 4, 6, reach(-2, 46, 24, 84), 21, { stun: 21, push: 1, lift: 2.8 })], link: 7, cancel: { from: 6, into: AIR },
    },
    // Head over skates, three times past him.
    airLight3: {
      total: 28, hits: [5, 9, 13].map((at) => strike('light', at, at + 1, reach(-24, 46, -4, 70), at === 13 ? 16 : 11, { stun: 22, push: 0.6, lift: 2.4, stop: 3 })),
      link: 16, cancel: { from: 15, into: AIR },
    },
    // On the dish, and down with it.
    airHeavy: { total: 30, hits: [strike('spike', 8, 14, reach(-8, 44, -22, 50), 64)], motion: [{ at: 0, vy: 1.4 }, { at: 8, vy: -4.6 }], cancel: { from: 14, into: LAST } },
    airMix: {
      total: 34, hits: [strike('blast', 9, 13, reach(0, 64, 16, 66), 66)], motion: [{ at: 0, vy: 1.2 }, { at: 8, vx: 3.4, vy: 1.2 }], cancel: { from: 13, into: LAST },
    },
    shot: { total: 32, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'ping:echo', x: 32, y: 44 }], cancel: { from: 15, into: LAST } },
    // Out, back, out: each hop goes through him at another height.
    special: {
      total: 58, float: true, safe: { from: 6, to: 12 },
      hits: [
        strike('light', 8, 16, THROUGH, 33, { stun: 30, push: 0, stop: 5, guard: 8 }), strike('light', 20, 28, THROUGH, 33, { stun: 30, push: 0, stop: 5, guard: 8 }),
        strike('launch', 32, 40, THROUGH, 44, { lift: 6, push: 1.4, stop: 8 }),
      ],
      motion: [{ at: 0, vx: 0 }, { at: 8, vx: 12, vy: 2.2 }, { at: 17, vx: 0, vy: 0 }, { at: 20, vx: -10, vy: 1 }, { at: 29, vx: 0, vy: 0 }, { at: 32, vx: 11, vy: -2.6 }, { at: 41, vx: 0 }],
      cancel: { from: 41, into: LAST },
    },
    beam: { total: 66, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 13, shot: 'ping:uplink', x: 40, y: 44 }], cancel: { from: 54, into: LAST } },
    // The dish goes up and stays there, and calls everything down that was ever sent to this address.
    super: {
      total: 116, hits: [], motion: [{ at: 0, vx: 0 }], safe: { from: 0, to: 12 },
      spawn: [
        ...Array.from({ length: 10 }, (_, i) => ({ at: 14 + i * 6, shot: 'ping:drop' as const, x: [0, -14, 12, 4, -8, 16, -16, 6, -4, 14][i], y: 168, from: 'foe' as const })),
        { at: 78, shot: 'ping:crate', x: 0, y: 186, from: 'foe' },
      ],
    },
    // Out of the picture, once round the world. First her beam finds him, then she does.
    final: {
      total: 150, float: true, safe: { from: 0, to: 116 },
      hits: [strike('super', 112, 120, reach(-34, 38, -30, 76), 370, { stun: 50, push: 6, lift: 6, guard: 30, stop: 18 })],
      motion: [{ at: 0, vx: 0, vy: 0 }, { at: 14, vy: 15 }, { at: 24, vy: 0 }, { at: 100, warp: { to: 'front', gap: 10, y: 150 }, vx: 0, vy: 0 }, { at: 108, vx: 0, vy: -15 }, { at: 118, vy: 0 }],
      spawn: [{ at: 28, shot: 'ping:lock', x: 0, y: 40, from: 'foe' }, { at: 40, shot: 'ping:orbit', x: 0, y: 118, from: 'foe' }],
    },
  }),
  form: {
    speed: 1.24, power: 1.08, armour: 0.96, heal: 0.06,
    moves: {
      // The dish on an orbit of its own: three times round, then out.
      light4: move('light4', {
        total: 44,
        hits: [...[7, 11, 15].map((at) => strike('light', at, at + 1, reach(-46, 56, 24, 66), 15, { stun: 20, push: 0.2, stop: 3 })), strike('blast', 21, 25, reach(0, 80, 24, 66), 57, { push: 9.4 })],
        motion: [{ at: 0, vx: 3 }, { at: 20, vx: 0 }], cancel: { from: 25, into: LAST },
      }),
      // Up on the jets, and down with the whole wing.
      heavy3: move('heavy3', {
        total: 52, hits: [strike('launch', 10, 13, reach(0, 54, 0, 90), 38, { lift: 6.2, push: 0.6, stop: 5 }), strike('blast', 23, 27, reach(-8, 72, -30, 84), 100, { push: 10 })],
        motion: [{ at: 0, vx: 0 }, { at: 8, vx: 2.4, vy: 5.4 }, { at: 21, vx: 4, vy: 0 }, { at: 27, vx: 0 }], cancel: { from: 28, into: LAST },
      }),
      // Five parcels were for people with time.
      mixB: move('mixB', {
        total: 58, hits: [], motion: [{ at: 0, vx: 0 }],
        spawn: Array.from({ length: 8 }, (_, i) => ({ at: 8 + i * 3, shot: i === 7 ? 'ping:parcel' as const : 'ping:packet' as const, x: 32, y: [46, 32, 56, 40, 50, 34, 58, 44][i] })),
        cancel: { from: 34, into: LAST },
      }),
      airMix: move('airMix', {
        total: 38, hits: [...[7, 11].map((at) => strike('light', at, at + 1, reach(-8, 62, 6, 70), 18, { push: 0.6, lift: 2.6, stun: 24, stop: 3 })), strike('blast', 17, 21, reach(0, 78, 10, 72), 51, { push: 10 })],
        motion: [{ at: 0, vy: 1.4 }, { at: 15, vx: 4, vy: 1 }], cancel: { from: 21, into: LAST },
      }),
      // One high, one low, and both come home.
      shot: move('shot', {
        total: 32, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 11, shot: 'ping:echoHigh', x: 30, y: 54 }, { at: 16, shot: 'ping:echoLow', x: 32, y: 36 }], cancel: { from: 20, into: LAST },
      }),
      // Five hops, and hardly a pause between them.
      special: move('special', {
        total: 60, float: true, safe: { from: 4, to: 14 },
        hits: [6, 14, 22, 30, 38].map((at, i) => (i < 4 ? strike('light', at, at + 6, THROUGH, 24, { stun: 30, push: 0, stop: 4, guard: 7 }) : strike('launch', at, at + 7, THROUGH, 44, { lift: 6.6, push: 1.4 }))),
        motion: [{ at: 0, vx: 0 }, { at: 6, vx: 15, vy: 2.4 }, { at: 14, vx: -13, vy: 1.6 }, { at: 22, vx: 13, vy: -2 }, { at: 30, vx: -13, vy: 1.4 }, { at: 38, vx: 13, vy: -2 }, { at: 46, vx: 0 }],
        cancel: { from: 46, into: LAST },
      }),
      beam: move('beam', { total: 70, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'ping:downlink', x: 41, y: 45 }], cancel: { from: 60, into: LAST } }),
    },
  },
};

/** What leaves her. */
export const pingShots: Record<string, ShotSpec> = {
  /** Echo Request: out and home again, and it hits both ways. */
  'ping:echo': { kind: 'ping:echo', sort: 'blade', w: 26, h: 24, speed: 6.4, life: 60, returns: 24, hits: 1, clash: true, hit: hit('shot', 41, { stun: 22, push: 1.2 }) },
  'ping:echoHigh': { kind: 'ping:echoHigh', sort: 'blade', w: 28, h: 26, speed: 7.6, rise: 1.6, gravity: 0.13, life: 60, returns: 24, hits: 1, clash: true, hit: hit('shot', 33, { stun: 22, push: 1 }) },
  'ping:echoLow': { kind: 'ping:echoLow', sort: 'blade', w: 28, h: 26, speed: 7.6, life: 60, returns: 22, homing: 0.08, hits: 1, clash: true, hit: hit('shot', 33, { stun: 22, push: 1 }) },
  /** Time to Live: three, two, one. It doesn't hurt while it counts. */
  'ping:ttl': { kind: 'ping:ttl', sort: 'trap', w: 24, h: 24, speed: 0, life: 21, delay: 99, hits: 1, clash: false, hit: hit('shot', 1), then: 'ping:zero' },
  'ping:zero': { kind: 'ping:zero', sort: 'trap', w: 58, h: 76, speed: 0, life: 12, hits: 1, clash: false, hit: hit('launch', 57, { lift: 7.2, push: 0.6 }) },
  /** Packet Burst. */
  'ping:packet': { kind: 'ping:packet', sort: 'bolt', w: 14, h: 14, speed: 8.4, life: 30, hits: 1, clash: true, hit: hit('shot', 17, { stun: 24, push: 0.5, guard: 4, stop: 2 }) },
  'ping:parcel': { kind: 'ping:parcel', sort: 'bolt', w: 24, h: 24, speed: 8.4, life: 30, hits: 1, clash: false, hit: hit('blast', 52, { push: 8 }) },
  /** Uplink: no thicker than an arm, and there at once. In the form three of them. */
  'ping:uplink': { kind: 'ping:uplink', sort: 'beam', w: 280, h: 14, speed: 0, life: 40, grow: 3, hits: 10, every: 4, attached: true, struggle: true, clash: false, hit: hit('beam', 15, { stop: 2 }) },
  'ping:downlink': { kind: 'ping:downlink', sort: 'beam', w: 300, h: 26, speed: 0, life: 46, grow: 3, hits: 12, every: 4, attached: true, struggle: true, clash: false, hit: hit('beam', 15, { stop: 2 }) },
  /** Ping Flood: packets out of the sky, and one crate. */
  'ping:drop': { kind: 'ping:drop', sort: 'rain', w: 22, h: 22, speed: 0, rise: -7, gravity: 0.4, life: 40, hits: 1, clash: false, hit: hit('super', 26, { stun: 36, push: 0, guard: 4, stop: 2 }) },
  'ping:crate': { kind: 'ping:crate', sort: 'rain', w: 76, h: 56, speed: 0, rise: -6, gravity: 0.7, life: 60, hits: 1, clash: false, hit: hit('super', 320, { stun: 44, push: 2, lift: 5, guard: 28, stop: 15 }) },
  /** Low Orbit: a mark round him, and then the light of everything that is up there. */
  'ping:lock': { kind: 'ping:lock', sort: 'trap', w: 60, h: 90, speed: 0, life: 14, delay: 6, hits: 1, clash: false, hit: hit('super', 30, { stun: 40, push: 0, guard: 10, stop: 6 }) },
  'ping:orbit': { kind: 'ping:orbit', sort: 'rain', w: 58, h: 236, speed: 0, life: 56, delay: 4, homing: 0, hits: 9, every: 6, clash: false, hit: hit('super', 34, { stun: 36, push: 0, guard: 5 }) },
};
