// The light round Ping: she stands in the middle of a radar screen that is always looking for the next address, and the jets
// on her skates run. And the moment everything up there finds her at once.

import { RULES, type Fighter } from '@/lib/games/fight';
import { hash, type Ctx } from '../../threadline/kit';
import type { Around } from './fx';
import { floorOf, jet, marks, parcel, ring, signal, specks } from './fx-ping-gear';
import { C } from './palette';
import { shape, stamp } from './pics';

/** While she is thrown about or lies there, the jets are out. */
const STRUCK = new Set<Fighter['state']>(['hurt', 'launched', 'splat', 'down', 'rise', 'broken', 'lose']);

export function pingAura(g: Ctx, a: Around, front: boolean): void {
  const { x, y, t, calm, power: p, glow, f } = a;
  const k = calm ? 7 : t;
  const floor = floorOf(a);
  // On the floor the search goes out from her: thin rings, evenly, wider with the power.
  if (f.y < 40) {
    const n = Math.min(4, 1 + p);
    const far = 26 + p * 17;
    for (let i = 0; i < n; i++) {
      const u = (((k * 0.016 + i / n) % 1) + 1) % 1;
      const r = 10 + u * far;
      ring(g, x, floor + 1, r, r * 0.2, u < 0.3 ? 'white' : u < 0.8 ? glow[0] : glow[2], { thick: u < 0.6 ? 2 : 1, from: front ? 0 : 0.5, to: front ? 0.5 : 1 });
    }
  }
  if (front) {
    if (p < 2 || STRUCK.has(f.state)) return;
    // The jets, out of the heels: down and back while she stands or hangs there, straight back when she lies on the air.
    const lies = (f.state === 'fly' && f.vx * f.face > 1.4) || f.state === 'chase' || (f.state === 'dash' && f.y > 0);
    if (f.state === 'fly' && !lies && Math.abs(f.vx) + Math.abs(f.vy) > 1.4) return;
    const [bx, by, dx, dy] = lies ? [x - f.face * 30, y - 24, -f.face, 0.12] : [x - f.face * 3, y + 2, -f.face * 0.45, 0.9];
    for (const d of [-1, 0]) jet(g, bx + (lies ? 0 : f.face * d * 9), by + (lies ? d * 7 : 0), dx, dy, 5 + p * 3 + ((k + d) % 4), 4 + (p > 2 ? 3 : 0), glow, k + d);
    return;
  }
  if (p < 2) return;
  // The screen behind her, with its hand going round and what it has found.
  const [cx, cy] = [x, y - 40];
  const r = 26 + p * 9;
  const hand = (k * 0.013) % 1;
  if (p > 2) for (let i = 0; i < 12; i++) {
    // Lines of the hand that has just gone by: denser in front, open behind.
    const w = (hand - i * 0.011) * Math.PI * 2;
    g.fillStyle = C[i < 2 ? glow[0] : glow[2]];
    for (let d = 16 + (i % 2) * 3; d < r; d += i < 2 ? 2 : 3 + (i >> 2)) g.fillRect(Math.round(cx + Math.cos(w) * d), Math.round(cy + Math.sin(w) * d), 2, 2);
  }
  // Its frame is open: three pieces that turn slowly, never a closed ball round her.
  for (let i = 0; i < 3; i++) {
    const turn = i / 3 + k * 0.0016;
    ring(g, cx, cy, r, r, glow[0], { thick: p > 3 ? 2 : 1, to: 0.13, turn });
    ring(g, cx, cy, r + 4, r + 4, p > 3 ? 'white' : glow[0], { thick: p > 3 ? 2 : 1, from: 0.02, to: 0.05, turn });
  }
  marks(g, cx, cy, r - 3, p > 3 ? 36 : 24, glow[p > 3 ? 0 : 2], 5, k * 0.0016);
  if (p > 2) ring(g, cx, cy, r * 0.66, r * 0.66, glow[2], { thick: 1, gap: 4, turn: -k * 0.002 });
  for (let i = 0; i < p + 1; i++) {
    const w = hash(i * 7 + 2);
    const since = (((hand - w) % 1) + 1) % 1;
    if (since > 0.55 && !calm) continue;
    const d = r * (0.72 + 0.24 * hash(i + 31));
    const [bx, by] = [cx + Math.cos(w * 6.283) * d, cy + Math.sin(w * 6.283) * d];
    const z = since < 0.12 ? 5 : 3;
    g.fillStyle = C[since < 0.2 ? 'white' : glow[0]];
    g.fillRect(Math.round(bx - z / 2), Math.round(by - z / 2), z, z);
    if (since < 0.25 && !calm) ring(g, bx, by, 4 + since * 24, 4 + since * 24, glow[0], { thick: 1 });
  }
}

const AT = RULES.FORM_AT;
/** The satellites over the town, from the left edge to the right one. */
const ABOVE = 7;

/** One of them, small and far away. */
function far(g: Ctx, x: number, y: number, on: boolean, a: Around): void {
  g.fillStyle = C.base;
  g.fillRect(x - 13, y - 4, 26, 8);
  g.fillStyle = C[on ? 'spidey' : 'cobaltDark'];
  g.fillRect(x - 12, y - 3, 7, 6);
  g.fillRect(x + 5, y - 3, 7, 6);
  g.fillStyle = C[on ? 'white' : 'slate'];
  g.fillRect(x - 5, y - 1, 10, 2);
  g.fillRect(x - 3, y - 3, 6, 6);
  g.fillStyle = C[on ? a.glow[0] : 'slate'];
  g.fillRect(x - 1, y + 3, 2, 3);
}

export function pingRise(g: Ctx, a: Around, front: boolean): void {
  if (a.f.t < AT) gather(g, a, a.f.t, front);
  else arrive(g, a, a.f.t - AT, front);
}

/** She calls, and one after the other they answer: each sends its line down to her, and the rings run inwards. */
function gather(g: Ctx, a: Around, t: number, front: boolean): void {
  const { x, y, v, calm, glow } = a;
  const [tx, ty] = [x, y - 92];
  if (!front) {
    for (let i = 0; i < 4; i++) {
      const u = (((calm ? i / 4 : t * 0.03 + i / 4) % 1) + 1) % 1;
      const r = (1 - u) * (90 + t * 2.4) + 12;
      ring(g, x, y - 40, r, r, u > 0.6 ? 'white' : glow[u > 0.25 ? 0 : 2], { thick: u > 0.5 ? 3 : 2, gap: u > 0.6 ? 0 : 7, turn: (i % 2 ? 1 : -1) * t * 0.004 });
    }
    return;
  }
  for (let i = 0; i < ABOVE; i++) {
    // From the outside in, left and right in turn.
    const order = i % 2 ? ABOVE - 1 - (i >> 1) : i >> 1;
    const start = 6 + i * 6;
    const px = Math.round(((order + 0.5) / ABOVE) * v.w + (calm ? 0 : Math.sin(t * 0.03 + i) * 3));
    const py = 12 + Math.round(18 * hash(i + 3)) + Math.max(0, Math.round((8 - t) * 3));
    const on = t >= start;
    far(g, px, py, on, a);
    if (!on) continue;
    // Its line: dashes that run down to her, and hold.
    const long = Math.min(1, (t - start) / 7);
    const [dx, dy] = [tx - px, ty - (py + 6)];
    const n = Math.round(Math.hypot(dx, dy) / 4);
    for (let q = 0; q < n * long; q++) {
      const lit = (q - (calm ? 0 : t * 2) + 4000) % 8;
      if (lit > 5) continue;
      g.fillStyle = C[lit < 2 ? 'white' : glow[0]];
      const z = t - start < 10 ? 3 : 2;
      g.fillRect(Math.round(px + (dx * q) / n - z / 2), Math.round(py + 6 + (dy * q) / n), z, z);
    }
    if (t - start < 12) ring(g, px, py, 6 + (t - start) * 2, 6 + (t - start) * 2, 'white', { thick: 1 });
  }
  // It gathers in the horn of the dish.
  const r = 2 + t * 0.09;
  shape(g, [[tx, ty - r * 1.7], [tx + r * 1.7, ty], [tx, ty + r * 1.7], [tx - r * 1.7, ty]], glow[0]);
  shape(g, [[tx, ty - r], [tx + r, ty], [tx, ty + r], [tx - r, ty]], 'white');
}

/** And everything arrives in the same instant: the screen bursts over the whole picture, and the jets lift her out of it. */
function arrive(g: Ctx, a: Around, t: number, front: boolean): void {
  const { x, y, v, calm, glow } = a;
  const fades = Math.max(0, 1 - t / 36);
  if (fades <= 0) return;
  const floor = floorOf(a);
  const [cx, cy] = [x, y - 40];
  if (!front) {
    // The hand of a radar as big as the town, once round, with everything it lights up.
    const hand = calm ? 0.8 : 0.75 + t / 34;
    for (let i = 0; i < 26; i++) {
      const w = (hand - i * 0.006) * Math.PI * 2;
      g.fillStyle = C[i < 3 ? 'white' : i < 12 ? glow[0] : glow[2]];
      const step = i < 3 ? 3 : 5 + (i >> 2);
      for (let d = 30 + (i % 4) * 2; d < 330 * Math.min(1, 0.3 + t / 9); d += step) {
        const [px, py] = [Math.round(cx + Math.cos(w) * d), Math.round(cy + Math.sin(w) * d)];
        if (px > -4 && px < v.w && py > -4 && py < floor + 6) g.fillRect(px, py, i < 3 ? 3 : 2, i < 3 ? 3 : 2);
      }
    }
    for (let i = 1; i < 6; i++) {
      const r = Math.min(i * 46, (calm ? 20 : t) * 17 - i * 6);
      if (r < 12) continue;
      ring(g, cx, cy, r, r, i % 2 ? glow[0] : 'white', { thick: fades > 0.6 ? 3 : fades > 0.3 ? 2 : 1 });
      marks(g, cx, cy, r - 3, 12 * i, glow[0], 6 * fades + 1, t * 0.002 * (i % 2 ? 1 : -1));
    }
    return;
  }
  // The blast under her skates, down and out along the floor on both sides.
  const push = Math.min(1, t / 4) * fades;
  for (const d of [-1, 1]) {
    jet(g, x + d * 8, y, 0, 1, Math.max(6, floor - y + 8), 5 + 9 * push, glow, t);
    jet(g, x + d * 14, floor - 2, d, -0.03, 130 * push, 6 + 12 * push, glow, t + d);
  }
  if (t < 9) {
    const r = 60 - t * 5;
    shape(g, [[cx, cy - r * 1.9], [cx + r * 0.2, cy - r * 0.2], [cx + r * 1.9, cy], [cx + r * 0.2, cy + r * 0.2], [cx, cy + r * 1.9], [cx - r * 0.2, cy + r * 0.2], [cx - r * 1.9, cy], [cx - r * 0.2, cy - r * 0.2]], t < 4 ? 'white' : glow[0]);
  }
  specks(g, cx, cy, 40 + t * 6, Math.round(34 * fades), t >> 1, glow);
  // The whole bag of post is up in the air.
  if (!calm) for (let i = 0; i < 9; i++) {
    const w = 3.5 + (i / 8) * 2.4;
    const q = t * 5.4;
    const [px, py] = [x + Math.cos(w) * q * (0.8 + hash(i) * 0.5), cy + Math.sin(w) * q + t * t * 0.12];
    if (py < floor - 6) stamp(g, parcel(i % 3 ? 11 : 20, i % 3 ? 10 : 17, i % 2 === 0), px, py, i % 2 ? 1 : -1);
  }
  signal(g, x + a.f.face * 8, y - 92, -0.25, 60, glow, t * 1.5, 3, 0.13);
}
