// What Adam's form, Root, changes on him: the jacket is torn open into a rig of glowing traces, the goggles are down,
// both arms end in gauntlets, and a ring of copper coils turns behind his shoulders. Hair and face stay his.

import { CELL_H, CELL_W, FOOT_Y, type Cel, type Pt, type Stuff } from './cel';
import { along, hand, placer } from './limbs';
import type { HandShape, Joints, Pose } from './pose';

const COPPER: Stuff = { mid: 'adamCopper', light: 'adamCopperLight', dark: 'adamCopperDark', line: 'base' };
const PLATE: Stuff = { mid: 'glove', light: 'adamRigLight', dark: 'gloveDark', line: 'base' };
const RIG: Stuff = { mid: 'adamRig', light: 'glove', dark: 'base', line: 'base' };
const FLAP: Stuff = { mid: 'jacket', light: 'jacketLight', dark: 'jacketDark', line: 'jacketDeep' };
const FLAP_FAR: Stuff = { mid: 'jacketDark', light: 'jacket', dark: 'jacketDeep', line: 'base' };

const COUNT = 8;
const HOOP = (Math.PI * 2) / COUNT;

/** Flat on his back there is no room for any of it. */
const lies = (p: Pose) => p.hip[1] < 18 && Math.abs(p.rot) > 60;

/** A stator without its motor: eight wound poles on a ring, seen from the side and a little from the front. It hangs behind
 * him and lags when he leans. */
export function coils(c: Cel, j: Joints, p: Pose, tick: number): void {
  const at = (a: number, r = 1): Pt => j.chest(-9 - p.wind[0] * 0.5 + Math.cos(a) * 25 * r, 20 + p.wind[1] * 0.4 + Math.sin(a) * 35 * r);
  const fits = ([x, y]: Pt) => x > 7 && x < CELL_W - 8 && y > 7 && y < Math.min(CELL_H - 8, FOOT_Y - 3);
  const turn = tick * 0.07;
  const spots = Array.from({ length: COUNT }, (_, i) => turn + i * HOOP).filter((a) => fits(at(a, 1.2)) && fits(at(a, 0.8)));
  // The rail they sit on, with current running round it.
  spots.forEach((a, i) => {
    for (let k = 0; k < 4; k++) {
      const [u, v] = [at(a + (k / 4 - 0.5) * HOOP, 0.86), at(a + ((k + 1) / 4 - 0.5) * HOOP, 0.86)];
      if (fits(u) && fits(v)) c.line(u, v, (i * 4 + k + tick) % 6 < 2 ? 'adamPale' : 'chipDim', false, 2);
    }
  });
  c.stamp();
  for (const a of spots) {
    // Straight out from the middle: the shoe of the pole, then the copper round its neck.
    const wide = 5.2 / 30;
    c.poly([at(a - wide * 1.1, 1.17), at(a, 1.22), at(a + wide * 1.1, 1.17), at(a + wide, 1.07), at(a - wide, 1.07)], 'gloveLight');
    c.shade(PLATE, 1);
    c.stamp('base');
    c.poly([at(a - wide * 0.8, 1.08), at(a + wide * 0.8, 1.08), at(a + wide, 0.82), at(a - wide, 0.82)], 'adamCopper');
    c.shade(COPPER, 2);
    for (const r of [0.88, 0.97, 1.05]) c.line(at(a - wide, r), at(a + wide, r), 'adamCopperDark');
    c.stamp('base');
    c.dot(at(a, 1.14), 'green', false, 2, 2);
    c.stamp();
  }
}

/** Over the sleeve: a sheath to the elbow with a coil round it, then a hand of plates with the chip lit. */
export function gauntlet(c: Cel, elbow: Pt, wrist: Pt, face: 1 | -1, shape: HandShape, near: boolean, tick: number): void {
  const turn = along(elbow, wrist, face);
  const q = placer(wrist, turn, face);
  c.poly([q(-11, 5.4), q(-8, 7.4), q(0, 7), q(2, 6), q(2, -6), q(0, -7), q(-8, -6), q(-11, -4.6)], near ? 'glove' : 'gloveDark');
  c.shade(near ? PLATE : { ...PLATE, mid: 'gloveDark', light: 'gloveLight' }, 2);
  for (const x of [-8, -5.4]) c.line(q(x, 7.4), q(x - 0.6, -7), 'adamCopperLight');
  c.line(q(-2.6, 7), q(-2.6, -7), 'green');
  c.line(q(-1.6, 7), q(-1.6, -7), near ? 'green' : 'chipDim');
  c.stamp('base');
  hand(c, q(5.4, 0), turn, face, shape, { mid: 'glove', light: 'adamRigLight', dark: 'gloveDark', line: 'base' }, near ? 1.45 : 1.35);
  const h = placer(q(4.8, 0.6), turn, face);
  c.poly([h(-3.8, 3.8), h(3, 3.8), h(3, -2.8), h(-3.8, -2.8)], 'chipDim', true);
  c.poly([h(-2.9, 2.9), h(2.1, 2.9), h(2.1, -1.9), h(-2.9, -1.9)], tick % 4 < 2 ? 'green' : 'adamPale', true);
  c.dot(h(-1.6, 1.6), 'white', true, 2, 2);
  c.stamp('base');
}

/** The jacket stands open; what was a print on it is a harness now, and it is live. */
export function rig(c: Cel, j: Joints, p: Pose): void {
  const t = j.chest;
  const [wx, wy] = lies(p) ? [-5, 2] : [3 + p.wind[0] * 0.9, 1 + p.wind[1] * 0.6];
  // The half of the jacket behind him, torn at the hem.
  c.poly([t(3, 23), t(9.6, 20), t(12.4 - wx * 0.2, 9), t(14.6 - wx * 0.4, -1 + wy), t(11, 0.6 + wy), t(10.6, -5 + wy), t(6, 1), t(4, 10)], 'jacketDark');
  c.shade(FLAP_FAR, 3);
  c.stamp('base');
  c.poly([t(-9.6, 20.5), t(-5.5, 23.4), t(5.5, 23.6), t(8.6, 20.5), t(8.2, 13), t(7, 4), t(7.4, -2), t(0, -3), t(-7.6, -2), t(-7.6, 5), t(-9.4, 13)], 'adamRig');
  c.shade(RIG, 3);
  // The harness: a processor over the heart, and traces with corners out of it to every limb.
  const run = (pts: Array<readonly [number, number]>, col: 'green' | 'adamPale') => {
    for (let i = 1; i < pts.length; i++) c.line(t(...pts[i - 1]), t(...pts[i]), col);
  };
  run([[2, 18], [-2, 21], [-7, 21]], 'green');
  run([[4.6, 18], [7, 21]], 'green');
  run([[1, 11], [-2, 8], [-2, -2]], 'green');
  run([[3.4, 11], [3.4, 5], [5.4, 3], [5.4, -3]], 'adamPale');
  run([[5.4, 13], [8, 13]], 'green');
  c.poly([t(-0.4, 18.4), t(6, 18.4), t(6, 11), t(-0.4, 11)], 'greenDark', true);
  c.poly([t(0.8, 17.2), t(4.8, 17.2), t(4.8, 12.2), t(0.8, 12.2)], 'green', true);
  c.poly([t(1.8, 16.2), t(3.8, 16.2), t(3.8, 13.4), t(1.8, 13.4)], 'white', true);
  c.poly([t(-12, 0.6), t(12, 0.6), t(12, -2.2), t(-12, -2.2)], 'gloveLight', true);
  c.stamp('base');
  // The half on this side is blown back off his shoulder.
  c.poly([
    t(-3, 23.6), t(-9.4, 21), t(-11 - wx * 0.6, 12), t(-13 - wx * 1.2, 4 + wy * 0.6), t(-16 - wx * 1.7, -5 + wy), t(-11 - wx * 1.2, -2.6 + wy), t(-10.4 - wx, -8 + wy), t(-6 - wx * 0.4, 0), t(-4.6, 9), t(-2.4, 16),
  ], 'jacket');
  c.shade(FLAP, 3);
  c.line(t(-3.4, 22), t(-4.8, 11), 'green');
  c.line(t(-4.8, 11), t(-8 - wx * 0.6, 0), 'green');
  c.line(t(-8, 17), t(-11.6 - wx * 0.8, 5 + wy * 0.4), 'trace');
  c.stamp('jacketDeep');
  c.poly([t(-6.4, 20.6), t(-8.4, 27), t(-4.4, 27.6), t(0.6, 23), t(0, 20.4)], 'jacketLight');
  c.shade({ mid: 'jacketLight', dark: 'jacket', line: 'jacketDeep' }, 2);
  c.stamp('jacketDeep');
}

/** The goggles, down where they belong: two wide lenses with light behind them. How he feels shows in their upper edge. */
export function lenses(c: Cel, j: Joints, p: Pose): void {
  const h = j.skull;
  c.line(h(-13, 0.6), h(0, -2.4), 'strap', false, 3);
  c.stamp('hairDeep');
  const out = p.look === 'out' || p.look === 'hurt';
  for (const [x, rx] of [[12, 3], [4.6, 5]]) {
    c.oval(...h(x, -3), rx + 1.4, 5.6, 'gloveLight', j.skullTurn);
    c.shade({ mid: 'gloveLight', light: 'slate', dark: 'glove', line: 'base' }, 2);
    c.oval(...h(x, -3), rx, 4, out ? 'lensDark' : 'green', j.skullTurn);
    if (out) c.line(h(x - rx + 1, -1), h(x + rx - 1, -5), 'green');
    else {
      c.line(h(x - rx + 1.4, -1), h(x + rx * 0.3, -1), 'white', true, 2);
      c.line(h(x - rx * 0.4, -5.6), h(x + rx, -4.4), 'lensDark');
      if (p.look !== 'smile' && p.look !== 'calm') c.poly([h(x - rx - 2, 3), h(x + rx + 2, 3), h(x + rx + 2, x > 9 ? 0.6 : -0.9), h(x - rx - 2, x > 9 ? -0.6 : 1.2)], 'glove', true);
    }
    c.stamp('base');
  }
}
