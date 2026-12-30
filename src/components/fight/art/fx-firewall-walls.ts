// Firewall's masonry: the pictures of its walls, the kiln it is changed in, and what Deny All and Total Lockdown
// do to the whole picture.

import { RULES } from '@/lib/games/fight';
import { box, picture, type Ctx, type Pic } from '../../threadline/kit';
import { FLOOR, sx, sy, type Around } from './fx';
import { C, type Shade } from './palette';
import { kept, shape } from './pics';
import { bit, rnd, rock, type Show } from './show';

export const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), C[c]);
export const noise = (n: number) => {
  const x = Math.sin(n * 71.3 + 5.7) * 6317.7;
  return x - Math.floor(x);
};

/** Its fire: from the outside in. The second one of two has a cold one. */
export interface Heat { edge: Shade; ember: Shade; main: Shade; bright: Shade; brick: Shade; lit: Shade; dark: Shade }
const WARM: Heat = { edge: 'hotDark', ember: 'firewallEmber', main: 'hot', bright: 'yellow', brick: 'firewallBrick', lit: 'firewallBrickLight', dark: 'firewallBrickDark' };
const COOL: Heat = { edge: 'cobaltDark', ember: 'spidey', main: 'cobaltPale', bright: 'lavender', brick: 'metal', lit: 'metalLight', dark: 'metalDark' };
export const heat = (twin: boolean) => (twin ? COOL : WARM);

/** A brick with its own dark rim. `glow`: burnt black, with light along the edge. */
export function brick(g: Ctx, x: number, y: number, w: number, h: number, k: Heat, glow = false): void {
  b(g, x - 1, y - 1, w + 2, h + 2, 'base');
  b(g, x, y, w, h, glow ? k.main : k.brick);
  b(g, x + (glow ? 1 : 0), y + 1, w - (glow ? 2 : 0), h - 1 - (glow ? 1 : 0), glow ? 'firewallCoal' : k.brick);
  if (glow) return;
  b(g, x, y, w - 1, 1, k.lit);
  b(g, x, y + h - 2, w, 2, k.dark);
}

const ROW = 12;
const LONG = 26;
/** A wall as wide as the widest picture. `lit`: with the fire showing in the joints. */
export const wall = (twin: boolean, lit: boolean): Pic => kept(`fwwall${twin}${lit}`, () => [picture(RULES.STAGE_W, 19 * ROW, (g) => {
  const k = heat(twin);
  b(g, 0, 0, RULES.STAGE_W, 19 * ROW, lit ? k.ember : 'base');
  for (let r = 0; r < 19; r++) for (let i = -1; i * LONG < RULES.STAGE_W; i++) {
    const [x, y] = [i * LONG + (r % 2) * (LONG / 2), r * ROW];
    b(g, x + 1, y + 1, LONG - 2, ROW - 2, 'firewallCoal');
    if (noise(r * 31 + i) > 0.72) b(g, x + 1, y + 1, LONG - 2, ROW - 2, 'firewallCoalLight');
    b(g, x + 2, y + ROW - 3, LONG - 4, 2, 'firewallCoalDark');
    if (lit && noise(r * 17 + i * 3) > 0.6) b(g, x - 1, y - 1, LONG / 2, 2, k.bright);
  }
})])[0];

/** One leaf of Deny All: a slab of wall with an iron edge towards the middle. */
export const slab = (twin: boolean): Pic => kept(`fwslab${twin}`, () => [picture(46, 118, (g) => {
  const k = heat(twin);
  b(g, 0, 0, 46, 118, 'base');
  for (let r = 0; r < 10; r++) for (let i = -1; i < 3; i++) {
    const x = Math.max(2, i * 17 + (r % 2) * 8);
    const end = Math.min(37, i * 17 + (r % 2) * 8 + 16);
    if (end <= x) continue;
    b(g, x, 2 + r * 11.6, end - x, 10, k.brick);
    b(g, x, 2 + r * 11.6, end - x, 1, k.lit);
    b(g, x, 9 + r * 11.6, end - x, 3, k.dark);
  }
  b(g, 37, 0, 9, 118, 'base');
  b(g, 38, 2, 6, 114, 'firewallIron');
  b(g, 38, 2, 2, 114, 'firewallIronLight');
  for (let y = 8; y < 116; y += 14) b(g, 40, y, 3, 3, 'slate');
  // Teeth along the top.
  for (const x of [0, 18, 36]) g.clearRect(x + 9, 0, 6, 6);
})])[0];

// ------------------------------------------------------------------ Deny All

const other = (a: Around) => a.w.fighters[1 - a.f.side];

/** The step of the super at which the press lets go, when all its blows have landed. */
const BURST = 71;
/** Behind them the wall grows out of the place where he stands, to both sides. */
function denied(g: Ctx, a: Around): void {
  const t = a.f.t;
  const burst = t - BURST;
  if (a.f.touched === 'hit' && burst >= 0) return a.calm || burst > 34 ? undefined : apart(g, a, sx(a.v, other(a).x), sy(a.v, 40), burst, 9);
  const spot = a.w.shots.find((s) => s.owner === a.f.side && (s.kind === 'firewall:gate' || s.kind === 'firewall:crush'));
  if (!spot && t > 40) return;
  const x = sx(a.v, spot?.x ?? other(a).x);
  const reach = a.calm ? 480 : t * 9;
  const [l, r] = [Math.max(0, x - reach), Math.min(a.v.w, x + reach)];
  const floor = FLOOR + a.v.up;
  const p = wall(a.sprite.twin, true);
  if (r > l) g.drawImage(p, l + a.v.left, 19 * ROW - 8 * ROW, r - l, 8 * ROW, l, floor - 8 * ROW, r - l, 8 * ROW);
}

/** The two leaves: out of the ground, together, and a shove for each blow. `t`: steps since the ground opened. */
export function gate(g: Ctx, x: number, a: Around, t: number): void {
  const floor = FLOOR + a.v.up;
  const p = slab(a.sprite.twin);
  const up = Math.min(1, t / 8);
  const close = Math.max(0, Math.min(1, (t - 9) / 13));
  // They rush, they hit, they lean on it.
  const press = t < 22 ? 0 : a.calm ? 1 : ((t - 22) % 5 < 2 ? 3 : 1);
  const gap = 74 - 58 * close * close - press;
  const h = Math.round(118 * up);
  const me = sx(a.v, a.f.x);
  for (const side of [-1, 1]) {
    // The leaf on its own side is only as thick as there is room, so it never hides the one who sent it.
    const mine = Math.sign(me - x) === side;
    const w = mine ? Math.round(Math.max(18, Math.min(46, Math.abs(me - x) - gap - 14))) : 46;
    g.save();
    g.translate(Math.round(x + side * (gap - 8)), floor - h);
    if (side > 0) g.scale(-1, 1);
    g.drawImage(p, 46 - w, 0, w, h, -w, 0, w, h);
    g.restore();
  }
  if (t >= 20 && !a.calm) for (let i = 0; i < 8; i++) b(g, x - 3 + (noise(i + t) - 0.5) * 24, floor - 12 - i * 12 - noise(t * 3 + i) * 8, 4, 4, i % 2 ? heat(a.sprite.twin).bright : 'white');
}

// ------------------------------------------------------------------ Total Lockdown

/** The steps of the first and the last course, and of the clap that brings it all down. */
const FIRST = 40;
const FULL = 112;
const CLAP = 136;
/** The bricks of the whole picture, flying apart from (x, y). */
function apart(g: Ctx, a: Around, x: number, y: number, t: number, high = 18): void {
  const k = heat(a.sprite.twin);
  for (let r = 0; r < high; r++) for (let i = 0; i < 19; i++) {
    if ((r + i) % 2) continue;
    const [px, py] = [i * LONG + (r % 2) * 13, FLOOR - r * ROW];
    const [dx, dy] = [px - x, py - y];
    const d = Math.hypot(dx, dy) + 30;
    const out = t * (5 + 420 / d) * (0.7 + noise(r * 19 + i) * 0.6);
    const [bx, by] = [px + (dx / d) * out, py + (dy / d) * out + t * t * 0.09];
    if (bx < -30 || bx > a.v.w + 4 || by < -14 || by > 220) continue;
    const big = Math.max(5, 22 - t * 0.5);
    brick(g, bx, by, big, big * 0.45, k, noise(i * 7 + r) > 0.4);
  }
}

/** Course by course the wall goes up behind them, until there is nothing else. */
function locked(g: Ctx, a: Around): void {
  const { f, v, calm } = a;
  const t = f.t;
  if (f.touched !== 'hit') return floorPlan(g, a, Math.min(1, t / 30));
  const foe = other(a);
  if (t >= CLAP && !calm) return t < CLAP + 34 ? apart(g, a, sx(v, foe.x), sy(v, 40), t - CLAP) : undefined;
  const rows = calm ? 18 : Math.min(18, ((Math.min(t, FULL) - FIRST) / (FULL - FIRST)) * 18);
  if (rows <= 0) return;
  const whole = Math.floor(rows);
  const p = wall(a.sprite.twin, t > FULL || calm);
  const lit = wall(a.sprite.twin, true);
  const floor = FLOOR;
  const h = whole * ROW;
  g.drawImage(p, v.left, 19 * ROW - h, v.w, h, 0, floor - h, v.w, h);
  // The course that is just being laid drops in, and glows; what is under it cools down.
  const fall = calm ? 0 : Math.round((1 - (rows - whole)) * 16);
  if (whole < 18) g.drawImage(lit, v.left, (18 - whole) * ROW, v.w, ROW, 0, floor - h - ROW - fall, v.w, ROW);
  for (let i = 0; i < 3 && i < whole; i++) g.drawImage(lit, v.left, (18 - whole + 1 + i) * ROW, v.w, 3, 0, floor - h + i * ROW, v.w, 3);
  // A light round the one it is about.
  const x = sx(v, foe.x);
  for (const [r, c] of [[46, 'hotDark'], [40, 'firewallEmber']] as const) {
    const q = heat(a.sprite.twin);
    const s = r + (calm ? 0 : ((t >> 2) % 3) * 2);
    b(g, x - s, sy(v, 40) - s, s * 2, 2, c === 'hotDark' ? q.edge : q.ember);
    b(g, x - s, sy(v, 40) + s, s * 2, 2, c === 'hotDark' ? q.edge : q.ember);
    b(g, x - s, sy(v, 40) - s, 2, s * 2, c === 'hotDark' ? q.edge : q.ember);
    b(g, x + s, sy(v, 40) - s, 2, s * 2 + 2, c === 'hotDark' ? q.edge : q.ember);
  }
}

/** Lines that run over the floor, away from it. */
function floorPlan(g: Ctx, a: Around, u: number): void {
  const floor = FLOOR + a.v.up;
  const k = heat(a.sprite.twin);
  for (let r = 0; r < 4; r++) {
    const wide = (120 + r * 60) * u;
    b(g, a.x - wide, floor + 2 + r * 6, wide * 2, 1, r ? k.ember : k.main);
    for (let i = -8; i <= 8; i++) if (Math.abs(i * (18 + r * 5)) < wide) b(g, a.x + (i + (r % 2) * 0.5) * (18 + r * 5), floor + 2 + r * 6, 1, 6, k.ember);
  }
}

/** In front: two iron shutters that come in from the sides as far as they can without hiding anybody. */
function shutters(g: Ctx, a: Around): void {
  const { f, v, calm } = a;
  const t = f.t;
  if (f.touched !== 'hit' || t < FIRST || t >= CLAP + 10) return;
  const xs = a.w.fighters.map((x) => sx(v, x.x));
  const room = [Math.min(...xs) - 50, v.w - Math.max(...xs) - 50];
  const u = calm ? 1 : t >= CLAP ? 1 - (t - CLAP) / 10 : Math.min(1, (t - FIRST) / (FULL - FIRST));
  for (const side of [0, 1]) {
    const w = Math.round(Math.min(room[side], 74) * u);
    if (w < 4) continue;
    const x = side ? v.w - w : 0;
    b(g, x, 0, w, 216, 'base');
    b(g, x + (side ? 3 : 0), 0, w - 3, 216, 'firewallIronDark');
    for (let y = 2; y < 216; y += 16) {
      b(g, x + (side ? 3 : 0), y, w - 3, 1, 'firewallIron');
      b(g, x + (side ? 3 : 0), y + 14, w - 3, 2, 'hair');
    }
    b(g, side ? x : x + w - 5, 0, 5, 216, 'firewallIronLight');
    for (let y = 8; y < 216; y += 20) b(g, side ? x + 1 : x + w - 4, y, 3, 4, heat(a.sprite.twin).main);
  }
  // Bars from above.
  const drop = calm ? 26 : Math.round(26 * u);
  for (let x = 6; x < v.w; x += 22) {
    b(g, x - 1, 0, 6, drop + 1, 'base');
    b(g, x, 0, 4, drop, 'firewallIron');
    shape(g, [[x - 1, drop], [x + 5, drop], [x + 2, drop + 7]], 'firewallIronLight');
  }
}

export const under = (g: Ctx, a: Around) => (a.f.move === 'final' ? locked(g, a) : denied(g, a));
export const over = (g: Ctx, a: Around) => {
  const { f, v } = a;
  if (f.move === 'final') return shutters(g, a);
  // The leaves stay shut until they burst, also when the last of their blows has landed.
  if (f.touched === 'hit' && f.t > 40 && f.t < BURST && !a.w.shots.some((s) => s.kind === 'firewall:gate')) gate(g, sx(v, other(a).x), a, 30);
  if (f.touched === 'hit' && f.t >= BURST && f.t < BURST + 22) crush(g, sx(v, other(a).x), a, f.t - BURST);
};

/** The press lets go: a cross of blocks where he stood, taller than the picture. */
export function crush(g: Ctx, x: number, a: Around, t: number): void {
  const k = heat(a.sprite.twin);
  const floor = FLOOR + a.v.up;
  const u = 1 - t / 22;
  for (const [w, c] of [[1, k.edge], [0.76, k.main], [0.5, k.bright], [0.24, 'white']] as const) {
    const half = 44 * w * u * (t < 3 ? 1.5 : 1);
    if (half < 1) continue;
    const step = a.calm ? 0 : t >> 1;
    for (let i = 0; i < 17; i++) b(g, x - half * (0.8 + noise(i + step) * 0.4), floor - (i + 1) * 13, half * 2, 13, c);
    for (let i = 0; i < 12; i++) {
      const low = half * 0.5 * (1 - i / 14) * (0.7 + noise(i * 3 + step) * 0.6);
      for (const side of [-1, 1]) b(g, x + side * i * 14 * (1.4 - u * 0.4) - 7, floor - low, 14, low, c);
    }
  }
}

/** The clap itself: chips and embers all over the picture. */
export function crash(s: Show, x: number, calm: boolean, n = 46): void {
  rock(s, 6, calm);
  for (let i = 0; i < n; i++) bit(s, x + rnd(30, -30), rnd(90, 6), rnd(6, -6), rnd(6, 1), 34 + rnd(30), 3 + Math.floor(rnd(4)), i % 3 ? 'yellow' : 'firewallBrickLight', i % 3 ? 'hot' : 'firewallBrickDark', 0.2, true);
}

// ------------------------------------------------------------------ the power-up scene

const AT = RULES.FORM_AT;
/** It lets itself be walled in. The last joint goes dark; then nothing holds. */
export function rise(g: Ctx, a: Around, front: boolean): void {
  const { f, x, y, calm } = a;
  const t = f.t;
  const k = heat(a.sprite.twin);
  if (t < AT) {
    // Nine courses of a round kiln, each laid from both sides to the middle.
    for (let r = 0; r < 9; r++) {
      const wide = 38 - (r > 6 ? (r - 6) * 6 : 0);
      const n = 10;
      for (let i = 0; i < n; i++) {
        const ang = ((i + (r % 2) * 0.5) / n) * Math.PI * 2;
        const near = Math.sin(ang) > 0;
        if (near !== front) continue;
        const lands = 4 + r * 4.2 + (i % 5);
        const u = calm ? 1 : Math.max(0, Math.min(1, (t - lands) / 7));
        if (u <= 0) continue;
        const from = (1 - u) ** 2;
        const [bx, by] = [Math.cos(ang) * wide * (1 + from * 2.2), Math.sin(ang) * 5 - r * 10 - 8 + from * 60];
        const w = Math.max(5, 21 * Math.abs(Math.sin(ang)) + 4);
        // Quiet at the end: the light goes out of the joints from the bottom up.
        brick(g, x + bx - w / 2, y + by, w, 9, k, near ? t > 40 && t < 50 + r * 0.6 : false);
      }
    }
    if (front && t > 47 && !calm) b(g, x - 9 + f.face * 5, y - 70, 18, 2, t > 53 ? 'white' : k.bright);
    return;
  }
  const since = t - AT;
  if (calm) return;
  if (!front) {
    // A chimney of fire, straight up and out of the picture, in blocks.
    const wide = since < 4 ? 10 + since * 10 : Math.max(0, 50 - since * 1.25);
    for (const [share, c] of [[1, k.edge], [0.82, k.main], [0.56, k.bright], [0.3, 'white']] as const) {
      for (let i = 0; i * 12 < y + 12; i++) {
        const w = wide * share * (0.82 + noise(i * 5 - (t >> 1) * 5) * 0.36);
        if (w >= 1) b(g, x - w, y - i * 12 - 8, w * 2, 12, c);
      }
    }
    return;
  }
  // The kiln goes everywhere at once.
  for (let i = 0; i < 44 && since < 32; i++) {
    const ang = noise(i) * Math.PI * 2;
    const v = 4 + noise(i + 50) * 7;
    const s = Math.max(3, 15 - since * 0.4);
    brick(g, x + Math.cos(ang) * v * since * 1.3, y - 40 - Math.sin(ang) * v * since * 0.8 + since * since * 0.12, s, s * 0.55, k, i % 2 === 0);
  }
  // And a course of the floor lights up on each side, running outwards.
  for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
    const at = since * 9 - i * 16;
    if (at > 0 && at < 420) b(g, x + side * at - 7, y + 2 + (i % 2) * 6, 14, 3, i < 2 ? 'white' : k.main);
  }
}
