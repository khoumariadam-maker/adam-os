// The power-up scene, the biggest moment of the game: 96 steps from the first crack in the floor to the new form.
//    0-12  the place goes dark, the picture leans in on him
//   12-50  the floor cracks, stones come loose, his own matter gathers, faster and faster
//   50-58  silence: only his outline and one point of light
//      58  a pillar of light; he comes out of it changed, and the shock wave crosses the stage
//   70-96  it settles
// His light, his aura and his `rise` make it his own.

import { RULES, type Fighter, type World } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import { crackle } from './bolts';
import { glowOf } from './cast';
import { drawLines } from './cutin';
import { sx, sy, type Around, type Glow, type View } from './fx';
import { C, type Shade } from './palette';
import { dust, ripple, shape } from './pics';
import { bit, bolt, burst, flash, lift, pulse, rnd, rock, streak, type Show } from './show';

const GO = RULES.FORM_AT;
/** The silence before it. */
export const HUSH = GO - 8;
/** Steps the pillar stands. */
const PILLAR = 30;

/** Is the picture in the silence? The scene shows nothing but him then. */
export const hushed = (f: Fighter, calm: boolean): boolean => !calm && f.state === 'overclock' && f.t >= HUSH && f.t < GO;
/** How far he has gathered: 1, 2, 3 on the way, 4 once he is changed. */
export const gathered = (t: number): number => (t >= GO ? 4 : t < 14 ? 1 : t < 32 ? 2 : 3);

/** One step of it: what it adds to the picture. */
export function boost(s: Show, w: World, f: Fighter, calm: boolean): void {
  const glow = glowOf(w, f.side);
  const { x, y, t } = f;
  let crack = s.cracks.find((c) => c.hot > 0 && Math.abs(c.x - x) < 2);
  if (t <= 2 && !crack) {
    crack = { x, size: 1, grown: 0, hot: 130, c: glow[0] };
    s.cracks.push(crack);
    if (s.cracks.length > 5) s.cracks.shift();
  }
  if (crack && t < HUSH) crack.grown = Math.min(1, Math.max(0, (t - 6) / 34));
  if (t === GO) return release(s, w, f, calm);
  if (calm) return;
  if (t < HUSH) {
    // Every stage of the cracks is a jolt.
    if (t === 8 || t === 17 || t === 26 || t === 35) {
      rock(s, 2 + t / 14, calm);
      for (const d of [1, -1]) burst(s, dust('slate', 'silk'), x + d * (16 + t * 0.6), 7, 3, d < 0);
      const n = 3 + Math.floor(t / 12);
      for (let i = 0; i < n; i++) lift(s, f.side, x + (i % 2 ? 1 : -1) * rnd(76, 16), rnd(20 + t * 1.3, 10), (i % 4 === 0 && t > 10 ? 2 : i % 3 ? 0 : 1) as 0 | 1 | 2);
      pulse(s, x, glow[0], 60 + t * 3);
    }
    // Light drawn in from all sides, more and more of it, faster and faster.
    const eager = t / HUSH;
    const n = t < 8 ? 0 : t % 2 === 0 ? 1 + Math.round(eager * 2) : eager > 0.6 ? 2 : 0;
    for (let i = 0; i < n; i++) {
      const a = rnd(6.28);
      const r = rnd(96, 56);
      const time = Math.round(20 - eager * 9);
      const [dx, dy] = [-Math.cos(a), -Math.sin(a) * 0.85];
      bit(s, x - dx * r, y + 42 - dy * r, (dx * r) / time / 0.8, (dy * r) / time, time - 1, i ? 2 : 3, glow[0], 'white', 0);
      if (eager > 0.35 && i === 0) streak(s, x - dx * r * 0.72, y + 42 - dy * r * 0.72, dx, dy, 16 + eager * 22, glow[t % 3 ? 0 : 2], 7);
    }
    if (t > 20 && t % 7 === 0) crackle(s, x, y, glow[0], glow[1]);
    if (t > 38) rock(s, 2, calm);
  }
}

/** The moment it lets go. */
function release(s: Show, w: World, f: Fighter, calm: boolean): void {
  const glow = glowOf(w, f.side);
  const { x, y } = f;
  flash(s, glow[0], 3, calm);
  rock(s, 6, calm);
  s.waves.push({ x, t: 0, c: glow[0] });
  pulse(s, x, glow[0], 460);
  for (const p of s.stones) if (p.of === f.side) {
    const d = Math.sign(p.x - x) || 1;
    p.of = null;
    p.t = p.rest = 0;
    p.vx = d * rnd(7.5, 3);
    p.vy = rnd(5.4, 1.8);
    p.spin = d * 0.4;
  }
  if (calm) return;
  burst(s, ripple(glow[0], 'white'), x, y + 42, 4, false, true);
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    bit(s, x, y + 40, Math.cos(a) * rnd(7, 2.4), Math.sin(a) * rnd(5.4, 2) + 1.2, 26 + rnd(20), 2 + (i % 3), 'white', glow[0], 0.12, true);
  }
  for (const d of [1, -1]) {
    burst(s, dust('slate', 'silk'), x + d * 18, 9, 4, d < 0);
    bolt(s, x + d * 8, y + 50, x + d * 90, y + rnd(110, 60), glow[0], glow[1], 9, 2, 10);
    bolt(s, x + d * 10, y + 30, x + d * 70, 0, glow[0], glow[1], 8, 1, 8);
  }
}

/** Behind him. Everything here is in the enlarged picture. */
export function boostBehind(g: Ctx, a: Around): void {
  const { f, v, x, y, glow, calm } = a;
  if (calm) return;
  const since = f.t - GO;
  if (since >= 0) {
    // The whole sky points at him for a moment.
    if (since < 26) drawLines(g, v.w, x, y - 42, ['base', 'base', glow[2]], a.s.t, calm);
    pillar(g, v, x, since, glow, a.s.t);
    return;
  }
  if (f.t < 12 || f.t >= HUSH) return;
  // Shafts of light out of the cracks, higher and higher.
  const up = Math.min(1, (f.t - 12) / 34);
  const floor = sy(v, 0);
  for (let i = 0; i < 6; i++) {
    const off = [-46, -29, -13, 12, 27, 44][i];
    const high = (18 + ((i * 29) % 34)) * up + 5 * Math.sin(a.s.t * 0.5 + i * 2);
    if (high < 4 || up * 60 < Math.abs(off)) continue;
    const wide = 1 + up * 2.4;
    const lean = off * 0.22 * up;
    shape(g, [[x + off - wide, floor + 1 + Math.abs(off) * 0.04], [x + off + lean, floor - high], [x + off + wide, floor + 1 + Math.abs(off) * 0.04]], i % 2 ? glow[0] : glow[2]);
  }
}

/** The column he comes out of: straight, ragged at the edges, brightest in the middle. */
function pillar(g: Ctx, v: View, x: number, since: number, glow: Glow, t: number): void {
  if (since >= PILLAR) return;
  const wide = since < 3 ? [22, 74, 104][since] : since < 10 ? 104 - (since - 3) * 3 : Math.max(0, 83 * (1 - (since - 10) / (PILLAR - 10)) ** 1.4);
  const floor = sy(v, 0);
  const slab = (w: number, c: Shade) => {
    if (w < 1) return;
    g.fillStyle = C[c];
    g.fillRect(Math.round(x - w / 2), 0, Math.round(w), floor + 2);
    // Round where it meets the floor.
    for (let i = 1; i < 6; i++) g.fillRect(Math.round(x - (w / 2) * (1 - i * i * 0.028)), floor + 1 + i, Math.round(w * (1 - i * i * 0.028)), 1);
  };
  slab(wide + 10, glow[2]);
  slab(wide, glow[0]);
  slab(wide * 0.72, 'white');
  if (wide < 12) return;
  // Pieces of the edge that tear off and shoot up.
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    const len = 18 + ((i * 23) % 40);
    const at = floor - ((t * (9 + (i % 5) * 3) + i * 61) % (floor + len + 20));
    const off = wide / 2 + (i % 4) * 3 - (i % 3) * 5;
    g.fillStyle = C[i % 3 ? glow[0] : i % 2 ? 'white' : glow[2]];
    g.fillRect(Math.round(x + side * off) - 1, Math.round(at), 1 + (i % 3), len);
  }
}

/** In front of him: the silence, and the point of light in it. */
export function boostFront(g: Ctx, a: Around): void {
  const { f, x, y, glow, calm, v } = a;
  const since = f.t - GO;
  if (calm) return;
  if (since >= 0 && since < 16) {
    // Light still runs up in front of him.
    for (let i = 0; i < 5; i++) {
      const len = 26 + i * 9;
      const at = sy(v, 0) - ((a.s.t * 15 + i * 57) % (230 + len));
      g.fillStyle = C[i % 2 ? 'white' : glow[0]];
      g.fillRect(x - 26 + i * 12, Math.round(at), 2, len);
    }
  }
  if (!hushed(f, calm)) return;
  const k = f.t - HUSH;
  const r = [1, 1, 2, 2, 3, 5, 9, 15][k] ?? 1;
  const at = y - 44;
  shape(g, [[x - r * 2.4, at], [x, at - 1 - r * 0.2], [x + r * 2.4, at], [x, at + 1 + r * 0.2]], glow[0]);
  shape(g, [[x, at - r * 1.8], [x + 1 + r * 0.2, at], [x, at + r * 1.8], [x - 1 - r * 0.2, at]], glow[0]);
  g.fillStyle = C.white;
  g.fillRect(x - Math.ceil(r / 3), at - Math.ceil(r / 3), Math.ceil(r / 3) * 2, Math.ceil(r / 3) * 2);
}

/** Shock wave: a flat ring that runs out over the floor, with a wall of light at its two ends. */
export function drawWave(g: Ctx, v: View, at: number, t: number, c: Shade): void {
  const [x, floor] = [sx(v, at), sy(v, 0) + 3];
  const rx = 18 + t * 13 - t * t * 0.06;
  const ry = Math.min(30, 3 + rx * 0.1);
  const thick = Math.max(1, 6 - t * 0.12);
  for (let dy = -Math.round(ry); dy <= ry; dy++) {
    if (floor + dy < 168 + v.up) continue;
    const half = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2));
    const w = Math.round(thick * (1.4 + 2.2 * Math.abs(dy / ry)));
    for (const d of [1, -1]) {
      const px = Math.round(x + d * half);
      if (px < -20 || px > v.w + 20) continue;
      g.fillStyle = C[c];
      g.fillRect(d > 0 ? px - w : px, floor + dy, w, 1);
      if (Math.abs(dy) < ry * 0.55) {
        g.fillStyle = C.white;
        g.fillRect(d > 0 ? px - 1 : px, floor + dy, 1, 1);
      }
    }
  }
  const high = 34 * (1 - t / 46) ** 1.3;
  if (high < 2) return;
  for (const d of [1, -1]) for (let i = 0; i < 7; i++) {
    const h = high * (1 - i * 0.13) * (0.7 + ((i * 5 + t) % 3) * 0.15);
    const px = Math.round(x + d * (rx - i * 5));
    if (px < -6 || px > v.w + 6 || d * (px - x) < 0) continue;
    g.fillStyle = C[i === 0 ? 'white' : c];
    g.fillRect(px - 1, Math.round(floor - h), i < 3 ? 3 : 2, Math.round(h));
  }
}

export const boostJobs = (glow: Glow): Array<() => void> => [() => void ripple(glow[0], 'white')];
