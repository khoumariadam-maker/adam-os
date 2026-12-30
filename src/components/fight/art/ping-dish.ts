// Ping's satellite dish: a real bowl with a rim, seams and a feed horn on an arm, so it looks right from every side.
// Each drawing says where it is and which way it looks. After the Overclock its seams shine, and the pack on her back
// unfolds two rows of square solar panels, like a satellite's.

import type { Cel, Pt } from './cel';
import type { Joints, Pose, V } from './pose';

export interface Hold {
  /** On her back, in a hand (its middle a little further out), somewhere of its own (`at`), or not in the drawing at all. */
  on: 'back' | 'near' | 'far' | 'free' | 'away';
  at?: V;
  /** Which way the bowl looks, degrees up from straight ahead. */
  turn?: number;
  /** How much of its face is seen: 0 from the side, 1 straight on. */
  open?: number;
  /** Seen from behind: the outside of the bowl, with the grip. */
  rear?: boolean;
  /** In front of everything, also of her face. Left out: a free one is behind her. */
  front?: boolean;
  /** The panels of the form: how far each row is raised (degrees; the near one runs back, the far one ahead), and how far it is unfolded. */
  wings?: readonly [number, number, number?];
}

const HOLDS: Hold[] = [];
export const hold = (h: Hold): number => HOLDS.push(h) - 1;
export const holdOf = (p: Pose): Hold => HOLDS[p.prop] ?? HOLDS[0];

const RAD = Math.PI / 180;
export const DISH_R = 14.6;

/** Straight ahead and up for the whole figure, one unit long, in the cell. */
export function axes(j: Joints): { ex: Pt; ey: Pt } {
  const [o, x, y] = [j.body(0, 0), j.body(1, 0), j.body(0, 1)];
  return { ex: [x[0] - o[0], x[1] - o[1]], ey: [y[0] - o[0], y[1] - o[1]] };
}

export function dish(c: Cel, j: Joints, at: Pt, h: Hold, form: boolean, r = DISH_R): void {
  const { ex, ey } = axes(j);
  const a = (h.turn ?? 0) * RAD;
  // u: the way it looks; v: along its face.
  const u: Pt = [ex[0] * Math.cos(a) + ey[0] * Math.sin(a), ex[1] * Math.cos(a) + ey[1] * Math.sin(a)];
  const v: Pt = [ey[0] * Math.cos(a) - ex[0] * Math.sin(a), ey[1] * Math.cos(a) - ex[1] * Math.sin(a)];
  const q = (x: number, y: number): Pt => [at[0] + u[0] * x + v[0] * y, at[1] + u[1] * x + v[1] * y];
  const o = Math.max(0.16, h.open ?? 0.5);
  const deep = Math.sqrt(Math.max(0, 1 - o * o));
  const back = Math.hypot(r * o, r * 0.62 * deep);
  const rim = (k: number, dx = 0) => Array.from({ length: 22 }, (_, i): Pt => q(Math.cos((i / 22) * 6.283) * r * o * k + dx, Math.sin((i / 22) * 6.283) * r * k));
  // The bowl from behind its rim.
  const bowl: Pt[] = [];
  for (let i = 0; i <= 14; i++) bowl.push(q(-Math.sin((i / 14) * Math.PI) * back, Math.cos((i / 14) * Math.PI) * r));
  if (h.rear) for (let i = 1; i < 14; i++) bowl.push(q(Math.sin((i / 14) * Math.PI) * r * o, -Math.cos((i / 14) * Math.PI) * r));
  c.poly(bowl, form ? 'slate' : 'textDim');
  c.shade(form ? { mid: 'slate', light: 'white', dark: 'pingTealDark', line: 'base' } : { mid: 'textDim', light: 'white', dark: 'slate', line: 'base' }, 4);
  if (h.rear) {
    // Seams that run together in the middle, and the grip she holds it by.
    const hub: readonly [number, number] = [-r * 0.34 * deep, 0];
    for (let i = 0; i < 6; i++) {
      const w = (i / 6) * 6.283 + 0.5;
      const f = Math.cos(w) > 0 ? r * o : back;
      c.line(q(...hub), q(Math.cos(w) * f, Math.sin(w) * r), form ? 'pingGlow' : 'slate');
    }
    c.stamp('base');
    c.bone(q(hub[0] - 1, 4), q(hub[0] - 1, -4), 2.2, 2.2, 'pingTealDark');
    c.shade({ mid: 'pingTealDark', light: 'pingTeal', dark: 'pingTealDeep', line: 'base' }, 1);
    c.stamp('base');
    return;
  }
  c.stamp('base');
  // The open face: hollow, so its shade is on the side the light comes from.
  c.poly(rim(1), form ? 'pingGlow' : 'white');
  c.poly(rim(0.86), form ? 'pingTealDark' : 'slate', true);
  c.poly(rim(0.74, r * 0.05).map(([x, y]): Pt => [x + 1.4, y + 1.6]), form ? 'pingTeal' : 'textDim', true);
  if (o > 0.3) for (let i = 0; i < 8; i++) {
    const w = (i / 8) * 6.283 + 0.4;
    c.line(q(Math.cos(w) * r * o * 0.25, Math.sin(w) * r * 0.25), q(Math.cos(w) * r * o * 0.84, Math.sin(w) * r * 0.84), form ? 'white' : 'slate');
  }
  c.stamp('base');
  // The feed: an arm from the lower rim out to in front of the middle, and the horn that listens.
  const horn = q(r * (0.35 + 0.5 * deep), -r * 0.08);
  c.line(q(r * o * 0.3, -r * 0.92), horn, 'metalDark', false, 2);
  c.stamp('base');
  c.oval(horn[0], horn[1], 2.7, 2.7, form ? 'white' : 'warn');
  c.dot([horn[0] - 1, horn[1] - 1], form ? 'pingGlow' : 'yellow', true, 2, 2);
  c.stamp('base');
}

/** Where the dish of this drawing is. */
export function place(j: Joints, h: Hold): Pt {
  const { ex, ey } = axes(j);
  const a = (h.turn ?? 0) * RAD;
  const out = (p: Pt, d: number): Pt => [p[0] + (ex[0] * Math.cos(a) + ey[0] * Math.sin(a)) * d, p[1] + (ex[1] * Math.cos(a) + ey[1] * Math.sin(a)) * d];
  if (h.on === 'back') return j.chest(-10.5, 8.5);
  if (h.on === 'free') return j.body(...(h.at ?? [0, 0]));
  return out(h.on === 'near' ? j.nHand : j.fHand, h.rear ? 2.5 : 6);
}

/** One row of panels: a boom, and three square frames on it, each with four cells. */
function row(c: Cel, j: Joints, from: Pt, dir: 1 | -1, up: number, open: number, wind: V, dim: boolean): void {
  const { ex, ey } = axes(j);
  const a = up * RAD;
  const u: Pt = [dir * ex[0] * Math.cos(a) + ey[0] * Math.sin(a), dir * ex[1] * Math.cos(a) + ey[1] * Math.sin(a)];
  const step = 3 + 10.5 * open;
  const half = 8;
  // The far row starts further out, so that its panels don't stand behind her face.
  const first = dim ? 15 : 8.5;
  // The frames stand across the boom, blown over a little by the wind.
  const v: Pt = [ey[0] * Math.cos(a) - dir * ex[0] * Math.sin(a) - (ex[0] * wind[0]) / 40, ey[1] * Math.cos(a) - dir * ex[1] * Math.sin(a) - (ex[1] * wind[0]) / 40];
  const q = (x: number, y: number): Pt => [from[0] + u[0] * x + v[0] * y, from[1] + u[1] * x + v[1] * y];
  c.bone(from, q(first + 2 + step * 3, 0), 1.2, 1, 'slate');
  c.stamp('base');
  const [cell, glint, frame] = dim ? (['cobaltDark', 'spidey', 'slate'] as const) : (['spidey', 'cobaltPale', 'white'] as const);
  for (let i = 0; i < 3; i++) {
    const x = first + step * i;
    const w = Math.max(2.6, 9.6 * open);
    c.poly([q(x, half), q(x + w, half), q(x + w, -half), q(x, -half)], frame);
    for (const [lo, hi] of [[0.6, half - 1.2], [-half + 1.2, -0.6]]) {
      if (w < 6) c.poly([q(x + 1, hi), q(x + w - 1, hi), q(x + w - 1, lo), q(x + 1, lo)], cell, true);
      else for (const k of [0, 1]) {
        const [l, r] = [x + 1.1 + (k * (w - 1.1)) / 2, x + (w - 1.1) / 2 + (k * (w - 1.1)) / 2];
        c.poly([q(l, hi), q(r, hi), q(r, lo), q(l, lo)], cell, true);
        c.line(q(l + 0.4, hi - 0.6), q(r - 0.8, hi - 3), glint);
      }
    }
    c.stamp('base');
  }
}

/** Both rows, out of the pack between her shoulders. Behind her, always. */
export function panels(c: Cel, j: Joints, p: Pose): void {
  const [near, far, open = 1] = holdOf(p).wings ?? [26, 38];
  row(c, j, j.chest(2, 14), 1, far, open, p.wind, true);
  row(c, j, j.chest(-4, 13), -1, near, open, p.wind, false);
}
