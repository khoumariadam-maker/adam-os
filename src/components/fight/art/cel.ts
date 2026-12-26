// One drawing of a fighter: a small field of palette numbers. Shapes are laid down part by part, each
// one shaded by its own edge (light comes from the top left, always) and set off from what is under it
// by a dark line. No smoothing anywhere: a pixel is in or out.

import { ID, type Shade } from './palette';

export const CELL_W = 144;
export const CELL_H = 120;
/** Where his feet are in the cell. */
export const FOOT_X = 72;
export const FOOT_Y = 112;

export type Pt = readonly [number, number];
/** Three tones of one stuff, and the line drawn round it where it lies over something else. */
export interface Stuff { mid: Shade; light?: Shade; dark: Shade; line: Shade }

const N = CELL_W * CELL_H;

export class Cel {
  /** The figure. */
  readonly px = new Uint8Array(N);
  /** Smears and glints: they get no outline. `under` is hidden by him, `over` covers him. */
  readonly under = new Uint8Array(N);
  readonly over = new Uint8Array(N);
  /** The part being painted, and the piece of the cell it touches. */
  private part = new Uint8Array(N);
  private x0 = CELL_W;
  private x1 = -1;
  private y0 = CELL_H;
  private y1 = -1;
  private to: Uint8Array = this.part;
  /** The piece of the cell with anything in it. */
  private all = { x0: CELL_W, x1: -1, y0: CELL_H, y1: -1 };

  clear(): void {
    this.px.fill(0);
    this.under.fill(0);
    this.over.fill(0);
    this.all = { x0: CELL_W, x1: -1, y0: CELL_H, y1: -1 };
    this.drop();
  }

  /** Forgets the part and remembers where it was. */
  private drop(): void {
    const a = this.all;
    a.x0 = Math.min(a.x0, this.x0);
    a.x1 = Math.max(a.x1, this.x1);
    a.y0 = Math.min(a.y0, this.y0);
    a.y1 = Math.max(a.y1, this.y1);
    for (let y = this.y0; y <= this.y1; y++) this.part.fill(0, y * CELL_W + this.x0, y * CELL_W + this.x1 + 1);
    this.x0 = CELL_W;
    this.x1 = -1;
    this.y0 = CELL_H;
    this.y1 = -1;
  }

  /** Paints straight into a smear layer until `fn` is done. Parts stamped later cover it. */
  smear(layer: 'under' | 'over', fn: () => void): void {
    this.to = this[layer];
    fn();
    this.to = this.part;
    this.drop();
  }

  private set(x: number, y: number, c: number): void {
    if (x < 0 || y < 0 || x >= CELL_W || y >= CELL_H) return;
    this.to[y * CELL_W + x] = c;
    if (x < this.x0) this.x0 = x;
    if (x > this.x1) this.x1 = x;
    if (y < this.y0) this.y0 = y;
    if (y > this.y1) this.y1 = y;
  }

  /** Any closed shape, corner by corner. `clip` keeps it to pixels the part already has. */
  poly(pts: readonly Pt[], c: Shade, clip = false): void {
    const id = ID[c];
    let lo = Infinity;
    let hi = -Infinity;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    const cuts: number[] = [];
    for (let y = Math.max(0, Math.floor(lo)); y <= Math.min(CELL_H - 1, Math.ceil(hi)); y++) {
      const my = y + 0.5;
      cuts.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[j];
        if (ay > my !== by > my) cuts.push(ax + ((my - ay) / (by - ay)) * (bx - ax));
      }
      cuts.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        for (let x = Math.ceil(cuts[k] - 0.5); x <= Math.floor(cuts[k + 1] - 0.5); x++) this.put(x, y, id, clip);
      }
    }
  }

  private put(x: number, y: number, id: number, clip: boolean): void {
    if (clip && (x < 0 || y < 0 || x >= CELL_W || y >= CELL_H || !this.to[y * CELL_W + x])) return;
    this.set(x, y, id);
  }

  /** An oval, turned by `turn` radians. */
  oval(cx: number, cy: number, rx: number, ry: number, c: Shade, turn = 0, clip = false): void {
    const id = ID[c];
    const r = Math.max(rx, ry) + 1;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const [dx, dy] = [x + 0.5 - cx, y + 0.5 - cy];
        const u = (dx * cos + dy * sin) / rx;
        const v = (dy * cos - dx * sin) / ry;
        if (u * u + v * v <= 1) this.put(x, y, id, clip);
      }
    }
  }

  /** A bone with flesh on it: from a (radius ra) to b (radius rb). */
  bone(a: Pt, b: Pt, ra: number, rb: number, c: Shade): void {
    const id = ID[c];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const len2 = dx * dx + dy * dy || 1;
    const r = Math.max(ra, rb) + 1;
    for (let y = Math.floor(Math.min(a[1], b[1]) - r); y <= Math.max(a[1], b[1]) + r; y++) {
      for (let x = Math.floor(Math.min(a[0], b[0]) - r); x <= Math.max(a[0], b[0]) + r; x++) {
        const [px, py] = [x + 0.5 - a[0], y + 0.5 - a[1]];
        const u = Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
        const [ex, ey] = [px - dx * u, py - dy * u];
        const w = ra + (rb - ra) * u;
        if (ex * ex + ey * ey <= w * w) this.set(x, y, id);
      }
    }
  }

  /** A one-pixel line (or `thick`), staying on the part. */
  line(a: Pt, b: Pt, c: Shade, clip = true, thick = 1): void {
    const id = ID[c];
    let [x, y] = [Math.floor(a[0]), Math.floor(a[1])];
    const [ex, ey] = [Math.floor(b[0]), Math.floor(b[1])];
    const [dx, dy] = [Math.abs(ex - x), -Math.abs(ey - y)];
    const [sx, sy] = [x < ex ? 1 : -1, y < ey ? 1 : -1];
    let err = dx + dy;
    for (let i = 0; i < 400; i++) {
      for (let k = 0; k < thick; k++) this.put(dx > -dy ? x : x + k, dx > -dy ? y + k : y, id, clip);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  dot(p: Pt, c: Shade, clip = true, w = 1, h = 1): void {
    const [x, y] = [Math.floor(p[0]), Math.floor(p[1])];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, ID[c], clip);
  }

  /** Light on the edges that look up and left, shade on the ones that look down and right. */
  shade(s: Stuff, dark = 3, light = 1): void {
    const [mid, hi, lo] = [ID[s.mid], s.light ? ID[s.light] : 0, ID[s.dark]];
    const p = this.part;
    const has = (x: number, y: number) => x >= 0 && y >= 0 && x < CELL_W && y < CELL_H && p[y * CELL_W + x] !== 0;
    for (let y = this.y0; y <= this.y1; y++) {
      for (let x = this.x0; x <= this.x1; x++) {
        const i = y * CELL_W + x;
        if (p[i] !== mid) continue;
        if (dark && !(has(x + dark - 1, y + dark) && has(x + 1, y + dark))) p[i] = lo;
        else if (light && hi && !(has(x - light, y - light - 1) && has(x, y - light))) p[i] = hi;
      }
    }
  }

  /** Adds the part to the figure, with a dark line where it covers something. */
  stamp(line?: Shade): void {
    const [p, out] = [this.part, this.px];
    if (line) {
      const id = ID[line];
      for (let y = Math.max(0, this.y0 - 1); y <= Math.min(CELL_H - 1, this.y1 + 1); y++) {
        for (let x = Math.max(0, this.x0 - 1); x <= Math.min(CELL_W - 1, this.x1 + 1); x++) {
          const i = y * CELL_W + x;
          if (p[i] || !out[i]) continue;
          if ((x > 0 && p[i - 1]) || (x < CELL_W - 1 && p[i + 1]) || (y > 0 && p[i - CELL_W]) || (y < CELL_H - 1 && p[i + CELL_W])) out[i] = id;
        }
      }
    }
    for (let y = Math.max(0, this.y0); y <= this.y1; y++) {
      for (let x = Math.max(0, this.x0); x <= this.x1; x++) {
        const i = y * CELL_W + x;
        if (!p[i]) continue;
        out[i] = p[i];
        this.over[i] = 0;
      }
    }
    this.drop();
  }

  /** The thick outline round everything, then the smears. Returns the piece of the cell that is used. */
  finish(): { x: number; y: number; w: number; h: number } {
    const p = this.px;
    const ink = ID.base;
    const ring = this.part;
    const a = this.all;
    const [ax, bx, ay, by] = [Math.max(0, a.x0 - 2), Math.min(CELL_W - 1, a.x1 + 2), Math.max(0, a.y0 - 2), Math.min(CELL_H - 1, a.y1 + 2)];
    // Two pixels straight, one across the corner: round corners stay round.
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * CELL_W + x;
        if (!p[i]) continue;
        if (y > 0 && !p[i - CELL_W]) {
          ring[i - CELL_W] = ink;
          if (y > 1) ring[i - 2 * CELL_W] = ink;
          if (x > 0) ring[i - CELL_W - 1] = ink;
          if (x < CELL_W - 1) ring[i - CELL_W + 1] = ink;
        }
        if (y < CELL_H - 1 && !p[i + CELL_W]) {
          ring[i + CELL_W] = ink;
          if (y < CELL_H - 2) ring[i + 2 * CELL_W] = ink;
          if (x > 0) ring[i + CELL_W - 1] = ink;
          if (x < CELL_W - 1) ring[i + CELL_W + 1] = ink;
        }
        if (x > 0 && !p[i - 1]) {
          ring[i - 1] = ink;
          if (x > 1) ring[i - 2] = ink;
        }
        if (x < CELL_W - 1 && !p[i + 1]) {
          ring[i + 1] = ink;
          if (x < CELL_W - 2) ring[i + 2] = ink;
        }
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * CELL_W + x;
        if (this.over[i]) p[i] = this.over[i];
        else if (!p[i]) p[i] = ring[i] || this.under[i];
        ring[i] = 0;
      }
    }
    return a.x1 < 0 ? { x: 0, y: 0, w: 1, h: 1 } : { x: ax, y: ay, w: bx - ax + 1, h: by - ay + 1 };
  }
}
