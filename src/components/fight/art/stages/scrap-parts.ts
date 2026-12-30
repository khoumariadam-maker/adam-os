// The things the Recycle Bin is full of.

import { cable, fade, hash, line, picture, type Ctx, type Pic } from '../../../threadline/kit';
import { C, type Shade } from '../palette';
import { kept, type P2 } from '../pics';
import { b, disc, LOW, poly } from './parts';
import { WALL, type Stuff, type WallLook } from './scars';

/** A dead monitor, w wide, seen a little from the side. Its glass is at (4, 4), w - 12 by half of w. */
export function monitor(g: Ctx, x: number, y: number, w: number): void {
  const h = Math.round(w * 0.5) + 9;
  poly(g, [[x + w - 4, y + 1], [x + w + 5, y + 5], [x + w + 5, y + h - 6], [x + w - 4, y + h]], 'stagesDust0');
  b(g, x, y, w - 3, h, 'stagesJunk2');
  b(g, x, y, w - 3, 1, 'stagesJunkLit');
  b(g, x, y, 1, h, 'stagesJunkLit');
  b(g, x, y + h - 1, w - 3, 1, 'stagesJunk0');
  b(g, x + 3, y + 3, w - 10, Math.round(w * 0.5) + 2, 'stagesDust0');
  b(g, x + 4, y + 4, w - 12, Math.round(w * 0.5), 'base');
  line(g, x + w - 14, y + 6, x + w - 18, y + 10, C.stagesJunk1);
  b(g, x + w - 9, y + h - 3, 3, 1, 'stagesDust0');
}

/** A piece of an old board, trodden into the ground: corners, and which way its traces run. */
export interface Shard { pts: P2[]; x: number; y: number; w: number; h: number; seed: number }
export const GROUND: Shard[] = (() => {
  const out: Shard[] = [];
  const rows: Array<[y: number, h: number, step: number]> = [[171, 9, 74], [184, 12, 96], [201, 15, 112]];
  rows.forEach(([y0, h, step], r) => {
    for (let i = 0; i * step < 600; i++) {
      const s = r * 50 + i;
      const x = i * step - 30 + r * 37 + hash(s + 2) * 26;
      const y = y0 + hash(s + 8) * 3;
      const w = 40 + r * 6 + hash(s + 4) * 26;
      const j = (n: number) => (hash(s * 3 + n) - 0.5) * 7;
      out.push({ x, y, w, h, seed: s, pts: [[x + j(1), y + 1], [x + w * 0.4, y - 1], [x + w + j(2), y + j(3) * 0.3], [x + w + 5 + j(4), y + h * 0.6], [x + w * 0.7, y + h], [x + 7 + j(5), y + h - 1]] });
    }
  });
  return out;
})();

/** The shard itself, or with a colour only its traces. */
export function board(g: Ctx, s: Shard, only?: Shade): void {
  const { x, y, w, h, seed } = s;
  // Most are green, some are the cheap brown kind.
  const brown = seed % 4 === 1;
  if (!only) {
    poly(g, s.pts.map(([px, py]) => [px, py + 2] as const), 'stagesDust0');
    poly(g, s.pts.map(([px, py]) => [px, py + 1] as const), brown ? 'stagesJunk0' : 'pad');
    poly(g, s.pts, brown ? 'stagesJunk1' : 'board');
  }
  const c: Shade = only ?? (brown ? 'pad' : 'track');
  const n = h > 13 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const yy = y + 3 + i * 4;
    const [a, z] = [x + 8 + i * 4, x + w - 5 - hash(seed + i) * 14];
    const bend = a + (z - a) * (0.3 + hash(seed + i * 5) * 0.4);
    line(g, a, yy, bend, yy, C[c]);
    line(g, bend, yy, bend + 3, yy + 2, C[c]);
    line(g, bend + 3, yy + 2, z, yy + 2, C[c]);
    b(g, a - 2, yy - 1, 3, 3, only ?? 'pad');
    if (z > bend + 8) b(g, z, yy + 1, 3, 3, only ?? 'pad');
  }
  if (only) return;
  if (seed % 3 === 0) {
    b(g, x + w * 0.62, y + 1, 9, 5, 'base');
    b(g, x + w * 0.62, y + 1, 9, 1, 'stagesJunk1');
  }
  // Dust has crept over one end of it.
  const right = seed % 2 === 0;
  fade(g, right ? x + w * 0.6 : x - 6, y - 1, w * 0.4 + 12, h + 3, C.stagesGround, (px, py) => {
    const u = px / (w * 0.4 + 12);
    return (right ? u : 1 - u) * 1.5 - 0.35 + Math.sin(py * 1.3 + seed) * 0.16;
  });
}

/** A file somebody crumpled up, in four turns. */
export const paper = (): Pic[] => kept('scrap paper', () => [0, 1, 2, 3].map((k) => picture(16, 16, (g) => {
  const a0 = (k * Math.PI) / 2 + 0.3;
  const ring = (r: number, n: number, dx = 0, dy = 0): P2[] => Array.from({ length: n }, (_, i) => {
    const a = a0 + (i / n) * Math.PI * 2;
    const q = r * (0.84 + hash(i + 3) * 0.3);
    return [8 + dx + Math.cos(a) * q, 8 + dy + Math.sin(a) * q] as const;
  });
  poly(g, ring(7, 9), 'stagesJunk1');
  poly(g, ring(6, 9), 'stagesDisc');
  poly(g, ring(4, 7, -1, -1), 'hoodDark');
  for (let i = 0; i < 3; i++) {
    const a = a0 + i * 2.1;
    line(g, 8, 8, 8 + Math.cos(a) * 5, 8 + Math.sin(a) * 5, C.stagesJunk1);
  }
})));

export const STUFF: Stuff = { pit: 'base', core: 'stagesDust0', edge: 'stagesJunk2', plate: 'stagesGround', plateLit: 'stagesJunkLit' };

/** What a bale is made of: ground, three kinds of bits, and the light on them. */
const BALES: ReadonlyArray<readonly [Shade, Shade, Shade, Shade, Shade]> = [
  ['stagesJunk0', 'stagesJunk1', 'stagesGround', 'stagesJunk1', 'stagesJunk2'],
  ['stagesDust0', 'stagesBin', 'stagesJunk1', 'stagesBin', 'stagesBinLit'],
  ['stagesJunk0', 'board', 'stagesJunk1', 'boardLight', 'boardEdge'],
];
/** The walls: scrap pressed into bales, strapped and stacked. */
export const WALL_LOOK: WallLook = {
  ...STUFF, plate: 'stagesJunk1',
  paint(g, side) {
    const { top, foot, front, side: wide } = WALL;
    const H = 38;
    for (let i = 0, y = foot - H; y > top - H; i++, y -= H) {
      const n = i + side * 20;
      const out = i % 2 ? 0 : 2;
      const [f, w] = [front - 2 + out, wide - 2 + out];
      poly(g, [[f, y], [w, y - 5], [w, y + H - 9], [f, y + H]], 'stagesJunk0');
      poly(g, [[0, y], [f, y], [w, y - 5], [0, y - 5]], 'stagesJunk2');
      // Every bale is mostly one kind of thing.
      const kind = BALES[n % BALES.length];
      b(g, 0, y, f, H, kind[0]);
      for (let k = 0; k < 15; k++) {
        const [bw, bh] = [5 + hash(n * 50 + k) * 9, 3 + hash(n * 70 + k) * 4];
        const [bx, by] = [hash(n * 30 + k) * f - 3, y + 2 + hash(n * 90 + k) * (H - 9)];
        const c = kind[1 + (k % 3)];
        b(g, bx, by + bh, Math.min(bw, f - bx), 1, 'stagesDust0');
        b(g, bx, by, Math.min(bw, f - bx), bh, c);
        b(g, bx, by, Math.min(bw, f - bx), 1, kind[4]);
      }
      for (let k = 0; k < 7; k++) b(g, f + 1 + hash(n * 8 + k) * (w - f - 3), y - 1 + k * 4.6, 3, 2, 'stagesJunk1');
      // One bit of colour in each.
      b(g, 4 + hash(n + 3) * 14, y + 8 + hash(n + 5) * 18, 4, 3, i % 3 === 0 ? 'cobaltDark' : i % 3 === 1 ? 'redDark' : 'pad');
      // The straps.
      for (const sx of [6, 17]) {
        b(g, sx, y, 2, H, 'stagesDust0');
        b(g, sx, y, 1, H, 'stagesBinLit');
        line(g, sx, y, sx + 5, y - 5, C.stagesDust0);
      }
      b(g, 0, y, f, 1, 'stagesJunkLit');
      b(g, 0, y + H - 2, f, 2, 'base');
      b(g, w - 1, y - 5, 1, H - 5, 'stagesJunk2');
    }
  },
  behind(g) {
    b(g, 0, WALL.top, WALL.w, 400, 'stagesDust2');
    b(g, 0, 78, WALL.w, 80, 'stagesDust3');
    disc(g, 24, 96, 11, 'stagesDisc');
    disc(g, 24, 96, 4, 'stagesDust3');
    poly(g, [[0, 126], [12, 118], [26, 132], [46, 122], [46, LOW], [0, LOW]], 'stagesJunk1');
    poly(g, [[0, 144], [20, 134], [46, 146], [46, LOW], [0, LOW]], 'stagesJunk0');
    poly(g, [[0, 24], [16, 14], [46, 30], [46, 60], [0, 60]], 'stagesJunk1');
  },
  loose(g) {
    cable(g, 2, 78, 14, 124, -8, C.stagesDust0, 2);
    line(g, 24, 68, 30, 96, C.stagesBinLit);
    line(g, 30, 96, 27, 108, C.stagesBinLit);
    poly(g, [[0, 140], [16, 148], [13, 153], [0, 148]], 'stagesJunk2');
  },
};
