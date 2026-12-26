// Null: a cloak with nobody in it. Where a face should be there is a hole with one cursor in it, it
// hangs a little above the floor, and its hem comes apart into blocks.

import type { Cel, Pt, Stuff } from './cel';
import { along, assemble, placer } from './limbs';
import type { Shade } from './palette';
import { solve, type Frame, type Joints, type Pose } from './pose';

// The "legs" only carry the tail of the cloak: their ends say where it streams to.
const FRAME: Frame = { thigh: 12, shin: 12, upper: 12, fore: 11, back: 22, neck: 11, shoulder: 9, pelvis: 5, drop: 4, ankle: 2, skull: 1.08 };

const CLOTH: Stuff = { mid: 'cloth', light: 'clothLight', dark: 'clothDark', line: 'clothDeep' };
const CLOTH_FAR: Stuff = { mid: 'clothDark', light: 'cloth', dark: 'clothDeep', line: 'base' };
const HAND: Stuff = { mid: 'clothDeep', light: 'cloth', dark: 'base', line: 'base' };

/** `tick` counts the drawings: the loose blocks drift with it, and the cursor blinks. `prop` 1: everything about it is red; 2: the near hand is a big fist of blocks. */
export function drawNull(c: Cel, p: Pose, face: 1 | -1, tick = 0): void {
  const j = solve(p, FRAME, face);
  assemble(c, j, p, { arm: (near) => arm(c, j, p, near), torso: () => cloak(c, j, p, tick), head: () => hood(c, j, p, tick) });
  blocks(c, j, p, tick);
}

/** A loose square with its own dark rim; behind him. */
function square(c: Cel, at: Pt, r: number, colour: Shade): void {
  const [x, y] = [Math.round(at[0] - r), Math.round(at[1] - r)];
  const s = Math.max(1, Math.round(r * 2));
  if (s > 2) c.poly([[x - 1, y - 1], [x + s + 1, y - 1], [x + s + 1, y + s + 1], [x - 1, y + s + 1]], 'base');
  c.poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], colour);
}

function cloak(c: Cel, j: Joints, p: Pose, tick: number): void {
  const t = j.chest;
  const [a, b] = [j.nFoot, j.fFoot];
  const [ka, kb] = [j.nKnee, j.fKnee];
  const [wx, wy] = p.wind;
  const f = j.face;
  const sway = Math.sin((tick * Math.PI) / 4) * 1.2;
  // Inside of the back half first, so the hem has depth.
  c.poly([t(-6, 4), t(7, 4), [kb[0] + f * 4, kb[1]], [b[0] + f * 5, b[1] - 3], [(a[0] + b[0]) / 2, b[1] - 6], [a[0] - f * 3, a[1] - 4], [ka[0] - f * 5, ka[1]]], 'clothDeep');
  c.stamp('base');
  // Shoulders, a narrow waist, and a skirt in three long teeth.
  const m: Pt = [(a[0] + b[0]) / 2 + sway, (a[1] + b[1]) / 2 + 1];
  c.poly([
    t(-9.6, 19), t(-5, 23), t(5, 23), t(9.6, 19.4), t(8.6, 11), t(7.4, 3), [kb[0] + f * 6.4, kb[1] + 1], [b[0] + f * 8 + sway * 0.6, b[1] + 1], [(b[0] * 2 + a[0]) / 3 + f * 2, (b[1] + kb[1]) / 2 + 4],
    [m[0], m[1]], [(b[0] + a[0] * 2) / 3 - f, (a[1] + ka[1]) / 2 + 4], [a[0] - f * (7 + wx * 0.6) + sway, a[1] + 1 - wy * 0.5], [ka[0] - f * (6.6 + wx * 0.3), ka[1]], t(-7.6, 4), t(-9.4, 11),
  ], 'cloth');
  c.shade(CLOTH, 4);
  // Folds, and the red cord that holds it shut.
  c.line(t(2, 3), [m[0] + f * 3, m[1] - 5], 'clothDark');
  c.line(t(-3, 3), [m[0] - f * 5, m[1] - 8], 'clothDark');
  c.line(t(5, 21), t(3.4, 5), 'clothDark', true, 2);
  c.poly([t(-12, 5.4), t(12, 5.4), t(12, 2.4), t(-12, 2.4)], 'blood', true);
  c.poly([t(2, 6.4), t(6, 6.4), t(6, 1.4), t(2, 1.4)], 'red', true);
  c.stamp('clothDeep');
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const s = near ? CLOTH : CLOTH_FAR;
  const turn = along(b, d, j.face);
  const q = placer(d, turn, j.face);
  if (p.prop === 2 && near) fist(c, q);
  else hand(c, q, (near ? p.ns : p.fs) !== 'fist', p.prop === 1);
  c.stamp('base');
  // A sleeve that opens like a bell.
  c.bone(a, b, 5.4, 5, s.mid);
  c.poly([placer(b, turn, j.face)(-3, 4.8), q(1.4, 7.6), q(3, 3), q(2, -3), q(-1, -9.6), placer(b, turn, j.face)(-1, -5)], s.mid);
  c.shade(s, 3);
  c.poly([q(-0.4, 6), q(2.4, 3), q(1.4, -3), q(-1.6, -7)], 'clothDeep', true);
  c.stamp(near ? 'clothDeep' : 'base');
}

/** For the heavy blows his hand comes apart into blocks and grows. */
function fist(c: Cel, q: (x: number, y: number) => Pt): void {
  for (const [x, y, r] of [[1, 9, 3], [3, -11, 3.4], [23, 11, 3], [26, -9, 2.4]]) c.poly([q(x - r, y + r), q(x + r, y + r), q(x + r, y - r), q(x - r, y - r)], 'clothDeep');
  c.poly([q(3, 11), q(22, 11), q(22, -11), q(3, -11)], 'clothDeep');
  c.shade(HAND, 3);
  for (const [x, y] of [[16.6, 7], [16.6, 0.4], [16.6, -6.2]]) c.poly([q(x, y + 2.4), q(x + 6, y + 2.4), q(x + 6, y - 1.6), q(x, y - 1.6)], 'red', true);
  c.poly([q(6, 7), q(12, 7), q(12, 1), q(6, 1)], 'cloth', true);
  c.poly([q(6, -3), q(9, -3), q(9, -6), q(6, -6)], 'clothDark', true);
}

/** Blocky fingers, dark, with red tips: made of the same squares it is falling into. */
function hand(c: Cel, q: (x: number, y: number) => Pt, open: boolean, red: boolean): void {
  if (open) {
    for (const [x, y] of [[9, 5.4], [11, 1.4], [10, -3]]) {
      c.poly([q(3, y * 0.7 + 1.6), q(x, y + 1.6), q(x, y - 1.6), q(3, y * 0.7 - 1.6)], 'clothDeep');
      c.poly([q(x, y + 1.6), q(x + 3, y + 1.6), q(x + 3, y - 1.6), q(x, y - 1.6)], 'red');
    }
    c.poly([q(0, 4), q(7, 5), q(7, -4.4), q(0, -4)], 'clothDeep');
    c.shade(HAND, 2);
  } else {
    c.poly([q(0, 5), q(9.6, 5.4), q(9.6, -4.6), q(0, -5)], 'clothDeep');
    c.shade(HAND, 2);
    for (const y of [2.6, -0.6, -3.6]) c.poly([q(7, y + 1.6), q(10, y + 1.6), q(10, y), q(7, y)], red ? 'red' : 'blood', true);
  }
}

function hood(c: Cel, j: Joints, p: Pose, tick: number): void {
  const h = j.skull;
  const [bx, by] = p.wind;
  c.poly([
    h(-5, -11.4), h(-11, -7), h(-13.6, 0), h(-13, 7), h(-15 - bx * 0.7, 12 + by * 0.5), h(-9, 13.6), h(-2, 16), h(6, 15.4), h(12, 11.6), h(14.4, 5.6), h(14, -2), h(11, -9), h(5, -12.4),
  ], 'cloth');
  c.shade(CLOTH, 4);
  c.line(h(-8, 10), h(-10, 1), 'clothDark');
  c.line(h(-4, 13.4), h(-6, 9), 'clothDark');
  // The hole, with a lit rim.
  c.oval(...h(4.4, -0.6), 9.6, 10.8, 'clothLight', j.skullTurn, true);
  c.oval(...h(5, -1), 8.6, 9.8, 'clothDeep', j.skullTurn, true);
  c.oval(...h(5.6, -0.6), 7.6, 8.9, 'hole', j.skullTurn, true);
  cursor(c, j, p, tick);
  c.stamp('clothDeep');
}

function cursor(c: Cel, j: Joints, p: Pose, tick: number): void {
  const h = j.skull;
  const k = p.look;
  // A cursor stands upright, however the head is held.
  const box = (x0: number, y0: number, x1: number, y1: number, s: Shade) => {
    const [cx, cy] = h((x0 + x1) / 2, (y0 + y1) / 2);
    const [x, y, w, t] = [Math.round(cx - (x1 - x0) / 2), Math.round(cy - (y0 - y1) / 2), Math.round(x1 - x0), Math.round(y0 - y1)];
    c.poly([[x, y], [x + w, y], [x + w, y + t], [x, y + t]], s, true);
  };
  const hot: Shade = p.prop === 1 || k === 'shout' || k === 'grit' ? 'red' : 'white';
  if (k === 'hurt') box(3, 0, 11, -2, 'red');
  else if (k === 'out') {
    c.line(h(4.4, 3), h(9.6, -3), 'blood', true, 2);
    c.line(h(4.4, -3), h(9.6, 3), 'blood', true, 2);
  } else if (k === 'smile') {
    c.line(h(3.4, -1.6), h(6.6, 2), 'white', true, 2);
    c.line(h(6.6, 2), h(10, -1.6), 'white', true, 2);
  } else if (k === 'focus') box(5, 3, 8.6, -4.4, 'white');
  else if (k === 'calm' && tick % 8 >= 5) box(4.6, -3.4, 9.6, -5, 'clothDark');
  else if (k === 'shout') box(4.4, 5.4, 9.4, -6, hot);
  else box(5, 4, 8.6, -4.6, hot);
}

function blocks(c: Cel, j: Joints, p: Pose, tick: number): void {
  const [wx, wy] = p.wind;
  // Each one leaves the back of the cloak, drifts away and shrinks to nothing; eight drawings long.
  const from = [j.nFoot, j.nKnee, j.chest(-9, 12), j.skull(-12, 8), j.nFoot, j.fFoot];
  const far = j.face * -1;
  for (let i = 0; i < from.length; i++) {
    const u = ((tick + i * 3) % 8) / 8;
    const r = 2.6 * (1 - u) + 0.4;
    const x = from[i][0] + far * (3 + u * (9 + wx * 1.6) + (i % 2) * 3);
    const y = from[i][1] - u * (5 + (i % 3) * 3 + wy) - (i % 2) * 2;
    c.smear('under', () => square(c, [x, y], r, i % 3 === 1 ? 'red' : u > 0.5 ? 'cloth' : 'clothLight'));
  }
}
