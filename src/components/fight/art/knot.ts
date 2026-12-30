// The struggle: two beams meet in a knot of both their lights. It swells, spits lightning and moves with whoever pushes
// harder; at the end the winner's light rolls over what is left of the other beam.

import type { World } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import { glowOf } from './cast';
import { sx, sy, type View } from './fx';
import type { Shade } from './palette';
import { ripple, shape, star, type P2 } from './pics';
import { bit, bolt, burst, pulse, rnd, rock, slam, streak, type Show } from './show';
import { hoop } from './sparks';

const noise = (n: number) => {
  const x = Math.sin(n * 43.7 + 9.2) * 7841.3;
  return x - Math.floor(x);
};
const size = (t: number) => 15 + Math.min(13, t * 0.06);

/** What it throws off, every step. */
export function strain(s: Show, w: World, calm: boolean): void {
  const k = w.struggle!;
  const [a, b] = [glowOf(w, 0), glowOf(w, 1)];
  const left = w.fighters[0].x < w.fighters[1].x ? a : b;
  const right = left === a ? b : a;
  if (calm) return;
  rock(s, 1.4 + Math.min(1.6, k.t / 90), calm);
  const r = size(k.t);
  for (let i = 0; i < 2; i++) {
    const up = rnd(1) > 0.5 ? 1 : -1;
    bit(s, k.at + rnd(6, -6), k.y + up * r * 0.7, rnd(3, -3), up * rnd(4.4, 1.6), 20 + rnd(12), 2 + (i + k.t) % 2, 'white', i ? left[0] : right[0], 0.1, true);
  }
  if (k.t % 5 === 0) {
    const turn = rnd(6.28);
    bolt(s, k.at, k.y, k.at + Math.cos(turn) * (r + 34), k.y + Math.sin(turn) * (r + 26), (k.t % 10 ? left : right)[0], 'white', 6, 1, 8);
  }
  if (k.t % 12 === 0) burst(s, hoop(left[0], right[0]), k.at, k.y, 2);
  if (k.t % 20 === 0) pulse(s, k.at, (k.t % 40 ? left : right)[0], 150);
}

/** Half of it is his light, half the other one's; the border runs where the push is. */
export function drawKnot(g: Ctx, w: World, v: View, t: number, calm: boolean): void {
  const k = w.struggle;
  if (!k) return;
  const [x, y] = [sx(v, k.at), sy(v, k.y)];
  const flip = w.fighters[0].x < w.fighters[1].x ? 1 : -1;
  const [a, b] = [glowOf(w, 0), glowOf(w, 1)];
  const beat = calm ? 0 : t;
  const r = size(k.t) + (calm ? 0 : Math.sin(t * 0.7) * 2.2);
  const spikes = 13;
  const half = (side: 1 | -1, grow: number, sharp: number, c: Shade) => {
    // Rays turned to his side only; the two halves meet in a straight cut.
    const pts: P2[] = [[x, y - r * grow]];
    for (let i = 0; i <= spikes; i++) {
      const turn = -Math.PI / 2 + (i / spikes) * Math.PI;
      const len = r * grow * (i % 2 ? 1 + sharp * (0.35 + noise(i * 3 + (beat >> 1) + side) * 0.9) : 1);
      pts.push([x + side * Math.cos(turn) * len, y + Math.sin(turn) * len]);
    }
    pts.push([x, y + r * grow]);
    shape(g, pts, c);
  };
  for (const [side, glow] of [[-flip, a], [flip, b]] as const) {
    const d = side as 1 | -1;
    half(d, 1.3, 1, 'base');
    half(d, 1.2, 1, glow[2]);
    half(d, 1, 0.8, glow[0]);
  }
  half(1, 0.62, 0.7, 'white');
  half(-1, 0.62, 0.7, 'white');
  // Light that burns off upwards and down, where neither gives way.
  for (let i = 0; i < 5; i++) {
    const len = r * (0.8 + noise(i + (beat >> 1) * 3) * 1.3);
    const off = (i - 2) * 3.4;
    for (const d of [1, -1]) shape(g, [[x + off - 2, y + d * r * 0.7], [x + off * 2, y + d * (r + len)], [x + off + 2, y + d * r * 0.7]], i % 2 ? 'white' : (off * flip < 0 ? a : b)[0]);
  }
}

/** It gives way. Null: it bursts between the two. */
export function burstKnot(s: Show, w: World, winner: 0 | 1 | null, x: number, y: number, calm: boolean): void {
  const glow = glowOf(w, winner ?? 0);
  slam(s, x, y, winner ?? 0, glow[0], calm);
  rock(s, 6, calm);
  burst(s, star(64, 12, glow[0], 'white', 4), x, y, 3);
  burst(s, ripple(glow[0], 'white'), x, y, 3, false, true);
  pulse(s, x, glow[0], 300);
  if (winner !== null) s.roll = { by: winner, x, y, t: 0 };
  if (calm) return;
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    bit(s, x, y, Math.cos(a) * rnd(6, 2), Math.sin(a) * rnd(6, 2), 22 + rnd(18), 2 + (i % 3), 'white', i % 2 ? glow[0] : glowOf(w, winner === null ? 1 : winner)[0], 0.12, true);
  }
}

/** The winner's light on its way to the loser: a front that runs along the lost beam. */
export function rollOn(s: Show, w: World, calm: boolean): void {
  const r = s.roll!;
  if (calm || r.t > 12) return;
  const [me, foe] = [w.fighters[r.by], w.fighters[1 - r.by]];
  const dir = Math.sign(foe.x - me.x) || 1;
  const x = r.x + (foe.x - r.x) * Math.min(1, r.t / 9);
  const glow = glowOf(w, r.by);
  if (r.t % 3 === 1) burst(s, hoop(glow[0], 'white'), x, r.y, 2);
  streak(s, x, r.y + rnd(16, -16), dir, 0, 50 + rnd(50), glow[r.t % 2 ? 0 : 1], 9, 2);
  for (let i = 0; i < 2; i++) bit(s, x, r.y + rnd(12, -12), dir * rnd(5, 2), rnd(3, -2), 18, 3, 'white', glow[0], 0.1, true);
}
