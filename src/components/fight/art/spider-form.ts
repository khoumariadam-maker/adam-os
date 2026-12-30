// What Pixel Spider's form, Webmaster, changes on him: a cape woven of his own thread, dark sleeves with light in the
// seams, claws of thread, and lavender in the lines of the mask. The windows round him are light: see fx-spider-aura.

import { type Cel, type Pt, type Stuff } from './cel';
import { along, hand, placer, twoBones } from './limbs';
import type { HandShape, Joints, Pose } from './pose';
import { inCell } from './spider-props';

const CAPE: Stuff = { mid: 'spiderCape', light: 'spiderCapeLight', dark: 'spiderCapeDark', line: 'base' };
const SLEEVE: Stuff = { mid: 'spiderSuit', light: 'spiderSuitLight', dark: 'maskNavy', line: 'base' };
const SLEEVE_FAR: Stuff = { mid: 'maskNavy', light: 'spiderSuit', dark: 'seamDark', line: 'base' };
const SKIN: Stuff = { mid: 'skin', light: 'skinLight', dark: 'skinDark', line: 'skinDeep' };

const lies = (p: Pose) => p.hip[1] < 24 && Math.abs(p.rot) > 60;
const STRANDS = 7;
const ROWS = 5;

/** It hangs from both shoulders and lives in the wind, not on his back: whichever way he turns, it falls down and trails after him. */
export function cape(c: Cel, j: Joints, p: Pose, tick: number): void {
  const f = j.face;
  const [a, b] = [j.chest(-8.5, 20), j.chest(4, 23)];
  const [wx, wy] = p.wind;
  const long = lies(p) ? 20 : 56;
  // Which way it hangs: down and a little back, more so the faster he goes.
  const back = 0.42 + wx * 0.17;
  const down = Math.max(-0.5, 1 - wy * 0.13 - Math.abs(wx) * 0.05);
  const d = Math.hypot(back, down);
  const [ux, uy] = [(-f * back) / d, down / d];
  const spread = lies(p) ? 13 : 25;
  const at = (i: number, r: number): Pt => {
    const u = i / (STRANDS - 1);
    const v = r / ROWS;
    const wave = Math.sin(tick * 0.63 + v * 4.2 + u * 2) * 3.4 * v;
    const [ox, oy] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const side = (u - 0.62) * 2 * spread * v ** 0.8 + wave;
    // Every second strand hangs lower: the hem is a row of points.
    const l = long * v * (r === ROWS && i % 2 ? 1.02 : r === ROWS ? 0.84 : 0.9);
    return inCell([ox + ux * l + f * side * Math.abs(uy), oy + uy * l + side * ux * -0.8]);
  };
  const hem = Array.from({ length: STRANDS }, (_, i) => at(i, ROWS));
  c.poly([a, at(0, 2), at(0, 4), ...hem, at(STRANDS - 1, 4), at(STRANDS - 1, 2), b], 'spiderCape');
  c.shade(CAPE, 4, 2);
  // Woven: strands down it, and rows that sag between them.
  for (let i = 0; i < STRANDS; i++) for (let r = 0; r < ROWS; r++) c.line(at(i, r), at(i, r + 1), i % 3 === 0 ? 'lavender' : 'spiderCapeLight', true);
  for (let r = 1; r < ROWS; r++) for (let i = 0; i < STRANDS - 1; i++) {
    const [p0, p1] = [at(i, r), at(i + 1, r)];
    const sag: Pt = [(p0[0] + p1[0]) / 2 + ux * 2.4, (p0[1] + p1[1]) / 2 + uy * 2.4];
    // A light runs down it, row after row.
    const s = (tick + 20 - r) % 5 === 0 ? 'white' : 'spiderCapeLight';
    c.line(p0, sag, s, true);
    c.line(sag, p1, s, true);
  }
  c.stamp('base');
  // Upside down or flat on the floor the hem is folded away under him, and so are its points.
  if (lies(p) || Math.abs(p.lean + p.rot) > 78) return;
  for (let i = 1; i < STRANDS; i += 2) c.dot([hem[i][0] - 1, hem[i][1] - 1], 'spiderGlow', false, 3, 3);
  c.stamp('base');
}

export function sleeve(c: Cel, j: Joints, p: Pose, near: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const turn = along(b, d, j.face);
  twoBones(c, a, b, d, [5.6, 5, 4.4], near ? SLEEVE : SLEEVE_FAR);
  c.line(a, b, near ? 'lavender' : 'cobaltPale', true, near ? 2 : 1);
  c.line(b, d, near ? 'spiderGlow' : 'cobaltPale', true, near ? 2 : 1);
  const q = placer(d, turn, j.face);
  // Thread, wound round the wrist three times.
  for (const x of [-4, -1, 2]) c.poly([q(x, 7), q(x + 1.8, 7), q(x + 1.8, -7), q(x, -7)], near ? 'lavender' : 'cobaltPale', true);
  c.stamp('base');
  const shape: HandShape = near ? p.ns : p.fs;
  hand(c, q(4.2, 0), turn, j.face, shape, SKIN, 1.08);
  c.stamp('base');
  claws(c, q, shape, near);
}

/** Four hooks of thread that stand on his knuckles. A fist points them forward, an open hand spreads them. */
function claws(c: Cel, q: (x: number, y: number) => Pt, shape: HandShape, near: boolean): void {
  if (shape === 'grip') return;
  const wide = shape === 'open' ? 1.9 : 1.1;
  for (const y of [4.4, 1.2, -2.2]) {
    const root = q(8, y);
    const tip = q(19, y * wide - 2.6);
    c.poly([q(7.4, y + 1.5), q(14, y * (wide + 1) * 0.5 + 1.4), tip, q(13, y * (wide + 1) * 0.5 - 1.2), q(7.4, y - 1.2)], near ? 'spiderGlow' : 'lavender');
    c.line(root, tip, near ? 'white' : 'spiderGlow', true);
    c.stamp('base');
  }
}

/** Light in the seams of the jacket, and a small arrow on the chest. */
export function seams(c: Cel, j: Joints): void {
  const t = j.chest;
  c.line(t(6.2, 13), t(6.4, -4), 'lavender', true, 2);
  c.line(t(-9, 14), t(-4, 7), 'lavender', true);
  c.line(t(-4, 7), t(-5.4, -2), 'lavender', true);
  c.poly([t(-3, 16), t(-3, 7.4), t(-1, 9.4), t(0.6, 6), t(2, 6.8), t(0.6, 10), t(3.2, 10.4)], 'spidey', true);
}
