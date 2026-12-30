// What Watchdog is bolted together from, in both of its shapes: the stuffs, the hands it can wear, legs, thrusters.

import { FOOT_Y, type Cel, type Pt, type Stuff } from './cel';
import { along, placer } from './limbs';
import type { Shade } from './palette';
import type { Frame, HandShape, Joints } from './pose';

export const FRAME: Frame = { thigh: 10.5, shin: 10.5, upper: 13.5, fore: 13, back: 28, neck: 6, shoulder: 18, pelvis: 9, drop: 5, ankle: 6.5, skull: 1 };
/** Off the leash the joints stand further out. */
export const WILD: Frame = { ...FRAME, thigh: 11, shin: 11.5, upper: 14.5, fore: 15, shoulder: 21, neck: 9, drop: 4 };

export const PLATE: Stuff = { mid: 'metal', light: 'metalLight', dark: 'metalDark', line: 'base' };
export const PLATE_FAR: Stuff = { mid: 'metalFar', light: 'metal', dark: 'metalDeep', line: 'base' };
export const HULL: Stuff = { mid: 'hull', light: 'metal', dark: 'metalDeep', line: 'base' };
export const DARK: Stuff = { mid: 'joint', light: 'jointLight', dark: 'panel', line: 'base' };
export const HAZARD: Stuff = { mid: 'warn', light: 'warnLight', dark: 'warnDark', line: 'base' };
export const HAZARD_FAR: Stuff = { mid: 'warnDark', light: 'warn', dark: 'hairDeep', line: 'base' };
/** The same plates with the fire behind them: the edges that look down are red hot. */
export const SEARED: Stuff = { mid: 'metal', light: 'metalLight', dark: 'watchdogEmber', line: 'base' };
export const SEARED_FAR: Stuff = { mid: 'metalFar', light: 'metalLight', dark: 'watchdogScorch', line: 'base' };
export const HOT: Stuff = { mid: 'hot', light: 'yellow', dark: 'red', line: 'base' };

/** What the poses put into `prop` besides the number on the display: add these to it. */
export const JAW = 100;
/** A piston pushes the near fist, the far fist or the near foot out of its housing. */
export const NEAR = 200;
export const FAR = 400;
export const LEG = 800;
/** Thrusters under the feet and on the back. */
export const JETS = 1600;
/** The chest is open. */
export const OPEN = 3200;
export interface Gear { n: number; jaw: boolean; near: boolean; far: boolean; leg: boolean; jets: boolean; open: boolean }
export function gear(prop: number): Gear {
  const p = Math.max(0, prop);
  const f = Math.floor(p / 100);
  return { n: p % 100, jaw: !!(f & 1), near: !!(f & 2), far: !!(f & 4), leg: !!(f & 8), jets: !!(f & 16), open: !!(f & 32) };
}

/** How far a piston goes. */
export const STROKE = 14;

type Q = (x: number, y: number) => Pt;

/** The bare rod of a piston, from the housing to what sits on it. */
export function rod(c: Cel, q: Q, from: number, to: number, hot: boolean): void {
  c.poly([q(from, 3.4), q(to, 3.4), q(to, -3.4), q(from, -3.4)], hot ? 'hot' : 'metalLight');
  c.shade(hot ? HOT : { mid: 'metalLight', light: 'white', dark: 'metalDark', line: 'base' }, 2);
  c.stamp('base');
}

/** One half of a jaw with teeth, turned `deg` round its hinge at (0, 0). `up`: the upper one. */
function jawHalf(c: Cel, q: Q, deg: number, up: 1 | -1, s: Stuff): void {
  const a = (deg * Math.PI) / 180;
  const r: Q = (x, y) => q(x * Math.cos(a) - y * Math.sin(a), (x * Math.sin(a) + y * Math.cos(a)) * up);
  for (const x of [7.6, 11.4, 15.2]) c.poly([r(x - 1.9, 2), r(x + 1.9, 2), r(x, -2.4)], 'white');
  c.poly([r(-3, 2), r(-2, 7), r(4, 9.6), r(12, 8.6), r(18.4, 4), r(19, -0.6), r(16.4, 1.4), r(4, 1.8), r(2, -1), r(-2, -1.4)], s.mid);
  c.shade(s, 2);
  c.stamp('base');
}
/** The clamp Watchdog fetches with. */
export function clamp(c: Cel, q: Q, open: boolean, s: Stuff): void {
  jawHalf(c, q, open ? 30 : 4, -1, s);
  jawHalf(c, q, open ? 30 : 4, 1, s);
  c.oval(...q(0.6, 0), 3.4, 3.4, 'joint');
  c.dot(q(0.4, 0.6), 'metalLight', true, 2, 2);
  c.stamp('base');
}

/** Fist: a square block. Open: a palm with three finger plates. Grip and point: the clamp, shut and open. Flat: nothing
 * there but the drum its chain comes off. */
export function handOf(c: Cel, d: Pt, turn: number, face: 1 | -1, shape: HandShape, s: Stuff, band: Stuff, hot: boolean): void {
  const f = placer(d, turn, face);
  if (shape === 'grip' || shape === 'point') return clamp(c, (x, y) => f(x + 4, y), shape === 'point', band);
  if (shape === 'flat') {
    c.poly([f(-1, 6), f(4.6, 5), f(4.6, -5), f(-1, -6)], 'joint');
    c.shade(DARK, 2);
    for (const y of [2.6, -0.4, -3.4]) c.line(f(0, y), f(4.6, y), 'metalLight');
    c.stamp('base');
    return;
  }
  if (shape === 'open') {
    for (const y of [5.6, 0.4, -4.8]) {
      c.poly([f(8, y + 2), f(15.6, y + 1.4), f(15.6, y - 1.6), f(8, y - 2)], s.mid);
      c.shade(s, 1);
      c.stamp('base');
    }
    c.poly([f(1, 8), f(9.6, 8), f(9.6, -8), f(1, -8)], s.mid);
    c.shade(s, 3);
    c.poly([f(3.6, 3), f(7, 3), f(7, -3), f(3.6, -3)], hot ? 'yellow' : 'joint', true);
    c.stamp('base');
    return;
  }
  c.poly([f(0.6, 8), f(2.6, 9.6), f(12.4, 9.4), f(14.6, 7), f(14.6, -7), f(12.4, -9), f(2.6, -9), f(0.6, -7.4)], s.mid);
  c.shade(s, 3);
  for (const y of [4.2, 0, -4.2]) c.line(f(9, y), f(15, y), hot ? 'hot' : s.dark);
  c.line(f(8.6, 9), f(8.6, -8.6), hot ? 'hot' : s.dark);
  c.stamp('base');
}

/** Leg: two rods, a shin guard, and a foot like a brick. `out`: the foot has been shot out on its piston. */
export function legOf(c: Cel, j: Joints, near: boolean, s: Stuff, out: boolean, hot: boolean): void {
  const [hip, knee, ankle, toe] = near ? [j.nHip, j.nKnee, j.nFoot, j.nToe] : [j.fHip, j.fKnee, j.fFoot, j.fToe];
  const shin = along(ankle, knee, j.face);
  const q = placer(ankle, shin, j.face);
  const foot = out ? q(-STROKE, 0) : ankle;
  c.bone(hip, knee, 5.4, 5, 'joint');
  c.bone(knee, ankle, 5, 4.6, 'joint');
  c.shade(DARK, 2);
  c.stamp('base');
  if (out) rod(c, q, -STROKE, 2, hot);
  c.poly([q(3, 6), q(11, 7), q(14, 4.6), q(14, -4.6), q(11, -6.4), q(3, -6)], s.mid);
  c.shade(s, 3);
  if (hot) c.poly([q(6.4, 8), q(8, 8), q(8, -8), q(6.4, -8)], 'yellow', true);
  c.stamp('base');
  if (hot) {
    // The knee plate has come off its bolts.
    c.poly([q(14, 6.6), q(19, 6), q(20, 1), q(18.6, -4), q(14.4, -4.6)], s.mid);
    c.shade(s, 2);
    c.stamp('base');
  }
  const k = placer(foot, toe, j.face);
  const h = -FRAME.ankle;
  c.poly([k(-7.6, 1), k(-6, 3.6), k(5, 3.6), k(12.4, 0), k(13.4, h + 1), k(13.4, h), k(-8, h)], s.mid);
  c.shade(s, 2);
  c.poly([k(-9, h + 2), k(15, h + 2), k(15, h - 1), k(-9, h - 1)], hot ? 'watchdogEmber' : near ? 'joint' : 'panel', true);
  c.stamp('base');
}

/** Square light out of a nozzle at `at`, along `turn` (radians, 0 is forward). Behind everything. */
export function jet(c: Cel, at: Pt, turn: number, face: 1 | -1, len: number, tick: number): void {
  const q = placer(at, turn, face);
  const w = tick % 2;
  c.smear('under', () => {
    c.poly([q(0, 4.6), q(len * 0.5, 5), q(len - w * 3, 1.4), q(len - w * 3, -1.4), q(len * 0.5, -5), q(0, -4.6)], 'warn');
    c.poly([q(0, 3), q(len * 0.45, 3.2), q(len * 0.7 - w * 2, 0.6), q(len * 0.7 - w * 2, -0.6), q(len * 0.45, -3.2), q(0, -3)], 'white');
    for (const [x, y] of [[len + 1, -3], [len + 5 - w * 3, 2]]) c.poly([q(x, y + 1.4), q(x + 2.8, y + 1.4), q(x + 2.8, y - 1.4), q(x, y - 1.4)], 'yellow');
  });
}
export function jets(c: Cel, j: Joints, tick: number): void {
  for (const [foot, toe] of [[j.nFoot, j.nToe], [j.fFoot, j.fToe]] as const) {
    // A foot that stands doesn't burn.
    if (foot[1] > FOOT_Y - 13) continue;
    const k = placer(foot, toe, j.face);
    jet(c, k(1, -FRAME.ankle), toe + Math.PI / 2, j.face, 15, tick);
  }
}
/** The colour of the light in its face. */
export const eyeOf = (look: string): Shade => (look === 'hurt' || look === 'shout' || look === 'grit' ? 'red' : look === 'out' ? 'metalDark' : look === 'smile' ? 'green' : 'yellow');
