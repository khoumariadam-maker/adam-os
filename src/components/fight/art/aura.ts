// The light round a fighter. Not flames: traces that climb round him with corners in them, and square
// electrons on their orbits. While he charges it grows with the meter; in Overclock it stays.

import type { Fighter } from '@/lib/games/fight';
import { RULES } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import { BURST_AT } from './book';
import type { Glow } from './cast';
import { C, type Shade } from './palette';
import { put, type Sprite } from './sprites';
import { FLOOR } from './stage';

const RIM: ReadonlyArray<readonly [number, number]> = [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1]];
const WIDE: ReadonlyArray<readonly [number, number]> = [[-4, 0], [4, 0], [0, -4], [-3, -3], [3, -3]];

/** How strong it is, 0 to 3. */
function power(f: Fighter): number {
  if (f.over > 0) return f.over > 40 || f.over % 8 < 4 ? 3 : 1;
  if (f.state === 'overclock') return f.t < BURST_AT ? 2 : 3;
  if (f.state === 'charge' && f.t > 5) return f.charge >= RULES.CHARGE_MAX ? 3 : f.charge > 50 ? 2 : 1;
  return 0;
}

export function drawAura(g: Ctx, f: Fighter, glow: Glow, sprite: Sprite, x: number, y: number, t: number, calm: boolean, front: boolean): void {
  const p = calm && f.over > 0 ? 3 : power(f);
  if (!p) return;
  const k = calm ? 6 : t;
  if (!front) {
    if (p > 1) for (const [dx, dy] of WIDE) put(g, sprite, x + dx, y + dy, glow[2]);
    for (const [dx, dy] of RIM) put(g, sprite, x + dx, y + dy, glow[0]);
  }
  // The traces: half of them behind him, half in front at his sides.
  const n = p * 2 + 2;
  for (let i = 0; i < n; i++) {
    if ((i % 3 === 0) !== front) continue;
    const speed = 1.6 + (i % 3) * 0.5;
    const high = 46 + p * 16;
    const at = (k * speed + i * 37) % (high + 20);
    const side = i % 2 ? 1 : -1;
    const from = x + side * ((front ? 22 : 15) + ((i * 11) % 16));
    climb(g, from, y - at, side, Math.min(20, at, high + 20 - at), i % 3 === 1 ? glow[1] : glow[0]);
  }
  // The electrons.
  const m = p + 2;
  for (let i = 0; i < m; i++) {
    const a = k * 0.09 + (i / m) * Math.PI * 2;
    if (Math.sin(a) > 0 !== front) continue;
    const [ex, ey] = [Math.round(x + Math.cos(a) * 32), Math.round(y - 40 + Math.sin(a) * 9 + Math.cos(a) * (i % 2 ? 12 : -12))];
    g.fillStyle = C.base;
    g.fillRect(ex - 2, ey - 2, 5, 5);
    g.fillStyle = C[front ? glow[1] : glow[0]];
    g.fillRect(ex - 1, ey - 1, 3, 3);
  }
}

/** A piece of trace, `len` long: up, a step to the side, up. Its head is a pad. */
function climb(g: Ctx, x: number, y: number, side: number, len: number, c: Shade): void {
  if (len < 4) return;
  const [a, b] = [Math.round(x), Math.round(y)];
  const half = Math.round(len / 2);
  g.fillStyle = C[c];
  g.fillRect(a, b, 2, half);
  g.fillRect(side > 0 ? a : a - 2, b + half - 1, 4, 2);
  g.fillRect(a + side * 3, b + half, 2, half);
  g.fillRect(a - 1, b - 2, 4, 3);
}

/** The clock runs out from him along the floor: high, low, high, low. */
export function drawWave(g: Ctx, x: number, t: number, c: Shade, viewW: number): void {
  const reach = t * 7;
  const high = Math.round(26 * Math.max(0, 1 - t / 60)) + 3;
  g.fillStyle = C[c];
  for (const side of [1, -1]) {
    for (let i = Math.max(0, Math.floor(reach / 14) - 9); i * 14 < reach; i++) {
      const from = Math.round(x + side * i * 14);
      if (from < -14 || from > viewW + 14) continue;
      const up = i % 2 === 0;
      // Taller at the front.
      const h = Math.round(high * Math.min(1, 1.1 - (reach - i * 14) / 150));
      if (h < 2) continue;
      const l = side > 0 ? from : from - 14;
      g.fillRect(l, FLOOR + 4 - (up ? h : 0), 14, 2);
      g.fillRect(from, FLOOR + 4 - h, 2, h + 2);
    }
  }
}
