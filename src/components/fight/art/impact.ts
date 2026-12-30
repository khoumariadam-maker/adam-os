// The frame of the biggest hits: for four steps everything is only two tones, first dark on white, then light on black.
// It counts as a flash of the whole screen, so `slam` in show.ts decides whether it may happen.

import type { Ctx } from '../../threadline/kit';
import { sx, sy, type Around, type View } from './fx';
import { C, type Shade } from './palette';
import { around, shape } from './pics';
import type { Show } from './show';
import { put } from './sprites';

const seedy = (n: number) => {
  const x = Math.sin(n * 57.3 + 1.7) * 4375.5;
  return x - Math.floor(x);
};

/** Wedges from the edge of the picture that point at the blow. */
function wedges(g: Ctx, x: number, y: number, n: number, near: number, c: Shade, seed: number): void {
  for (let i = 0; i < n; i++) {
    const a = ((i + seedy(i + seed) * 0.8) / n) * Math.PI * 2;
    const from = near * (0.8 + seedy(i * 3 + seed) * 0.8);
    const w = 0.02 + seedy(i * 7 + seed) * 0.05;
    const p = (r: number, d: number) => [x + Math.cos(a + d) * r, y + Math.sin(a + d) * r] as const;
    shape(g, [p(from, 0), p(560, -w), p(560, w)], c);
  }
}

export function drawImpact(g: Ctx, s: Show, v: View, high: number, pair: readonly [Around, Around]): void {
  const hit = s.impact!;
  const [x, y] = [sx(v, hit.x), sy(v, hit.y)];
  const first = hit.t < 2;
  const [paper, ink]: [Shade, Shade] = first ? ['white', 'base'] : ['base', 'white'];
  g.fillStyle = C[paper];
  g.fillRect(0, 0, v.w, high);
  wedges(g, x, y, first ? 15 : 19, first ? 74 : 52, first ? ink : hit.c, first ? 1 : 5);
  // The floor stays, as a line, so nobody hangs in nothing.
  g.fillStyle = C[ink];
  g.fillRect(0, sy(v, 0) + 1, v.w, 2);
  const [by, to] = [pair[hit.by], pair[1 - hit.by]];
  for (const a of [to, by]) {
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) put(g, a.sprite, a.x + dx, a.y + dy, paper);
    put(g, a.sprite, a.x, a.y, a === to && !first ? hit.c : ink);
  }
  const star = (r: number, thin: number, c: Shade) => shape(g, around(x, y, 18, (i) => (i % 2 ? r * thin : r * (0.75 + seedy(i + 11) * 0.5)), 0.2), c);
  star(first ? 34 : 46, 0.42, ink);
  star(first ? 26 : 36, 0.4, first ? hit.c : paper);
  star(first ? 14 : 20, 0.4, paper === 'white' ? 'white' : hit.c);
}
