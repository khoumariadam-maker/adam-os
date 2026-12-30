// Small pictures the effects are made of, painted once: stars, shields, dust, shots. Hard pixels only.

import { box, picture, type Ctx, type Pic } from '../../threadline/kit';
import { C, type Shade } from './palette';

export type P2 = readonly [number, number];

/** A filled shape without smoothing. No colour: cuts a hole. */
export function shape(g: Ctx, pts: readonly P2[], colour: Shade | null): void {
  let lo = Infinity;
  let hi = -Infinity;
  for (const [, y] of pts) {
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
  }
  if (colour) g.fillStyle = C[colour];
  // Nothing here is taller than the picture.
  for (let y = Math.max(-8, Math.floor(lo)); y <= Math.min(240, hi); y++) {
    const cuts: number[] = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [[ax, ay], [bx, by]] = [pts[i], pts[j]];
      if (ay > y + 0.5 !== by > y + 0.5) cuts.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
    }
    cuts.sort((a, b) => a - b);
    for (let k = 0; k + 1 < cuts.length; k += 2) {
      const [x0, x1] = [Math.ceil(cuts[k] - 0.5), Math.floor(cuts[k + 1] - 0.5)];
      if (x1 < x0) continue;
      if (colour) g.fillRect(x0, y, x1 - x0 + 1, 1);
      else g.clearRect(x0, y, x1 - x0 + 1, 1);
    }
  }
}

export const around = (cx: number, cy: number, n: number, r: (i: number) => number, turn = 0, flatY = 1): P2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r(i), cy + Math.sin(a) * r(i) * flatY] as const;
  });

const seedy = (n: number) => {
  const x = Math.sin(n * 91.7 + 3.1) * 9731.3;
  return x - Math.floor(x);
};

const cache = new Map<string, { pics: Pic[]; used: number }>();
let now = 0;
/** Painted the first time it is asked for, and then kept. */
export function kept(name: string, make: () => Pic[]): Pic[] {
  let p = cache.get(name);
  if (!p) cache.set(name, (p = { pics: make(), used: now }));
  p.used = now;
  return p.pics;
}
/** A new fight: what the last few didn't need goes. Asked for again, it is painted again. */
export function age(): void {
  now++;
  cache.forEach((p, name) => {
    if (now - p.used > 3) cache.delete(name);
  });
}
/** For checks: the bytes of all of them. */
export const picBytes = (): number => Array.from(cache.values()).reduce((n, p) => n + p.pics.reduce((m, c) => m + c.width * c.height * 4, 0), 0);

/** A hit: a jagged star that opens, goes hollow and leaves only its tips. Five pictures. */
export function star(r: number, spikes: number, main: Shade, bright: Shade, seed: number): Pic[] {
  return kept(`star${r}.${spikes}${main}${bright}${seed}`, () => {
    const size = Math.ceil(r * 2.6);
    const mid = size / 2;
    const len = (i: number, k: number) => (i % 2 ? r * 0.32 : r * (0.66 + seedy(i + seed * 17) * 0.44)) * k;
    const turn = seedy(seed) * 3;
    const tips = (g: Ctx, from: number, to: number, w: number, colour: Shade) => {
      for (let i = 0; i < spikes; i++) {
        const a = turn + (i / spikes) * Math.PI * 2;
        const l = r * (0.66 + seedy(i * 2 + seed * 17) * 0.44);
        const [c, s] = [Math.cos(a), Math.sin(a)];
        shape(g, [[mid + c * l * from - s * w, mid + s * l * from + c * w], [mid + c * l * to, mid + s * l * to], [mid + c * l * from + s * w, mid + s * l * from - c * w]], colour);
      }
    };
    return [
      picture(size, size, (g) => {
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 0.7), turn), main);
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 0.52), turn), 'white');
      }),
      picture(size, size, (g) => {
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 1.08), turn), main);
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 0.8), turn), bright);
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 0.55), turn), 'white');
      }),
      picture(size, size, (g) => {
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 1.16), turn), main);
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 0.7), turn), 'white');
        shape(g, around(mid, mid, spikes * 2, (i) => len(i, 0.5), turn), null);
      }),
      picture(size, size, (g) => {
        tips(g, 0.72, 1.24, r * 0.09, main);
        tips(g, 0.86, 1.18, r * 0.05, 'white');
      }),
      picture(size, size, (g) => tips(g, 1.04, 1.26, Math.max(1, r * 0.05), main)),
    ];
  });
}

/** The guard: a chip package with its pins, seen from the front, that rings when it is hit. Four pictures. */
export function shield(main: Shade, dark: Shade, big: boolean): Pic[] {
  return kept(`shield${main}${big}`, () => [0, 1, 2, 3].map((k) => picture(48, 72, (g) => {
    const [w, h] = big ? [15 + k * 2, 50 + k * 4] : [11 + k, 42 + k * 2];
    const [x, y] = [24 - w / 2, 36 - h / 2];
    const cut = 5;
    const oct = (d: number): P2[] => [[x + cut + d, y + d], [x + w - cut - d, y + d], [x + w - d, y + cut + d], [x + w - d, y + h - cut - d], [x + w - cut - d, y + h - d], [x + cut + d, y + h - d], [x + d, y + h - cut - d], [x + d, y + cut + d]];
    // Pins first; they stay behind when the package fades.
    for (let py = y + 6; py < y + h - 5; py += 6) {
      box(g, x - 4 - k, py, 4, 2, C[k > 1 ? dark : main]);
      box(g, x + w + k, py, 4, 2, C[k > 1 ? dark : main]);
    }
    if (k < 3) shape(g, oct(0), main);
    if (k < 2) shape(g, oct(k ? 2 : 1.4), k ? dark : 'white');
    if (k === 2) shape(g, oct(1.4), null);
    if (k === 0) shape(g, oct(4), main);
  })));
}

/** A puff off the floor: a handful of squares that spread and shrink. Five pictures; it drifts to the right. */
export const dust = (main: Shade, dark: Shade): Pic[] =>
  kept(`dust${main}`, () => [0, 1, 2, 3, 4].map((k) => picture(34, 18, (g) => {
    for (let i = 0; i < 7; i++) {
      const s = Math.round((5 - Math.abs(i - 3) * 0.7) * (1 - k * 0.19));
      if (s < 1) continue;
      const x = 4 + i * 2 * (1 + k * 0.32) + seedy(i) * 3;
      const y = 17 - s - seedy(i + 9) * (2 + k * 2.4);
      box(g, x, y, s, s, C[dark]);
      if (s > 1) box(g, x, y, s - 1, s - 1, C[main]);
    }
  })));

/** A ring that runs out from a point, eight-cornered like a trace round a hole. */
export const ripple = (main: Shade, bright: Shade): Pic[] =>
  kept(`ripple${main}`, () => [10, 20, 31, 42, 52, 60].map((r, k) => picture(128, 128, (g) => {
    const t = [7, 6, 5, 4, 3, 2][k];
    shape(g, around(64, 64, 8, () => r, Math.PI / 8), main);
    shape(g, around(64, 64, 8, () => r - t * 0.4, Math.PI / 8), bright);
    shape(g, around(64, 64, 8, () => r - t, Math.PI / 8), null);
  })));

/** Puts a picture with its middle at (x, y), turned the way it flies. */
export function stamp(g: Ctx, p: Pic, x: number, y: number, face: 1 | -1): void {
  if (face === 1) return g.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2));
  g.save();
  g.translate(Math.round(x + p.width / 2), Math.round(y - p.height / 2));
  g.scale(-1, 1);
  g.drawImage(p, 0, 0);
  g.restore();
}
