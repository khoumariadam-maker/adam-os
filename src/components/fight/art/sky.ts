// Speed: air that rushes past the whole picture behind a blast or a chase, and the lines a fast body leaves behind.

import { line, type Ctx } from '../../threadline/kit';
import { sx, sy, type View } from './fx';
import { C } from './palette';
import type { Show } from './show';

const seedy = (n: number) => {
  const x = Math.sin(n * 57.3 + 1.7) * 4375.5;
  return x - Math.floor(x);
};
const ROWS = 30;

/** Behind the fighters, over the darkened stage. Long thin lines, a few in his colour; the further back the slower. */
export function drawRush(g: Ctx, v: View, s: Show): void {
  const { dir, left, c } = s.rush;
  if (left <= 0) return;
  const many = Math.min(ROWS, left * 4);
  for (let i = 0; i < many; i++) {
    const near = seedy(i + 7);
    const len = 40 + near * 130;
    const run = s.t * (13 + near * 15) + seedy(i + 31) * 900;
    const at = (run % (v.w + len)) - len;
    // Against the way he flies.
    const x = dir > 0 ? v.w - at - len : at;
    const y = 8 + ((i * 47) % ROWS) * 5.8 + seedy(i) * 5;
    g.fillStyle = C[i % 6 === 0 ? c : near > 0.55 ? 'farEdge' : 'haze2'];
    g.fillRect(Math.round(x), Math.round(y), Math.round(len), near > 0.72 ? 2 : 1);
  }
}

export function drawStreaks(g: Ctx, v: View, s: Show): void {
  for (const p of s.streaks) {
    // It shortens from its far end towards where the body went.
    const len = p.len * (1 - p.t / p.life);
    if (len < 2) continue;
    const [x0, y0] = [sx(v, p.x), sy(v, p.y)];
    const [x1, y1] = [x0 - p.dx * len, y0 + p.dy * len];
    if (Math.max(x0, x1) < 0 || Math.min(x0, x1) > v.w) continue;
    if (Math.abs(p.dy) < 0.08) {
      g.fillStyle = C[p.c];
      g.fillRect(Math.round(Math.min(x0, x1)), y0, Math.round(len), p.thick);
    } else for (let k = 0; k < p.thick; k++) line(g, x0, y0 + k, x1, y1 + k, C[p.c]);
  }
}
