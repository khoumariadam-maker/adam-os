// Midnight, Year 2038 and the Leap Second itself: what Cron does to the whole picture.

import { RULES } from '@/lib/games/fight';
import { picture, type Ctx, type Pic } from '../../threadline/kit';
import { sx, sy, type Around } from './fx';
import { b, cut, gear, hue, noise, on, pointer, tick, tower, TOWER, type Hue } from './fx-cron-kit';
import { glyphs } from './glyphs';
import type { Shade } from './palette';
import { kept, shape, stamp } from './pics';

const H = 216;
const other = (a: Around) => a.w.fighters[1 - a.f.side];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
/** Which stroke it is (1 to 12), and how many steps it has been ringing. */
const stroke = (t: number, first: number): [number, number] => {
  const n = Math.max(0, Math.min(12, Math.floor((t - first) / 7) + 1));
  return [n, t - first - (n - 1) * 7];
};

// ------------------------------------------------------------------ Midnight

const FIRST = 44;
const LAST = 130;

/** The lights go out from him outwards; what remains is the dial of the tower. */
function midnight(g: Ctx, a: Around): void {
  const { f, v, calm } = a;
  const k = hue(a.sprite.twin);
  const t = f.t;
  const hit = f.touched === 'hit';
  const out = hit ? clamp((156 - t) / 10) : clamp((62 - t) / 14);
  const dark = calm ? (t > 4 ? 1 : 0) : clamp(t / 16) * out;
  if (dark <= 0) return;
  const r = 440 * dark;
  if (r > 430) b(g, 0, 0, v.w, H, k.night);
  else {
    shape(g, Array.from({ length: 24 }, (_, i) => on(a.x, a.y - 44, i / 24, r + 8)), k.dark);
    shape(g, Array.from({ length: 24 }, (_, i) => on(a.x, a.y - 44, i / 24, r)), k.night);
  }
  if (!hit || t < 24) return;
  const [n, rung] = t < 122 ? stroke(t, FIRST) : [t >= LAST ? 12 : 11, t - (t >= LAST ? LAST : 114)];
  const [x, y] = [Math.max(92, Math.min(v.w - 92, sx(v, other(a).x))), 88];
  const since = t - LAST;
  if (since >= 0 && !calm) return apart(g, x, y, since, k);
  const pic = tower(a.sprite.twin, since >= 0);
  const swing = calm || n < 1 || rung > 4 ? 0 : [3, -2, 1, -1, 0][rung];
  g.drawImage(pic, Math.round(x - TOWER / 2 + swing), Math.round(y - TOWER / 2));
  // The hours that have struck stay lit.
  for (let i = 1; i <= n; i++) {
    const [px, py] = on(x + swing, y, i / 12, 74);
    const late = i === n && rung < 5;
    shape(g, Array.from({ length: 8 }, (_, q) => on(px, py, q / 8, late ? 9 : 6)), late ? 'white' : k.main);
    shape(g, Array.from({ length: 8 }, (_, q) => on(px, py, q / 8, late ? 5 : 3)), late ? k.main : 'white');
  }
  pointer(g, x + swing, y, 0, 68, 6, 'base');
  pointer(g, x + swing, y, 0, 66, 4.4, k.brass);
  pointer(g, x + swing, y, n / 12, 46, 8, 'base');
  pointer(g, x + swing, y, n / 12, 44, 6, k.brass);
  if (!calm && n > 0 && rung < 5) for (let i = 0; i < 12; i++) tick(g, x, y, i / 12, 92 + rung * 9, 10 - rung, 3, k.main);
}

/** Twelve has struck: the dial flies off in its twelve hours. */
function apart(g: Ctx, x: number, y: number, t: number, k: Hue): void {
  if (t > 24) return;
  for (let i = 0; i < 12; i++) {
    const [ox, oy] = on(0, 0, (i + 0.5) / 12, t * t * 0.42 + t * 2.4);
    const at = (turn: number, r: number) => on(x + ox, y + oy + t * t * 0.1, turn + t * 0.004 * (i % 2 ? 1 : -1), r);
    const [from, to] = [i / 12 + 0.004, (i + 1) / 12 - 0.004];
    const r = Math.max(8, 86 - t * 1.6);
    shape(g, [at(from, 6), at(from, r), at((from + to) / 2, r + 3), at(to, r), at(to, 6)], k.brass);
    shape(g, [at(from + 0.006, 14), at(from + 0.006, r - 6), at((from + to) / 2, r - 3), at(to - 0.006, r - 6), at(to - 0.006, 14)], t < 4 ? 'white' : k.ivory);
    tick(g, x + ox, y + oy + t * t * 0.1, (from + to) / 2, r - 8, 12, 4, k.deep);
  }
}

/** The strokes themselves, through the other one: each lies where the hand stands at that hour. */
function strokes(g: Ctx, a: Around, first: number, end: number, count: number): void {
  const { f, v, calm } = a;
  if (f.touched !== 'hit') return;
  const k = hue(a.sprite.twin);
  const foe = other(a);
  const [x, y] = [sx(v, foe.x), sy(v, foe.y + 44)];
  for (let i = 1; i <= count; i++) {
    const t = f.t - first - (i - 1) * 7;
    if (t < 0 || t > 12) continue;
    cut(g, x + (noise(i) - 0.5) * 14, y + (noise(i + 20) - 0.5) * 26, Math.PI / 2 - (i / 12) * Math.PI * 2, 210, 10, t, 11, k, calm);
  }
  const t = f.t - end;
  if (t < 0 || t > 22) return;
  // The last one goes through everything.
  cut(g, x, 100, Math.PI / 2, 330, 21, t, 20, k, calm);
  cut(g, x, y, 0, 560, 12, t - 3, 16, k, calm);
}

// ------------------------------------------------------------------ Year 2038

const SPLIT = 154;
/** The counter turns over, and the paper begins to open; so many steps until it covers everything. */
export const PAPER = 50;
export const UNROLL = 14;
const FULL = '2147483647';
const EMPTY = '-2147483648';

/** A line of big digits. */
function digits(g: Ctx, text: string, x: number, y: number, s: number, c: Shade, under: Shade): void {
  const left = Math.round(x - ((text.length * 4 - 1) * s) / 2);
  glyphs(text, (px, py) => b(g, left + px * s - 1, y + py * s - 1, s + 2, s + 2, under));
  glyphs(text, (px, py) => b(g, left + px * s, y + py * s, s, s, c));
}

const TAPE = 46;
/** Three strips of paper with the years on them, from 2038 back. A strip begins again where it ends. */
export const years = (): Pic[] => kept('cryears', () => [0, 1, 2].map((n) => picture(TAPE, 15 * 36 + H, (g) => {
  b(g, 0, 0, TAPE, 15 * 36 + H, 'cronIvoryDeep');
  b(g, 1, 0, TAPE - 2, 15 * 36 + H, 'cronIvory');
  for (let y = 4; y < 15 * 36 + H; y += 9) for (const x of [3, TAPE - 6]) b(g, x, y, 3, 4, 'cronIvoryDark');
  for (let r = 0; r < 22; r++) digits(g, String(2038 - n - (r % 15) * 9), TAPE / 2, 8 + r * 36, 2, 'cronIvoryDark', 'cronIvory');
})));

/** Everything stops, turns pale, and runs backwards. */
function overflow(g: Ctx, a: Around): void {
  const { f, v, calm } = a;
  const k = hue(a.sprite.twin);
  const t = f.t;
  const hit = f.touched === 'hit';
  const out = hit ? clamp((196 - t) / 12) : clamp((78 - t) / 14);
  const u = calm ? 1 : clamp((t - 8) / 14) * out;
  if (u <= 0) return;
  // Blinds of pale paper: the days, falling shut.
  const strip = 24;
  const back = hit && t >= 56 && !calm ? (t - 56) * (t < SPLIT ? 2.6 : 0) : 0;
  const since = calm ? -1 : t - SPLIT;
  // At the end the two halves of the picture no longer fit.
  const slip = hit && since >= 0 ? Math.min(34, since * 7) : 0;
  for (let i = 0; i * strip < H; i++) {
    const high = (strip + 1) * clamp(u * 1.6 - i * 0.06);
    if (high > 0) b(g, 0, i * strip, v.w, high, i % 2 ? k.night : k.deep);
  }
  if (u < 1 && !hit) return;
  if (hit && t >= PAPER) {
    // It opens from the middle, up and down: never from dark to pale in one step.
    const open = clamp((t - PAPER + 1) / UNROLL) * clamp(u * 1.6);
    const top = Math.round(98 - 98 * open);
    const end = Math.round(98 + (H - 98) * open);
    g.save();
    g.beginPath();
    g.rect(0, top, v.w, end - top);
    g.clip();
    b(g, 0, 0, v.w, H, 'cronIvoryDark');
    // The years on long paper strips, side by side, all of them running back.
    const tapes = years();
    for (let c = 0; c * 62 < v.w + 62; c++) {
      const p = tapes[c % 3];
      const from = Math.round((back * (0.8 + (c % 3) * 0.35) + c * 90) % (p.height - H));
      const x = c * 62 - 6;
      g.drawImage(p, 0, from, TAPE, 98, x - slip, 0, TAPE, 98);
      g.drawImage(p, 0, from + 98, TAPE, H - 98, x + slip, 98, TAPE, H - 98);
    }
    for (const [px, py, r, n, way] of [[52, 132, 70, 18, -1], [v.w - 60, 60, 70, 18, 1], [v.w / 2 + 6, 176, 46, 12, -1]] as const) {
      const p = gear(a.sprite.twin, r, n, 'cronIvoryDeep');
      stamp(g, p[calm || since >= 0 ? 0 : (((t >> 1) * way) % 4 + 4) % 4], px + (py < 100 ? -slip : slip), py, 1);
    }
    if (calm) {
      // By lamplight: with less motion there is less light, too.
      g.globalAlpha = 0.6;
      b(g, 0, 0, v.w, H, k.night);
    }
    g.restore();
  }
  if (since >= 0 && since < 26 && hit) b(g, 0, 98 - (26 - since) * 0.3, v.w, (26 - since) * 0.6, 'white');
}

/** The counter: it runs up, stands full for a moment, and turns over. */
function counter(g: Ctx, a: Around): void {
  const { f, v, calm } = a;
  const k = hue(a.sprite.twin);
  const t = f.t;
  const hit = f.touched === 'hit';
  if (t < 4 || t > (hit ? 176 : 72)) return;
  const wrapped = hit && t >= 50;
  // Digit by digit from the left it finds its place.
  const text = wrapped ? (t < SPLIT || calm ? EMPTY : t % 4 < 2 ? EMPTY : '-0000000000') : Array.from(FULL).map((d, i) => (calm || t > 14 + i * 2.6 ? d : String(Math.floor(noise(i + t) * 10)))).join('');
  const y = 26 + (wrapped && !calm && t < 56 ? [8, -5, 3, -2, 1, 0][t - 50] : 0);
  b(g, 0, y - 9, v.w, 38, 'base');
  b(g, 0, y - 7, v.w, 2, wrapped ? 'red' : k.main);
  b(g, 0, y + 25, v.w, 2, wrapped ? 'red' : k.main);
  digits(g, text, v.w / 2, y, 4, wrapped ? 'red' : 'white', wrapped ? 'redCoatDeep' : k.deep);
}

export const under = (g: Ctx, a: Around) => (a.f.move === 'final' ? overflow(g, a) : midnight(g, a));
export const over = (g: Ctx, a: Around) => {
  if (a.f.move !== 'final') return strokes(g, a, FIRST, LAST, 11);
  strokes(g, a, 56, SPLIT, 12);
  counter(g, a);
};

// ------------------------------------------------------------------ the power-up scene

const AT = RULES.FORM_AT;
/** The hands of a great dial race round him to twelve. There they stop: for one second nothing moves. Then it strikes. */
export function rise(g: Ctx, a: Around, front: boolean): void {
  const { f, x, y: feet, calm } = a;
  const t = f.t;
  const k = hue(a.sprite.twin);
  const y = feet - 46;
  if (t < AT) {
    const u = calm ? 1 : clamp(t / 46);
    const still = t >= 48;
    const r = 118 - 54 * u * u;
    if (front) {
      // On the floor the same dial again, its marks jumping up as they are passed.
      for (let i = 0; i < 24; i++) {
        const turn = i / 24;
        if (Math.cos(turn * Math.PI * 2) > 0) continue;
        const [px, py] = on(x, feet + 1, turn, 34 + 60 * (1 - u), 0.22);
        const up = still || calm ? 12 : noise(i + (t >> 2)) * 14 * u;
        b(g, px - 1, py - up - 3, 3, 5 + up * 0.5, still ? 'white' : i % 2 ? k.main : k.pale);
      }
      return;
    }
    const passed = u * u * 7;
    for (let i = 0; i < 60; i++) {
      const on5 = i % 5 === 0;
      const lit = still || i / 60 < u;
      tick(g, x, y, i / 60, r, on5 ? 13 : 6, on5 ? 4 : 2, lit ? (on5 ? 'white' : k.main) : k.dark);
    }
    // The long hand seven times round, the short one after it, both at twelve in the end.
    const long = still ? 0 : passed;
    if (!still && !calm) for (let i = 1; i < 5; i++) pointer(g, x, y, long - i * 0.035 * u, r - 14, 4, i < 3 ? k.main : k.dark);
    pointer(g, x, y, long, r - 10, 7, 'base');
    pointer(g, x, y, long, r - 12, 5, still ? 'white' : k.pale);
    pointer(g, x, y, still ? 0 : 0.42 + u * 0.58, r * 0.62, 8, 'base');
    pointer(g, x, y, still ? 0 : 0.42 + u * 0.58, r * 0.62 - 2, 6, still ? 'white' : k.brass);
    return;
  }
  if (calm) return;
  const since = t - AT;
  if (since > 34) return;
  const fade = 1 - since / 34;
  if (!front) {
    // Twelve hands at once, straight out of the picture, turning on by one mark while they close.
    for (const [share, c] of [[1, k.dark], [0.68, k.main], [0.3, 'white']] as const) {
      for (let i = 0; i < 12; i++) {
        const w = (i % 3 ? 11 : 22) * share * fade;
        if (w >= 0.7) pointer(g, x, y, i / 12 + (1 - fade ** 3) / 12, 60 + since * 44, w, c, 1, 0);
      }
    }
    for (let i = 0; i < 12; i++) tick(g, x, y, i / 12, 60 + since * 11, 22 * fade + 4, 9 * fade + 2, i % 3 ? k.main : 'white');
    return;
  }
  for (let i = 0; i < 60; i++) {
    const r = 40 + since * (8 + noise(i) * 7);
    if (i % 2) tick(g, x, y, i / 60, r, 9 * fade + 2, 3, i % 5 ? k.pale : 'red');
  }
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const at = since * 10 - i * 14;
    if (at > 0 && at < 420) b(g, x + side * at - 1, feet - 3, 3, i % 3 ? 7 : 13, i < 2 ? 'white' : k.main);
  }
}
