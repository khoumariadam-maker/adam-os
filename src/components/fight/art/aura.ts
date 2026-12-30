// The light round a fighter: an edge of light on his outline, and round that his own stuff from his fx file. While he
// charges it grows with the meter, and dust circles his feet; in the form it stays.

import { RULES, type Fighter } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import { gathered, hushed } from './boost';
import { CAST } from './cast';
import type { Around } from './fx';
import { C } from './palette';
import { put } from './sprites';

const RIM: ReadonlyArray<readonly [number, number]> = [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1]];
const WIDE: ReadonlyArray<readonly [number, number]> = [[-4, 0], [4, 0], [0, -4], [-3, -3], [3, -3]];
const WIDEST: ReadonlyArray<readonly [number, number]> = [[-6, 0], [6, 0], [0, -6], [-5, -4], [5, -4]];

/** How strong it is: 0 none, 1 to 3 while he charges and in the power-up scene, 4 in the form. */
export function power(f: Fighter, calm: boolean): number {
  if (f.state === 'overclock') return hushed(f, calm) ? 0 : gathered(f.t);
  // The last seconds of the form: it falters.
  if (f.form) return f.charge > 10 || (!calm && f.charge % 1 < 0.5) ? 4 : 2;
  if (f.state === 'charge' && f.t > 5) return f.charge >= RULES.CHARGE_MAX ? 3 : f.charge > 50 ? 2 : 1;
  return 0;
}

export function drawAura(g: Ctx, a: Around, front: boolean): void {
  if (!a.power) return;
  if (!front) {
    // The edge of light breathes while the power still climbs.
    const beat = !a.calm && a.t % 10 < 5;
    if (a.power === 3 && beat) for (const [dx, dy] of WIDEST) put(g, a.sprite, a.x + dx, a.y + dy, a.glow[2]);
    if (a.power > 1) for (const [dx, dy] of WIDE) put(g, a.sprite, a.x + dx, a.y + dy, a.glow[2]);
    for (const [dx, dy] of RIM) put(g, a.sprite, a.x + dx, a.y + dy, a.glow[0]);
  }
  if (a.f.state === 'charge' || (a.f.state === 'overclock' && a.power < 4)) swirl(g, a, front);
  CAST[a.f.id].fx.aura(g, a, front);
}

/** Dust that circles his feet, wider and faster with the power. */
function swirl(g: Ctx, { x, y, t, calm, power: p, glow }: Around, front: boolean): void {
  const n = 8 + p * 4;
  const [rx, ry] = [28 + p * 8, 5 + p];
  for (let i = 0; i < n; i++) {
    const a = (calm ? 0 : t * (0.07 + p * 0.03)) + (i / n) * Math.PI * 2 + (i % 3) * 0.2;
    if (Math.sin(a) > 0 !== front) continue;
    const r = 1 + (i % 4) * 0.09;
    const s = 2 + ((i * 7) % 3) + (p > 1 ? 1 : 0);
    const [px, py] = [Math.round(x + Math.cos(a) * rx * r), Math.round(y - 1 + Math.sin(a) * ry * r - (i % 3) * p)];
    // Each with a short tail.
    g.fillStyle = C.silk;
    g.fillRect(px + (Math.sin(a) > 0 ? s : -s), py - s + 1, s, Math.max(1, s - 1));
    g.fillStyle = C[i % 5 === 0 ? glow[0] : 'slate'];
    g.fillRect(px, py - s, s, s);
  }
}
