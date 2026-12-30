// Baud: the longest reach of all and the slowest feet. Her receiver flies on its cable, so everything starts a little later and
// lands a good deal further out; whoever gets past it finds her nearly defenceless. The floor is hers too.
import type { FighterSpec, MoveSpec, ShotSpec } from '../types';
import { hit, move, reach, strike, table } from './parts';

/** The usual ways out of a ground move. */
const OUT: NonNullable<MoveSpec['cancel']>['into'] = ['shot', 'special', 'beam', 'super', 'final'];

export const baud: FighterSpec = {
  id: 'baud',
  health: 1060,
  walk: 1.6,
  back: 1.4,
  jump: 6.2,
  gravity: 0.33,
  airDrift: 1.5,
  dash: { speed: 5.4, time: 17, back: 4.6, backTime: 18 },
  chargeRate: 0.62,
  guardRate: 0.24,
  armour: 1,
  hurt: { x: -12, y: 0, w: 23, h: 79 },
  hurtAir: { x: -13, y: 8, w: 25, h: 64 },
  body: 16,
  moves: table({
    // The receiver out and back, one hand behind her back.
    light1: {
      total: 21, hits: [strike('light', 6, 8, reach(8, 68, 40, 60), 34, { stun: 19 })], motion: [{ at: 0, vx: 0.8 }, { at: 9, vx: 0 }],
      link: 10, cancel: { from: 9, into: OUT },
    },
    // Low, from the other side.
    light2: {
      total: 23, hits: [strike('light', 6, 8, reach(8, 70, 22, 50), 35, { stun: 21 })], motion: [{ at: 0, vx: 1.2 }, { at: 9, vx: 0 }],
      link: 10, cancel: { from: 9, into: OUT },
    },
    // Over the shoulder, down across him.
    light3: {
      total: 28, hits: [strike('light', 8, 11, reach(6, 72, 30, 72), 46, { stun: 27, blockStun: 13, push: 1.6, guard: 9, stop: 7 })],
      motion: [{ at: 0, vx: 1.6 }, { at: 12, vx: 0 }], link: 13, cancel: { from: 12, into: OUT },
    },
    // Once round herself, and the whole length of the cable.
    light4: {
      total: 42, hits: [strike('blast', 11, 15, reach(4, 80, 28, 66), 69)], motion: [{ at: 0, vx: 0.6 }, { at: 8, vx: 2.4 }, { at: 16, vx: 0 }],
      cancel: { from: 16, into: ['super', 'final'] },
    },
    heavy: {
      total: 42, hits: [strike('heavy', 14, 18, reach(8, 78, 6, 74), 103, { push: 2.6, stun: 32 })], motion: [{ at: 0, vx: 0 }, { at: 9, vx: 2 }, { at: 19, vx: 0 }],
      link: 20, cancel: { from: 19, into: OUT },
    },
    // Two rounds over her head, both of them through him.
    heavy2: {
      total: 44, hits: [strike('heavy', 11, 13, reach(4, 74, 42, 74), 43, { push: 0.8, stun: 22, guard: 9, stop: 6 }), strike('heavy', 19, 22, reach(4, 78, 22, 56), 59, { push: 2, stun: 32, guard: 12 })],
      motion: [{ at: 0, vx: 1.4 }, { at: 23, vx: 0 }], link: 24, cancel: { from: 23, into: OUT },
    },
    // Both hands, from far behind, into the floor in front of his toes, and him with it.
    heavy3: {
      total: 54, hits: [strike('blast', 17, 21, reach(4, 82, 0, 84), 123, { push: 9.6 })], motion: [{ at: 0, vx: 0 }, { at: 11, vx: 2.6 }, { at: 22, vx: 0 }],
      cancel: { from: 22, into: ['super', 'final'] },
    },
    // The receiver goes round and round overhead before it comes down. One blow doesn't put her off.
    smash: {
      total: 82, hits: [strike('blast', 40, 45, reach(2, 86, 0, 88), 192, { guard: 58, push: 10.4, lift: 3.6, stop: 15, blockStun: 24 })],
      motion: [{ at: 0, vx: 0 }, { at: 32, vx: 3 }, { at: 46, vx: 0 }], armour: { from: 6, to: 39, hits: 1 },
    },
    launch: {
      total: 42, hits: [strike('launch', 10, 15, reach(2, 60, 8, 100), 66, { lift: 7.1, push: 0.7 })], motion: [{ at: 0, vx: 1.6 }, { at: 12, vx: 0 }],
      cancel: { from: 14, into: ['jump', 'super', 'final'] },
    },
    // L L H: engaged, engaged, engaged. Four beats with the receiver in her hand.
    mixA: {
      total: 58,
      hits: [
        strike('light', 7, 8, reach(4, 56, 44, 66), 23, { push: 0.3, stun: 18, stop: 4 }), strike('light', 14, 15, reach(4, 56, 26, 50), 23, { push: 0.3, stun: 18, stop: 4 }),
        strike('light', 21, 22, reach(4, 56, 44, 66), 23, { push: 0.3, stun: 24, stop: 4 }), strike('blast', 32, 35, reach(4, 60, 24, 68), 59),
      ],
      motion: [{ at: 0, vx: 1.6 }, { at: 24, vx: 0.4 }, { at: 29, vx: 2.6 }, { at: 36, vx: 0 }], cancel: { from: 36, into: ['super', 'final'] },
    },
    // L L L H: the line goes all the way across.
    mixB: {
      total: 56, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 13, shot: 'baud:line', x: 42, y: 47 }], cancel: { from: 20, into: ['super', 'final'] },
    },
    // H L: round him once, and back he comes. Then everything again.
    mixC: {
      total: 32, hits: [strike('heavy', 8, 12, reach(6, 84, 26, 62), 43, { pull: 34, stun: 38, push: 0, guard: 10, stop: 8 })], motion: [{ at: 0, vx: 0 }],
      cancel: { from: 14, into: OUT },
    },
    // H H L: she puts the receiver down at his feet. It rings a little later.
    mixD: {
      total: 34, hits: [strike('trip', 9, 12, reach(6, 64, 0, 40), 34, { lift: 2, push: 0.4 })], motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 13, shot: 'baud:waiting', x: 2, y: 8, from: 'foe' }], cancel: { from: 18, into: ['super', 'final'] },
    },
    sweep: {
      total: 34, hits: [strike('trip', 9, 13, reach(8, 78, 0, 16), 43)], motion: [{ at: 0, vx: 0 }], cancel: { from: 14, into: ['special', 'super', 'final'] },
    },
    // An open hand, and the whole dash behind it.
    lunge: {
      total: 36, hits: [strike('heavy', 8, 14, reach(2, 48, 34, 64), 68, { stun: 26, guard: 13, stop: 8, push: 2.4 })], motion: [{ at: 0, vx: 5 }, { at: 15, vx: 1.2 }, { at: 21, vx: 0 }],
      cancel: { from: 15, into: OUT },
    },
    ram: {
      total: 48, hits: [strike('blast', 13, 20, reach(0, 50, 14, 70), 99)], motion: [{ at: 0, vx: 1.6 }, { at: 8, vx: 5.4 }, { at: 21, vx: 1 }, { at: 28, vx: 0 }],
      cancel: { from: 20, into: ['super', 'final'] },
    },
    airLight: {
      total: 20, hits: [strike('light', 5, 9, reach(2, 58, 4, 54), 31, { stun: 22, push: 1, lift: 2.4 })], link: 10, cancel: { from: 9, into: ['dash', 'super', 'final'] },
    },
    airLight2: {
      total: 21, hits: [strike('light', 5, 9, reach(0, 56, 22, 86), 31, { stun: 22, push: 1, lift: 2.8 })], link: 10, cancel: { from: 9, into: ['dash', 'super', 'final'] },
    },
    airLight3: {
      total: 30, hits: [strike('light', 6, 8, reach(-12, 60, 14, 56), 19, { stun: 20, push: 0.4, lift: 2.2, stop: 4 }), strike('light', 13, 16, reach(-12, 62, 10, 62), 25, { stun: 24, push: 1.4, lift: 2.6 })],
      link: 18, cancel: { from: 17, into: ['dash', 'super', 'final'] },
    },
    airHeavy: { total: 36, hits: [strike('spike', 10, 15, reach(0, 56, -26, 66), 83)] },
    airMix: { total: 38, hits: [strike('blast', 10, 15, reach(0, 80, 14, 66), 86)], cancel: { from: 16, into: ['super', 'final'] } },
    shot: { total: 40, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 13, shot: 'baud:shake', x: 34, y: 50 }], cancel: { from: 20, into: ['super', 'final'] } },
    special: { total: 46, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 14, shot: 'baud:party', x: 26, y: 5 }], cancel: { from: 24, into: ['super', 'final'] } },
    beam: { total: 82, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 18, shot: 'baud:tone', x: 40, y: 49 }] },
    // It rings three times under him, wherever he is. Then she hangs up.
    super: {
      total: 112, hits: [], motion: [{ at: 0, vx: 0 }], safe: { from: 0, to: 12 },
      spawn: [
        { at: 8, shot: 'baud:ring', x: 0, y: 40, from: 'foe' }, { at: 20, shot: 'baud:ring', x: 0, y: 40, from: 'foe' }, { at: 32, shot: 'baud:ring', x: 0, y: 40, from: 'foe' },
        { at: 46, shot: 'baud:hangup', x: 0, y: 178, from: 'foe' },
      ],
    },
    // Every line at once: out of her in rings, five times, and the last one takes him along.
    final: {
      total: 138, hits: [], motion: [{ at: 0, vx: 0 }], safe: { from: 0, to: 24 }, float: true,
      spawn: [{ at: 18, shot: 'baud:band', x: 14, y: 52 }, { at: 98, shot: 'baud:burst', x: 40, y: 60 }],
    },
  }),
  form: {
    speed: 1.16, power: 1.11, armour: 0.92, heal: 0.06,
    moves: {
      // The whip is glass now, and faster: out and back in one beat, then three cuts and a blow.
      light1: move('light1', {
        total: 20, hits: [strike('light', 5, 6, reach(6, 74, 40, 62), 21, { stun: 18, push: 0.6, stop: 4 }), strike('light', 9, 10, reach(6, 76, 28, 56), 23, { stun: 20 })],
        motion: [{ at: 0, vx: 1 }, { at: 11, vx: 0 }], link: 12, cancel: { from: 11, into: OUT },
      }),
      light4: move('light4', {
        total: 46,
        hits: [
          strike('light', 9, 10, reach(4, 82, 54, 86), 18, { push: 0.2, stun: 18, stop: 3 }), strike('light', 13, 14, reach(4, 84, 34, 62), 18, { push: 0.2, stun: 18, stop: 3 }),
          strike('light', 17, 18, reach(4, 82, 8, 42), 18, { push: 0.2, stun: 18, stop: 3 }), strike('blast', 23, 27, reach(4, 86, 10, 84), 59),
        ],
        motion: [{ at: 0, vx: 1 }, { at: 19, vx: 3 }, { at: 28, vx: 0 }], cancel: { from: 28, into: ['super', 'final'] },
      }),
      // Both hands bring it down into the floor, and it comes up again under him.
      heavy3: move('heavy3', {
        total: 56, hits: [strike('heavy', 15, 18, reach(4, 50, 0, 60), 43, { push: 0.4, stun: 30 })], motion: [{ at: 0, vx: 0 }], link: 60,
        spawn: [{ at: 22, shot: 'baud:roots', x: 0, y: 0, from: 'foe' }], cancel: { from: 34, into: ['super', 'final'] },
      }),
      airMix: move('airMix', {
        total: 42, hits: [strike('light', 8, 9, reach(0, 78, 30, 78), 23, { push: 0.4, lift: 2.6, stun: 24, stop: 4 }), strike('light', 13, 14, reach(0, 78, -6, 46), 23, { push: 0.4, lift: 2.8, stun: 24, stop: 4 }), strike('blast', 19, 23, reach(0, 84, 0, 76), 56, { push: 10 })],
        cancel: { from: 24, into: ['super', 'final'] },
      }),
      shot: move('shot', { total: 36, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'baud:shake56', x: 36, y: 50 }], cancel: { from: 19, into: ['final'] } }),
      // Down both sides of the street.
      special: move('special', { total: 44, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 12, shot: 'baud:trunk', x: 22, y: 5 }, { at: 20, shot: 'baud:trunk', x: 22, y: 5 }, { at: 28, shot: 'baud:trunk', x: 22, y: 5 }], cancel: { from: 34, into: ['final'] } }),
      beam: move('beam', { total: 86, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 15, shot: 'baud:wide', x: 40, y: 50 }] }),
    },
  },
};

/** What leaves her. */
export const baudShots: Record<string, ShotSpec> = {
  /** Handshake: slow, and it grows on the way. */
  'baud:shake': { kind: 'baud:shake', sort: 'bolt', w: 46, h: 52, speed: 3.3, life: 78, grow: 40, hits: 2, every: 7, clash: true, hit: hit('shot', 36, { push: 1.6, stun: 22 }) },
  /** The same at 56k: faster, larger, one more hit. */
  'baud:shake56': { kind: 'baud:shake56', sort: 'bolt', w: 60, h: 66, speed: 4.4, life: 74, grow: 30, hits: 3, every: 6, clash: true, homing: 0.06, hit: hit('shot', 30, { push: 1.4, stun: 22 }) },
  /** Long Distance: the cable itself, out to the other end of the stage and back. It hits once, but stays to be seen. */
  'baud:line': { kind: 'baud:line', sort: 'blade', w: 176, h: 20, speed: 0, life: 15, grow: 6, hits: 2, every: 60, attached: true, clash: false, hit: hit('blast', 92, { push: 7 }) },
  /** Party Line: along the floor, takes his feet and brings him to her. */
  'baud:party': { kind: 'baud:party', sort: 'wave', w: 20, h: 16, speed: 6.2, life: 34, hits: 1, ground: true, clash: false, hit: hit('trip', 59, { pull: 40, stop: 8 }) },
  'baud:trunk': { kind: 'baud:trunk', sort: 'wave', w: 24, h: 32, speed: 7, life: 34, hits: 1, ground: true, clash: false, hit: hit('trip', 39, { pull: 46, lift: 3.4, stop: 6 }) },
  /** Call Waiting: a receiver on the floor. When its time is over it rings. */
  'baud:waiting': { kind: 'baud:waiting', sort: 'trap', w: 22, h: 14, speed: 0, life: 86, delay: 99, hits: 1, ground: true, clash: false, hit: hit('shot', 1), then: 'baud:rings' },
  'baud:rings': { kind: 'baud:rings', sort: 'trap', w: 62, h: 80, speed: 0, life: 14, hits: 1, ground: true, clash: false, hit: hit('launch', 71, { lift: 6.4, push: 1.6 }) },
  /** Carrier Tone. */
  'baud:tone': { kind: 'baud:tone', sort: 'beam', w: 250, h: 26, speed: 0, life: 50, grow: 9, hits: 9, every: 5, attached: true, struggle: true, clash: false, hit: hit('beam', 19) },
  'baud:wide': { kind: 'baud:wide', sort: 'beam', w: 280, h: 40, speed: 0, life: 56, grow: 7, hits: 11, every: 5, attached: true, struggle: true, clash: false, hit: hit('beam', 18) },
  /** Loops of light out of the floor under him. */
  'baud:roots': { kind: 'baud:roots', sort: 'wave', w: 54, h: 116, speed: 0, life: 20, delay: 5, hits: 2, every: 6, ground: true, clash: false, hit: hit('blast', 48, { lift: 5.4, push: 6 }) },
  /** The super: rings that hold him, then the receiver as big as a car. */
  'baud:ring': { kind: 'baud:ring', sort: 'trap', w: 56, h: 84, speed: 0, life: 14, delay: 5, hits: 1, clash: false, hit: hit('super', 38, { stun: 36, push: 0, guard: 9 }) },
  'baud:hangup': { kind: 'baud:hangup', sort: 'rain', w: 116, h: 44, speed: 0, rise: -6, gravity: 0.7, life: 60, hits: 1, clash: false, hit: hit('super', 250, { stun: 44, push: 2, lift: 5, guard: 30, stop: 16 }) },
  /** The final: a whole band of lines, and the last wave, which hits once and runs on (`every` is longer than its life). */
  'baud:band': { kind: 'baud:band', sort: 'beam', w: 420, h: 96, speed: 0, life: 78, grow: 12, hits: 9, every: 8, attached: true, clash: false, hit: hit('super', 44, { push: 0.2, guard: 5 }) },
  'baud:burst': { kind: 'baud:burst', sort: 'wave', w: 90, h: 180, speed: 11, life: 40, hits: 2, every: 60, clash: false, hit: hit('super', 270, { push: 9, lift: 5, guard: 20, stop: 16 }) },
};
