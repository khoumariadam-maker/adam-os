// What Null's two bodies share: the loose squares, and the hands. A hand can be a claw, a wall of blocks, a blade or a
// pointing finger, and it needn't be fixed to an arm.

import type { Cel, Pt, Stuff } from './cel';
import type { Shade } from './palette';
import type { Frame, HandShape } from './pose';

/** The "legs" only carry the tail of the cloak: their ends say where it streams to. */
export const FRAME: Frame = { thigh: 12, shin: 12, upper: 12, fore: 11, back: 22, neck: 11, shoulder: 9, pelvis: 5, drop: 4, ankle: 2, skull: 1.08 };

export const CLOTH: Stuff = { mid: 'cloth', light: 'clothLight', dark: 'clothDark', line: 'clothDeep' };
export const CLOTH_FAR: Stuff = { mid: 'clothDark', light: 'cloth', dark: 'clothDeep', line: 'base' };
export const HAND: Stuff = { mid: 'clothDeep', light: 'cloth', dark: 'base', line: 'base' };
export const VOID: Stuff = { mid: 'clothDeep', light: 'nullBrick', dark: 'base', line: 'base' };

/** `prop` is a sum of these: it glows red; the near or far hand is a wall of blocks; it isn't there, only its blocks are; the
 * near or far hand has left its arm; a loose hand points back at him; the walls are twice as big. */
export const RED = 1;
export const NEAR_WALL = 2;
export const FAR_WALL = 4;
export const GONE = 8;
export const NEAR_OFF = 16;
export const FAR_OFF = 32;
export const TURNED = 64;
export const BIG = 128;

type Place = (x: number, y: number) => Pt;

/** A loose square with its own dark rim. */
export function square(c: Cel, at: Pt, r: number, colour: Shade): void {
  const [x, y] = [Math.round(at[0] - r), Math.round(at[1] - r)];
  const s = Math.max(1, Math.round(r * 2));
  if (s > 2) c.poly([[x - 1, y - 1], [x + s + 1, y - 1], [x + s + 1, y + s + 1], [x - 1, y + s + 1]], 'base');
  c.poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], colour);
}

/** For the heavy blows the hand comes apart into blocks and grows. */
export function wall(c: Cel, at: Place, k = 1): void {
  const q: Place = (x, y) => at(x * k, y * k);
  for (const [x, y, r] of [[1, 9, 3], [3, -11, 3.4], [23, 11, 3], [26, -9, 2.4]]) c.poly([q(x - r, y + r), q(x + r, y + r), q(x + r, y - r), q(x - r, y - r)], 'clothDeep');
  c.poly([q(3, 11), q(22, 11), q(22, -11), q(3, -11)], 'clothDeep');
  c.shade(HAND, 3);
  for (const y of [7, 0.4, -6.2]) c.poly([q(16.6, y + 2.4), q(22.6, y + 2.4), q(22.6, y - 1.6), q(16.6, y - 1.6)], 'red', true);
  c.poly([q(6, 7), q(12, 7), q(12, 1), q(6, 1)], 'cloth', true);
  c.poly([q(6, -3), q(9, -3), q(9, -6), q(6, -6)], 'clothDark', true);
  if (k > 1.2) {
    // Big enough for a second row of bricks.
    c.line(q(3, 0), q(15, 0), 'base', true, 2);
    c.line(q(14, 11), q(14, -11), 'base', true, 2);
  }
}

/** A cut with a handle: four steps, each narrower than the last, the lower edge red. */
function blade(c: Cel, q: Place, red: boolean): void {
  c.poly([q(0, 5), q(7, 6), q(7, 5), q(15, 5), q(15, 3.6), q(23, 3.6), q(23, 2), q(31, 2), q(33, -2.6), q(20, -3.4), q(7, -5), q(0, -5)], 'clothDeep');
  c.shade(HAND, 2);
  c.poly([q(33, -2.6), q(20, -3.6), q(7, -5.4), q(7, -2.6), q(20, -1), q(31, 0)], red ? 'nullPink' : 'red', true);
}

/** Blocky fingers, dark, with red tips: made of the same squares it is falling into. */
export function hand(c: Cel, q: Place, shape: HandShape, red: boolean): void {
  if (shape === 'flat') return blade(c, q, red);
  if (shape === 'fist') {
    c.poly([q(0, 5), q(9.6, 5.4), q(9.6, -4.6), q(0, -5)], 'clothDeep');
    c.shade(HAND, 2);
    for (const y of [2.6, -0.6, -3.6]) c.poly([q(7, y + 1.6), q(10, y + 1.6), q(10, y), q(7, y)], red ? 'red' : 'blood', true);
    return;
  }
  const fingers: ReadonlyArray<readonly [number, number, number]> = shape === 'point' ? [[15, 2.6, 3], [6, -1.6, 2], [6, -4.4, 2]]
    : shape === 'grip' ? [[12, 8, 4], [13, 2.4, 4], [12, -7, 4]] : [[9, 5.4, 3], [11, 1.4, 3], [10, -3, 3]];
  for (const [x, y, tip] of fingers) {
    const w = shape === 'grip' ? 2 : 1.6;
    c.poly([q(3, y * 0.7 + w), q(x, y + w), q(x, y - w), q(3, y * 0.7 - w)], 'clothDeep');
    // The claws of a grip turn inwards.
    if (shape === 'grip') c.poly([q(x, y + w), q(x + tip, y * 0.6 + w), q(x + tip, y * 0.35 - w * 0.4), q(x, y - w)], 'red');
    else c.poly([q(x, y + w), q(x + tip, y + w), q(x + tip, y - w), q(x, y - w)], 'red');
  }
  c.poly([q(0, 4), q(7, 5), q(7, -4.4), q(0, -4)], 'clothDeep');
  c.shade(HAND, 2);
}

/** The way from a sleeve to a hand that has left it: squares, smaller towards the middle. */
export function gap(c: Cel, a: Pt, b: Pt, tick: number): void {
  const n = Math.max(2, Math.min(6, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)));
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const off = Math.sin(i * 2.3 + tick * 0.8) * 3;
    square(c, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + off], 1 + Math.abs(u - 0.5) * 3, i % 2 ? 'red' : 'clothDark');
    c.stamp('base');
  }
}
