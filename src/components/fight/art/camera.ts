// The camera: between the two, a little ahead of whoever is fast, up after them when they fly, and close on the biggest moments.

import { RULES, type Fighter, type World } from '@/lib/games/fight';
import type { Show } from './show';

/** Room from the middle of a fighter to the edge of the picture. */
const EDGE = 30;
/** Highest it climbs: that far up the stages are painted. */
export const CLIMB = 110;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const fast = (f: Fighter) => f.state === 'launched' || f.state === 'dash' || f.state === 'chase' || f.state === 'fly' || f.state === 'attack';

/** Gone through a broken wall: for a moment he isn't on the stage at all. */
export const outside = (f: Fighter): boolean => f.x < RULES.WALL - 1 || f.x > RULES.STAGE_W - RULES.WALL + 1;

/** How high it should be for these two: their middle in the middle of the free picture, but with the lower one's knees still in it. */
export const climbFor = (a: number, b: number): number => clamp((a + b) / 2 - 16, 0, Math.min(CLIMB, Math.min(a, b) + 46));

export function camera(show: Show, w: World, viewW: number, snap = false): void {
  // Nobody is followed out there: it stays on the hole he made, at the height it has.
  const out = w.fighters.some(outside);
  const [a, b] = w.fighters.map((f) => (outside(f) ? { ...f, x: clamp(f.x, RULES.WALL, RULES.STAGE_W - RULES.WALL), vx: 0 } : f));
  const half = viewW / 2;
  const [lo, hi] = [half, RULES.STAGE_W - half];
  // Whoever moves fastest pulls it ahead of him.
  const run = [a, b].filter(fast).reduce((v, f) => (Math.abs(f.vx) > Math.abs(v) ? f.vx : v), 0);
  const lead = Math.abs(run) > 2.2 ? clamp(run * 7, -44, 44) : 0;
  show.lead += (lead - show.lead) * (lead ? 0.12 : 0.06);
  // In the power-up scene it is about one of them: he gets the middle as far as the other one lets him.
  const star = w.flash?.kind === 'overclock' && !(a.state === 'overclock' && b.state === 'overclock') ? w.fighters[w.flash.side] : null;
  const want = clamp(star ? star.x : (a.x + b.x) / 2 + show.lead, lo, hi);
  let x = snap ? want : show.camX + (want - show.camX) * 0.14;
  const room = half - EDGE;
  const [l, r] = [Math.min(a.x, b.x), Math.max(a.x, b.x)];
  // Neither may leave the picture; further apart than it is wide, both lose the same.
  x = r - l < room * 2 ? clamp(x, r - room, l + room) : (l + r) / 2;
  show.camX = clamp(x, lo, hi);

  if (out && !snap) return;
  const climb = climbFor(a.y, b.y);
  // Up quickly, so a launch stays in sight; down more slowly. Close behind if someone would leave the picture.
  const high = Math.max(a.y, b.y);
  const must = Math.min(high + 78 - 184, Math.min(a.y, b.y) + 46);
  let y = snap ? climb : show.camY + clamp((climb - show.camY) * (climb > show.camY ? 0.16 : 0.09), -4, 6);
  if (y < must) y = Math.min(must, y + 7);
  // Falling faster than it comes down: he pulls it with him.
  y = Math.min(y, Math.max(climb, Math.min(a.y, b.y) + 50));
  show.camY = y < 0.4 && climb === 0 ? 0 : clamp(y, 0, CLIMB);
}

/** Leans in: the picture one and a half times or twice as large, round one of them. Whole and half steps only, so the pixels stay square. */
export function focus(show: Show, w: World, calm: boolean): void {
  const lens = show.lens;
  const was = lens.z;
  lens.z = 1;
  if (calm) return;
  if (w.flash?.kind === 'overclock') {
    // Both at once: neither of them is the star, and both have to be in the picture.
    if (w.fighters.every((f) => f.state === 'overclock')) return;
    const f = w.fighters[w.flash.side];
    if (f.state !== 'overclock') return;
    [lens.x, lens.y] = [f.x, f.y];
    lens.z = f.t < 6 ? 1 : f.t < 30 ? 1.5 : f.t < RULES.FORM_AT + 1 ? 2 : f.t < RULES.FORM_AT + 19 ? 1 : f.t < RULES.OVERCLOCK_BURST - 2 ? 1.5 : 1;
    return;
  }
  const ko = show.ko;
  if (ko && ko.t >= RULES.KO_FREEZE && ko.t < RULES.KO_FREEZE + 40) {
    // On whoever falls, with the winner's feet still in it. Too far apart for that: back to the whole picture, for good.
    const [a, b] = w.fighters;
    [lens.x, lens.y] = [w.fighters[ko.side].x, Math.min(a.y, b.y)];
    if (Math.abs(a.y - b.y) < 58 && (ko.t === RULES.KO_FREEZE || was > 1)) lens.z = 1.5;
  }
}
