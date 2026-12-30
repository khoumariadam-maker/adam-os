// The two pictures that stop the fight: the lines that rush in, and the band with the fighter's eyes.

import { RULES, type FighterId } from '@/lib/games/fight';
import { box, picture, type Ctx } from '../../threadline/kit';
import { CAST, dress, glowFor } from './cast';
import { Cel, CELL_H, CELL_W, FOOT_X, FOOT_Y } from './cel';
import type { Glow } from './fx';
import { C, pixels } from './palette';
import type { Pose } from './pose';
import { kept, shape } from './pics';

const seedy = (n: number) => {
  const x = Math.sin(n * 57.3 + 1.7) * 4375.5;
  return x - Math.floor(x);
};

const sheet = () => kept('lines', () => [picture(480, 232, () => {})])[0];
let drawn = '';

/** Dark, with wedges of light that point at (x, y). Only their inner ends move: nothing blinks. */
export function drawLines(g: Ctx, viewW: number, x: number, y: number, glow: Glow, t: number, calm: boolean): void {
  const p = sheet();
  const k = calm ? 0 : Math.floor(t / 4);
  const now = `${k}.${Math.round(x)}.${Math.round(y)}.${glow[0]}`;
  if (drawn !== now) {
    drawn = now;
    const to = p.getContext('2d');
    if (to) wedges(to, Math.round(x), Math.round(y) + 8, glow, k);
  }
  g.drawImage(p, 0, 0, viewW, 232, 0, -8, viewW, 232);
}
/** Ahead of time: the first one is the slow one. */
export const lineJob = (): void => {
  const g = sheet().getContext('2d');
  if (g) wedges(g, 200, 120, ['white', 'white', 'slate'], 0);
};
function wedges(g: Ctx, x: number, y: number, glow: Glow, k: number): void {
  g.fillStyle = C.base;
  g.fillRect(0, 0, 480, 232);
  for (let i = 0; i < 26; i++) {
    const a = ((i + seedy(i) * 0.7) / 26) * Math.PI * 2;
    const near = 62 + seedy(i * 3 + k) * 60;
    const w = 0.012 + seedy(i * 7) * 0.045;
    const p = (r: number, d: number) => [x + Math.cos(a + d) * r, y + Math.sin(a + d) * r] as const;
    shape(g, [p(near, 0), p(520, -w), p(520, w)], i % 4 === 0 ? glow[0] : glow[2]);
  }
}

const FACE: Partial<Pose> = { look: 'grit', head: [0, 0, 0], wind: [2, -2], smear: undefined };
/** Any pose of a fighter as a picture, without going through the store. */
export function paint(id: FighterId, but: Partial<Pose>, face: 1 | -1, twin = false, form = false) {
  const c = new Cel();
  const { book, draw } = CAST[id];
  draw(c, { ...((form && book.form?.guard) || book.guard), ...but }, face, 0, form);
  c.finish();
  const p = pixels(dress(id, twin));
  return picture(CELL_W, CELL_H, (g) => {
    const data = g.createImageData(CELL_W, CELL_H);
    const out = new Uint32Array(data.data.buffer);
    for (let i = 0; i < out.length; i++) out[i] = p[c.px[i]];
    g.putImageData(data, 0, 0);
  });
}

/** Where his eyes are in the cell when he stands guard, looking right. */
export const eyesOf = (id: FighterId, form = false): readonly [number, number] => {
  const { eyes, formEyes = eyes } = CAST[id].fx;
  const [x, y] = form ? formEyes : eyes;
  return [FOOT_X + x, FOOT_Y - y];
};

/** Over their heads, under the health bars. The move's name stands in it too. */
export const BAND = { top: 37, high: 62 };
export const face = (id: FighterId, side: 1 | -1, twin = false, form = false) => kept(`face${id}${side}${twin}${form}`, () => [paint(id, FACE, side, twin, form)])[0];

/** Light rushing past behind him, from his side to the other. */
function rushing(g: Ctx, viewW: number, side: 1 | -1, y0: number, y1: number, t: number, glow: Glow, calm: boolean): void {
  const n = Math.round((y1 - y0) / 4);
  for (let i = 0; i < n; i++) {
    const len = 40 + seedy(i) * 90;
    const run = (calm ? 0 : t * (9 + seedy(i + 20) * 8)) + seedy(i + 40) * 700;
    const at = (run % (viewW + len)) - len;
    g.fillStyle = C[i % 5 ? glow[0] : glow[1]];
    g.fillRect(Math.round(side > 0 ? viewW - at - len : at), y0 + i * 4, Math.round(len), i % 3 ? 1 : 2);
  }
}

/** The piece of his face that is seen in a box, `k` times life size, with his eyes at (cx, cy). Only that piece is copied. */
function closeUp(g: Ctx, id: FighterId, side: 1 | -1, twin: boolean, form: boolean, k: number, cx: number, cy: number, viewW: number, y0: number, y1: number): void {
  const [ex, ey] = eyesOf(id, form);
  const [ox, oy] = [Math.round(cx - (side > 0 ? ex : CELL_W - ex) * k), Math.round(cy - ey * k)];
  const [l, r] = [Math.max(0, Math.floor(-ox / k)), Math.min(CELL_W, Math.ceil((viewW - ox) / k))];
  const [t, b] = [Math.max(0, Math.floor((y0 - oy) / k)), Math.min(CELL_H, Math.ceil((y1 - oy) / k))];
  if (r > l && b > t) g.drawImage(face(id, side, twin, form), l, t, r - l, b - t, ox + l * k, oy + t * k, (r - l) * k, (b - t) * k);
}

/** A band across the picture, with his eyes four times life size. */
export function drawBand(g: Ctx, viewW: number, id: FighterId, side: 1 | -1, t: number, calm: boolean, twin: boolean, form = false): void {
  const glow = glowFor(id, twin, form);
  const open = calm ? 1 : Math.min(1, t / 5) * Math.min(1, Math.max(0, (41 - t) / 4));
  const h = Math.round((BAND.high / 2) * open);
  if (h < 1) return;
  const mid = BAND.top + BAND.high / 2;
  box(g, 0, mid - h - 3, viewW, h * 2 + 6, C.base);
  box(g, 0, mid - h - 2, viewW, 1, C[glow[0]]);
  box(g, 0, mid + h + 1, viewW, 1, C[glow[0]]);
  g.save();
  g.beginPath();
  g.rect(0, mid - h, viewW, h * 2);
  g.clip();
  g.fillStyle = C[glow[2]];
  g.fillRect(0, mid - h, viewW, h * 2);
  rushing(g, viewW, side, mid - 30, mid + 34, t, glow, calm);
  // He slides in from his side and drifts on a little. The middle stays free for the name of the move.
  const into = calm ? 0 : Math.max(0, 7 - t) ** 2 * 6 - t * 0.5;
  closeUp(g, id, side, twin, form, 4, viewW / 2 - side * (viewW * 0.26 + into), mid, viewW, mid - h, mid + h);
  g.restore();
}

/** The band of a final: two thirds of the picture, slanted edges. The name of the move stands in it where it stands in the other one. */
export const FINAL_BAND = { top: 28, high: 132 };
/** From here on only his eyes. */
const CLOSER = 34;
/** Steps it stands, and how high its slanted edges climb. */
const LONG = RULES.FINAL_FREEZE;
const SLANT = 15;

/** First his whole face, five times life size, then a cut to his eyes, twice as near, and a glint in them. */
export function drawFinal(g: Ctx, viewW: number, id: FighterId, side: 1 | -1, t: number, calm: boolean, twin: boolean): void {
  const glow = glowFor(id, twin, true);
  const open = calm ? 1 : t < 3 ? 0.05 : Math.min(1, (t - 2) / 6) * Math.min(1, Math.max(0, (LONG - t) / 5));
  const mid = FINAL_BAND.top + FINAL_BAND.high / 2;
  const h = Math.max(1, Math.round((FINAL_BAND.high / 2) * open));
  const [y0, y1] = [mid - h, mid + h];
  g.fillStyle = C[open > 0.1 ? 'panel' : glow[0]];
  g.fillRect(0, y0, viewW, h * 2);
  if (open > 0.1) {
    g.save();
    g.beginPath();
    g.rect(0, y0, viewW, h * 2);
    g.clip();
    // Three layers of light rushing by, the nearest thick and fast.
    rushing(g, viewW, side, mid - 66, mid + 66, t * 0.6 + 40, ['haze2', 'haze2', 'haze2'], calm);
    rushing(g, viewW, side, mid - 64, mid + 64, t, [glow[2], glow[0], glow[2]], calm);
    for (let i = 0; i < 9; i++) {
      const len = 90 + seedy(i + 5) * 120;
      const at = (((calm ? 0 : t * (22 + seedy(i) * 12)) + seedy(i + 11) * 900) % (viewW + len)) - len;
      g.fillStyle = C[i % 4 ? glow[0] : glow[1]];
      g.fillRect(Math.round(side > 0 ? viewW - at - len : at), Math.round(mid - 58 + i * 14 + seedy(i + 3) * 6), Math.round(len), 3 + (i % 3) * 2);
    }
    const near = !calm && t >= CLOSER;
    const into = calm ? 0 : near ? -(t - CLOSER) * 0.35 : Math.max(0, 9 - t) ** 2 * 5 - t * 0.4;
    const k = near ? 9 : 5;
    const [cx, cy] = [Math.round(viewW / 2 - side * (viewW * (near ? 0.2 : 0.23) + into)), mid + (near ? 2 : -4)];
    closeUp(g, id, side, twin, true, k, cx, cy, viewW, y0, y1);
    if (near && t < CLOSER + 14) {
      const r = [10, 26, 40, 46, 38, 26, 14][(t - CLOSER) >> 1] ?? 0;
      const [x, y] = [cx + side * 12, cy - 2];
      for (const [f, c] of [[1, glow[0]], [0.62, 'white']] as const) {
        shape(g, [[x - r * 1.5 * f, y], [x, y - 2.6 * f], [x + r * 1.5 * f, y], [x, y + 2.6 * f]], c);
        shape(g, [[x, y - r * f], [x + 2.4 * f, y], [x, y + r * f], [x - 2.4 * f, y]], c);
      }
    }
    g.restore();
  }
  // Two wedges of black make the edges slant, each with a line of his light.
  const s = open < 1 ? Math.round(SLANT * open) : SLANT;
  for (const [y, d] of [[y0, 1], [y1, -1]] as const) {
    const up = side > 0 ? 1 : 0;
    for (let i = 0; i < s; i++) {
      const w = Math.round((viewW * (s - i)) / s);
      const row = d > 0 ? y + i : y - 1 - i;
      const fromLeft = d > 0 ? !!up : !up;
      g.fillStyle = C.base;
      g.fillRect(fromLeft ? 0 : viewW - w, row, w, 1);
      g.fillStyle = C[glow[0]];
      const step = Math.ceil(viewW / s);
      g.fillRect(fromLeft ? w - step : viewW - w, row, step, 2);
    }
    box(g, 0, d > 0 ? y - 3 : y, viewW, 3, C.base);
  }
}
