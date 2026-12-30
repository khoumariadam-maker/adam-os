// What everything of Baud's is made of: rings of sound, drawn as the wave they are, and lines you can hear it on.

import { hash, picture, type Ctx, type Pic } from '../../threadline/kit';
import type { Around, Glow } from './fx';
import { C, type Shade } from './palette';
import { kept, shape } from './pics';

export type Part = 'back' | 'front' | 'all';

/** A ring round (x, y) seen from a little above, trembling with `waves` waves of `amp` px. `turn` moves them on. */
export function hoop(g: Ctx, x: number, y: number, rx: number, ry: number, c: Shade, { amp = 2, waves = 9, turn = 0, thick = 2, part = 'all' as Part } = {}): void {
  if (rx < 2) return;
  const n = Math.max(12, Math.round((rx + ry) * 1.5));
  const [from, to] = part === 'front' ? [0, n / 2] : part === 'back' ? [n / 2, n] : [0, n];
  g.fillStyle = C[c];
  const at = (i: number) => {
    const a = (i / n) * Math.PI * 2;
    // Loud in some places and quiet in others, like a voice.
    const loud = 0.45 + 0.55 * Math.abs(Math.sin(a * 1.5 + turn * 0.21));
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry + Math.sin(a * waves + turn) * amp * loud] as const;
  };
  let [px, py] = at(from);
  for (let i = Math.floor(from) + 1; i <= to; i++) {
    const [qx, qy] = at(i);
    const [l, u] = [Math.min(px, qx), Math.min(py, qy)];
    g.fillRect(Math.round(l), Math.round(u), Math.max(thick, Math.round(Math.abs(qx - px)) + 1), Math.max(thick, Math.round(Math.abs(qy - py)) + 1));
    [px, py] = [qx, qy];
  }
}

/** One wave front that runs to the side `face`: a bow, thick in the middle, thin at its ends, with the tone in its edge. */
export function bow(g: Ctx, x: number, y: number, high: number, bend: number, face: 1 | -1, c: Shade, { thick = 4, amp = 1.5, turn = 0, waves = 5 } = {}): void {
  g.fillStyle = C[c];
  const n = Math.max(6, Math.round(high / 2));
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * 2 - 1;
    const out = bend * (1 - u * u) + Math.sin(u * waves * Math.PI + turn) * amp;
    const w = Math.max(1, Math.round(thick * (1 - u * u * 0.8)));
    const px = Math.round(x + face * (out - bend));
    g.fillRect(face > 0 ? px - w : px, Math.round(y + (u * high) / 2 - high / n / 2), w, Math.ceil(high / n) + 1);
  }
}

/** A line through places `at(0..1)`, square stamps of `size`, one skin after the other. */
export function strand(g: Ctx, at: (u: number) => readonly [number, number], n: number, skins: ReadonlyArray<readonly [number, Shade]>, from = 0, to = 1): void {
  for (const [size, c] of skins) {
    g.fillStyle = C[c];
    for (let i = Math.floor(from * n); i <= to * n; i++) {
      const [x, y] = at(i / n);
      g.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
    }
  }
}

/** Her coiled cable, or in the form a glass one with light running in it. */
export function cable(g: Ctx, at: (u: number) => readonly [number, number], long: number, a: Around, { c = a.glow[0], run = a.t * 0.05, from = 0, to = 1, big = 1 }: { c?: Shade; run?: number; from?: number; to?: number; big?: number } = {}): void {
  const n = Math.max(4, Math.round(long / 2));
  strand(g, at, n, [[3 + big * 2, 'base'], [1 + big * 2, c]], from, to);
  // The turns of the coil, or the light.
  g.fillStyle = C[a.f.form ? 'white' : a.glow[2]];
  for (let i = Math.floor(from * n); i <= to * n; i++) {
    const [x, y] = at(i / n);
    if (a.f.form ? ((i / n - run) * long + 6000) % 30 < 13 : i % 3 === 0) g.fillRect(Math.round(x - big / 2), Math.round(y - (a.f.form ? big / 2 : big)), a.f.form ? big : 1, a.f.form ? big : big * 2);
  }
}

/** The colours she sends in: one tone on copper, four channels side by side on glass. */
export function channels(a: Around): readonly Shade[] {
  const twin = a.glow[0] !== 'lavender';
  if (!a.f.form && !(a.f.state === 'overclock' && a.power > 3)) return [a.glow[0], 'white', a.glow[2]];
  return twin ? ['yellow', 'mint', 'hot', 'white'] : ['lavender', 'yellow', 'cobaltPale', 'baudCoatLight'];
}

/** The receiver from the side, `k` times the size of the one she holds, cups down. */
export const handset = (k: number, lit: boolean): Pic => kept(`handset${k}${lit}`, () => [picture(24 * k + 2, 13 * k + 2, (g) => {
  const p = (pts: ReadonlyArray<readonly [number, number]>, c: Shade) => shape(g, pts.map(([x, y]) => [1 + x * k, 1 + y * k] as const), c);
  const [mid, light, dark, holes]: Shade[] = lit ? ['lavender', 'white', 'cobaltPale', 'spidey'] : ['hood', 'white', 'hoodDark', 'seamDark'];
  const body = (d: number) => {
    const grip = [[1 + d, 4], [4, 1 + d], [8, 0.2 + d], [16, 0.2 + d], [20, 1 + d], [23 - d, 4], [23 - d, 6 - d], [16, 4.6 - d], [8, 4.6 - d], [1 + d, 6 - d]] as const;
    return [grip, [[0 + d, 5], [2 + d, 3 + d], [7 - d, 4], [8 - d, 12 - d], [7 - d, 13 - d], [1 + d, 13 - d], [0 + d, 12 - d]] as const, [[24 - d, 5], [22 - d, 3 + d], [17 + d, 4], [16 + d, 12 - d], [17 + d, 13 - d], [23 - d, 13 - d], [24 - d, 12 - d]] as const];
  };
  // At least a pixel of black all round, two on a big one.
  const edge = Math.max(1, Math.min(3, k * 0.5)) / k;
  for (const s of body(0)) p(s, 'base');
  for (const s of body(edge)) p(s, mid);
  const e = edge;
  p([[8, 0.2 + e], [16, 0.2 + e], [20, 1 + e], [22, 3 + e], [16, 1.6 + e], [8, 1.6 + e], [2, 3 + e], [4, 1 + e]], light);
  p([[7, 4.6 - e], [8, 3.6 - e], [16, 3.6 - e], [17, 4.6 - e]], dark);
  for (const x of [0, 16]) {
    p([[x + e, 9.6], [x + 8 - e, 9.6], [x + 8 - e, 11], [x + e, 11]], dark);
    p([[x + e, 11], [x + 8 - e, 11], [x + 7 - e, 13 - e], [x + 1 + e, 13 - e]], holes);
    p([[x + 1 + e, 5], [x + 2.4 + e, 5], [x + 2.4 + e, 9], [x + 1 + e, 9]], light);
    if (k > 3) for (let i = 0; i < 3; i++) p([[x + 2 + i * 1.7, 11.5], [x + 2.6 + i * 1.7, 11.5], [x + 2.6 + i * 1.7, 12.1], [x + 2 + i * 1.7, 12.1]], 'base');
  }
  if (k > 3) {
    // Screws, and the plate with the number of the exchange.
    p([[10.4, 1.9 + e], [13.6, 1.9 + e], [13.6, 3 + e], [10.4, 3 + e]], 'warn');
    p([[11, 2.3 + e], [13, 2.3 + e], [13, 2.6 + e], [11, 2.6 + e]], 'warnDark');
  }
})])[0];

/** Loose noise: a few short dashes that jump about, for the crackle on a line. */
export function crackle(g: Ctx, x: number, y: number, r: number, n: number, seed: number, glow: Glow): void {
  for (let i = 0; i < n; i++) {
    const a = hash(seed + i * 2.3) * 6.28;
    const d = r * (0.6 + hash(seed * 1.7 + i) * 0.5);
    g.fillStyle = C[i % 3 ? glow[0] : 'white'];
    const up = Math.abs(Math.sin(a)) > 0.7;
    g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), up ? 2 : 5, up ? 5 : 2);
  }
}
