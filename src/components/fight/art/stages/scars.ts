// What a fight leaves behind: holes in the floor, and walls that crack, lose pieces and break open. Every place
// says what it is made of; the way it breaks is the same everywhere.

import { hash, line, picture, type Ctx, type Pic } from '../../../threadline/kit';
import { C, type Shade } from '../palette';
import { kept, type P2 } from '../pics';
import { b, disc, LOW, poly, type Paint } from './parts';

export interface Stuff {
  /** The dark inside. */
  pit: Shade;
  /** The broken edge, and the side of it that catches light. */
  core: Shade;
  edge: Shade;
  /** A piece of the surface. */
  plate: Shade;
  plateLit: Shade;
}

/** A crack: runs from a point in a direction, turning as it goes. Dark, with a light lower lip. */
function crack(g: Ctx, x: number, y: number, a: number, len: number, flat: number, seed: number, dark: Shade, lip: Shade | null): void {
  let turn = a;
  for (let i = 0, left = len; left > 0; i++) {
    const step = Math.min(left, 4 + hash(seed + i) * 6);
    turn = a + (hash(seed + i * 3 + 1) - 0.5) * 1.5;
    const [nx, ny] = [x + Math.cos(turn) * step, y + Math.sin(turn) * step * flat];
    if (lip) line(g, x, y + 1, nx, ny + 1, C[lip]);
    line(g, x, y, nx, ny, C[dark]);
    if (i === 0 && len > 12) line(g, x + 1, y, nx + 1, ny, C[dark]);
    if (i === 1 && len > 16) crack(g, nx, ny, turn + (hash(seed + 9) > 0.5 ? 0.9 : -0.9), len * 0.4, flat, seed + 31, dark, lip);
    [x, y, left] = [nx, ny, left - step];
  }
}

export const HOLE = { w: 128, h: 56, x: 64, y: 30 };
/** A hole in the floor. `heat`: 2 just struck, 1 cooling, 0 cold. The middle of the hole is at HOLE.x, HOLE.y. */
export function crater(place: string, big: boolean, heat: number, own: readonly [Shade, Shade], m: Stuff, inside: (g: Ctx, r: number) => void): Pic {
  return kept(`crater ${place} ${big} ${heat}`, () => [picture(HOLE.w, HOLE.h, (g) => {
    const { x, y } = HOLE;
    const [rx, flat] = [big ? 35 : 23, 0.3];
    const seed = big ? 40 : 7;
    const n = big ? 11 : 8;
    const dark: Shade = heat ? own[2 - heat] : m.pit;
    for (let i = 0; i < n; i++) {
      const a = ((i + hash(seed + i) * 0.7) / n) * Math.PI * 2;
      crack(g, x + Math.cos(a) * rx * 0.9, y + Math.sin(a) * rx * flat * 0.9, a, (big ? 15 : 9) + hash(seed + i * 5) * 13, 0.42, seed + i * 13, dark, m.edge);
    }
    // Pieces of the floor stand up round the hole: the ones behind it first.
    const slab = (i: number) => {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      const wide = (Math.PI / n) * (0.7 + hash(seed + i * 7) * 0.35);
      const up = (big ? 6 : 4) + hash(seed + i * 11) * (big ? 8 : 5);
      const p = (d: number, r: number, lift: number): P2 => [x + Math.cos(a + d) * rx * r, y + Math.sin(a + d) * rx * r * flat - lift];
      const lean = (hash(seed + i * 2) - 0.5) * 0.3;
      poly(g, [p(-wide, 0.96, -1), p(-wide * 0.7 + lean, 1.14, up), p(wide * 0.5 + lean, 1.2, up * 0.7), p(wide, 0.98, -1)], m.core);
      poly(g, [p(-wide * 0.9, 1, 0), p(-wide * 0.7 + lean, 1.17, up), p(wide * 0.5 + lean, 1.22, up * 0.7), p(wide * 0.8, 1.03, 0)], Math.sin(a) < 0 ? m.plate : m.core);
      const [q, r] = [p(-wide * 0.7 + lean, 1.17, up), p(wide * 0.5 + lean, 1.22, up * 0.7)];
      line(g, q[0], q[1], r[0], r[1], C[m.plateLit]);
    };
    for (let i = 0; i < n; i++) if (Math.sin(((i + 0.5) / n) * Math.PI * 2) < 0.1) slab(i);
    disc(g, x, y, rx, m.edge, flat);
    disc(g, x, y + 0.6, rx - 1.4, m.core, flat);
    disc(g, x, y + 2, rx - 3, m.pit, flat * 0.86);
    inside(g, rx);
    if (heat) {
      for (let i = 0; i < 5; i++) line(g, x - rx * 0.6 + i * rx * 0.24, y + 3 + (i % 2) * 2, x - rx * 0.6 + (i + 1) * rx * 0.24, y + 3 + ((i + 1) % 2) * 2, C[own[2 - heat]]);
    }
    for (let i = 0; i < n; i++) if (Math.sin(((i + 0.5) / n) * Math.PI * 2) >= 0.1) slab(i);
    // Crumbs.
    for (let i = 0; i < (big ? 14 : 8); i++) {
      const a = hash(seed + i * 17) * Math.PI * 2;
      const r = rx * (1.2 + hash(seed + i * 19) * 0.45);
      const s = hash(seed + i * 23) > 0.6 ? 3 : 2;
      const [px, py] = [x + Math.cos(a) * r, y + 2 + Math.sin(a) * r * flat];
      b(g, px, py, s, s, m.plate);
      b(g, px, py, s, 1, m.plateLit);
    }
  })])[0];
}

export const WALL = { w: 46, top: -118, foot: 182, front: 26, side: 36 };
export interface WallLook extends Stuff {
  /** The whole wall, as the left one. */
  paint: (g: Ctx, side: 0 | 1) => void;
  /** What is behind it. */
  behind: Paint;
  /** Loose ends across the hole: wires, bars. */
  loose: Paint;
}

const ragged = (cx: number, cy: number, w: number, h: number, seed: number, k = 1): P2[] =>
  Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = (0.8 + hash(seed + i * 3) * 0.34 - (i % 2) * 0.09) * k;
    // Squarer than an egg: things break along their seams.
    const q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62;
    return [cx + q(Math.cos(a)) * w * r, cy + q(Math.sin(a)) * h * r] as const;
  });

/** The wall at the end of the stage: level 0 whole, 1 cracked, 2 with pieces missing, 3 broken open. */
export function wall(place: string, side: 0 | 1, level: number, m: WallLook): Pic {
  const { w, top } = WALL;
  return kept(`wall ${place} ${side} ${level}`, () => [picture(w, LOW - top, (g) => {
    if (side) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    g.translate(0, -top);
    m.paint(g, side);
    if (!level) return;
    // Damage stays on the wall; nothing is drawn into the air next to it.
    g.globalCompositeOperation = 'source-atop';
    const seed = side ? 90 : 30;
    // Where bodies hit: by the floor, half way up, and near the top.
    const spots: Array<[number, number, number]> = [[21, 124, 1], [19, 26, 0.8], [22, -62, 0.7]];
    const web = (x: number, y: number, n: number, len: number, s: number) => {
      for (let i = 0; i < n; i++) crack(g, x, y, ((i + hash(s + i) * 0.6) / n) * Math.PI * 2, len * (0.6 + hash(s + i * 3) * 0.7), 1, s + i * 7, m.pit, m.edge);
    };
    /** A piece gone: you see the core, and a lit lower lip. */
    const bite = (x: number, y: number, rw: number, rh: number, s: number) => {
      poly(g, ragged(x, y + 1, rw, rh, s, 1.1), m.edge);
      poly(g, ragged(x, y, rw, rh, s), m.core);
      poly(g, ragged(x + 1, y - 1, rw * 0.7, rh * 0.7, s), m.pit);
    };
    spots.forEach(([x, y, k], i) => {
      if (level === 1) web(x, y, i ? 5 : 7, 24 * k, seed + i * 50);
      else web(x, y, 9, (level === 2 ? 34 : 42) * k, seed + i * 50);
    });
    if (level === 2) {
      bite(23, 118, 9, 14, seed + 3);
      bite(9, 142, 6, 8, seed + 5);
      bite(32, 92, 5, 9, seed + 8);
      bite(20, 24, 9, 10, seed + 9);
      bite(28, -64, 8, 11, seed + 12);
    }
    if (level === 3) {
      const gaps: Array<[number, number, number, number, number]> = [[20, 116, 19, 44, seed + 3], [23, 14, 12, 22, seed + 9]];
      for (const [x, y, rw, rh, s] of gaps) {
        poly(g, ragged(x, y + 1, rw, rh, s, 1.18), m.edge);
        poly(g, ragged(x, y, rw, rh, s, 1.14), m.core);
      }
      // What is behind it shows in the holes only.
      const back = picture(w, LOW - top, (h) => {
        h.translate(0, -top);
        for (const [x, y, rw, rh, s] of gaps) poly(h, ragged(x, y, rw, rh, s), 'base');
        h.globalCompositeOperation = 'source-atop';
        m.behind(h);
      });
      g.drawImage(back, 0, top);
      m.loose(g);
      // Its edge is eaten away too.
      poly(g, [[40, 76], [34, 86], [32, 97], [34, 104], [30, 116], [33, 127], [31, 139], [35, 148], [40, 152]], null);
      // The top is gone.
      poly(g, [[0, top - 2], [w, top - 2], [w, -60], [35, -64], [31, -54], [26, -70], [20, -58], [13, -76], [8, -66], [0, -82]], m.core);
      poly(g, [[0, top - 2], [w, top - 2], [w, -63], [35, -67], [31, -57], [26, -73], [20, -61], [13, -79], [8, -69], [0, -85]], null);
    }
    // What fell off lies at its foot.
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < (level === 1 ? 4 : level * 6); i++) {
      const s = 2 + Math.floor(hash(seed + i * 3) * (level + 1));
      const [x, y] = [hash(seed + i * 5) * 40, 180 + hash(seed + i * 7) * 14];
      b(g, x, y - s, s + 1, s, m.plate);
      b(g, x, y - s, s + 1, 1, m.plateLit);
      b(g, x, y, s + 1, 1, m.pit);
    }
  })])[0];
}
