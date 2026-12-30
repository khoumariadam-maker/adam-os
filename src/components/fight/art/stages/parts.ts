// What every place is built with: layers that slide and climb at their own speed, and a few brushes.
// All of it is painted once, in small pieces, and then only copied.

import { RULES } from '@/lib/games/fight';
import { pen, picture, type Ctx, type Pic } from '../../../threadline/kit';
import type { View } from '../fx';
import { C, type Shade } from '../palette';
import { kept, type P2 } from '../pics';

/** Where the floor begins, behind their feet, and the picture's lower edge with a little to spare for shakes. */
export const BACK = 166;
export const LOW = 222;
export const S = RULES.STAGE_W;
/** The camera climbs so far. */
const CLIMB = 110;

export type Paint = (g: Ctx) => void;
/** x: its place in the picture for this view. y: how far it has sunk because the camera climbed. */
export interface Spot { x: number; y: number }

export interface Layer {
  pic: () => Pic;
  jobs: Array<() => void>;
  spot: (v: View) => Spot;
  /** Draws it and says where it is, for the lights and wheels that go on it. */
  draw: (g: Ctx, v: View) => Spot;
}

/** How much sky a layer needs above the picture when it follows the camera at `speed`. */
const above = (speed: number) => -Math.ceil(CLIMB * speed) - 6;

/**
 * A layer as wide as `w`, painted by `parts` one after another; each part is a job of its own. Everything is painted
 * in the picture's own coordinates with the camera down: 0 is its top, and what only a climb shows is above that.
 */
export function layer(name: string, w: number, speed: number, parts: Paint[], top = above(speed)): Layer {
  let done = 0;
  const upTo = (n: number): Pic => {
    const p = kept(name, () => [picture(w, LOW - top, () => {})])[0];
    if (done >= n) return p;
    const g = pen(p);
    for (; done < n; done++) {
      if (!g) continue;
      g.save();
      g.translate(0, -top);
      parts[done](g);
      g.restore();
    }
    return p;
  };
  const spot = (v: View): Spot => ({
    x: speed === 1 ? -v.left : Math.round(v.w / 2 - w / 2 - (v.left + v.w / 2 - S / 2) * speed),
    y: Math.round(v.up * speed),
  });
  return {
    pic: () => upTo(parts.length),
    jobs: parts.map((_, i) => () => void upTo(i + 1)),
    spot,
    draw: (g, v) => {
      const at = spot(v);
      g.drawImage(upTo(parts.length), at.x, at.y + top);
      return at;
    },
  };
}

/** What stage.ts needs from a place. */
export interface Place {
  jobs: Array<() => void>;
  /** The colour its floor lights up in by itself. */
  own: Shade;
  /** Everything behind the floor. */
  far: (g: Ctx, v: View, t: number, calm: boolean) => void;
  floor: () => Pic;
  /** Only the floor's pattern, in one colour. As big as the floor. */
  light: (c: Shade) => Pic;
  /** What moves on the floor. */
  life?: (g: Ctx, v: View, t: number, calm: boolean) => void;
  wall: (side: 0 | 1, level: number) => Pic;
  /** What moves on a broken wall. x, y: its lower corner by the edge of the stage; `dir` points to the middle. */
  spark?: (g: Ctx, x: number, y: number, dir: 1 | -1, level: number, t: number) => void;
  crater: (big: boolean, heat: number) => Pic;
  /** What its floor is made of: light, dark. For crumbs that fly. */
  crumbs: readonly [Shade, Shade];
  /** In front of the fighters. */
  front: (g: Ctx, v: View, t: number, calm: boolean) => void;
  thumb: Paint;
}

export const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => {
  g.fillStyle = C[c];
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

/** A filled shape without smoothing, at any height. No colour: cuts a hole. */
export function poly(g: Ctx, pts: readonly P2[], c: Shade | null): void {
  let [lo, hi] = [Infinity, -Infinity];
  for (const [, y] of pts) {
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
  }
  if (c) g.fillStyle = C[c];
  for (let y = Math.floor(lo); y <= hi; y++) {
    const cuts: number[] = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [[ax, ay], [bx, by]] = [pts[i], pts[j]];
      if (ay > y + 0.5 !== by > y + 0.5) cuts.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
    }
    cuts.sort((p, q) => p - q);
    for (let k = 0; k + 1 < cuts.length; k += 2) {
      const [x0, x1] = [Math.ceil(cuts[k] - 0.5), Math.floor(cuts[k + 1] - 0.5)];
      if (x1 < x0) continue;
      if (c) g.fillRect(x0, y, x1 - x0 + 1, 1);
      else g.clearRect(x0, y, x1 - x0 + 1, 1);
    }
  }
}

/** A flat disc; `flat` presses it down. */
export function disc(g: Ctx, x: number, y: number, r: number, c: Shade | null, flat = 1): void {
  if (c) g.fillStyle = C[c];
  const h = r * flat;
  for (let j = Math.ceil(-h); j <= h; j++) {
    const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (j / h) ** 2)));
    if (!w) continue;
    if (c) g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1);
    else g.clearRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1);
  }
}

/** One heap of a cloud bank: middle and size. */
export type Puff = readonly [x: number, y: number, r: number];
/** A bank of cloud: a lit rim all round, a body, and shade further down. The heaps melt into one. */
export function clouds(g: Ctx, puffs: readonly Puff[], rim: Shade, body: Shade, shade: Shade, floor = 0): void {
  for (const [x, y, r] of puffs) disc(g, x, y, r, rim);
  for (const [x, y, r] of puffs) disc(g, x + 0.6, y + 1.6, r - 0.6, body);
  for (const [x, y, r] of puffs) disc(g, x + r * 0.16, y + r * 0.5, r * 0.86, shade);
  if (!floor) return;
  for (const [x, y, r] of puffs) if (floor > y) b(g, x - r * 0.8, y + r * 0.6, r * 1.6, floor - y - r * 0.6, shade);
  // No gaps further down.
  const low = Math.max(...puffs.map(([, y, r]) => y + r * 0.5));
  const xs = puffs.map(([x]) => x);
  b(g, Math.min(...xs), low, Math.max(...xs) - Math.min(...xs), floor - low, shade);
}

/** A small light: place in its layer, colour, and how slowly it blinks (0: never). */
export type Led = readonly [x: number, y: number, c: Shade, slow: number];
export function leds(g: Ctx, at: Spot, list: readonly Led[], t: number, calm: boolean, size = 2): void {
  for (const [x, y, c, slow] of list) {
    if (slow && !calm && (t + x * 7) % slow < slow / 2) continue;
    g.fillStyle = C[c];
    g.fillRect(at.x + x, at.y + y, size, size);
  }
}

/** Pictures of the floor alone, one per colour. */
export const lit = (place: string, c: Shade, paint: (g: Ctx, c: Shade) => void): Pic =>
  kept(`lit ${place} ${c}`, () => [picture(S, LOW - BACK, (g) => {
    g.translate(0, -BACK);
    paint(g, c);
  })])[0];
