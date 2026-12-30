// Two made-up fighters for the rules, so that nobody's numbers can break a check of the engine. They take the places of
// two real ones (`adam` and `null`) while the rules are checked, and give them back.
import { ROSTER, SHOTS, type FighterSpec, type MoveId, type ShotKind, type ShotSpec } from '../../../src/lib/games/fight';
import { hit, onTarget, reach, strike, table, type Draft } from '../../../src/lib/games/fight/fighters/parts';

export const ONE = 'adam';
export const TWO = 'null';

const NEAR = reach(4, 48, 20, 70);
const AIR = reach(-4, 50, 0, 70);
const stop = [{ at: 0, vx: 0 }];

const moves: Record<MoveId, Draft> = {
  light1: { total: 17, hits: [strike('light', 4, 6, NEAR, 30)], motion: [{ at: 0, vx: 1.4 }, { at: 7, vx: 0 }], cancel: { from: 7, into: ['shot', 'special', 'beam', 'super', 'dash'] } },
  light2: { total: 19, hits: [strike('light', 5, 7, NEAR, 30)], motion: [{ at: 0, vx: 1.9 }, { at: 8, vx: 0 }] },
  light3: { total: 24, hits: [strike('light', 6, 9, NEAR, 30)], motion: [{ at: 0, vx: 2.4 }, { at: 10, vx: 0 }] },
  light4: { total: 34, hits: [strike('blast', 8, 11, NEAR, 50)], motion: [{ at: 0, vx: 2.4 }, { at: 12, vx: 0 }] },
  heavy: { total: 38, hits: [strike('heavy', 12, 15, reach(4, 56, 20, 70), 80)], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 2.4 }, { at: 16, vx: 0 }], hold: { at: 9, into: 'smash' } },
  heavy2: { total: 38, hits: [strike('heavy', 11, 14, reach(4, 58, 20, 70), 70)], motion: [{ at: 0, vx: 3 }, { at: 15, vx: 0 }] },
  heavy3: { total: 44, hits: [strike('blast', 13, 16, reach(4, 60, 20, 70), 90)], motion: [{ at: 0, vx: 3 }, { at: 17, vx: 0 }] },
  smash: { total: 70, hits: [strike('blast', 34, 37, reach(4, 62, 20, 80), 150, { guard: 50 })], motion: stop, armour: { from: 6, to: 33, hits: 2 } },
  launch: { total: 38, hits: [strike('launch', 8, 12, reach(2, 50, 20, 92), 50)], motion: [{ at: 0, vx: 2 }, { at: 10, vx: 0 }], cancel: { from: 11, into: ['jump', 'super'] } },
  mixA: { total: 34, hits: [strike('trip', 8, 11, NEAR, 50)] },
  mixB: { total: 34, hits: [strike('heavy', 8, 11, reach(4, 60, 20, 70), 50, { pull: 40 })], motion: [{ at: 0, vx: 2.4 }, { at: 12, vx: 0 }] },
  mixC: { total: 34, hits: [strike('light', 8, 11, NEAR, 50)], motion: [{ at: 0, vx: 2.4 }, { at: 12, vx: 0 }] },
  // Holds up a hand: whoever hits it gets a launcher.
  mixD: { total: 40, hits: [], motion: stop, catch: { from: 4, to: 24, into: 'launch' } },
  sweep: { total: 28, hits: [strike('trip', 7, 10, reach(4, 50, 0, 24), 40)] },
  lunge: { total: 34, hits: [strike('heavy', 7, 13, NEAR, 60)], motion: [{ at: 0, vx: 5.8 }, { at: 14, vx: 0 }] },
  ram: { total: 44, hits: [strike('blast', 12, 18, NEAR, 90)], motion: [{ at: 0, vx: 6 }, { at: 19, vx: 0 }] },
  airLight: { total: 18, hits: [strike('light', 4, 8, AIR, 26, { lift: 2.4, stun: 20 })] },
  airLight2: { total: 18, hits: [strike('light', 4, 8, AIR, 26, { lift: 2.4, stun: 20 })] },
  airLight3: { total: 20, hits: [strike('light', 5, 9, AIR, 26, { lift: 2.4, stun: 20 })] },
  airHeavy: { total: 30, hits: [strike('spike', 8, 13, AIR, 70)] },
  airMix: { total: 30, hits: [strike('blast', 8, 12, AIR, 70)] },
  shot: { total: 30, hits: [], motion: stop, spawn: [{ at: 11, shot: 'adam:bolt', x: 26, y: 46 }], hold: { at: 10, into: 'beam' } },
  special: { total: 30, hits: [], motion: stop, spawn: [{ at: 10, shot: 'adam:trap', x: 0, y: 6, from: 'foe' }] },
  beam: { total: 80, hits: [], motion: stop, spawn: [{ at: 14, shot: 'adam:beam', x: 24, y: 46 }] },
  // A bolt, and if it lands, three blows wherever he is.
  super: {
    total: 90, follow: { from: 34, whiffTotal: 50 }, safe: { from: 0, to: 10 }, motion: stop, spawn: [{ at: 10, shot: 'adam:big', x: 20, y: 44 }],
    hits: [onTarget(40, 80), onTarget(50, 80), onTarget(60, 120, { lift: 5, push: 3 })],
  },
  final: { total: 90, hits: [strike('super', 20, 23, reach(0, 230, 0, 160), 300, { lift: 5, push: 4 })], safe: { from: 0, to: 30 }, motion: stop, float: true },
};

export const dummy: FighterSpec = {
  id: ONE, health: 1000, walk: 2, back: 1.6, jump: 6.5, gravity: 0.34, airDrift: 1.8, dash: { speed: 6.2, time: 16, back: 5, backTime: 17 },
  chargeRate: 0.6, guardRate: 0.25, armour: 1, hurt: { x: -12, y: 0, w: 24, h: 76 }, hurtAir: { x: -13, y: 6, w: 26, h: 64 }, body: 17,
  moves: table(moves),
  form: {
    speed: 1.2, power: 1.5, armour: 0.8, heal: 0.1, ghost: true,
    moves: table({
      light1: { ...moves.light1, hits: [strike('light', 4, 6, NEAR, 40)] },
      shot: { total: 40, hits: [], motion: stop, spawn: [{ at: 11, shot: 'adam:disc', x: 26, y: 46 }] },
      special: { total: 30, hits: [], motion: stop, spawn: [{ at: 10, shot: 'adam:lob', x: 20, y: 60 }] },
    }) as FighterSpec['form']['moves'],
  },
};

const shots: Record<string, Omit<ShotSpec, 'kind'>> = {
  'adam:bolt': { sort: 'bolt', w: 14, h: 12, speed: 5, life: 70, hits: 1, clash: true, hit: hit('shot', 50) },
  /** Waits under him and goes off. */
  'adam:trap': { sort: 'trap', w: 40, h: 12, speed: 0, life: 40, delay: 20, hits: 1, ground: true, clash: false, hit: hit('launch', 40), then: 'adam:blaze' },
  'adam:blaze': { sort: 'wave', w: 50, h: 60, speed: 0, life: 20, hits: 1, ground: true, clash: false, hit: hit('trip', 30) },
  'adam:beam': { sort: 'beam', w: 520, h: 22, speed: 0, life: 40, grow: 8, hits: 5, every: 7, attached: true, struggle: true, clash: false, hit: hit('beam', 24) },
  'adam:big': { sort: 'bolt', w: 20, h: 30, speed: 9, life: 26, hits: 1, clash: false, hit: hit('super', 60, { stun: 50, push: 0 }) },
  /** Flies out, turns and comes back. */
  'adam:disc': { sort: 'blade', w: 14, h: 14, speed: 5, life: 60, hits: 1, returns: 24, clash: true, hit: hit('shot', 30, { stun: 14, push: 0.5 }) },
  /** Thrown in an arc, bursts on the floor. */
  'adam:lob': { sort: 'bolt', w: 12, h: 12, speed: 3, rise: 3, gravity: 0.3, life: 90, hits: 1, clash: true, hit: hit('shot', 30), then: 'adam:burst' },
  'adam:burst': { sort: 'wave', w: 40, h: 30, speed: 0, life: 12, hits: 1, clash: false, hit: hit('shot', 30) },
};

/** Runs something with the two made-up ones in the ring. The second is the first without armour, tricks or a ghost. */
export function withDummies(run: () => void) {
  const real = { [ONE]: ROSTER[ONE], [TWO]: ROSTER[TWO] };
  const saved = Object.fromEntries(Object.keys(shots).map((k) => [k, SHOTS[k as ShotKind]]));
  ROSTER[ONE] = dummy;
  ROSTER[TWO] = { ...dummy, id: TWO, health: 900, form: { ...dummy.form, ghost: false } };
  for (const [k, s] of Object.entries(shots)) SHOTS[k as ShotKind] = { kind: k as ShotKind, ...s };
  try {
    run();
  } finally {
    Object.assign(ROSTER, real);
    for (const [k, s] of Object.entries(saved)) {
      if (s) SHOTS[k as ShotKind] = s;
      else delete SHOTS[k as ShotKind];
    }
  }
}
