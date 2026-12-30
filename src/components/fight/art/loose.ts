// The loose things of the picture: bursts, bits, after-images, threads, footprints of light.

import { line, type Ctx } from '../../threadline/kit';
import { FLOOR, sx, sy, type View } from './fx';
import { glyphs } from './glyphs';
import { C } from './palette';
import type { Burst, Show } from './show';
import { put } from './sprites';

function drawBurst(g: Ctx, b: Burst, v: View): void {
  const p = b.pics[Math.min(b.pics.length - 1, Math.floor(b.t / b.pace))];
  const [x, y] = [Math.round(b.x - v.left - p.width / 2), Math.round(FLOOR + v.up - b.y - p.height / 2)];
  if (x > v.w || x + p.width < 0) return;
  if (!b.flip) return void g.drawImage(p, x, y);
  g.save();
  g.translate(x + p.width, y);
  g.scale(-1, 1);
  g.drawImage(p, 0, 0);
  g.restore();
}
export function drawBursts(g: Ctx, s: Show, v: View, under: boolean): void {
  for (const x of s.bursts) if (x.under === under) drawBurst(g, x, v);
}

export function drawGhosts(g: Ctx, s: Show, v: View): void {
  for (const x of s.ghosts) put(g, x.sprite, sx(v, x.x), sy(v, x.y), x.t < x.life * 0.45 ? x.tint : `${x.tint}~`);
}

export function drawWires(g: Ctx, s: Show, v: View): void {
  for (const x of s.wires) {
    const [x1, y1] = [x.x1 - v.left, sy(v, x.y1)];
    // A thread is reeled in; a cut just stands there.
    const cut = x.c !== 'lavender';
    const u = cut ? 0 : (x.t / x.life) ** 2;
    const [x0, y0] = [x.x0 - v.left + (x.x1 - x.x0) * u, sy(v, x.y0 + (x.y1 - x.y0) * u)];
    const thick = cut ? Math.max(1, 5 - Math.abs(x.t - 3)) : 1;
    for (let k = 0; k < thick; k++) line(g, x0, y0 + k, x1, y1 + k, k === thick >> 1 ? C.white : C[x.c]);
  }
}

/** Two short dashes of light where a foot stood; they get narrower and darker. */
export function drawPrints(g: Ctx, s: Show, v: View): void {
  for (const p of s.prints) {
    const [x, y] = [sx(v, p.x), sy(v, 0)];
    const w = Math.round(14 * (1 - p.t / 60));
    g.fillStyle = C[p.c];
    g.fillRect(x - (w >> 1), y + 1, w, p.t < 22 ? 2 : 1);
    if (p.t > 14) continue;
    g.fillStyle = C.white;
    g.fillRect(x - (w >> 2), y + 1, w >> 1, 1);
  }
}

export function drawBits(g: Ctx, s: Show, v: View): void {
  for (const p of s.bits) {
    if (p.t >= p.life) continue;
    const [x, y] = [sx(v, p.x), sy(v, p.y)];
    if (x < -6 || x > v.w + 6) continue;
    const old = p.t / p.life;
    g.fillStyle = C[old < 0.45 ? p.a : p.b];
    if (p.digit >= 0) {
      glyphs(p.digit ? '1' : '0', (i, j) => g.fillRect(x + i, y + j - 5, 1, 1));
      continue;
    }
    const r = old > 0.75 ? Math.max(1, p.size - 1) : p.size;
    g.fillRect(x - (r >> 1), y - r, r, r);
  }
}
