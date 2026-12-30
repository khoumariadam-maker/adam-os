// Null: a cloak with nobody in it. Where a face should be there is a hole with one cursor in it, it
// hangs a little above the floor, and its hem comes apart into blocks.

import type { Cel, Pt } from './cel';
import { along, assemble, placer } from './limbs';
import { drawSegfault } from './null-form';
import { BIG, CLOTH, CLOTH_FAR, FAR_OFF, FAR_WALL, FRAME, gap, GONE, hand, NEAR_OFF, NEAR_WALL, RED, square, TURNED, wall } from './null-parts';
import type { Shade } from './palette';
import { solve, type Joints, type Pose } from './pose';

/** `tick` counts the drawings: the loose blocks drift with it, and the cursor blinks. `prop`: see null-parts.ts. */
export function drawNull(c: Cel, p: Pose, face: 1 | -1, tick = 0, form = false): void {
  if (form) return drawSegfault(c, p, face, tick);
  const j = solve(p, FRAME, face);
  if (p.prop & GONE) return away(c, j, p, tick);
  assemble(c, j, p, { arm: (near) => arm(c, j, p, near, tick), torso: () => cloak(c, j, p, tick), head: () => hood(c, j, p, tick) });
  blocks(c, j, p, tick);
}

/** Not there, or not yet: the shape of it in squares, with holes, and the cursor still blinking in the middle. */
function away(c: Cel, j: Joints, p: Pose, tick: number): void {
  for (let i = 0; i < 26; i++) {
    const [u, v] = [((i * 7) % 11) - 5, (i * 1.9) % 46];
    const slip = ((tick + i) % 3) * 2 * (i % 2 ? 1 : -1);
    const wide = v > 30 ? 1.5 : 1 + (30 - v) * 0.02;
    square(c, j.chest(u * wide * 1.7 + slip, v - 8), 1.2 + ((i * 5) % 4), i % 5 === 0 ? 'red' : i % 3 ? 'cloth' : 'clothDark');
    c.stamp('clothDeep');
  }
  cursor(c, j, p, tick, false);
  c.stamp();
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

function arm(c: Cel, j: Joints, p: Pose, near: boolean, tick: number): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const s = near ? CLOTH : CLOTH_FAR;
  const turn = along(b, d, j.face);
  const q = placer(d, turn, j.face);
  const off = !!(p.prop & (near ? NEAR_OFF : FAR_OFF));
  // A hand that has left goes where the pose says, however far that is.
  const [hx, hy] = near ? p.nh : p.fh;
  const back = off && p.prop & TURNED;
  const at = off ? placer(j.body(hx, hy), back ? Math.PI : turn * 0.35, j.face) : q;
  if (off) gap(c, d, j.body(hx, hy), tick);
  if (p.prop & (near ? NEAR_WALL : FAR_WALL)) wall(c, at, p.prop & BIG ? 1.5 : 1);
  else hand(c, at, near ? p.ns : p.fs, !!(p.prop & RED));
  c.stamp('base');
  // A sleeve that opens like a bell.
  c.bone(a, b, 5.4, 5, s.mid);
  c.poly([placer(b, turn, j.face)(-3, 4.8), q(1.4, 7.6), q(3, 3), q(2, -3), q(-1, -9.6), placer(b, turn, j.face)(-1, -5)], s.mid);
  c.shade(s, 3);
  c.poly([q(-0.4, 6), q(2.4, 3), q(1.4, -3), q(-1.6, -7)], off ? 'blood' : 'clothDeep', true);
  c.stamp(near ? 'clothDeep' : 'base');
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

/** `clip`: only where the hole is. */
export function cursor(c: Cel, j: Joints, p: Pose, tick: number, clip = true): void {
  const h = j.skull;
  const k = p.look;
  // A cursor stands upright, however the head is held.
  const box = (x0: number, y0: number, x1: number, y1: number, s: Shade) => {
    const [cx, cy] = h((x0 + x1) / 2, (y0 + y1) / 2);
    const [x, y, w, t] = [Math.round(cx - (x1 - x0) / 2), Math.round(cy - (y0 - y1) / 2), Math.round(x1 - x0), Math.round(y0 - y1)];
    c.poly([[x, y], [x + w, y], [x + w, y + t], [x, y + t]], s, clip);
  };
  const hot: Shade = p.prop & RED || k === 'shout' || k === 'grit' ? 'red' : 'white';
  if (k === 'hurt') box(3, 0, 11, -2, 'red');
  else if (k === 'out') {
    c.line(h(4.4, 3), h(9.6, -3), 'blood', clip, 2);
    c.line(h(4.4, -3), h(9.6, 3), 'blood', clip, 2);
  } else if (k === 'smile') {
    c.line(h(3.4, -1.6), h(6.6, 2), 'white', clip, 2);
    c.line(h(6.6, 2), h(10, -1.6), 'white', clip, 2);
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
