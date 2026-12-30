// Pieces of the place: what comes loose under someone's power or out of a broken wall, and the cracks it leaves in the floor.

import type { StageId } from '@/lib/games/fight';
import { box, line, picture, type Ctx, type Pic } from '../../threadline/kit';
import { sx, sy, type View } from './fx';
import { C, type Shade } from './palette';
import { kept, shape, type P2 } from './pics';
import type { Crack, Stone } from './show';
import { crumbs } from './stage';

const seedy = (n: number) => {
  const x = Math.sin(n * 63.1 + 2.7) * 5279.9;
  return x - Math.floor(x);
};

/** What the floor of each place breaks into, from its own crumbs: a lit edge over them so they stand out in the dark, and a spot of something else. */
const STUFF: Record<StageId, readonly [Shade, Shade]> = {
  board: ['silk', 'padLight'],
  cloud: ['lavenderDark', 'cobaltPale'],
  scrap: ['bootLight', 'slate'],
  psu: ['slate', 'warn'],
};
/** Half the width of the three sizes. */
const R = [2.6, 4.6, 7.6] as const;
const TURNS = 6;

/** A piece in one of its turns: a crooked slab with a lit top, a thick dark side and an inked edge. */
const rocks = (stage: StageId): Pic[] => kept(`rocks${stage}`, () => R.flatMap((r, size) => Array.from({ length: TURNS }, (_, k) => picture(24, 24, (g) => {
  const [hi, spot] = STUFF[stage];
  const [mid, lo] = crumbs(stage);
  const turn = (k / TURNS) * Math.PI + 0.3;
  // A block that broke off: four corners pushed in by chance, one of them gone, so it is never round.
  const box5: P2[] = [[-1, -0.72], [0.62, -0.8], [1, -0.3], [0.9, 0.74], [-0.86, 0.62]];
  const at = (grow: number, dx = 0, dy = 0): P2[] => box5.map(([x, y], i) => {
    const [px, py] = [x * (r + grow) * (0.92 + seedy(i + size * 7) * 0.2), y * (r + grow) * (0.9 + seedy(i + 30 + size) * 0.2)];
    return [12 + dx + px * Math.cos(turn) - py * Math.sin(turn), 12 + dy + px * Math.sin(turn) + py * Math.cos(turn)] as const;
  });
  shape(g, at(2), 'base');
  if (size) shape(g, at(1.6, 0, 1.6), 'base');
  shape(g, at(0.4, 0, size ? 1.4 : 0), lo);
  shape(g, at(0, 0, -0.4), hi);
  shape(g, at(-0.5, 0.5 + size * 0.2, 0.5 + size * 0.3), mid);
  if (size === 2) box(g, 13, 11, 3, 2, C[spot]);
}))));
export const rockJob = (stage: StageId) => (): void => void rocks(stage);

/** The small ones hang behind the fighters, the big ones in front. */
export function drawStones(g: Ctx, list: readonly Stone[], v: View, front: boolean): void {
  if (!list.length) return;
  const pics = rocks(v.stage);
  for (const p of list) {
    if (p.size > 0 !== front) continue;
    const k = ((Math.floor(p.turn * 1.4) % TURNS) + TURNS) % TURNS;
    g.drawImage(pics[p.size * TURNS + k], sx(v, p.x) - 12, sy(v, p.y + R[p.size]) - 12);
  }
}

const [CW, CH] = [168, 48];
/** Cracks that run out from his feet over the floor, seen flat: four stages of growth, glowing or cold. */
const cracks = (c: Shade | null): Pic[] => kept(`cracks${c}`, () => [0.3, 0.55, 0.8, 1].map((grow) => picture(CW, CH, (g) => {
  const [mx, my] = [CW / 2, 20];
  const arm = (i: number, x: number, y: number, a: number, len: number, deep: number) => {
    let [px, py] = [x, y];
    const n = Math.max(2, Math.round(len / 9));
    for (let j = 0; j < n; j++) {
      const turn = a + (seedy(i * 13 + j * 5) - 0.5) * 1.1;
      const [qx, qy] = [px + (Math.cos(turn) * len) / n, py + (Math.sin(turn) * len * 0.3) / n];
      const near = j < n * 0.5 && !deep;
      line(g, px, py + 1, qx, qy + 1, C[c ? 'base' : 'boardDark']);
      line(g, px, py, qx, qy, C[c ?? 'base']);
      if (near) line(g, px, py - 1, qx, qy - 1, C[c ? 'white' : 'base']);
      if (!deep && j === Math.floor(n * 0.55)) arm(i + 40, qx, qy, a + (seedy(i) > 0.5 ? 0.8 : -0.8), len * 0.42, 1);
      [px, py] = [qx, qy];
    }
  };
  for (let i = 0; i < 10; i++) arm(i, mx + (seedy(i + 3) - 0.5) * 18, my, (i / 10) * Math.PI * 2 + seedy(i + 20) * 0.4, grow * (52 + seedy(i + 60) * 26), 0);
  if (!c) return;
  // The hole of light in the middle.
  shape(g, Array.from({ length: 12 }, (_, i) => [mx + Math.cos((i / 12) * 6.283) * 20 * grow, my + Math.sin((i / 12) * 6.283) * 5 * grow] as const), c);
  shape(g, Array.from({ length: 12 }, (_, i) => [mx + Math.cos((i / 12) * 6.283) * 13 * grow, my + Math.sin((i / 12) * 6.283) * 3 * grow] as const), 'white');
})));
export const crackJobs = (glow: Shade): Array<() => void> => [() => void cracks(glow), () => void cracks(null)];

export function drawCracks(g: Ctx, list: readonly Crack[], v: View): void {
  for (const c of list) {
    const k = Math.max(0, Math.min(3, Math.floor(c.grown * 4 - 0.01)));
    if (c.grown > 0.02) g.drawImage(cracks(c.hot > 0 ? c.c : null)[k], sx(v, c.x) - CW / 2, sy(v, 0) - 20);
  }
}
