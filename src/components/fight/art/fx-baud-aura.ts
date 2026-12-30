// The sound round Baud: hoops that rise from the floor and widen, and how the whole exchange is plugged into her.

import { RULES } from '@/lib/games/fight';
import { hash, type Ctx } from '../../threadline/kit';
import type { Around } from './fx';
import { bow, cable, channels, crackle, hoop } from './fx-baud-wave';
import { C } from './palette';

export function baudAura(g: Ctx, a: Around, front: boolean): void {
  const { x, y, t, calm, power: p, f } = a;
  const k = calm ? 9 : t;
  const tones = channels(a);
  const part = front ? 'front' : 'back';
  // Hoops from her feet to above her head, wider on the way. The far half is behind her; the near half only passes in front
  // of her coat, never of her face, and with all four channels open they keep their distance.
  const n = p > 3 ? 4 : 2 + p;
  const high = 62 + p * 12;
  for (let i = 0; i < n; i++) {
    const u = ((k * (0.007 + p * 0.0012) + i / n) % 1 + 1) % 1;
    if ((front && u * high > 34) || (f.y > 4 && u < 0.1)) continue;
    // They come out of the floor thin and go out thin.
    const thick = u < 0.12 || u > 0.86 ? 1 : p > 2 && !front ? 3 : 2;
    const wide = 19 + p * 5 + u * (4 + p * 5);
    hoop(g, x, y - u * high, wide, wide * 0.2, tones[i % tones.length], { amp: 0.8 + p * 0.5, waves: 7 + (i % 3) * 2, turn: -k * 0.35 + i * 2, thick, part });
  }
  if (front) {
    // Out of her headset, to both sides.
    if (p < 3) return;
    // Not when she lies on the air: her head is somewhere else then, and they would run over her face.
    if (f.state === 'dash' || f.state === 'chase' || (f.state === 'fly' && Math.abs(f.vx) > 1.2)) return;
    const m = p > 3 ? 3 : 2;
    for (const d of [1, -1] as const) for (let i = 0; i < m; i++) {
      const u = ((k * 0.03 + i / m) % 1 + 1) % 1;
      if (u > 0.92) continue;
      bow(g, x + d * (30 + u * 30), y - 66, 12 + u * 34, 4 + u * 5, d, tones[(i + 1) % tones.length], { thick: u < 0.7 ? 3 : 1, amp: 1, turn: k * 0.5 });
    }
    return;
  }
  // Over the floor it runs away from her as one line that trembles less and less.
  if (p < 2 || f.y > 6) return;
  const far = 24 + p * 16;
  for (const d of [1, -1]) for (let i = 16; i < far; i += 2) {
    const loud = (1 - i / far) * (3 + p * 2);
    const h = Math.abs(Math.sin(i * 0.36 - k * 0.42)) * loud + 1;
    g.fillStyle = C[tones[(i >> 3) % tones.length]];
    g.fillRect(Math.round(x + d * i), Math.round(y - h / 2 + 1), 2, Math.round(h));
  }
}

const AT = RULES.FORM_AT;
const LINES = 10;

/** Where line `i` comes from, and the socket on her it ends in. */
function ends(a: Around, i: number) {
  const d = i % 2 ? 1 : -1;
  const row = i >> 1;
  return {
    from: [d > 0 ? a.v.w + 8 : -8, 14 + row * 38 + hash(i) * 14] as const,
    to: [a.x + d * (3 + (i % 3) * 2), a.y - 58 + row * 9] as const,
  };
}

export function baudRise(g: Ctx, a: Around, front: boolean): void {
  if (a.f.t < AT) gather(g, a, a.f.t, front);
  else answer(g, a, a.f.t - AT, front);
}

/** Everyone in town rings at once: line after line comes in from outside and plugs into her coat. */
function gather(g: Ctx, a: Around, t: number, front: boolean): void {
  const { calm, glow } = a;
  for (let i = 0; i < LINES; i++) {
    if ((i % 3 === 0) !== front) continue;
    const start = 4 + i * 3.4;
    const u = Math.min(1, Math.max(0, (t - start) / 9));
    if (u <= 0) continue;
    const { from, to } = ends(a, i);
    const home = u >= 1;
    // Once it is in, the call comes down it: the line shakes.
    const shake = home && !calm ? Math.max(1, 5 - (t - start - 9) * 0.3) : 0;
    const at = (v: number) => {
      const w = v * u;
      return [from[0] + (to[0] - from[0]) * w, from[1] + (to[1] - from[1]) * w + Math.sin(w * Math.PI) * (26 - i * 2) + Math.sin(w * 21 - t * 1.1) * shake * Math.sin(w * Math.PI)] as const;
    };
    cable(g, at, Math.abs(to[0] - from[0]) * u, a, { c: i % 3 === 1 ? glow[2] : glow[0] });
    const [hx, hy] = at(1);
    if (!home) {
      // The plug, on its way.
      const d = to[0] > from[0] ? 1 : -1;
      g.fillStyle = C.base;
      g.fillRect(Math.round(hx) - 5, Math.round(hy) - 4, 11, 8);
      g.fillStyle = C.warn;
      g.fillRect(Math.round(hx) - 4, Math.round(hy) - 3, 9, 6);
      g.fillStyle = C.white;
      g.fillRect(Math.round(hx) + (d > 0 ? 6 : -10), Math.round(hy) - 1, 5, 2);
      continue;
    }
    // A light that runs down to her, over and over.
    if (!calm) {
      const run = ((t - start) * 0.07 + i * 0.13) % 1;
      const [lx, ly] = at(run);
      g.fillStyle = C.white;
      g.fillRect(Math.round(lx) - 5, Math.round(ly) - 2, 10, 4);
    }
    const since = t - start - 9;
    if (since < 8) hoop(g, to[0], to[1], 6 + since * 4, 5 + since * 3, 'white', { amp: 1, waves: 6, turn: i, thick: since < 4 ? 2 : 1 });
  }
}

/** And she answers all of them: a tower of rings through the top of the picture, and four voices over the whole width. */
function answer(g: Ctx, a: Around, t: number, front: boolean): void {
  const { x, y, calm, v } = a;
  const k = calm ? 0 : t;
  const tones = channels({ ...a, power: 4 });
  const fades = Math.max(0, 1 - t / 34);
  if (fades <= 0) return;
  const part = front ? 'front' : 'back';
  // The tower. Each ring opens as it goes up.
  const wide = calm ? 40 : t < 5 ? 14 + t * 13 : 74 * fades + 18;
  for (let i = 0; i < 9; i++) {
    const up = y + 4 - i * 26 - ((k * 5) % 26);
    if (up < -20) continue;
    const r = wide * (0.74 + (i % 3) * 0.13 + i * 0.03);
    hoop(g, x, up, r, r * 0.24, tones[i % 4], { amp: 5 * fades + 1, waves: 11, turn: k * 0.7 + i, thick: fades > 0.5 ? 6 : 3, part });
    hoop(g, x, up - 1, r - 2, r * 0.24 - 1, 'white', { amp: 5 * fades + 1, waves: 11, turn: k * 0.7 + i, thick: fades > 0.5 ? 2 : 1, part });
  }
  if (front) {
    crackle(g, x, y - 46, 40 + t * 7, Math.round(20 * fades), k >> 1, a.glow);
    // Wave fronts, out to both edges.
    for (const d of [1, -1] as const) for (let i = 0; i < 4; i++) {
      const out = (calm ? 12 : t - i * 3) * 11;
      if (out < 0 || out > v.w) continue;
      bow(g, x + d * (22 + out), y - 52, 60 + out * 0.7, 18 + out * 0.1, d, tones[i], { thick: Math.max(2, 9 - out * 0.03), amp: 3, turn: k, waves: 7 });
    }
    return;
  }
  // The four voices, each on its own line, loudest where she stands.
  for (let i = 0; i < 4; i++) {
    const base = y - 28 - i * 30;
    g.fillStyle = C[tones[i]];
    let was = base;
    for (let px = 0; px < v.w; px += 3) {
      const far = Math.abs(px - x);
      if (far > (calm ? 200 : t * 22)) { was = base; continue; }
      const q = base + Math.sin(px * (0.08 + i * 0.035) - k * 0.6) * 24 * fades * Math.max(0.12, 1 - far / 240);
      g.fillRect(px, Math.round(Math.min(q, was)), 3, Math.max(3, Math.round(Math.abs(q - was)) + 2));
      was = q;
    }
  }
}
