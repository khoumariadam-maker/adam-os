// Watchdog's three great moments. The change: four chains hold it, and it breaks them one by one. Hard Reset: the count
// runs down behind it, and in the end the picture itself goes off and on again. Factory Reset: a press as wide as the street.

import { RULES } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import { sx, sy, type Around } from './fx';
import { b, chain, hash, hazard, lamps, steam } from './fx-watchdog-kit';
import { around as ring, shape, type P2 } from './pics';

/** Where the chains are nailed down, seen from its feet, where they are tied, and the step each one breaks. */
const LEASH: ReadonlyArray<readonly [number, number, number, number, number]> = [[-104, 0, -10, 34, 20], [104, 2, 12, 34, 30], [-96, 112, -8, 56, 39], [98, 104, 10, 54, 46]];

/** The power-up scene. */
export function unleash(g: Ctx, a: Around, front: boolean): void {
  const { f, x, y, calm } = a;
  const t = f.t;
  const since = t - RULES.FORM_AT;
  if (since < 0) {
    LEASH.forEach(([fx, fy, tx, ty, end], i) => {
      if (front !== (i === 1 || i === 2)) return;
      const [ax, ay, bx, by] = [x + fx, y - fy, x + tx, y - ty];
      if (t < end) {
        // Shot out of the dark in the first steps, then tight, tighter, and shaking.
        const out = Math.min(1, t / 9);
        const pull = Math.min(1, t / end);
        const shake = calm || pull < 0.5 ? 0 : t % 2 ? 1 : -1;
        chain(g, ax, ay, bx, by + shake, 12 * (1 - pull), 1 - out, 1);
        if (fy < 20) {
          b(g, ax - 5, ay - 5, 10, 8, 'base');
          b(g, ax - 4, ay - 4, 8, 6, 'metal');
          b(g, ax - 4, ay - 4, 8, 2, 'metalLight');
        }
        return;
      }
      // Both ends fly back to where they were tied.
      const u = (t - end) / 12;
      if (u >= 1) return;
      const cut = 0.62;
      chain(g, ax, ay, bx, by, -26 * u, 0, cut * (1 - u));
      chain(g, ax, ay + 30 * u, bx, by, 30 * u, cut + (1 - cut) * u * 0.6, 1);
      if (u < 0.5) {
        const [cx, cy] = [ax + (bx - ax) * cut, ay + (by - ay) * cut];
        const r = 5 + u * 30;
        for (let k = 0; k < 8; k++) {
          const turn = (k / 8) * 6.283 + 0.3;
          b(g, cx + Math.cos(turn) * r - 1, cy + Math.sin(turn) * r - 1, 3, 3, k % 2 ? 'white' : a.glow[0]);
        }
      }
    });
    if (front) return;
    // The number beside it: what is left of its patience.
    const n = LEASH.filter((l) => t < l[4]).length;
    if (n) {
      const at = x - f.face * 57;
      lamps(g, String(n), at, y - 62, 9, 'base', 0);
      lamps(g, String(n), at, y - 62, 9, n > 1 ? a.glow[0] : 'red', 1);
    }
    return;
  }
  if (!front) return;
  // Links and steam go out in all directions.
  if (since < 30 && !calm) for (let i = 0; i < 14; i++) {
    const turn = hash(i * 3) * 6.283;
    const v = 3 + hash(i * 5) * 4.5;
    const [px, py] = [x + Math.cos(turn) * v * since, y - 44 - (Math.sin(turn) * v + 1.6) * since + 0.13 * since * since];
    if (py < y + 4) chain(g, px, py, px + Math.cos(turn + since * 0.3) * 7, py + Math.sin(turn + since * 0.3) * 7);
  }
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const u = calm ? 0.4 : since / (28 + (i % 5) * 3);
    steam(g, x + side * (14 + (i >> 1) * 9 + u * (52 + i * 5)), y + 2 - (i % 4) * 7 * (0.4 + u), Math.min(0.99, u));
  }
}

const gear = (cx: number, cy: number, r: number, teeth: number, turn: number): P2[] => ring(cx, cy, teeth * 4, (i) => (i % 4 < 2 ? r : r * 0.86), turn);

/** Behind both. */
export function resetUnder(g: Ctx, a: Around): void {
  const { f, v, x, y, calm } = a;
  const t = f.t;
  if (f.move === 'final') return pressUnder(g, a);
  const mid = Math.max(70, Math.min(v.w - 70, x + f.face * 50));
  if (t < 22) {
    // 3, 2, 1: one every seven steps, each closer than the last.
    const n = 3 - Math.min(2, Math.floor(t / 7));
    const k = 22 + (3 - n) * 3 + (calm ? 0 : Math.max(0, 3 - (t % 7)));
    lamps(g, String(n), mid, 104, k, 'base', 0);
    lamps(g, String(n), mid, 104, k, n === 1 ? 'red' : 'warn', 3);
    lamps(g, String(n), mid, 104, k, n === 1 ? 'hotDark' : 'warnDark', 7);
    return;
  }
  if (t > 78) return;
  // The great wheel turns behind it while the beam holds.
  const turn = calm ? 0 : t * 0.035;
  const [cx, cy] = [x - f.face * 4, y - 46];
  const grow = Math.min(1, (t - 21) / 6) * Math.min(1, (79 - t) / 5);
  if (grow <= 0) return;
  shape(g, gear(cx, cy, 86 * grow, 12, turn), 'warnDark');
  shape(g, ring(cx, cy, 20, () => 66 * grow), 'base');
  shape(g, gear(cx, cy, 58 * grow, 9, -turn * 1.4), 'warn');
  shape(g, ring(cx, cy, 16, () => 42 * grow), 'warnDark');
  shape(g, ring(cx, cy, 16, () => 36 * grow), 'base');
}

/** In front of everything. */
export function resetOver(g: Ctx, a: Around): void {
  const { f, v, t: run, calm } = a;
  const t = f.t;
  if (f.move === 'final') return press(g, a);
  const bars = Math.min(1, t / 6) * Math.min(1, Math.max(0, (112 - t) / 6));
  if (bars > 0) {
    const h = Math.round(10 * bars);
    hazard(g, 0, 208 - h + 8, v.w, h, run, a.glow[0] === 'yellow' ? 'warn' : a.glow[0]);
    b(g, 0, 208 - h + 7, v.w, 1, 'base');
  }
  // Off: two shutters, a line, a dot. And on again.
  if (calm || t < 78 || t >= 98) return;
  const u = t - 78;
  if (u < 14) {
    const open = u < 5 ? Math.round(104 * (1 - u / 5) ** 2) : 0;
    b(g, 0, -8, v.w, 112 - open, 'base');
    b(g, 0, 104 + open, v.w, 130 - open, 'base');
    const half = u < 5 ? v.w / 2 : u < 11 ? (v.w / 2) * (1 - (u - 4) / 7) ** 2 : 2;
    if (!open) b(g, v.w / 2 - half, 102, half * 2, u < 8 ? 3 : 2, 'white');
    return;
  }
  // Comes back in lines, from the middle outwards.
  const high = (u - 13) * 22;
  for (let r = 0; r < 224; r += 4) if (Math.abs(r - 104) > high) b(g, 0, r, v.w, u < 17 ? 4 : 2, 'base');
}

/** The strokes of the press: the steps on which it lands, as in the moves of the form. */
const STROKES = [60, 82, 104];
/** How far above the floor its lower edge is. */
function lift(t: number): number {
  const next = STROKES.find((s) => t < s + 5);
  if (next === undefined) return Math.min(230, 44 + (t - 109) * 14);
  const before = next - t;
  if (before <= 0) return 40;
  if (before <= 5) return 40 + before * before * 5.2;
  const first = next === STROKES[0];
  return first ? Math.max(170, 170 + (before - 14) * 9) : Math.min(170, 40 + (22 - before - 5) * 15);
}

function pressUnder(g: Ctx, a: Around): void {
  const { f, v, calm } = a;
  const t = f.t;
  if (f.touched !== 'hit' || t < 36) return;
  // Everything that is stored about him, being deleted: rows of cells that go out one by one.
  const gone = Math.max(0, Math.min(1, (t - 40) / 98));
  const cols = Math.ceil(v.w / 16);
  const rows = 7;
  const total = cols * rows;
  for (let i = 0; i < total; i++) {
    const k = ((i * 37) % total) / total;
    if (k < gone) continue;
    const near = k - gone < 0.05;
    b(g, (i % cols) * 16 + 2, 52 + Math.floor(i / cols) * 16, 12, 12, near ? 'white' : k * 7 % 1 > 0.5 ? 'warnDark' : 'watchdogScorch');
  }
  const left = Math.round(100 * (1 - gone));
  const mid = v.w / 2;
  const k = 12 + (calm ? 0 : STROKES.some((s) => t >= s && t < s + 4) ? 2 : 0);
  const text = `${left}%`;
  const half = ((text.length * 4 - 1) * k) / 2 + 8;
  b(g, mid - half - 2, 102 - 2.5 * k - 10, half * 2 + 4, 5 * k + 20, left > 20 ? a.glow[2] : 'redDark');
  b(g, mid - half, 102 - 2.5 * k - 8, half * 2, 5 * k + 16, 'base');
  lamps(g, text, mid, 102, k, left > 20 ? a.glow[0] : 'red', 1);
}

function press(g: Ctx, a: Around): void {
  const { f, w, v, t: run, calm } = a;
  const t = f.t;
  const foe = w.fighters[1 - f.side];
  if (f.touched !== 'hit' || t < 38) return;
  const [x, floor] = [sx(v, foe.x), sy(v, 0)];
  if (t < 124) {
    const low = Math.round(floor - lift(t));
    const wide = 50;
    // The piston, the head, and the edge that says keep out.
    b(g, x - 17, -10, 34, low - 24, 'base');
    b(g, x - 15, -10, 30, low - 24, 'metalDark');
    b(g, x - 13, -10, 8, low - 24, 'metalLight');
    b(g, x + 9, -10, 4, low - 24, 'metalDeep');
    b(g, x - wide - 2, low - 42, wide * 2 + 4, 44, 'base');
    b(g, x - wide, low - 40, wide * 2, 28, 'metal');
    b(g, x - wide, low - 40, wide * 2, 3, 'metalLight');
    b(g, x - wide, low - 17, wide * 2, 5, 'metalDark');
    for (const d of [-40, -14, 14, 40]) {
      b(g, x + d - 3, low - 32, 7, 7, 'base');
      b(g, x + d - 2, low - 31, 5, 5, 'metalDark');
      b(g, x + d - 2, low - 31, 2, 2, 'white');
    }
    hazard(g, x - wide, low - 12, wide * 2, 12, run >> 1, a.glow[0] === 'yellow' ? 'warn' : a.glow[0]);
    const hit = STROKES.find((s) => t >= s && t < s + 12);
    if (hit !== undefined) {
      const u = (t - hit) / 12;
      // The blow leaves at the sides, flat over the floor.
      for (const side of [1, -1]) {
        if (!calm && u < 0.6) for (let i = 0; i < 5; i++) {
          const len = (30 + i * 13) * (0.5 + u);
          const y0 = low - 2 + i * 8;
          shape(g, [[x + side * (wide - 6), y0], [x + side * (wide + len), y0 + (i - 2) * 6 * (1 + u)], [x + side * (wide - 6), y0 + 5]], i % 2 ? 'white' : a.glow[0]);
        }
        for (let i = 0; i < 4; i++) steam(g, x + side * (wide - 4 + i * 8 + u * 46), floor + 2 - i * 5 - u * 8, 0.1 + u * 0.85);
      }
    }
    return;
  }
  // Then the chest: a cone of light right through him, wider with every step, and off.
  if (t > 160) return;
  const u = Math.min(1, (t - 124) / 16);
  const shut = Math.min(1, (160 - t) / 14);
  const [cx, cy] = [sx(v, f.x + f.face * 14), sy(v, f.y + 36)];
  const far = f.face > 0 ? v.w + 10 : -10;
  const h = (10 + u * u * 78) * shut;
  const cone = (k: number, c: Parameters<typeof shape>[2]) => shape(g, [[cx, cy - 11 * k * shut], [far, cy - h * k], [far, cy + h * k * 0.8], [cx, cy + 11 * k * shut]], c);
  cone(1.12, 'base');
  cone(1, a.glow[2]);
  cone(0.84, a.glow[0]);
  cone(0.5, 'white');
  if (!calm) for (let i = 0; i < 10; i++) {
    const at = ((run * (11 + (i % 4) * 3) + i * 53) % (v.w + 60)) - 30;
    const off = (hash(i) - 0.5) * 1.5 * h * (at / v.w);
    b(g, cx + f.face * at, cy + off, 22, 2, i % 2 ? 'watchdogCore' : a.glow[2]);
  }
}
