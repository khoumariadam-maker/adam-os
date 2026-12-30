// The four places. Each one is a file in stages/; this one puts it together the same way for all: what is far
// away, the floor, what the fight has done to it, the walls at both ends, and what passes in front.

import type { StageId } from '@/lib/games/fight';
import { picture, type Ctx, type Pic } from '../../threadline/kit';
import { sx, sy, type View } from './fx';
import type { Shade } from './palette';
import { around, kept, shape } from './pics';
import { BOARD } from './stages/board';
import { CLOUD } from './stages/cloud';
import { BACK, LOW, S, type Place } from './stages/parts';
import { PSU } from './stages/psu';
import { HOLE, WALL } from './stages/scars';
import { SCRAP } from './stages/scrap';

export { THUMB } from './stages/thumbs';

const PLACES: Record<StageId, Place> = { board: BOARD, cloud: CLOUD, scrap: SCRAP, psu: PSU };

/** What the fight has done to the place: how broken each wall is (0 to 3), and craters in the floor. */
export interface Scars { walls: readonly [number, number]; craters: ReadonlyArray<{ x: number; t: number; big: boolean }> }

/** What the stage is made of, piece by piece, for painting it ahead of time. */
export function layerJobs(stage: StageId): Array<() => void> {
  const p = PLACES[stage];
  return [
    ...p.jobs, shadows,
    ...([0, 1] as const).flatMap((side) => [0, 1, 2, 3].map((level) => () => void p.wall(side, level))),
    ...[false, true].flatMap((big) => [2, 1, 0].map((heat) => () => void p.crater(big, heat))),
  ];
}

/** Only the floor's own pattern, in one colour: pieces of it are laid over the floor where current runs. */
export const light = (stage: StageId, c: Shade): Pic => PLACES[stage].light(c === 'trackLit' ? PLACES[stage].own : c);

/** What flies up when the floor of this place is hit: light, dark. */
export const crumbs = (stage: StageId): readonly [Shade, Shade] => PLACES[stage].crumbs;

/** Steps a hole glows after the blow, and until it is cold. */
const HOT = 26;
const COLD = 90;
/** The holes as they were last drawn, so that light on the floor doesn't run across them. */
let holes: Array<{ x: number; pic: Pic }> = [];

/** Everything behind the fighters. `v.up`: the camera has climbed so many pixels, and the floor is that much lower. */
export function drawStage(g: Ctx, v: View, t: number, calm: boolean, scars: Scars): void {
  const p = PLACES[v.stage];
  p.far(g, v, t, calm);
  holes = scars.craters.map((c) => {
    const age = t - c.t;
    return { x: c.x, pic: p.crater(c.big, age < HOT ? 2 : age < COLD ? 1 : 0) };
  });
  if (BACK + v.up < 224) {
    g.drawImage(p.floor(), -v.left, BACK + v.up);
    p.life?.(g, v, t, calm);
    drawHoles(g, v, -Infinity, Infinity);
  }
  for (const side of [0, 1] as const) {
    const x = side ? S - WALL.w - v.left : -v.left;
    if (x > v.w || x < -WALL.w) continue;
    const level = Math.max(0, Math.min(3, scars.walls[side]));
    g.drawImage(p.wall(side, level), x, WALL.top + v.up);
    if (level === 3 && !calm) p.spark?.(g, side ? S - v.left : x, WALL.foot + v.up, side ? -1 : 1, level, t);
  }
}

function drawHoles(g: Ctx, v: View, from: number, to: number): void {
  for (const { x, pic } of holes) if (x + HOLE.x > from && x - HOLE.x < to) g.drawImage(pic, sx(v, x) - HOLE.x, sy(v, 0) - HOLE.y);
}

/** Loose things in front of the fighters: cloud, dust, sparks. */
export function drawFront(g: Ctx, v: View, t: number, calm: boolean, _scars: Scars): void {
  PLACES[v.stage].front(g, v, t, calm);
}

/** The stage as a small picture for the menu. */
export function drawStageThumb(g: Ctx, stage: StageId): void {
  g.imageSmoothingEnabled = false;
  g.drawImage(kept(`thumb ${stage}`, () => [picture(96, 54, PLACES[stage].thumb)])[0], 0, 0);
}

/** Lights the floor's pattern between two places on the stage. */
export function lightFloor(g: Ctx, v: View, from: number, to: number, c: Shade): void {
  const [a, z] = [Math.max(0, Math.round(from), Math.floor(v.left)), Math.min(S, Math.round(to), Math.ceil(v.left + v.w))];
  if (z <= a || BACK + v.up > 224) return;
  g.drawImage(light(v.stage, c), a, 0, z - a, LOW - BACK, Math.round(a - v.left), BACK + v.up, z - a, LOW - BACK);
  drawHoles(g, v, a, z);
}

const shadows = (): Pic[] => kept('shadow', () => [23, 18, 13].map((r) => picture(60, 12, (g) => shape(g, around(30, 6, 20, () => r, 0, 0.2), 'shadow'))));
export function drawShadow(g: Ctx, v: View, x: number, y: number, wide: number): void {
  const k = y < 14 ? 0 : y < 46 ? 1 : 2;
  const s = shadows()[Math.max(0, Math.min(2, k + wide))];
  g.drawImage(s, sx(v, x) - 30, sy(v, 0) - 5);
}
