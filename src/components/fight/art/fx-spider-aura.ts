// Pixel Spider's light: threads that hang loose, and draw tight. As Webmaster a few windows and arrows circle him on them.
// And how he gets there: spun in, silent, and out of it.

import { RULES } from '@/lib/games/fight';
import { hash, type Ctx } from '../../threadline/kit';
import { arrowFor, arrows, cord, open, thread, toEdge, windows } from './fx-spider-thread';
import type { Around, Glow } from './fx';
import { C, type Shade } from './palette';
import { stamp } from './pics';

const AT = RULES.FORM_AT;

export function spiderAura(g: Ctx, a: Around, front: boolean): void {
  const { x, y, t, calm, glow, power: p, f } = a;
  // From the floor, or from the air beside him, to somewhere on him.
  const n = 3 + p * 2;
  for (let i = 0; i < n; i++) {
    if ((i % 3 === 1) !== front) continue;
    const long = 34 - p * 3 + (i % 4) * 5;
    const k = calm ? long * 0.6 : (t + i * 13) % long;
    const lap = calm ? 0 : Math.floor((t + i * 13) / long);
    const u = k / long;
    const side = (i + lap) % 2 ? 1 : -1;
    const h = hash(i * 3.7 + lap * 1.3);
    const far = 30 + p * 9 + h * 20;
    const [ax, ay] = [x + side * far, f.y < 8 && i % 2 ? y + 4 : y - 18 - h * (40 + p * 14)];
    const [bx, by] = [x + side * 5, y - 16 - hash(i + lap) * 46];
    // Slack, then tight with a shiver, then it snaps back to him.
    if (u < 0.55) thread(g, ax, ay, bx, by, i % 2 ? glow[2] : glow[0], p > 2 ? 2 : 1, (1 - u / 0.55) * 20);
    else if (u < 0.82) {
      const shake = calm ? 0 : (k % 2 ? 1.6 : -1.6) * (0.82 - u) * 4;
      thread(g, ax, ay, bx, by, glow[0], p > 1 ? 3 : 2, shake);
      thread(g, ax, ay, bx, by, 'white', 1, shake);
    } else {
      const v = (u - 0.82) / 0.18;
      thread(g, ax + (bx - ax) * v, ay + (by - ay) * v, bx, by, 'white', 1);
    }
    // Its knot.
    if (u < 0.82) {
      g.fillStyle = C[glow[0]];
      g.fillRect(Math.round(ax) - 2, Math.round(ay) - 2, 4, 4);
      g.fillStyle = C.white;
      g.fillRect(Math.round(ax) - 1, Math.round(ay) - 1, 2, 2);
    }
  }
  if (f.form) ring(g, a, front, 1, calm ? 0 : t);
}

const PANES = 4;
/** The windows and arrows round him. `out`: 0 in the middle of him, 1 in their places. */
function ring(g: Ctx, a: Around, front: boolean, out: number, t: number): void {
  const { glow, f } = a;
  const [cx, cy] = [a.x, a.y - 44];
  const wide = 54 * out;
  for (let i = 0; i < PANES + 3; i++) {
    const pane = i < PANES;
    const turn = pane ? (i / PANES) * Math.PI * 2 + t * 0.028 : ((i - PANES) / 3) * Math.PI * 2 - t * 0.045 + 0.6;
    const near = Math.sin(turn);
    if (near > 0 !== front) continue;
    const r = pane ? wide : wide * 1.16;
    const [px, py] = [cx + Math.cos(turn) * r, cy + (pane ? (i % 2 ? -5 : 5) : (i - PANES) * 12 - 14) * out + near * (pane ? 21 : 16) + Math.sin(t * 0.07 + i * 2) * 2];
    if (pane) {
      // The far ones are smaller. They hang on a thread that he holds.
      const pic = windows(glow, front ? 28 : 22, front ? 21 : 16)[i];
      if (!front) thread(g, cx, cy + 4, px, py, glow[2], 1, 4);
      g.drawImage(pic, Math.round(px - pic.width / 2), Math.round(py - pic.height / 2));
    } else {
      const go = -Math.cos(turn) * f.face;
      stamp(g, arrows(glow, 0.75)[arrowFor(Math.sin(turn), go * 0.4)], px, py, 1);
    }
  }
}

export const auraJobs = (glow: Glow): Array<() => void> => [() => void windows(glow, 28, 21), () => void windows(glow, 22, 16), () => void arrows(glow, 0.75), () => void windows(glow, 40, 30)];

export function spiderRise(g: Ctx, a: Around, front: boolean): void {
  if (a.f.t < AT) spun(g, a, a.f.t, front);
  else free(g, a, a.f.t - AT, front);
}

/** Threads come in from every edge of the picture, one after the other, and each one that is tight has wound itself round him
 * once more. Before the end there is only a cocoon, and it doesn't move. */
function spun(g: Ctx, a: Around, t: number, front: boolean): void {
  const { x, y, glow, v, calm } = a;
  const cy = y - 40;
  const quiet = t >= AT - 8;
  const LINES = 16;
  for (let i = 0; i < LINES; i++) {
    const from = 3 + i * 2.7;
    if ((i % 4 === 0) !== front || t < from) continue;
    const turn = (i * 0.618 + 0.1) * Math.PI * 2;
    const [ex, ey] = toEdge(x, cy, Math.cos(turn), Math.sin(turn), v.w);
    const u = Math.min(1, (t - from) / 7);
    const [bx, by] = [x + Math.cos(turn) * 13, cy + Math.sin(turn) * 26];
    const [hx, hy] = [ex + (bx - ex) * u, ey + (by - ey) * u];
    const sag = u < 1 ? 0 : quiet ? 0 : Math.max(0, 1 - (t - from - 7) / 8) * 22;
    thread(g, ex, ey, hx, hy, i % 3 ? glow[2] : glow[0], quiet || t > 34 ? 3 : 2, sag);
    if (u >= 1 && !sag) {
      thread(g, ex, ey, hx, hy, i % 3 ? glow[0] : 'white', 1);
      // A light runs in along it.
      if (!quiet && !calm) {
        const k = ((t * 3 + i * 17) % 40) / 40;
        g.fillStyle = C.white;
        g.fillRect(Math.round(ex + (hx - ex) * k) - 2, Math.round(ey + (hy - ey) * k) - 2, 4, 4);
      }
    }
  }
  if (!front) return;
  // The windings: from his shoes up, bands that cross.
  const bands = Math.min(15, Math.max(0, (t - 12) * (t < 42 ? 0.36 : 0.44)));
  const squeeze = quiet ? 0.86 : 1 + (calm ? 0 : Math.sin(t * 0.9) * 0.03);
  for (let i = 0; i < bands; i++) {
    const h = 3 + i * 4.7;
    // As wide as he is there: feet, hips, chest, head.
    const half = (i < 2 ? 17 : i < 6 ? 14 : i < 10 ? 15 : i < 15 ? 17 : 12) * squeeze;
    const tilt = (i % 2 ? 1 : -1) * (3 + hash(i) * 5);
    const grown = Math.min(1, bands - i);
    const [x0, x1] = [x - half, x - half + half * 2 * grown];
    thread(g, x0, y - h - tilt, x1, y - h + tilt * (2 * grown - 1), 'base', 6);
    thread(g, x0, y - h - tilt, x1, y - h + tilt * (2 * grown - 1), i % 3 === 0 ? glow[2] : glow[0], 4);
    thread(g, x0, y - h - tilt, x1, y - h + tilt * (2 * grown - 1), 'white', quiet ? 2 : 1);
  }
}

/** Out: every thread that held him flies off, and windows open all the way to the edges. Four of them stay. */
function free(g: Ctx, a: Around, t: number, front: boolean): void {
  const { x, y, glow, v, calm } = a;
  const cy = y - 40;
  if (!front) {
    // A star of threads as wide as the picture, thinner every step.
    const w = Math.max(0, 9 - t * 0.42);
    if (w >= 1) for (let i = 0; i < 18; i++) {
      const turn = (i / 18) * Math.PI * 2 + 0.12 * (i % 2) + (calm ? 0 : t * 0.006);
      const [ex, ey] = toEdge(x, cy, Math.cos(turn), Math.sin(turn), v.w);
      const back = Math.min(0.96, t < 9 ? 0 : (t - 9) / 16);
      const [sx, sy] = [x + (ex - x) * back, cy + (ey - cy) * back];
      const wide = Math.max(1, Math.round(w * (i % 3 ? 0.6 : 1)));
      const main: Shade = i % 3 === 1 ? glow[2] : glow[0];
      thread(g, sx, sy, ex, ey, main, wide + 2);
      thread(g, sx, sy, ex, ey, 'white', Math.max(1, wide - 2));
    }
  }
  // Windows, thrown outwards; they open on the way.
  const pics = windows(glow, 40, 30);
  for (let i = 0; i < 12; i++) {
    if ((i % 3 === 0) !== front) continue;
    const turn = i * 2.4 + 0.5;
    const u = Math.min(1, t / 26);
    const far = (1 - (1 - u) ** 2) * (70 + hash(i) * 120);
    const [px, py] = [x + Math.cos(turn) * far, cy + Math.sin(turn) * far * 0.62];
    const shut = t > 22 ? Math.max(0, 1 - (t - 22 - (i % 4) * 2) / 7) : 1;
    if (shut <= 0) continue;
    cord(g, x, cy, px, py, glow, t < 12 ? 2 : 1);
    open(g, pics[i % pics.length], px, py, Math.min(1, t / 7 + 0.2) * shut, 0.7 + hash(i * 3) * 0.7);
  }
}
