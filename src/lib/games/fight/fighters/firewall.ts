// Firewall: close range, and hard to move. Walks through a blow to give one, and has an answer for whoever swings first.
import type { FighterSpec, ShotSpec } from '../types';
import { hit, onTarget, reach, strike, table } from './parts';
import { firewallForm } from './firewall-form';

export const firewall: FighterSpec = {
  id: 'firewall',
  health: 1140,
  walk: 1.6,
  back: 1.2,
  jump: 6.2,
  gravity: 0.35,
  airDrift: 1.4,
  dash: { speed: 5.3, time: 17, back: 3.8, backTime: 18 },
  chargeRate: 0.56,
  guardRate: 0.34,
  armour: 0.96,
  hurt: { x: -17, y: 0, w: 34, h: 80 },
  hurtAir: { x: -17, y: 7, w: 34, h: 68 },
  body: 21,
  moves: table({
    // Door, door, boot, and both doors.
    light1: {
      total: 20, hits: [strike('light', 5, 7, reach(8, 54, 40, 64), 31, { stun: 18, blockStun: 12, push: 1.2, guard: 8 })], motion: [{ at: 0, vx: 1.2 }, { at: 8, vx: 0 }],
      link: 9, cancel: { from: 8, into: ['shot', 'special', 'super'] },
    },
    light2: {
      total: 23, hits: [strike('light', 6, 8, reach(6, 53, 32, 56), 33, { stun: 20, blockStun: 13, push: 1.2, guard: 9 })], motion: [{ at: 0, vx: 2 }, { at: 9, vx: 0 }],
      link: 10, cancel: { from: 9, into: ['shot', 'special', 'super'] },
    },
    light3: {
      total: 29, hits: [strike('light', 7, 10, reach(8, 56, 20, 48), 36, { stun: 25, blockStun: 14, push: 1.6, guard: 10, stop: 6 })], motion: [{ at: 0, vx: 2.4 }, { at: 10, vx: 0 }],
      link: 13, cancel: { from: 12, into: ['shot', 'special', 'super'] },
    },
    light4: {
      total: 44, hits: [strike('blast', 11, 14, reach(6, 62, 28, 68), 64, { guard: 22 })], motion: [{ at: 0, vx: 0 }, { at: 6, vx: 3.4 }, { at: 14, vx: 0 }],
      cancel: { from: 16, into: ['dash', 'super'] },
    },
    // Slow, and it doesn't mind being hit while it swings.
    heavy: {
      total: 42, hits: [strike('heavy', 14, 17, reach(4, 60, 8, 74), 77, { stun: 34, push: 2.2, guard: 24, stop: 10 })], motion: [{ at: 0, vx: 0 }, { at: 9, vx: 3 }, { at: 17, vx: 0 }],
      link: 19, cancel: { from: 18, into: ['shot', 'special', 'super'] },
    },
    heavy2: {
      total: 44, hits: [strike('heavy', 12, 16, reach(0, 58, 28, 98), 70, { stun: 36, push: 2, guard: 24 })], motion: [{ at: 0, vx: 1.6 }, { at: 8, vx: 3 }, { at: 15, vx: 0 }],
      armour: { from: 4, to: 12, hits: 1 }, link: 19, cancel: { from: 18, into: ['shot', 'special', 'super'] },
    },
    heavy3: {
      total: 58, hits: [strike('blast', 17, 22, reach(-4, 54, 14, 76), 101, { push: 10, guard: 28, stop: 13 })], motion: [{ at: 0, vx: 0 }, { at: 13, vx: 5.6 }, { at: 21, vx: 1.6 }, { at: 27, vx: 0 }],
      armour: { from: 5, to: 17, hits: 1 }, cancel: { from: 24, into: ['dash', 'super'] },
    },
    // Held: it turns its back on him, and takes its time.
    smash: {
      total: 84, hits: [strike('blast', 32, 37, reach(8, 78, 24, 66), 176, { stun: 52, blockStun: 26, push: 12, lift: 3.4, guard: 56, stop: 16 })],
      motion: [{ at: 0, vx: -0.6 }, { at: 14, vx: 0 }, { at: 29, vx: 6 }, { at: 36, vx: 1 }, { at: 42, vx: 0 }], armour: { from: 3, to: 32, hits: 2 }, cancel: { from: 40, into: ['dash'] },
    },
    launch: {
      total: 44, hits: [strike('launch', 10, 14, reach(0, 54, 14, 104), 62)], motion: [{ at: 0, vx: 2 }, { at: 12, vx: 0 }],
      cancel: { from: 13, into: ['jump', 'super'] },
    },
    // Collar, helmet, out. Also what Access Denied answers with, so the first grip is a long one.
    mixA: {
      total: 66, motion: [{ at: 0, vx: 3 }, { at: 12, vx: 0 }, { at: 34, vx: 2.6 }, { at: 40, vx: 0 }],
      hits: [
        strike('heavy', 8, 13, reach(0, 64, 30, 76), 23, { stun: 34, push: 0, pull: 38, guard: 12, stop: 8 }),
        strike('heavy', 24, 26, reach(-4, 58, 24, 80), 42, { stun: 32, push: 0.4, guard: 12, stop: 12 }),
        strike('blast', 38, 42, reach(-4, 64, 24, 92), 55, { push: 10.5, lift: 4.6, guard: 16 }),
      ],
      cancel: { from: 44, into: ['dash', 'super'] },
    },
    // Rule, rule, rule, and the last one.
    mixB: {
      total: 66, motion: [{ at: 0, vx: 2.2 }, { at: 34, vx: 4 }, { at: 41, vx: 0 }],
      hits: [
        strike('light', 7, 9, reach(4, 60, 44, 72), 18, { stun: 22, push: 1.6, stop: 5 }), strike('light', 15, 17, reach(4, 62, 28, 56), 18, { stun: 22, push: 1.6, stop: 5 }),
        strike('light', 23, 25, reach(2, 60, 8, 56), 21, { stun: 28, push: 1.4, stop: 7 }), strike('blast', 38, 42, reach(0, 68, 26, 76), 67, { push: 10, guard: 24 }),
      ],
      cancel: { from: 44, into: ['dash', 'super'] },
    },
    // Up, and down. He bounces, so there is time for one thing more.
    mixC: {
      total: 56, motion: [{ at: 0, vx: 3 }, { at: 10, vx: 0 }, { at: 20, vx: 1.6 }, { at: 26, vx: 0 }],
      hits: [
        strike('launch', 9, 12, reach(0, 58, 10, 80), 27, { stun: 40, push: 0, pull: 36, lift: 5, stop: 6 }),
        strike('spike', 24, 30, reach(-6, 64, -8, 112), 73, { push: 1.6 }),
      ],
      cancel: { from: 33, into: ['super'] },
    },
    // Three courses of brick come up out of the floor and stay for a while.
    mixD: {
      total: 58, hits: [strike('trip', 13, 16, reach(4, 60, -2, 50), 48, { lift: 3.4, push: 2.4 })], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 2.4 }, { at: 14, vx: 0 }],
      spawn: [{ at: 15, shot: 'firewall:course', x: 58, y: 22 }, { at: 21, shot: 'firewall:course', x: 82, y: 22 }, { at: 27, shot: 'firewall:course', x: 106, y: 22 }],
      cancel: { from: 34, into: ['super'] },
    },
    sweep: { total: 34, hits: [strike('trip', 9, 12, reach(6, 58, -2, 22), 36)], motion: [{ at: 0, vx: 1.4 }, { at: 12, vx: 0 }], cancel: { from: 14, into: ['special', 'super'] } },
    lunge: {
      total: 38, hits: [strike('heavy', 8, 15, reach(4, 60, 32, 68), 51, { stun: 28, push: 2.6, guard: 16, stop: 8 })], motion: [{ at: 0, vx: 5.4 }, { at: 16, vx: 1.6 }, { at: 23, vx: 0 }],
      cancel: { from: 16, into: ['shot', 'special', 'super'] },
    },
    ram: {
      total: 58, hits: [strike('blast', 13, 24, reach(2, 60, 14, 76), 74, { guard: 30, stop: 13 })], motion: [{ at: 0, vx: 1.4 }, { at: 9, vx: 6.6 }, { at: 25, vx: 2 }, { at: 33, vx: 0 }],
      armour: { from: 3, to: 24, hits: 1 }, cancel: { from: 26, into: ['dash', 'super'] },
    },
    airLight: { total: 21, hits: [strike('light', 5, 9, reach(2, 56, 14, 66), 23, { stun: 24, push: 1.2, lift: 2.6 })], link: 10, cancel: { from: 9, into: ['shot', 'super'] } },
    airLight2: { total: 23, hits: [strike('light', 5, 9, reach(2, 58, 12, 62), 23, { stun: 24, push: 1.2, lift: 2.8 })], link: 11, cancel: { from: 10, into: ['shot', 'super'] } },
    airLight3: { total: 28, hits: [strike('light', 7, 11, reach(-2, 54, 18, 100), 27, { stun: 28, push: 1, lift: 4.2, stop: 7 })], link: 13, cancel: { from: 12, into: ['shot', 'super'] } },
    airHeavy: { total: 36, hits: [strike('spike', 10, 18, reach(-6, 54, -12, 74), 72)] },
    airMix: { total: 40, hits: [strike('blast', 9, 14, reach(0, 70, 22, 80), 53)], cancel: { from: 16, into: ['dash', 'super'] } },
    shot: { total: 40, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 15, shot: 'firewall:brick', x: 44, y: 70 }], cancel: { from: 20, into: ['super'] } },
    // Whoever hits the hand gets Rule One. If nobody does, it gives a push and puts the hand down.
    special: {
      total: 54, hits: [strike('heavy', 28, 31, reach(6, 58, 34, 74), 44, { stun: 26, push: 5, guard: 16 })], motion: [{ at: 0, vx: 0 }],
      catch: { from: 3, to: 26, into: 'mixA' }, cancel: { from: 33, into: ['super'] },
    },
    beam: { total: 92, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 18, shot: 'firewall:port', x: 50, y: 47 }] },
    // Two walls, one on each side of him. They meet where he stood.
    super: {
      total: 104, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'firewall:gate', x: 0, y: 52, from: 'foe' }], safe: { from: 0, to: 16 },
    },
    final: {
      total: 178, follow: { from: 40, whiffTotal: 78 }, safe: { from: 0, to: 24 }, motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 16, shot: 'firewall:cage', x: 0, y: 54, from: 'foe' }],
      hits: [
        ...[46, 54, 62, 70, 78, 86, 94, 102, 110].map((at) => onTarget(at, 54, { stun: 60, push: 0, stop: 4 })),
        onTarget(136, 260, { kind: 'super', stun: 50, push: 6, lift: 6.4, stop: 18 }),
      ],
    },
  }),
  form: firewallForm,
};

const COURSE = { stun: 30, blockStun: 14, push: 1.4, lift: 3, guard: 8, stop: 5 };

/** What leaves it. */
export const firewallShots: Record<string, ShotSpec> = {
  /** Hot Brick: slow, in an arc; where it lands the embers lie for a while. */
  'firewall:brick': { kind: 'firewall:brick', sort: 'bolt', w: 18, h: 14, speed: 3, rise: 2.7, gravity: 0.17, life: 90, hits: 1, clash: true, then: 'firewall:embers', hit: hit('shot', 70, { stun: 26, blockStun: 16, push: 2.6, guard: 16, stop: 7 }) },
  'firewall:embers': { kind: 'firewall:embers', sort: 'trap', w: 46, h: 18, speed: 0, life: 64, hits: 3, every: 14, ground: true, clash: false, hit: hit('shot', 10, { stun: 14, push: 0.4, guard: 4, stop: 2 }) },
  /** One course of the Blocklist: comes up, stands, falls down. */
  'firewall:course': { kind: 'firewall:course', sort: 'trap', w: 24, h: 44, speed: 0, life: 84, delay: 5, hits: 1, ground: true, clash: false, hit: hit('shot', 26, COURSE) },
  /** Open Port: shorter than other beams, and higher. */
  'firewall:port': { kind: 'firewall:port', sort: 'beam', w: 204, h: 42, speed: 0, life: 50, hits: 8, every: 6, attached: true, grow: 9, clash: false, struggle: true, hit: hit('beam', 25) },
  /** Deny All: 22 steps in which the walls come, then they press, eight times, until the time is over and the crush comes. */
  'firewall:gate': { kind: 'firewall:gate', sort: 'trap', w: 62, h: 104, speed: 0, life: 59, delay: 22, hits: 12, every: 5, clash: false, then: 'firewall:crush', hit: hit('super', 54, { stun: 40, push: 0, guard: 6 }) },
  'firewall:crush': { kind: 'firewall:crush', sort: 'wave', w: 84, h: 104, speed: 0, life: 22, hits: 1, clash: false, hit: hit('super', 150, { stun: 44, push: 4, lift: 6.4, guard: 20, stop: 14 }) },
  /** Total Lockdown: the floor plan. Whoever stands in it stays in it. */
  'firewall:cage': { kind: 'firewall:cage', sort: 'trap', w: 96, h: 116, speed: 0, life: 24, delay: 8, hits: 1, clash: false, hit: hit('super', 60, { stun: 80, push: 0, guard: 30, stop: 12 }) },
  /** In the form: a row of bricks, each on its own way, and fire that runs along the floor. */
  'firewall:low': { kind: 'firewall:low', sort: 'bolt', w: 18, h: 14, speed: 4.4, rise: 1.2, gravity: 0.13, life: 90, hits: 1, clash: true, then: 'firewall:embers', hit: hit('shot', 37, { stun: 24, push: 1.4, guard: 10 }) },
  'firewall:mid': { kind: 'firewall:mid', sort: 'bolt', w: 18, h: 14, speed: 3.5, rise: 2.8, gravity: 0.16, life: 90, hits: 1, clash: true, then: 'firewall:embers', hit: hit('shot', 37, { stun: 24, push: 1.4, guard: 10 }) },
  'firewall:high': { kind: 'firewall:high', sort: 'bolt', w: 18, h: 14, speed: 2.4, rise: 4.2, gravity: 0.17, life: 100, hits: 1, clash: true, then: 'firewall:embers', hit: hit('shot', 37, { stun: 24, push: 1.4, guard: 10 }) },
  'firewall:pillar': { kind: 'firewall:pillar', sort: 'wave', w: 36, h: 78, speed: 4.6, life: 34, hits: 1, ground: true, clash: false, hit: hit('shot', 44, { stun: 34, push: 4, lift: 4.2, guard: 14, stop: 8 }) },
  'firewall:blaze': { kind: 'firewall:blaze', sort: 'beam', w: 236, h: 60, speed: 0, life: 54, hits: 9, every: 6, attached: true, grow: 8, clash: false, struggle: true, hit: hit('beam', 26) },
};
