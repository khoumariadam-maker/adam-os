// More small pictures for blows: spikes that fly one way, rings of pushed air, glints. Painted once, hard pixels only.

import { box, picture, type Ctx, type Pic } from '../../threadline/kit';
import { C, type Shade } from './palette';
import { around, kept, shape, type P2 } from './pics';

const seedy = (n: number) => {
  const x = Math.sin(n * 71.3 + 5.9) * 6143.7;
  return x - Math.floor(x);
};

/** Where a blow sends its sparks: along the floor, up and away, straight up, or down. Forward is to the right. */
export type Way = 'flat' | 'rise' | 'up' | 'down';
const TURN: Record<Way, number> = { flat: 0, rise: -0.5, up: -1.32, down: 1.05 };

/** A sheaf of spikes that leaves the point of the hit: short and fat, long, hollow, only tips. Five pictures; the hit is in the middle. */
export function spray(way: Way, big: boolean, main: Shade, bright: Shade): Pic[] {
  return kept(`spray${way}${big}${main}${bright}`, () => {
    const r = big ? 62 : 34;
    const size = r * 2 + 6;
    const mid = size / 2;
    const n = big ? 9 : 6;
    const wide = big ? 1.25 : 1;
    const dart = (g: Ctx, i: number, from: number, to: number, w: number, c: Shade | null) => {
      const u = i / (n - 1) - 0.5;
      const a = TURN[way] + u * wide + (seedy(i) - 0.5) * 0.16;
      // The ones in the middle fly furthest.
      const len = r * (1 - Math.abs(u) * 0.9) * (0.72 + seedy(i + 9) * 0.28);
      const at = (d: number, off: number): P2 => [mid + Math.cos(a) * d - Math.sin(a) * off, mid + Math.sin(a) * d + Math.cos(a) * off];
      const fat = w * (1 - Math.abs(u) * 0.7);
      shape(g, [at(len * from, 0), at(len * (from * 0.4 + to * 0.6), fat), at(len * to, 0), at(len * (from * 0.4 + to * 0.6), -fat)], c);
    };
    const all = (g: Ctx, from: number, to: number, w: number, c: Shade) => {
      for (let i = 0; i < n; i++) dart(g, i, from, to, w, c);
    };
    const w = big ? 5.4 : 3.4;
    return [
      picture(size, size, (g) => {
        all(g, 0, 0.6, w, main);
        all(g, 0, 0.5, w * 0.6, 'white');
      }),
      picture(size, size, (g) => {
        all(g, 0.06, 1, w, main);
        all(g, 0.08, 0.86, w * 0.64, bright);
        all(g, 0.1, 0.7, w * 0.36, 'white');
      }),
      picture(size, size, (g) => {
        all(g, 0.4, 1, w * 0.7, main);
        all(g, 0.5, 0.94, w * 0.34, 'white');
      }),
      picture(size, size, (g) => all(g, 0.7, 1.02, w * 0.42, main)),
      picture(size, size, (g) => all(g, 0.88, 1.03, Math.max(0.8, w * 0.2), main)),
    ];
  });
}

/** A ring of air seen from the side, for whoever goes through it: it opens and thins out. Six pictures. */
export const hoop = (main: Shade, bright: Shade): Pic[] =>
  kept(`hoop${main}${bright}`, () => [12, 21, 30, 38, 44, 48].map((r, k) => picture(40, 104, (g) => {
    const t = [5, 5, 4, 3, 2, 1.4][k];
    const ring = (d: number): P2[] => around(20, 52, 22, () => 1).map(([x, y]) => [20 + (x - 20) * Math.max(0.5, r * 0.36 - d * 0.7), 52 + (y - 52) * (r - d)] as const);
    shape(g, ring(0), main);
    shape(g, ring(t * 0.35), k < 4 ? bright : main);
    shape(g, ring(t), null);
    // It falls apart at last.
    if (k > 3) for (let y = 4; y < 104; y += k === 4 ? 12 : 7) g.clearRect(0, y, 40, k === 4 ? 4 : 4);
  })));

/** The same ring lying flat, for whoever leaves the ground or is driven into it. Six pictures, wide and low. */
export const flatRing = (main: Shade, bright: Shade): Pic[] =>
  kept(`flat${main}${bright}`, () => [14, 28, 42, 54, 64, 70].map((r, k) => picture(148, 40, (g) => {
    const t = [6, 7, 6, 5, 3.4, 2][k];
    const ring = (d: number): P2[] => around(74, 20, 28, () => 1).map(([x, y]) => [74 + (x - 74) * (r - d), 20 + (y - 20) * Math.max(0.6, r * 0.24 - d * 0.42)] as const);
    shape(g, ring(0), main);
    shape(g, ring(t * 0.4), k < 4 ? bright : main);
    shape(g, ring(t), null);
    if (k > 3) for (let x = 2; x < 148; x += k === 4 ? 16 : 9) g.clearRect(x, 0, k === 4 ? 4 : 5, 40);
  })));

/** Light on an edge: four thin rays that flash up and are gone. Five pictures. */
export const glint = (main: Shade): Pic[] =>
  kept(`glint${main}`, () => [6, 17, 22, 14, 6].map((r, k) => picture(48, 48, (g) => {
    const w = [2, 3, 2, 1.4, 1][k];
    const cross = (len: number, fat: number, c: Shade) => {
      shape(g, [[24 - len, 24], [24, 24 - fat], [24 + len, 24], [24, 24 + fat]], c);
      shape(g, [[24, 24 - len], [24 + fat, 24], [24, 24 + len], [24 - fat, 24]], c);
    };
    cross(r, w, main);
    cross(r * 0.72, w * 0.6, 'white');
    if (k < 3) shape(g, around(24, 24, 8, () => w + 2 - k * 0.5), 'white');
  })));

/** The same ring as `ripple`, but it closes: something is caught. Five pictures. */
export const close = (main: Shade): Pic[] =>
  kept(`close${main}`, () => [40, 31, 22, 14, 7].map((r, k) => picture(88, 88, (g) => {
    const t = [2, 3, 4, 5, 7][k];
    shape(g, around(44, 44, 8, () => r, Math.PI / 8), main);
    shape(g, around(44, 44, 8, () => r - t * 0.4, Math.PI / 8), 'white');
    shape(g, around(44, 44, 8, () => r - t, Math.PI / 8), null);
    // Four corners, like a frame that snaps shut.
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [x, y] = [44 + sx * r * 0.98, 44 + sy * r * 0.98];
      box(g, sx < 0 ? x : x - 7, y - 1, 7, 2, C.white);
      box(g, x - 1, sy < 0 ? y : y - 7, 2, 7, C.white);
    }
  })));
