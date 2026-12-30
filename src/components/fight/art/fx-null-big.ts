// Null's three great moments. The change: he stops responding, comes apart, and is put together again in the wrong order.
// Kernel Panic: panels and cuts, two for every blow. Core Dump: everything in memory behind him, and one bright block that
// he pulls out of the other one.

import { RULES } from '@/lib/games/fight';
import { line, type Ctx } from '../../threadline/kit';
import { sx, sy, type Around } from './fx';
import { addresses, b, copy, cube, dump, DUMP_W, hash, panel, panelWidth, PANELS, print, RING, second } from './fx-null-kit';
import { C, type Shade } from './palette';
import { shape } from './pics';

/** The steps of the blows, as in the moves. */
const PANICS = [38, 43, 54, 59, 70, 75, 80, 92];
const SIDES = [50, 62, 74];
const TAKE = 94;
const CRUSH = 144;

/** The ring of addresses round him. `r`: how far out; `front`: the half that is nearer. */
export function ring(g: Ctx, a: Around, r: number, front: boolean, y = 13): void {
  const turn = a.calm ? 0.4 : a.t * 0.021;
  for (let i = 0; i < RING; i++) {
    const at = turn + (i / RING) * 6.283;
    if (Math.sin(at) > 0 !== front) continue;
    // One of them is always wrong: it jumps.
    const jump = a.calm || (a.t + i * 11) % 47 > 3 ? 0 : 5;
    g.drawImage(addresses(a.glow[0])[i], Math.round(a.x + Math.cos(at) * r) - 17, Math.round(a.y - y + Math.sin(at) * r * 0.2) - 4 + jump);
  }
}

/** The power-up scene. */
export function crash(g: Ctx, a: Around, front: boolean): void {
  const { f, x, y, calm, glow } = a;
  const t = f.t;
  const since = t - RULES.FORM_AT;
  if (since < 0) {
    if (!front) {
      // Memory runs up behind him, line by line, and closes in.
      const rows = Math.min(11, Math.floor(t / 4));
      for (let i = 0; i < rows; i++) {
        const w = Math.round(Math.min(150, (t - i * 4) * 9));
        const from = Math.round(hash(i) * 300);
        g.drawImage(dump(i % 3 ? 'nullDust' : glow[2])[i % 7], from, 0, w, 5, Math.round(x - w / 2), y - 6 - i * 9, w, 5);
      }
      // He is still being asked whether he wants to wait. Behind him: he is what this is about.
      if (t > 10) panel(g, 8, x - f.face * 46, y - 82, t - 10, 40, glow[0]);
      if (t > 24) panel(g, 9, x + f.face * 48, y - 58, t - 24, 40, glow[0]);
      if (t > 36) panel(g, 10, x - f.face * 44, y - 34, t - 36, 40, glow[0]);
      return;
    }
    // Squares of him leave, and stop where they are. The longer it takes, the more of him is out there.
    const n = Math.floor(Math.min(1, t / 46) * 26);
    for (let i = 0; i < n; i++) {
      const left = t - (i / 26) * 46;
      const u = 1 - (1 - Math.min(1, left / 14)) ** 2;
      const side = i % 2 ? 1 : -1;
      const [fx, fy] = [side * hash(i) * 9, 8 + hash(i + 7) * 66];
      const [tx, ty] = [side * (22 + hash(i + 3) * 46), 6 + hash(i + 11) * 88];
      const shake = calm || t < 38 ? 0 : (t + i) % 4 < 2 ? 1 : -1;
      cube(g, x + fx + (tx - fx) * u + shake, y - fy - (ty - fy) * u, 3 + hash(i + 5) * 7, i % 4 === 0 ? glow[0] : i % 3 ? 'cloth' : 'clothDark', i % 4 === 0 ? 'white' : 'clothLight');
    }
    return;
  }
  // Out go the pieces, and the ones he needs come back.
  const u = calm ? 1 : Math.min(1, since / 26);
  if (front && !calm && since < 34) {
    for (let i = 0; i < 40; i++) {
      const turn = i * 2.4;
      const back = i % 3 === 0;
      const r = back ? 104 * Math.sin(Math.min(1, since / 30) * Math.PI) : 12 + since * (3 + hash(i) * 3.6);
      cube(g, x + Math.cos(turn) * r, y - 46 - Math.sin(turn) * r * 0.8, back ? 5 : 3 + hash(i + 2) * 9 * (1 - since / 34), i % 4 === 0 ? 'white' : back ? 'cloth' : glow[0]);
    }
    // The hood, thrown off.
    const [hx, hy] = [x - f.face * since * 4.4, y - 78 - since * 5 + since * since * 0.16];
    const spin = since * 0.24;
    const q = (px: number, py: number) => [hx + px * Math.cos(spin) - py * Math.sin(spin), hy + px * Math.sin(spin) + py * Math.cos(spin)] as const;
    shape(g, [q(-15, 8), q(-13, -9), q(0, -16), q(13, -8), q(17, 5), q(6, 3), q(1, 9), q(-6, 4)], 'base');
    shape(g, [q(-13, 6), q(-11, -8), q(0, -14), q(11, -7), q(14, 3), q(6, 1), q(1, 6), q(-6, 2)], 'cloth');
    shape(g, [q(-11, -8), q(0, -14), q(11, -7), q(0, -10)], 'clothLight');
  }
  if (since > 6) ring(g, a, 170 - 104 * (1 - (1 - u) ** 2), front);
}

/** Seconds since blow `at`, or -1. */
const since = (a: Around, at: number) => (a.f.touched === 'hit' && a.f.t >= at ? a.f.t - at : -1);

export function under(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return memory(g, a);
  // Two panels for every blow, all over the picture, always whole. They stay until the last one, then all fall together.
  const { v, f, w, glow } = a;
  PANICS.forEach((at, i) => {
    const t = since(a, at);
    if (t < 0) return;
    for (const k of [0, 1]) {
      const n = i * 2 + k;
      const which = (n * 5 + w.round * 3) % PANELS;
      const half = panelWidth(which, glow[0]) / 2;
      // A place for each: rows from top to bottom, alternately left and right.
      const x = half + 4 + (((n * 0.618 + k * 0.4) % 1) * (v.w - half * 2 - 8));
      panel(g, which, x, 40 + ((n * 47) % 104), t - k * 2, 96 + n * 0.8 - f.t + 12, glow[0]);
    }
  });
}

export function over(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return core(g, a);
  const foe = a.w.fighters[1 - a.f.side];
  const [x, y] = [sx(a.v, foe.x), sy(a.v, foe.y + 40)];
  PANICS.forEach((at, i) => {
    const t = since(a, at);
    if (t < 0 || t > 11) return;
    const last = i === PANICS.length - 1;
    const turn = [0.5, -0.6, 0.12, -0.25, 0.95, -1.05, 0.02, 0.7][i];
    cut(g, x, y, turn, last ? 190 : 62 + i * 5, t / 12, last ? 9 : 5, a.glow[0]);
    if (last) cut(g, x, y, -0.7, 190, t / 12, 9, a.glow[0]);
  });
}

/** One cut: there at once, thickest in the middle, and it falls apart into squares. */
function cut(g: Ctx, x: number, y: number, turn: number, len: number, u: number, thick: number, c: Shade): void {
  const [cx, cy] = [Math.cos(turn), Math.sin(turn)];
  const w = thick * (1 - u);
  if (u < 0.5) {
    const side = (k: number) => [[x - cx * len, y - cy * len], [x + cy * k, y - cx * k], [x + cx * len, y + cy * len], [x - cy * k, y + cx * k]] as const;
    shape(g, side(w + 2), 'base');
    shape(g, side(w), c);
    shape(g, side(w * 0.45), 'white');
    return;
  }
  for (let i = 0; i < 12; i++) {
    const at = (i / 11 - 0.5) * 2 * len;
    cube(g, x + cx * at, y + cy * at + (u - 0.5) * 22 * hash(i), 5 * (1 - u) + 1, i % 3 ? c : 'white');
  }
}

/** Core Dump, behind them: the whole picture is memory. It gets emptier with every blow, and at the end there is none. */
function memory(g: Ctx, a: Around): void {
  const { f, v, glow, calm } = a;
  if (f.touched !== 'hit' || f.t < 30) return;
  const t = f.t;
  const open = Math.min(1, (t - 30) / 10);
  const after = t - CRUSH;
  b(g, 0, 104 - 112 * open, v.w, 224 * open, 'base');
  const rows = 25;
  for (let i = 0; i < rows; i++) {
    const y = -4 + i * 9;
    if (Math.abs(y - 104) > 112 * open) continue;
    // A line that has been read is gone.
    const read = after > 0 ? after * 26 - Math.abs(i - 11) * 14 : t > TAKE ? ((t - TAKE) / 50) * v.w * hash(i * 3) : 0;
    const w = Math.round(v.w - Math.max(0, read));
    if (w < 4) continue;
    const from = calm ? i * 9 : Math.round((t * (0.5 + hash(i) * 2) * (i % 2 ? 1 : -1) + i * 40 + 512) % (DUMP_W - v.w));
    const c: Shade = i % 6 === 2 ? glow[0] : i % 3 ? 'nullDust' : glow[2];
    g.drawImage(dump(c)[i % 7], Math.max(0, from), 0, w, 5, i % 2 ? 0 : v.w - w, y, w, 5);
  }
}

/** Core Dump, in front: the others of him, the block, and what is left when he shuts his hand. */
function core(g: Ctx, a: Around): void {
  const { f, w, v, glow, calm } = a;
  if (f.touched !== 'hit') return;
  const t = f.t;
  const foe = w.fighters[1 - f.side];
  const [x, foot] = [sx(v, foe.x), sy(v, foe.y)];
  const twin = second(glow);
  // On every side at once: each blow leaves another one of him standing there.
  SIDES.forEach((at, i) => {
    const s = t - at;
    if (s < 0 || t > TAKE + 6) return;
    const side = (i % 2 ? 1 : -1) * f.face * (i === 2 ? -1 : 1);
    const away = i === 2 ? 78 : 60;
    if (t < TAKE || calm || t % 4 < 2) copy(g, i === 1 ? 'raw' : 'cut', x + side * away * (i ? 1 : 1.2), foot - (i === 2 ? 34 : 0), -side as 1 | -1, twin);
    if (s < 11) cut(g, x, foot - 40, [0.2, -0.8, 0.9][i], 110, s / 12, 8, glow[0]);
  });
  if (t < TAKE) return;
  const hand = [sx(v, f.x + f.face * 8), sy(v, f.y + 94)] as const;
  if (t < CRUSH) {
    // Out of him, a little with every pull, and up into the hand.
    const pull = Math.min(1, [0, 0.16, 0.42, 0.72][[TAKE, 106, 114, 122].filter((s) => t >= s).length - 1] + Math.max(0, t - 126) * 0.03);
    const u = pull * pull * (3 - 2 * pull);
    const [cx, cy] = [x + (hand[0] - x) * u, foot - 42 + (hand[1] - foot + 42) * u - Math.sin(u * Math.PI) * 18];
    // What still ties it to him.
    for (let i = 1; i < 9; i++) {
      const k = i / 9;
      if (u > 0.05) cube(g, x + (cx - x) * k + Math.sin(i * 3 + a.t * 0.5) * 2, foot - 42 + (cy - foot + 42) * k, 2 + (i % 3) * 2, i % 2 ? glow[0] : 'white');
    }
    const size = 13 + u * 9;
    const beat = calm ? 0 : t % 10 < 5 ? 1 : 0;
    if (!calm) for (let i = 0; i < 8; i++) {
      const turn = i * 0.785 + a.t * 0.03;
      const r = size * 0.8 + 5 + ((a.t * 1.5 + i * 7) % 16);
      line(g, cx + Math.cos(turn) * r, cy + Math.sin(turn) * r, cx + Math.cos(turn) * (r + 9), cy + Math.sin(turn) * (r + 9), C[i % 2 ? 'white' : glow[0]]);
    }
    cube(g, cx, cy, size + beat * 2 + 5, glow[0]);
    cube(g, cx, cy, size + beat, 'white');
    print(g, 'CORE', cx - 7, cy - 2, glow[0]);
    return;
  }
  // Shut. Light through the fingers, straight to every edge of the picture.
  const s = t - CRUSH;
  if (s < 16 && !calm) for (let i = 0; i < 13; i++) {
    const turn = (i / 13) * 6.283 + hash(i) * 0.3;
    const wide = 0.042 * (1 - s / 16) + 0.01;
    const far = 420;
    const near = s * 9;
    shape(g, [[hand[0] + Math.cos(turn) * near, hand[1] + Math.sin(turn) * near], [hand[0] + Math.cos(turn - wide) * far, hand[1] + Math.sin(turn - wide) * far], [hand[0] + Math.cos(turn + wide) * far, hand[1] + Math.sin(turn + wide) * far]], i % 3 ? glow[0] : 'white');
  }
  for (let i = 0; i < 30; i++) {
    const turn = i * 2.4;
    const r = 8 + s * (2 + hash(i) * 4);
    const size = (4 + hash(i + 4) * 7) * (1 - s / 34);
    if (size > 1) cube(g, hand[0] + Math.cos(turn) * r, hand[1] + Math.sin(turn) * r + s * s * 0.05, size, i % 3 ? glow[0] : 'white');
  }
  if (s > 5) {
    const text = 'CORE DUMPED';
    const shown = text.slice(0, Math.min(text.length, Math.floor((s - 5) / 1.4) + 1));
    const [l, y] = [Math.round(v.w / 2 - text.length * 2 * 5 + 2), 58];
    if (s < 34) {
      b(g, 0, y - 9, v.w, 43, 'base');
      b(g, 0, y - 7, v.w, 2, glow[0]);
      b(g, 0, y + 30, v.w, 2, glow[0]);
      print(g, shown, l, y, 'white', 5);
      if (calm || t % 8 < 4) b(g, l + shown.length * 20, y, 12, 25, glow[0]);
    }
  }
}
