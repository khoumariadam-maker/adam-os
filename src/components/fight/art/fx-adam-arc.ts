// The stuff everything of Adam's is made of: arcs that jump, and traces that go straight up, step aside and go on.

import { hash, line, type Ctx } from '../../threadline/kit';
import type { Glow } from './fx';
import { C, type Shade } from './palette';

/** One arc from here to there. Another `seed`, another way. */
export function arc(g: Ctx, x0: number, y0: number, x1: number, y1: number, seed: number, c: Shade, thick = 1, wild = 5): void {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const far = Math.hypot(dx, dy) || 1;
  const n = Math.max(2, Math.round(far / 11));
  let [px, py] = [x0, y0];
  for (let i = 1; i <= n; i++) {
    const off = i === n ? 0 : (hash(seed * 13.7 + i) - 0.5) * 2 * wild;
    const [x, y] = [x0 + (dx * i) / n - (dy / far) * off, y0 + (dy * i) / n + (dx / far) * off];
    // Thick across the way it runs.
    const flat = Math.abs(x - px) > Math.abs(y - py);
    for (let k = 0; k < thick; k++) line(g, px + (flat ? 0 : k - (thick >> 1)), py + (flat ? k - (thick >> 1) : 0), x + (flat ? 0 : k - (thick >> 1)), y + (flat ? k - (thick >> 1) : 0), C[c]);
    [px, py] = [x, y];
  }
}

/** A big one: dark, light and white in it. */
export function strikeArc(g: Ctx, x0: number, y0: number, x1: number, y1: number, seed: number, glow: Glow, size = 1, wild = 9): void {
  arc(g, x0, y0, x1, y1, seed, glow[2], 3 + size * 2, wild);
  arc(g, x0, y0, x1, y1, seed, glow[0], 1 + size * 2, wild);
  arc(g, x0, y0, x1, y1, seed, 'white', size, wild);
}

/** A trace that climbs from (x, y): up, a step aside, up. `from` and `to` say which piece of its way is lit, in px. Ends in a pad. */
export function climb(g: Ctx, x: number, y: number, from: number, to: number, seed: number, c: Shade, w = 2): void {
  if (to - from < 2) return;
  g.fillStyle = C[c];
  let [px, up] = [Math.round(x), 0];
  for (let i = 0; up < to; i++) {
    const rise = 10 + Math.floor(hash(seed + i * 3.1) * 16);
    const [a, b] = [Math.max(up, from), Math.min(up + rise, to)];
    if (b > a) g.fillRect(px - (w >> 1), Math.round(y - b), w, Math.round(b - a));
    up += rise;
    if (up >= to) break;
    const side = (hash(seed * 1.7 + i * 5.3) > 0.5 ? 1 : -1) * (4 + Math.floor(hash(seed + i) * 5));
    if (up > from) g.fillRect(Math.min(px, px + side) - (w >> 1), Math.round(y - up) - (w >> 1), Math.abs(side) + w, w);
    px += side;
  }
  g.fillRect(px - (w >> 1) - 1, Math.round(y - to) - 2, w + 2, 4);
}

/** A trace on the floor, seen from a flat angle: out, half a step nearer, out. `reach` px long, to the side `dir`. */
export function floorTrace(g: Ctx, x: number, y: number, dir: number, from: number, reach: number, row: number, c: Shade): void {
  if (reach - from < 2) return;
  g.fillStyle = C[c];
  let [at, down] = [0, 3 + row * 5];
  for (let i = 0; at < reach; i++) {
    const run = 18 + Math.floor(hash(row * 9.1 + i * 2.3) * 26);
    const [a, b] = [Math.max(at, from), Math.min(at + run, reach)];
    if (b > a) g.fillRect(Math.round(dir > 0 ? x + a : x - b), Math.round(y + down), Math.round(b - a), 2);
    at += run;
    if (at >= reach) break;
    const step = hash(row + i * 7.7) > 0.5 ? 2 : -2;
    if (at > from) g.fillRect(Math.round(x + dir * at) - 1, Math.round(y + down + Math.min(0, step)), 3, 4);
    down += step;
  }
  g.fillRect(Math.round(x + dir * reach) - 2, Math.round(y + down) - 1, 4, 4);
}
