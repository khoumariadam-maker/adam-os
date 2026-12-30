// The small pictures Watchdog's effects are put together from: steam, chain, the jaw that flies, numbers as tall as a house.

import { box, hash, picture, type Ctx } from '../../threadline/kit';
import { glyphs } from './glyphs';
import { C, type Shade } from './palette';
import { around, kept, shape, type P2 } from './pics';

export const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, x, y, w, h, C[c]);
export { hash };

/** A cloud of steam from the moment it leaves the valve until it has gone: seven pictures. */
export const puff = () => kept('wd-puff', () => [3, 5, 7, 8.6, 9.4, 9.6, 9].map((r, k) => picture(28, 28, (g) => {
  const lumps: ReadonlyArray<readonly [number, number, number]> = [[-0.5, 0.2, 0.72], [0.5, 0.32, 0.66], [0.05, -0.36, 0.78], [-0.1, 0.4, 0.6]];
  const all = (grow: number, dx: number, dy: number, c: Shade | null, part = 1) => {
    for (const [x, y, s] of lumps) shape(g, around(14 + x * r + dx, 14 + y * r + dy, 9, () => Math.max(0.5, s * r * part + grow)), c);
  };
  all(1.2, 0, 0, 'base');
  all(0, 0, 0, 'watchdogMist');
  all(0, -0.6, -1.2, 'watchdogSteam', 0.82);
  if (k < 5) all(0, -1.2, -2, 'white', 0.4);
  // At the end it comes apart from the inside.
  if (k > 3) shape(g, around(14.6, 15.4, 8, () => (k - 3) * 2.4), null);
  if (k > 5) for (let i = 0; i < 5; i++) shape(g, around(5 + hash(i) * 18, 5 + hash(i + 9) * 18, 6, () => 2.6), null);
})));

/** One steam cloud, `u` from 0 (new) to 1 (gone), its middle at (x, y). */
export function steam(g: Ctx, x: number, y: number, u: number): void {
  if (u < 0 || u >= 1) return;
  g.drawImage(puff()[Math.floor(u * 7)], Math.round(x) - 14, Math.round(y) - 14);
}

const TURNS = 8;
/** Links of a chain, seen from the front and from the side, in eight directions. */
const links = () => kept('wd-link', () => Array.from({ length: TURNS * 2 }, (_, i) => picture(14, 14, (g) => {
  const a = ((i >> 1) / TURNS) * Math.PI;
  const r = (rx: number, ry: number): P2[] => around(0, 0, 10, () => 1).map(([x, y]) => [7 + x * rx * Math.cos(a) - y * ry * Math.sin(a), 7 + x * rx * Math.sin(a) + y * ry * Math.cos(a)] as const);
  if (i % 2) {
    shape(g, r(6, 2.6), 'base');
    shape(g, r(4.8, 1.5), 'metalDark');
  } else {
    shape(g, r(6.2, 4.6), 'base');
    shape(g, r(5.1, 3.6), 'metalLight');
    shape(g, r(3, 1.7), 'base');
    shape(g, r(1.9, 0.8), null);
  }
})));
/** A chain between two places in the picture; `sag` px it hangs down in the middle, `from` to `to` the part that is there. */
export function chain(g: Ctx, x0: number, y0: number, x1: number, y1: number, sag = 0, from = 0, to = 1): void {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6.4));
  const turn = ((Math.round((Math.atan2(y1 - y0, x1 - x0) / Math.PI) * TURNS) % TURNS) + TURNS) % TURNS;
  for (const side of [1, 0]) for (let i = side; i <= n; i += 2) {
    const u = i / n;
    if (u < from || u > to) continue;
    g.drawImage(links()[turn * 2 + side], Math.round(x0 + (x1 - x0) * u) - 7, Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag) - 7);
  }
}

/** The jaw that flies: wide open, half, shut. */
export const jaw = () => kept('wd-jaw', () => [38, 20, 3].map((deg) => picture(46, 46, (g) => {
  const a = (deg * Math.PI) / 180;
  for (const up of [1, -1]) {
    const r = (x: number, y: number): P2 => [12 + x * Math.cos(a) - y * Math.sin(a), 23 - (x * Math.sin(a) + y * Math.cos(a)) * up];
    const half = (d: number): P2[] => [r(-4 - d, 2), r(-3 - d, 8 + d), r(5, 12 + d), r(16, 11 + d), r(25 + d, 5 + d), r(27 + d, -1 - d), r(22, 1.6 - d), r(4, 2 - d)];
    for (const x of [9, 14, 19, 24]) {
      shape(g, [r(x - 3, 2), r(x + 3, 2), r(x, -5)], 'base');
      shape(g, [r(x - 1.8, 2), r(x + 1.8, 2), r(x, -3)], 'white');
    }
    shape(g, half(1.4), 'base');
    shape(g, half(0), up > 0 ? 'warn' : 'warnDark');
    if (up > 0) shape(g, [r(-2, 8), r(5, 11.4), r(16, 10.4), r(22, 7), r(15, 7.6), r(5, 8.4)], 'warnLight');
    else shape(g, [r(3, 4.6), r(15, 4.6), r(24, 1.6), r(15, 2), r(4, 2)], 'warn');
  }
  shape(g, around(11, 23, 10, () => 5.4), 'base');
  shape(g, around(11, 23, 10, () => 4), 'metal');
  b(g, 9, 21, 2, 2, 'white');
})));

/** Numbers out of square lamps, `k` px each. (x, y) is their middle. */
export function lamps(g: Ctx, text: string, x: number, y: number, k: number, c: Shade, gap = 1): void {
  g.fillStyle = C[c];
  const [l, t] = [Math.round(x - ((text.length * 4 - 1) * k) / 2), Math.round(y - 2.5 * k)];
  glyphs(text, (i, j) => g.fillRect(l + i * k, t + j * k, k - gap, k - gap));
}

/** Black and yellow, the way every dangerous edge is painted. `run`: how far the stripes have moved. */
export function hazard(g: Ctx, x: number, y: number, w: number, h: number, run: number, main: Shade): void {
  b(g, x, y, w, h, main);
  g.fillStyle = C.base;
  const step = h * 2;
  for (let r = 0; r < h; r += 2) {
    const slip = (((run + r) % step) + step) % step;
    for (let i = -step; i < w + step; i += step) {
      const [p, q] = [Math.max(0, i + slip), Math.min(w, i + slip + h)];
      if (q > p) g.fillRect(Math.round(x + p), Math.round(y + r), Math.round(q - p), Math.min(2, h - r));
    }
  }
}
