// The two pictures that stop the fight: the lines that rush in, and the band with the fighter's eyes.

import type { FighterId } from '@/lib/games/fight';
import { box, picture, type Ctx } from '../../threadline/kit';
import { CAST, dress, glowFor, type Glow } from './cast';
import { Cel, CELL_H, CELL_W } from './cel';
import { C, pixels, type Shade } from './palette';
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
export function paint(id: FighterId, but: Partial<Pose>, face: 1 | -1, twin = false) {
  const c = new Cel();
  const { book, draw } = CAST[id];
  draw(c, { ...book.guard, ...but }, face, 0);
  c.finish();
  const p = pixels(dress(id, twin));
  return picture(CELL_W, CELL_H, (g) => {
    const data = g.createImageData(CELL_W, CELL_H);
    const out = new Uint32Array(data.data.buffer);
    for (let i = 0; i < out.length; i++) out[i] = p[c.px[i]];
    g.putImageData(data, 0, 0);
  });
}

/** Where his eyes are in the cell when he stands guard. */
export const EYES: Record<FighterId, readonly [number, number]> = { adam: [79, 48], spider: [81, 57], watchdog: [81, 45], null: [84, 45] };

/** Over their heads, under the health bars. The move's name stands in it too. */
export const BAND = { top: 37, high: 62 };
export const face = (id: FighterId, side: 1 | -1, twin = false) => kept(`face${id}${side}${twin}`, () => [paint(id, FACE, side, twin)])[0];

/** A band across the picture, with his eyes four times life size. */
export function drawBand(g: Ctx, viewW: number, id: FighterId, side: 1 | -1, t: number, calm: boolean, twin: boolean): void {
  const glow = glowFor(id, twin);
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
  // Light rushing past behind him.
  for (let i = 0; i < 16; i++) {
    const len = 40 + seedy(i) * 90;
    const run = (calm ? 0 : t * (9 + seedy(i + 20) * 8)) + seedy(i + 40) * 700;
    const at = (run % (viewW + len)) - len;
    g.fillStyle = C[i % 5 ? glow[0] : glow[1]];
    g.fillRect(Math.round(side > 0 ? viewW - at - len : at), mid - 30 + i * 4, Math.round(len), i % 3 ? 1 : 2);
  }
  // He slides in from his side and drifts on a little. The middle stays free for the name of the move.
  const [ex, ey] = EYES[id];
  const into = calm ? 0 : Math.max(0, 7 - t) ** 2 * 6 - t * 0.5;
  const cx = viewW / 2 - side * (viewW * 0.26 + into);
  const x = side > 0 ? ex : CELL_W - ex;
  g.drawImage(face(id, side, twin), Math.round(cx - x * 4), Math.round(mid - ey * 4), CELL_W * 4, CELL_H * 4);
  g.restore();
}
