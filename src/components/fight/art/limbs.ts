// Pieces that more than one fighter is made of: sleeves, hands, trouser legs, shoes, smears.

import type { Cel, Pt, Stuff } from './cel';
import type { Shade } from './palette';
import type { HandShape, Joints, Pose, Smear } from './pose';

const RAD = Math.PI / 180;

/** Turns points drawn round (0, 0), x forward and y up, by the angle of a limb. */
export function placer(at: Pt, turn: number, face: 1 | -1) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return (x: number, y: number): Pt => [at[0] + x * face * c + y * s, at[1] + x * face * s - y * c];
}
/** The angle of a limb from a to b, so that "forward" runs along it. */
export const along = (a: Pt, b: Pt, face: 1 | -1) => (face === 1 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : -Math.atan2(b[1] - a[1], a[0] - b[0]));

export function twoBones(c: Cel, a: Pt, b: Pt, d: Pt, r: readonly [number, number, number], s: Stuff, dark = 3): void {
  c.bone(a, b, r[0], r[1], s.mid);
  c.bone(b, d, r[1], r[2], s.mid);
  c.shade(s, dark);
}

/** A big readable hand. `turn` is the way the forearm points. */
export function hand(c: Cel, at: Pt, turn: number, face: 1 | -1, shape: HandShape, s: Stuff, size = 1): void {
  const p = placer(at, turn, face);
  const q = (x: number, y: number) => p(x * size, y * size);
  const r = face * turn;
  if (shape === 'fist' || shape === 'grip') {
    c.poly([q(-3, 3.6), q(1.5, 4.6), q(4.8, 3.4), q(5.4, -1), q(4.2, -4.2), q(-1.4, -4.6), q(-3.4, -2.6)], s.mid);
    c.shade(s, 2);
    // Knuckles and the thumb across them.
    c.line(q(1.6, 0.6), q(4.6, 0.8), s.dark);
    c.line(q(1.4, -1.8), q(4.2, -1.6), s.dark);
  } else if (shape === 'open') {
    c.oval(...at, 4.2 * size, 4 * size, s.mid, r);
    for (const [x, y] of [[6.6, 4.2], [7.8, 1.4], [7.2, -1.8]]) c.bone(q(2, y * 0.5), q(x, y), 1.4 * size, 1.1 * size, s.mid);
    c.bone(q(-1, 2), q(1.8, 6.2), 1.4 * size, 1.1 * size, s.mid);
    c.shade(s, 2);
  } else if (shape === 'flat') {
    c.poly([q(-3, 2.6), q(4, 3), q(8.6, 1), q(8.4, -1.4), q(2, -3), q(-3, -2.6)], s.mid);
    c.bone(q(-1, 2), q(2.4, 5), 1.3 * size, 1 * size, s.mid);
    c.shade(s, 2);
  } else {
    c.oval(...at, 4 * size, 3.8 * size, s.mid, r);
    c.bone(q(1, 1.6), q(8.6, 1.8), 1.5 * size, 1.1 * size, s.mid);
    c.shade(s, 2);
  }
}

/** A shoe, side view, drawn round the ankle; `turn` tips the toes. */
export function shoe(c: Cel, ankle: Pt, turn: number, face: 1 | -1, height: number, s: Stuff, sole: Shade, soleDark: Shade, size = 1): void {
  const p = placer(ankle, turn, face);
  const h = -height;
  const q = (x: number, y: number): Pt => p(x * size, y);
  c.poly([q(-5, 4.4), q(4, 4.6), q(5, 1), q(10.4, 0), q(12.4, h + 2.4), q(12, h), q(-6, h), q(-6.2, h + 3)], s.mid);
  c.shade(s, 2);
  c.poly([q(-7, h + 1.9), q(14, h + 1.9), q(14, h - 1), q(-7, h - 1)], sole, true);
  c.poly([q(-7, h + 0.9), q(14, h + 0.9), q(14, h - 1), q(-7, h - 1)], soleDark, true);
}

/** Smears behind the figure (kicks) go down first, the others just before the arm that made them. */
export function smears(c: Cel, j: Joints, p: Pose, back: boolean): void {
  for (const s of p.smear ?? []) if (!!s.back === back) c.smear(back ? 'under' : 'over', () => smear(c, j, s));
}

/** Everything back to front. A fighter only says how each piece is painted. */
export function assemble(c: Cel, j: Joints, p: Pose, by: { arm(near: boolean): void; leg?(near: boolean): void; torso(): void; head(): void }): void {
  smears(c, j, p, true);
  if (!p.farOver) by.arm(false);
  by.leg?.(false);
  if (p.nearUnder) by.arm(true);
  by.leg?.(true);
  by.torso();
  if (p.farOver) {
    smears(c, j, p, false);
    by.arm(false);
  } else if (p.chin) smears(c, j, p, false);
  if (p.chin && !p.nearUnder) by.arm(true);
  by.head();
  if (p.nearUnder || p.chin) return;
  if (!p.farOver) smears(c, j, p, false);
  by.arm(true);
}

function smear(c: Cel, j: Joints, s: Smear): void {
  if (s.kind === 'streak') {
    dart(c, j, s.a, s.b, s.w, s.c);
    if (s.core) dart(c, j, [s.a[0] + (s.b[0] - s.a[0]) * 0.35, s.a[1] + (s.b[1] - s.a[1]) * 0.35], s.b, s.w * 0.5, s.core);
    return;
  }
  crescent(c, j, s, s.w, 0, s.c);
  if (s.core) crescent(c, j, s, s.w * 0.45, 0.3, s.core);
}

function dart(c: Cel, j: Joints, a: readonly [number, number], b: readonly [number, number], w: number, colour: Shade): void {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const d = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [(-dy / d) * w * 0.5, (dx / d) * w * 0.5];
  c.poly([j.body(a[0], a[1]), j.body(b[0] + nx, b[1] + ny), j.body(b[0] - nx, b[1] - ny)], colour);
}

function crescent(c: Cel, j: Joints, s: Extract<Smear, { kind: 'arc' }>, w: number, skip: number, colour: Shade): void {
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const u = skip + (1 - skip) * (i / n);
    const a = (s.from + (s.to - s.from) * u) * RAD;
    // Thin at the start, fullest just before the fist.
    const t = w * Math.min(1, ((u - skip) / (1 - skip)) * 1.25) * (i === n ? 0.8 : 1);
    const k = s.flat ?? 1;
    outer.push(j.body(s.at[0] + Math.cos(a) * s.r, s.at[1] + Math.sin(a) * s.r * k));
    inner.push(j.body(s.at[0] + Math.cos(a) * (s.r - t), s.at[1] + Math.sin(a) * (s.r - t) * k));
  }
  c.poly([...outer, ...inner.reverse()], colour);
}
