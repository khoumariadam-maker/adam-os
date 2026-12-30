// Lightning: short, jagged, two tones. Used by power, by broken guards and by beams that meet.

import { line, type Ctx } from '../../threadline/kit';
import { sx, sy, type View } from './fx';
import { C } from './palette';
import { bolt, rnd, type Show } from './show';
import type { Shade } from './palette';

export function drawBolts(g: Ctx, v: View, s: Show): void {
  for (const b of s.bolts) {
    const old = b.t > b.life * 0.5;
    for (let i = 1; i < b.pts.length; i++) {
      // Dying, every third piece is missing already.
      if (old && i % 3 === b.t % 3) continue;
      const [x0, y0, x1, y1] = [sx(v, b.pts[i - 1][0]), sy(v, b.pts[i - 1][1]), sx(v, b.pts[i][0]), sy(v, b.pts[i][1])];
      if (!old) {
        line(g, x0 - 1, y0, x1 - 1, y1, C[b.c]);
        line(g, x0 + b.thick, y0, x1 + b.thick, y1, C[b.c]);
      }
      for (let k = 0; k < b.thick; k++) line(g, x0 + k, y0, x1 + k, y1, C[old ? b.c : b.core]);
    }
  }
}

/** A small discharge along his outline, from one height to another. */
export function crackle(s: Show, x: number, y: number, c: Shade, core: Shade = 'white'): void {
  const side = rnd(1) > 0.5 ? 1 : -1;
  const [low, high] = [rnd(40, 6), rnd(84, 48)];
  bolt(s, x + side * rnd(30, 16), y + low, x + side * rnd(26, 8), y + high, c, core, 6, 1, 6);
  if (rnd(1) > 0.5) bolt(s, x + side * rnd(28, 18), y + rnd(20, 4), x + side * rnd(48, 34), y, c, core, 5, 1, 4);
}
