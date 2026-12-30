// Adam's light, and how he comes to be Root: the pieces of his stator fly in one by one, lock, go quiet, and then the
// mains are on.

import { RULES } from '@/lib/games/fight';
import { hash, picture, type Ctx } from '../../threadline/kit';
import { arc, climb, floorTrace, strikeArc } from './fx-adam-arc';
import type { Around, Glow } from './fx';
import { C, type Shade } from './palette';
import { around, kept, shape, stamp } from './pics';

/** A place on or close to him, for an arc to jump from. */
const spot = (x: number, y: number, seed: number) => [x + (hash(seed) - 0.5) * 44, y - 6 - hash(seed + 0.5) * 70] as const;

export function adamAura(g: Ctx, { x, y, t, calm, glow, power: p, f }: Around, front: boolean): void {
  const k = calm ? 8 : t;
  // Traces that climb out of the floor round him: most behind, a few at his sides in front.
  const n = p * 2 + 1;
  for (let i = 0; i < n; i++) {
    if ((i % 4 === 3) !== front) continue;
    const high = 34 + p * 17 + ((i * 13) % 24);
    const long = 14 + p * 5;
    const at = (k * (1.7 + (i % 3) * 0.6) + i * 29) % (high + long);
    const side = i % 2 ? 1 : -1;
    // A new place each time round.
    const lap = Math.floor((k * (1.7 + (i % 3) * 0.6) + i * 29) / (high + long));
    const from = x + side * (13 + ((i * 11 + lap * 7) % (14 + p * 3)));
    climb(g, from, y, Math.max(0, at - long), Math.min(high, at), i + lap * 3, i % 3 === 1 ? glow[1] : i % 3 ? glow[0] : glow[2]);
  }
  // On the floor they spread like a board that is being drawn.
  if (!front && p > 1 && f.y < 6) for (let i = 0; i < p * 2 - 1; i++) {
    const reach = 26 + p * 13 + hash(i) * 22;
    const head = calm ? reach : (k * 2.2 + i * 31) % (reach + 40);
    floorTrace(g, x, y, i % 2 ? 1 : -1, Math.max(8, head - 34), Math.min(reach, head), i % 4, i % 3 ? glow[0] : glow[2]);
  }
  // The arcs jump somewhere else every few steps. They hold still with reduced motion.
  const beat = Math.floor(k / 4);
  for (let i = 0; i < p; i++) {
    if ((i % 2 === 0) !== front || (!calm && hash(beat * 3.3 + i) < 0.34)) continue;
    const [ax, ay] = spot(x, y, beat * 7 + i * 3.7);
    const [bx, by] = spot(x, y, beat * 5 + i * 9.1 + 2);
    if (p > 2) arc(g, ax, ay, bx, by, beat + i, glow[2], 3, 5);
    arc(g, ax, ay, bx, by, beat + i, front ? 'white' : glow[0], 1, 5);
  }
  // At full power one now and then goes down into the floor, well away from him.
  if (p > 3 && !front && f.y < 40 && (calm || beat % 5 < 2)) {
    const side = beat % 10 < 5 ? 1 : -1;
    const far = 34 + hash(beat) * 26;
    arc(g, x + side * 16, y - 52, x + side * far, y + 3, beat, glow[2], 3, 7);
    arc(g, x + side * 16, y - 52, x + side * far, y + 3, beat, glow[0], 1, 7);
  }
}

/** One pole of the stator, pointing outwards: eight directions. */
const pole = (glow: Glow) => kept(`pole${glow[0]}`, () => Array.from({ length: 8 }, (_, i) => picture(26, 26, (g) => {
  const a = (i / 8) * Math.PI * 2;
  const q = (u: number, v: number) => [13 + Math.cos(a) * u - Math.sin(a) * v, 13 + Math.sin(a) * u + Math.cos(a) * v] as const;
  const copper: Shade = glow[0] === 'yellow' ? 'steel' : 'adamCopper';
  const dark: Shade = glow[0] === 'yellow' ? 'steelDark' : 'adamCopperDark';
  shape(g, [q(-8, -6), q(3, -6), q(3, -8), q(9, -7), q(9, 7), q(3, 8), q(3, 6), q(-8, 6)], 'base');
  shape(g, [q(-7, -4.6), q(3, -4.6), q(3, 4.6), q(-7, 4.6)], copper);
  for (const u of [-5, -1.5]) shape(g, [q(u, -4.6), q(u + 1.3, -4.6), q(u + 1.3, 4.6), q(u, 4.6)], dark);
  shape(g, [q(4, -6.4), q(8, -5.4), q(8, 5.4), q(4, 6.4)], 'slate');
  shape(g, [q(5, -2), q(7.4, -2), q(7.4, 2), q(5, 2)], glow[0]);
})));
export const poleJob = (glow: Glow) => () => void pole(glow);

const POLES = 8;
/** Where pole `i` belongs: the ring behind his shoulders, as adam-root.ts draws it. */
const seat = (a: Around, i: number) => {
  const turn = (i / POLES) * Math.PI * 2;
  return [a.x - a.f.face * 11 + Math.cos(turn) * 25, a.y - 47 - Math.sin(turn) * 35] as const;
};
const AT = RULES.FORM_AT;

export function adamRise(g: Ctx, a: Around, front: boolean): void {
  const { x, y, calm } = a;
  const t = a.f.t;
  if (t < AT) gather(g, a, t, front);
  else after(g, { ...a, x, y }, t - AT, front, calm);
}

/** Up to the change: the floor sends all it has, and a pole locks every five steps. Then nothing moves for a breath. */
function gather(g: Ctx, a: Around, t: number, front: boolean): void {
  const { x, y, glow, calm } = a;
  const k = calm ? 0 : Math.floor(t / 3);
  const quiet = t >= AT - 7;
  if (!front) {
    // The whole board feeds him: light runs in from both edges of the picture.
    for (let i = 0; i < 10; i++) {
      const dir = i % 2 ? 1 : -1;
      const edge = dir > 0 ? a.v.w - x : x;
      const row = i >> 1;
      const near = Math.max(12, edge - Math.max(0, t - i * 2) * 11);
      floorTrace(g, x, y, dir, quiet ? edge : near, edge, row, i % 3 ? glow[2] : glow[0]);
      if (!quiet && t > 14) {
        const run = edge - ((t * 9 + i * 47) % Math.max(40, edge));
        floorTrace(g, x, y, dir, Math.max(10, run), Math.min(edge, run + 26), row, 'white');
      }
    }
    // Behind him it climbs, higher and higher.
    if (!quiet) for (let i = 0; i < 9; i++) {
      const high = Math.min(150, Math.max(0, t - 8 - i) * (2.4 + hash(i) * 1.8));
      const side = (i % 2 ? 1 : -1) * (12 + i * 7);
      climb(g, x + side, y, Math.max(0, high - 60), high, i * 4 + 2, i % 3 ? glow[2] : glow[0], i % 3 ? 2 : 3);
    }
  }
  const pics = pole(glow);
  for (let i = 0; i < POLES; i++) {
    const lock = 14 + i * 5;
    // From far outside, straight to its seat. The nearer half of the ring passes in front of him until it is home.
    const u = Math.min(1, Math.max(0, (t - lock + 13) / 13));
    if (u <= 0 || (u < 1) !== front) continue;
    const [sx, sy] = seat(a, i);
    const turn = (i / POLES) * Math.PI * 2;
    const out = (1 - u) ** 2 * 170;
    const [px, py] = [sx + Math.cos(turn) * out, sy - Math.sin(turn) * out];
    stamp(g, pics[(POLES - i) % POLES], px, py, 1);
    if (u < 1) arc(g, px, py, sx, sy, i + k, glow[0], 1, 4);
    // Locked: it bites into him.
    else if (!quiet && t < lock + 6) strikeArc(g, px, py, x, y - 44, i + k, glow, 1, 6);
  }
  if (!front && t > 24) for (let i = 1; i < POLES; i++) if (t > 14 + i * 5) {
    const [p, q] = [seat(a, i - 1), seat(a, i)];
    arc(g, p[0], p[1], q[0], q[1], quiet ? i : i + k, quiet ? glow[2] : glow[0], quiet ? 1 : 2, quiet ? 0 : 3);
  }
}

/** After it: a trunk of traces from the floor through the top of the picture, and arcs that go to ground all round. */
function after(g: Ctx, a: Around, t: number, front: boolean, calm: boolean): void {
  const { x, y, glow, v } = a;
  const k = calm ? 0 : Math.floor(t / 3);
  const high = y + 10;
  if (!front) {
    const wide = calm ? 26 : t < 4 ? 20 + t * 14 : Math.max(0, 66 - (t - 4) * 3.4);
    if (wide > 2) {
      for (const [share, c] of [[1, glow[2]], [0.74, glow[0]], [0.4, 'white']] as const) {
        const w = Math.round(wide * share);
        // Its edges go up in steps, like everything on a board.
        for (let i = 0, top = high; top > 0; i++) {
          const h = 16 + Math.floor(hash(i * 3 + k) * 18);
          const off = Math.floor((hash(i + k * 5) - 0.5) * 10 * share);
          g.fillStyle = C[c];
          g.fillRect(Math.round(x - w / 2 + off), Math.round(top - h), w, h + 1);
          top -= h;
        }
      }
      shape(g, around(x, y + 2, 16, () => wide * 0.95, 0, 0.16), glow[0]);
      shape(g, around(x, y + 2, 16, () => wide * 0.7, 0, 0.14), 'white');
    }
    for (let i = 0; i < 12; i++) {
      const dir = i % 2 ? 1 : -1;
      const head = t * (9 + hash(i) * 5);
      floorTrace(g, x, y, dir, Math.max(14, head - 70), Math.min(dir > 0 ? v.w - x : x, head), i % 5, i % 3 === 0 ? 'white' : glow[0]);
    }
    return;
  }
  if (t > 30) return;
  // From every pole to somewhere on the floor or out of the picture.
  for (let i = 0; i < POLES; i++) {
    if (!calm && hash(k * 1.9 + i) < t / 34) continue;
    const [px, py] = seat(a, i);
    const out = (i / POLES) * Math.PI * 2;
    const far = 60 + hash(i + k) * 70;
    const [ex, ey] = [px + Math.cos(out) * far, Math.min(y + 14, py - Math.sin(out) * far)];
    if (i % 2) strikeArc(g, px, py, ex, ey, i * 3 + k, glow, 1, 9);
    else arc(g, px, py, ex, ey, i * 3 + k, glow[0], 1, 9);
  }
}
