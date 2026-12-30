// Segfault: the hood has fallen away, and there was never anybody under it. A column of broken blocks that don't quite
// line up, a cracked block for a head with one great cursor in it, scraps of the cloak that keep their old places out of
// habit, and two hands with nothing between them and the rest.

import type { Cel, Pt, Stuff } from './cel';
import { along, placer, smears } from './limbs';
import { BIG, CLOTH, CLOTH_FAR, FAR_OFF, FAR_WALL, GONE, hand, NEAR_OFF, NEAR_WALL, square, TURNED, VOID, wall } from './null-parts';
import type { Shade } from './palette';
import { solve, type Frame, type Joints, type Pose } from './pose';

/** Longer than it was: nothing holds it together. */
const FRAME: Frame = { thigh: 14, shin: 14, upper: 14, fore: 13, back: 27, neck: 15, shoulder: 12, pelvis: 6, drop: 4, ankle: 2, skull: 1.3 };

const odd = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

export function drawSegfault(c: Cel, p: Pose, face: 1 | -1, tick: number): void {
  const j = solve(p, FRAME, face);
  const gone = !!(p.prop & GONE);
  smears(c, j, p, true);
  if (!gone) scraps(c, j, p, tick, false);
  if (!p.farOver) loose(c, j, p, false, tick);
  if (p.nearUnder) loose(c, j, p, true, tick);
  column(c, j, tick, gone);
  if (!gone) {
    scraps(c, j, p, tick, true);
    head(c, j, p, tick);
  }
  smears(c, j, p, false);
  if (p.farOver) loose(c, j, p, false, tick);
  if (!p.nearUnder) loose(c, j, p, true, tick);
  crumbs(c, j, p, tick);
}

/** Blocks from the tail up to the neck. Every few drawings one of them is somewhere else for a moment. */
function column(c: Cel, j: Joints, tick: number, gone: boolean): void {
  const tail: Pt = [(j.nFoot[0] + j.fFoot[0]) / 2, (j.nFoot[1] + j.fFoot[1]) / 2];
  const [hip, neck] = [j.chest(0, 3), j.chest(0, 28)];
  const N = 8;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const low = u < 0.42;
    const k = low ? u / 0.42 : (u - 0.42) / 0.58;
    const [a, b] = low ? [tail, hip] : [hip, neck];
    const wrong = (tick + i * 4) % 9 === 0;
    const wide = [2.6, 5, 7.4, 9.4, 11.4, 13.4, 14.4, 8][i];
    const high = [2.4, 3, 3.6, 3.8, 4, 4, 4, 2.4][i];
    const turn = along(a, b, j.face) - Math.PI / 2 + (odd(i) - 0.5) * 0.3;
    const slip = (odd(i + 3) - 0.5) * 6 + (wrong ? (i % 2 ? 6 : -6) : 0) + (gone ? (odd(i + tick) - 0.5) * 34 : 0);
    const q = placer([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], turn, j.face);
    // The light it stands in shows in the cracks.
    c.poly([q(slip - wide * 0.7, high + 3), q(slip + wide * 0.7, high + 3), q(slip + wide * 0.6, -high - 3), q(slip - wide * 0.6, -high - 3)], i % 3 === 1 ? 'nullPink' : 'red');
    c.stamp('base');
    c.poly([q(slip - wide, high), q(slip + wide - 2, high), q(slip + wide, high - 2.4), q(slip + wide - 1, -high), q(slip - wide + 2, -high), q(slip - wide, -high + 2)], wrong ? 'nullBrick' : 'clothDeep');
    c.shade(wrong ? { mid: 'nullBrick', light: 'nullPink', dark: 'blood', line: 'base' } : VOID, 2);
    if (i > 2) c.poly([q(slip + wide - 7, high - 2), q(slip + wide - 3, high - 2), q(slip + wide - 3, high - 5), q(slip + wide - 7, high - 5)], wrong ? 'white' : i % 2 ? 'red' : 'cloth', true);
    c.stamp('base');
  }
}

/** What is left of the cloak. Far pieces and the fallen hood behind the column, the near ones over it. */
function scraps(c: Cel, j: Joints, p: Pose, tick: number, near: boolean): void {
  const t = j.chest;
  const [wx, wy] = p.wind;
  const s = Math.sin((tick * Math.PI) / 4) * 1.6;
  const piece = (pts: readonly Pt[], stuff: Stuff) => {
    c.poly(pts, stuff.mid);
    c.shade(stuff, 3);
    c.stamp('base');
  };
  const [a, b] = [j.nFoot, j.fFoot];
  const f = j.face;
  if (!near) {
    // The hood, inside out over its back.
    piece([t(-6, 34), t(-16, 37 + s * 0.5), t(-28 - wx * 0.6, 30 + s), t(-32 - wx, 17 + wy * 0.4), t(-24 - wx * 0.5, 8 + s), t(-20, 18), t(-10, 23)], CLOTH_FAR);
    piece([t(12, 30), t(21, 26 + s), t(24, 13), t(19, 4 - s), t(17, 13), t(13, 19)], CLOTH_FAR);
    piece([[b[0] + f * 10, b[1] - 16], [b[0] + f * (15 + s), b[1] - 9], [b[0] + f * 11, b[1] + 1], [b[0] + f * 5, b[1] - 8]], CLOTH_FAR);
    return;
  }
  // The near shoulder with its sleeve torn off, and three strips of the skirt, each a little too far from the next.
  piece([t(-13, 33), t(-3, 32), t(-3, 26), t(-8, 21 + s * 0.6), t(-11, 24), t(-14, 14 - s * 0.6), t(-22 - wx * 0.4, 19), t(-20, 29)], CLOTH);
  piece([t(-20, 8), t(-12, 6), [j.nKnee[0] - f * 9, j.nKnee[1] - 1], [a[0] - f * (13 + wx * 0.8) + s, a[1] - 4 - wy * 0.5], [j.nKnee[0] - f * 19, j.nKnee[1] - 3]], CLOTH);
  piece([t(9, 3), t(17, 5), [j.fKnee[0] + f * 17, j.fKnee[1] + 1 + s], [j.fKnee[0] + f * 10, j.fKnee[1] + 9]], CLOTH);
  // The cord still hangs there, tied round nothing.
  c.line(t(-19, 8.4), t(17, 6 + s * 0.4), 'blood', false, 3);
  c.line(t(-18, 8.8), t(16, 6.6 + s * 0.4), 'red', false, 1);
  c.stamp('base');
}

/** A block with a corner knocked out. The cursor takes up most of it now. */
function head(c: Cel, j: Joints, p: Pose, tick: number): void {
  const h = j.skull;
  c.poly([h(-9, 10.6), h(4, 11.6), h(5, 8.4), h(10.6, 8), h(11.4, -7), h(6, -10), h(-6, -9.4), h(-10, -4)], 'clothDeep');
  c.shade({ mid: 'clothDeep', light: 'red', dark: 'base', line: 'base' }, 3);
  c.poly([h(-9, 10.6), h(-3, 11), h(-4, 5), h(-9.4, 4)], 'nullBrick', true);
  c.line(h(-10, 0), h(-3, 1.6), 'red', true);
  c.line(h(-3, 1.6), h(-5, -9), 'red', true);
  c.poly([h(0.4, 7.4), h(10, 6.6), h(10.4, -6), h(1, -7.6)], 'base', true);
  c.stamp('base');
  // Corners that came off and stay near.
  const s = Math.sin((tick * Math.PI) / 4);
  for (const [x, y, r, k] of [[12, 14 + s, 2.4, 'nullBrick'], [-13, 8 - s, 2, 'red'], [-8, 16 + s, 1.6, 'cloth'], [15, 9 - s, 1.4, 'red']] as const) {
    square(c, h(x, y), r, k);
    c.stamp('base');
  }
  const box = (x: number, y: number, w: number, high: number, shade: Shade) => {
    const [cx, cy] = h(x, y);
    c.poly([[Math.round(cx - w / 2), Math.round(cy - high / 2)], [Math.round(cx + w / 2), Math.round(cy - high / 2)], [Math.round(cx + w / 2), Math.round(cy + high / 2)], [Math.round(cx - w / 2), Math.round(cy + high / 2)]], shade);
  };
  const k = p.look;
  if (k === 'hurt') box(6, -1, 8, 3, 'nullPink');
  else if (k === 'out') {
    c.line(h(3, 4), h(9.4, -4), 'red', false, 2);
    c.line(h(3, -4), h(9.4, 4), 'red', false, 2);
  } else if (k === 'smile') {
    c.line(h(2, -2), h(5.6, 3), 'white', false, 2);
    c.line(h(5.6, 3), h(10, -2), 'white', false, 2);
  } else {
    box(6, 0, k === 'shout' ? 8 : 5, 12, 'red');
    box(6, 0, k === 'shout' ? 5 : 3, 9, 'white');
  }
  c.stamp();
}

/** A hand on its own: no arm, only the ring of blocks where a wrist would be. */
function loose(c: Cel, j: Joints, p: Pose, near: boolean, tick: number): void {
  const [x, y] = near ? p.nh : p.fh;
  const at = j.body(x, y);
  const sho = near ? j.nSho : j.fSho;
  const off = !!(p.prop & (near ? NEAR_OFF : FAR_OFF));
  const turn = off ? (p.prop & TURNED ? Math.PI : 0) : along(sho, at, j.face) * 0.85;
  const q = placer(at, turn, j.face);
  if (p.prop & (near ? NEAR_WALL : FAR_WALL)) wall(c, q, p.prop & BIG ? 1.5 : 1.3);
  else {
    const shape = near ? p.ns : p.fs;
    const k = shape === 'flat' ? 1.08 : 1.5;
    hand(c, (u, v) => q(u * k, v * k), shape, true);
  }
  c.stamp('base');
  for (let i = 0; i < 3; i++) {
    const a = tick * 0.785 + i * 2.1;
    square(c, q(-6.6 - Math.cos(a) * 1.6, Math.sin(a) * 8.6), 2, i ? (near ? 'cloth' : 'clothDark') : 'red');
    c.stamp('base');
  }
}

/** What falls off it all the time. */
function crumbs(c: Cel, j: Joints, p: Pose, tick: number): void {
  const [wx, wy] = p.wind;
  const from = [j.nFoot, j.chest(-9, 4), j.chest(-9, 16), j.skull(-9, 4), j.fFoot, j.chest(6, 10), j.nFoot];
  for (let i = 0; i < from.length; i++) {
    const u = ((tick + i * 3) % 8) / 8;
    const x = from[i][0] - j.face * (4 + u * (13 + wx * 1.8) + (i % 2) * 4);
    const y = from[i][1] - u * (8 + (i % 3) * 5 + wy) + (i % 2) * 3;
    c.smear('under', () => square(c, [x, y], 3.2 * (1 - u) + 0.5, i % 3 === 1 ? 'red' : i % 3 ? 'nullBrick' : 'clothLight'));
  }
}
