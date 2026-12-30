// Cron's drawing set: hands of a clock, rings of ticks, and cuts that open like an eye and close again.

import { box, picture, type Ctx, type Pic } from '../../threadline/kit';
import { C, type Shade } from './palette';
import { kept, shape, type P2 } from './pics';

export const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), C[c]);
export const noise = (n: number) => {
  const x = Math.sin(n * 57.9 + 2.3) * 8123.9;
  return x - Math.floor(x);
};

/** His light, from the outside in. The second one of two runs on green. */
export interface Hue { dark: Shade; main: Shade; pale: Shade; deep: Shade; night: Shade; brass: Shade; ivory: Shade }
const DUSK: Hue = { dark: 'cronGlowDark', main: 'cronGlow', pale: 'cronSteel', deep: 'cronCoatDark', night: 'cronCoatDeep', brass: 'cronBrass', ivory: 'cronIvory' };
const MOSS: Hue = { dark: 'greenDark', main: 'mint', pale: 'lens', deep: 'chipDark', night: 'boardDark', brass: 'metalLight', ivory: 'cronIvory' };
export const hue = (twin: boolean) => (twin ? MOSS : DUSK);

/** The place at `turn` on a dial (0 is twelve, 1 is twelve again), `r` px out. */
export const on = (x: number, y: number, turn: number, r: number, flat = 1): P2 => [x + Math.sin(turn * Math.PI * 2) * r, y - Math.cos(turn * Math.PI * 2) * r * flat];

/** A hand from the middle of a dial: thin, then a blade near its end. */
export function pointer(g: Ctx, x: number, y: number, turn: number, len: number, w: number, c: Shade, flat = 1, back = 0.12): void {
  const [dx, dy] = [Math.sin(turn * Math.PI * 2), -Math.cos(turn * Math.PI * 2)];
  const p = (u: number, v: number): P2 => [x + dx * u - dy * v, y + (dy * u + dx * v) * flat];
  const n = Math.max(0.6, w * 0.32);
  shape(g, [p(-len * back, -n), p(len * 0.62, -n), p(len * 0.7, -w), p(len, 0), p(len * 0.7, w), p(len * 0.62, n), p(-len * back, n)], c);
}

/** One tick of a dial, from `r` inwards. */
export function tick(g: Ctx, x: number, y: number, turn: number, r: number, long: number, w: number, c: Shade, flat = 1): void {
  const [ax, ay] = on(x, y, turn, r, flat);
  const [bx, by] = on(x, y, turn, r - long, flat);
  const [nx, ny] = [Math.cos(turn * Math.PI * 2) * w * 0.5, Math.sin(turn * Math.PI * 2) * w * 0.5 * flat];
  shape(g, [[ax - nx, ay - ny], [ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny]], c);
}

/**
 * A cut through (x, y): before its time a hairline that waits, then a white eye that opens at once and closes slowly.
 * `t`: steps since it went off, below 0 while it waits. `life`: how long it takes to close.
 */
export function cut(g: Ctx, x: number, y: number, angle: number, len: number, w: number, t: number, life: number, k: Hue, calm: boolean): void {
  const [dx, dy] = [Math.cos(angle), -Math.sin(angle)];
  const p = (u: number, v: number): P2 => [x + dx * u - dy * v, y + dy * u + dx * v];
  if (t < 0) {
    // Drawn out from its middle, one dash at a time.
    const n = Math.min(1, 1 + t / 12 + 0.35);
    for (let u = -len * 0.5 * n; u < len * 0.5 * n; u += 6) shape(g, [p(u, -0.7), p(u + 4, -0.7), p(u + 4, 0.7), p(u, 0.7)], t % 6 > -3 || calm ? k.main : k.dark);
    return;
  }
  const open = calm ? 0.5 : t < 1 ? 0.6 : Math.max(0, 1 - t / life);
  if (open <= 0) return;
  const half = len * 0.5 * (calm ? 0.8 : 1 + Math.min(t, 4) * 0.08);
  for (const [share, reach, c] of [[1, 1.06, 'base'], [0.84, 1, k.dark], [0.62, 0.96, k.main], [0.34, 0.86, 'white']] as const) {
    const h = w * share * open;
    if (h < 0.5) continue;
    shape(g, [p(-half * reach, 0), p(-half * 0.3, -h), p(half * 0.45, -h * 0.8), p(half * reach, 0), p(half * 0.45, h * 0.8), p(-half * 0.3, h)], c);
  }
}

const NUMERALS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
/** The numerals of a tower clock, `s` px thick; upright, whatever hour they belong to. */
function numeral(g: Ctx, text: string, x: number, y: number, s: number, c: Shade): void {
  const wide = { I: 2, V: 5, X: 5 } as Record<string, number>;
  let at = x - (Array.from(text).reduce((n, l) => n + wide[l] + 1, -1) * s) / 2;
  const h = 5.5 * s;
  for (const l of text) {
    const w = wide[l] * s;
    const slope = (from: number, to: number) => shape(g, [[from, y - h], [from + s * 1.3, y - h], [to + s * 1.3, y + h], [to, y + h]], c);
    if (l === 'I') b(g, at, y - h, s * 1.4, h * 2, c);
    else if (l === 'V') {
      slope(at, at + w / 2 - s * 0.5);
      slope(at + w - s, at + w / 2 - s * 0.7);
    } else {
      slope(at, at + w - s);
      slope(at + w - s, at);
    }
    at += w + s;
  }
}

export const TOWER = 176;
/** The dial of the tower, as tall as the picture: dark, or lit from inside. */
export const tower = (twin: boolean, lit: boolean): Pic => kept(`crtower${twin}${lit}`, () => [picture(TOWER, TOWER, (g) => {
  const k = hue(twin);
  const m = TOWER / 2;
  const disc = (r: number, c: Shade) => shape(g, Array.from({ length: 48 }, (_, i) => on(m, m, i / 48, r)), c);
  disc(87, 'base');
  disc(85, lit ? k.brass : k.dark);
  disc(80, 'base');
  disc(78, lit ? k.ivory : k.night);
  for (let i = 0; i < 60; i++) tick(g, m, m, i / 60, 76, i % 5 ? 3 : 7, i % 5 ? 1.2 : 3, lit ? k.deep : k.dark);
  NUMERALS.forEach((text, i) => {
    const [x, y] = on(m, m, i / 12, 59);
    numeral(g, text, x, y, 1.35, lit ? k.night : k.deep);
  });
  disc(45, lit ? k.dark : k.deep);
  disc(44, lit ? k.ivory : k.night);
})])[0];

/** A thin toothed wheel, turning a tooth in four pictures; big ones for the back of the picture. */
export const gear = (twin: boolean, r: number, teeth: number, c: Shade): Pic[] => kept(`crgear${twin}${r}.${teeth}${c}`, () => [0, 1, 2, 3].map((n) => picture(r * 2 + 4, r * 2 + 4, (g) => {
  const m = r + 2;
  const turn = n / 4 / teeth;
  const pts: P2[] = [];
  for (let i = 0; i < teeth; i++) for (const [d, q] of [[-0.28, r - 7], [-0.18, r], [0.18, r], [0.28, r - 7]]) pts.push(on(m, m, turn + (i + d) / teeth, q));
  shape(g, pts, c);
  shape(g, Array.from({ length: 36 }, (_, i) => on(m, m, i / 36, r * 0.74)), null);
  for (let i = 0; i < 5; i++) pointer(g, m, m, turn + i / 5, r * 0.8, 3, c, 1, 0);
  shape(g, Array.from({ length: 16 }, (_, i) => on(m, m, i / 16, r * 0.2)), c);
})));
