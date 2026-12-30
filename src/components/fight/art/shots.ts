// Everything that leaves a fighter. How each thing looks is in its owner's fx file; a kind without a picture gets a plain one.

import type { Shot } from '@/lib/games/fight';
import { SHOTS } from '@/lib/games/fight';
import { box, type Ctx } from '../../threadline/kit';
import { CAST } from './cast';
import { sx, sy, type Around } from './fx';
import { C } from './palette';

/** `a`: its owner. */
export function drawShot(g: Ctx, s: Shot, a: Around): void {
  if (s.gone) return;
  const [x, y] = [sx(a.v, s.x), sy(a.v, s.y)];
  const own = CAST[a.f.id].fx.shots[s.kind];
  if (own) return own(g, s, x, y, a);
  if (SHOTS[s.kind].attached) {
    const l = s.face > 0 ? x : x - s.w;
    box(g, l, y - s.h / 2, s.w, s.h, C[a.glow[0]]);
    box(g, l, y - s.h / 4, s.w, s.h / 2, C[a.glow[1]]);
    return;
  }
  box(g, x - s.w / 2, y - s.h / 2, s.w, s.h, C[a.glow[0]]);
  box(g, x - s.w / 4, y - s.h / 4, s.w / 2, s.h / 2, C[a.glow[1]]);
}
