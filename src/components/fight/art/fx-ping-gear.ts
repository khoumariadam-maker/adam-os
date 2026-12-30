// What everything of Ping's is made of: thin clean rings with marks on them, like on a radar screen, square exhaust, a dish
// that spins, and parcels in every size.

import { box, hash, picture, type Ctx, type Pic } from '../../threadline/kit';
import type { Around, Glow } from './fx';
import { C, type Shade } from './palette';
import { around, kept, shape } from './pics';

/** A ring (or a piece of one, `from` to `to` in turns) with hard pixels. `gap`: broken into dashes. */
export function ring(g: Ctx, x: number, y: number, rx: number, ry: number, c: Shade, { thick = 2, from = 0, to = 1, gap = 0, turn = 0 } = {}): void {
  if (rx < 1.5) return;
  const n = Math.max(12, Math.round((rx + ry) * 2.2));
  g.fillStyle = C[c];
  for (let i = Math.round(from * n); i < to * n; i++) {
    if (gap && Math.floor(i / gap) % 2) continue;
    const a = (i / n + turn) * Math.PI * 2;
    const [px, py] = [Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry)];
    if (px > -6 && px < 500 && py > -6 && py < 222) g.fillRect(px - (thick >> 1), py - (thick >> 1), thick, thick);
  }
}

/** Little marks that stand on a ring, all the way round. */
export function marks(g: Ctx, x: number, y: number, r: number, n: number, c: Shade, long = 4, turn = 0): void {
  g.fillStyle = C[c];
  for (let i = 0; i < n; i++) {
    const a = (i / n + turn) * Math.PI * 2;
    const d = i % 3 ? long * 0.5 : long;
    for (let k = 0; k < d; k++) g.fillRect(Math.round(x + Math.cos(a) * (r - k)), Math.round(y + Math.sin(a) * (r - k)), 1 + (i % 3 ? 0 : 1), 1 + (i % 3 ? 0 : 1));
  }
}

/** Exhaust: a square plume with bright knots in it, one behind the other. It never licks like a fire. (dx, dy): where it goes. */
export function jet(g: Ctx, x: number, y: number, dx: number, dy: number, long: number, wide: number, glow: Glow, t: number): void {
  const n = Math.max(2, Math.round(long / 3));
  for (const [share, c] of [[1, glow[2]], [0.7, glow[0]], [0.34, 'white']] as const) {
    g.fillStyle = C[c];
    for (let i = 0; i < n * (0.5 + share * 0.5); i++) {
      const u = i / n;
      const knot = (i + (t >> 1)) % 3 === 0 ? 1.3 : 0.85;
      const w = Math.max(1, Math.round(wide * share * knot * (1 - u * 0.8)));
      g.fillRect(Math.round(x + dx * i * 3 - w / 2), Math.round(y + dy * i * 3 - w / 2), Math.max(w, Math.abs(dx) > 0.5 ? 3 : 1), Math.max(w, Math.abs(dy) > 0.5 ? 3 : 1));
    }
  }
}

/** The dish in flight, lying on the air and turning: eight pictures for once round. `r`: half its width. */
export const spinning = (r: number, form: boolean): Pic[] => kept(`pingdish${r}${form}`, () => Array.from({ length: 8 }, (_, f) => picture(r * 2 + 8, Math.round(r * 1.5) + 8, (g) => {
  const [x, y] = [r + 4, r * 0.62 + 5];
  const flat = 0.5;
  const turn = (f / 8) * Math.PI * 2;
  const oval = (k: number, c: Shade, dy = 0, dx = 0) => shape(g, around(x + dx, y + dy, 28, () => r * k, 0, flat), c);
  // The bowl hangs under the rim.
  const bowl = (more: number, c: Shade) => shape(g, Array.from({ length: 15 }, (_, i) => [x + Math.cos((i / 14) * Math.PI) * (r + more), y + Math.sin((i / 14) * Math.PI) * (r * 0.78 + more)] as const), c);
  bowl(2, 'base');
  shape(g, around(x, y, 28, () => r + 2, 0, flat + 0.03), 'base');
  bowl(0, form ? 'slate' : 'textDim');
  shape(g, [[x - r * 0.95, y + 2], [x - r * 0.5, y + 2], [x - r * 0.1, y + r * 0.74], [x - r * 0.5, y + r * 0.6]], form ? 'pingTeal' : 'white');
  oval(1, form ? 'pingGlow' : 'white');
  oval(0.86, form ? 'pingTealDark' : 'slate');
  oval(0.76, form ? 'pingTeal' : 'textDim', r * 0.06, r * 0.05);
  g.fillStyle = C[form ? 'white' : 'slate'];
  for (let i = 0; i < 5; i++) for (let k = 0.2; k < 0.8; k += 0.7 / r) {
    const a = turn + (i / 5) * Math.PI * 2;
    g.fillRect(Math.round(x + Math.cos(a) * r * k), Math.round(y + Math.sin(a) * r * k * flat), Math.max(1, Math.round(r / 26)), Math.max(1, Math.round(r / 26)));
  }
  // The horn goes round with it.
  const [hx, hy, hr] = [x + Math.cos(turn) * r * 0.42, y - r * 0.3 + Math.sin(turn) * r * 0.2, Math.max(2.6, r * 0.17)];
  for (let k = 0; k < 1; k += 0.6 / r) box(g, x + Math.cos(turn) * r * (0.9 - k * 0.48), y + Math.sin(turn) * r * 0.45 * (1 - k) + (hy - y) * k, Math.max(2, r / 9), Math.max(2, r / 9), C.metalDark);
  shape(g, around(hx, hy, 10, () => hr + 1.2), 'base');
  shape(g, around(hx, hy, 10, () => hr), form ? 'white' : 'warn');
  shape(g, around(hx - hr * 0.3, hy - hr * 0.3, 8, () => hr * 0.45), form ? 'pingGlow' : 'yellow');
})));

/** A parcel, `w` by `h`: a taped box with a label, seen a little from above. In the form it is sealed with light. */
export const parcel = (w: number, h: number, form: boolean): Pic => kept(`parcel${w}${form}`, () => [picture(w + 4, h + 4, (g) => {
  const [mid, light, dark, tape]: Shade[] = form ? ['pingTeal', 'pingTealLight', 'pingTealDeep', 'white'] : ['warn', 'yellow', 'warnDark', 'white'];
  const lid = Math.round(h * 0.26);
  box(g, 0, 1, w + 4, h + 2, C.base);
  box(g, 1, 0, w + 2, h + 4, C.base);
  box(g, 2, 2, w, h, C[mid]);
  box(g, 2, 2, w, lid, C[light]);
  box(g, 2, 2 + lid, w, Math.max(1, Math.round(h * 0.05)), C[dark]);
  box(g, 2 + Math.round(w * 0.82), 2 + lid, w - Math.round(w * 0.82), h - lid, C[dark]);
  box(g, 2, 2 + Math.round(h * 0.88), w, h - Math.round(h * 0.88), C[dark]);
  box(g, 2 + Math.round(w * 0.42), 2, Math.max(2, Math.round(w * 0.14)), h, C[tape]);
  if (w < 18) return;
  // The label: whom it is for, and this way up.
  const u = Math.max(1, Math.round(w / 24));
  box(g, 2 + Math.round(w * 0.08), 2 + Math.round(h * 0.44), u * 7, u * 6, C[form ? 'pingGlow' : 'hood']);
  for (const [ly, lw] of [[1, 5], [3, 3], [4.5, 4]]) box(g, 2 + Math.round(w * 0.08) + u, 2 + Math.round(h * 0.44) + Math.round(ly * u), lw * u, u, C.base);
  const ax = 2 + Math.round(w * 0.7);
  const ay = 2 + Math.round(h * 0.42);
  for (let i = 0; i < 3; i++) box(g, ax - i * u, ay + i * u, (i * 2 + 1) * u, u, C.base);
  box(g, ax, ay + 3 * u, u, 3 * u, C.base);
})])[0];

/** The digits 1 to 3 in blocks of `k` px. */
const DIGITS: Record<number, readonly string[]> = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 0: ['111', '101', '101', '101', '111'] };
export function digit(g: Ctx, x: number, y: number, d: number, k: number, c: Shade): void {
  for (const [grow, colour] of [[2, 'base'], [0, c]] as const) {
    g.fillStyle = C[colour];
    DIGITS[d]?.forEach((line, row) => Array.from(line).forEach((on, col) => {
      if (on === '1') g.fillRect(Math.round(x + (col - 1.5) * k) - grow, Math.round(y + (row - 2.5) * k) - grow, k + grow * 2, k + grow * 2);
    }));
  }
}

/** A signal: three bows that run out along (dx, dy) from a place, one behind the other. */
export function signal(g: Ctx, x: number, y: number, angle: number, far: number, glow: Glow, k: number, n = 3, wide = 0.11): void {
  for (let i = 0; i < n; i++) {
    const u = (((k * 0.05 + i / n) % 1) + 1) % 1;
    const r = 5 + u * far;
    ring(g, x, y, r, r, u < 0.55 ? 'white' : glow[0], { thick: u < 0.75 ? 2 : 1, from: 1 - wide, to: 1 + wide, turn: angle });
  }
}

/** Loose squares that spray round a place. */
export function specks(g: Ctx, x: number, y: number, r: number, n: number, seed: number, glow: Glow): void {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed * 7) * 6.283;
    const d = r * (0.3 + hash(i * 3 + seed) * 0.7);
    g.fillStyle = C[i % 3 ? glow[0] : 'white'];
    const z = 1 + ((i + seed) % 3);
    g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), z, z);
  }
}

export const floorOf = (a: Around): number => a.y + a.f.y;
