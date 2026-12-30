// The two moments that belong to Adam alone: Ground Fault, where the whole board answers, and Mains Voltage, where the
// other one stands between two poles and Adam has his hand on the switch.

import { specFor, type Fighter } from '@/lib/games/fight';
import { hash, picture, type Ctx } from '../../threadline/kit';
import { arc, climb, floorTrace, strikeArc } from './fx-adam-arc';
import { sx, sy, type Around, type Glow } from './fx';
import { glyphs } from './glyphs';
import { C, type Shade } from './palette';
import { around, kept, shape } from './pics';

const GROUND = 'adam:eruption';
/** When the poles come up, when it goes quiet, and when he throws the switch. As in fighters/adam.ts. */
const [UP, HUSH, SWITCH, OVER] = [34, 90, 104, 126];

const foeOf = (a: Around): Fighter => a.w.fighters[1 - a.f.side];
const holds = (a: Around) => a.f.move === 'final' && a.f.touched === 'hit' && a.f.t >= UP;

export function adamUnder(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return poles(g, a);
  // Ground Fault: every wave stands under a tree of traces as high as the picture, and the floor between glows.
  const floor = sy(a.v, 0);
  for (const s of a.w.shots) {
    if (s.kind !== GROUND || s.owner !== a.f.side || s.gone) continue;
    const x = sx(a.v, s.x);
    const k = a.calm ? 0 : s.t >> 1;
    const high = Math.min(floor + 8, 30 + s.t * 12);
    for (let i = 0; i < 5; i++) climb(g, x + (i - 2) * 13, floor, Math.max(0, high - 130), high * (0.7 + hash(i + s.id) * 0.3), i * 3 + s.id + (k >> 2), i % 2 ? a.glow[2] : a.glow[0], i % 2 ? 2 : 4);
    if (!a.calm && s.t > 4) strikeArc(g, x + (hash(k) - 0.5) * 60, -8, x, floor - 60, k + s.id, a.glow, 1, 14);
    for (let i = 0; i < 4; i++) floorTrace(g, a.x, floor, s.face, Math.max(0, Math.abs(x - a.x) - 120), Math.abs(x - a.x), i, i % 2 ? 'white' : a.glow[0]);
  }
}

/** One of the two: a stack of coils on a foot, with a head to jump from. */
const tower = (glow: Glow) => kept(`tower${glow[0]}`, () => [picture(46, 150, (g) => {
  const b = (x: number, y: number, w: number, h: number, c: Shade) => { g.fillStyle = C[c]; g.fillRect(x, y, w, h); };
  const [copper, dark, light]: Shade[] = glow[0] === 'yellow' ? ['steel', 'steelDark', 'steelLight'] : ['adamCopper', 'adamCopperDark', 'adamCopperLight'];
  b(3, 128, 40, 22, 'base');
  b(5, 130, 36, 20, 'metalDark');
  b(5, 130, 36, 3, 'metalLight');
  // The sign on the foot.
  b(9, 136, 28, 10, 'yellow');
  g.fillStyle = C.base;
  glyphs('230 V', (i, j) => g.fillRect(13 + i, 138 + j, 1, 1));
  b(17, 28, 12, 100, 'base');
  b(19, 28, 8, 100, 'metalDeep');
  for (let i = 0; i < 9; i++) {
    const [w, y] = [28 - i * 1.4, 118 - i * 10];
    const x = Math.round(23 - w / 2);
    b(x - 2, y - 1, w + 4, 10, 'base');
    b(x, y + 1, w, 6, copper);
    b(x, y + 1, w, 2, light);
    b(x, y + 5, w, 2, dark);
  }
  shape(g, around(23, 18, 20, () => 15), 'base');
  shape(g, around(23, 18, 20, () => 13), 'metal');
  shape(g, around(21, 16, 16, () => 9.6), 'metalLight');
  shape(g, around(19, 13, 10, () => 4), 'white');
})])[0];

export const bigJobs = [(glow: Glow) => void tower(glow)];

function poles(g: Ctx, a: Around): void {
  const { t } = a.f;
  const { v, glow, calm } = a;
  const floor = sy(v, 0);
  if (!holds(a)) {
    // Both fists are in the floor: it runs out from there both ways.
    if (t >= 14) for (let i = 0; i < 8; i++) floorTrace(g, a.x, floor, i % 2 ? 1 : -1, Math.max(0, (t - 14) * 12 - 90), (t - 14) * 12, i >> 1, i % 3 ? glow[0] : 'white');
    return;
  }
  const o = foeOf(a);
  const x = sx(v, o.x);
  const k = calm ? 0 : Math.floor(t / 4);
  const loud = t < HUSH || t >= SWITCH;
  // The mains themselves, across the whole picture: fifty times a second, slowed down so you can see it.
  const swing = t < SWITCH ? Math.min(1, (t - UP) / 40) * (t < HUSH ? 1 : 0.35) : Math.max(0, 1.5 - (t - SWITCH) / 26);
  for (const [c, thick, late] of [[glow[2], 7, 0], [glow[0], 3, 0], ['white', 1, 0]] as const) {
    g.fillStyle = C[c];
    for (let px = 0; px < v.w; px += 3) {
      const y = floor - 78 + Math.sin(px * 0.045 - (calm ? 0 : t) * 0.22 + late) * 52 * swing;
      const next = floor - 78 + Math.sin((px + 3) * 0.045 - (calm ? 0 : t) * 0.22 + late) * 52 * swing;
      g.fillRect(px, Math.round(Math.min(y, next) - thick / 2), 3, Math.round(Math.abs(next - y)) + thick);
    }
  }
  const up = t < OVER ? Math.min(1, (t - UP) / 9) : Math.max(0, 1 - (t - OVER) / 10);
  const rise = Math.round(148 * (1 - (1 - up) ** 2));
  const p = tower(glow);
  for (const side of [-1, 1]) {
    const px = x + side * 68;
    if (rise > 2) g.drawImage(p, 0, 0, 46, rise, px - 23, floor + 6 - rise, 46, rise);
    if (t < UP + 14) for (let i = 0; i < 4; i++) floorTrace(g, px, floor, i % 2 ? 1 : -1, 8, 14 + (t - UP) * 4, i, glow[0]);
  }
  if (!loud || up < 1) return;
  // From head to head, a bit lower every time, behind him.
  for (let i = 0; i < 3; i++) strikeArc(g, x - 68, floor - 124, x + 68, floor - 124 + i * 8, k * 3 + i, glow, i ? 1 : 2, 16);
}

export function adamOver(g: Ctx, a: Around): void {
  const { t } = a.f;
  const { v, glow, calm } = a;
  const k = calm ? 0 : Math.floor(t / 3);
  const floor = sy(v, 0);
  if (a.f.move !== 'final') {
    if (t < 2 || t > 12 || calm) return;
    // Before the fist comes down everything loose jumps to it.
    for (let i = 0; i < 4; i++) arc(g, a.x + (hash(i + k) - 0.5) * 150, floor + 4, a.x, a.y - 78, i + k, i % 2 ? 'white' : glow[0], 1, 9);
    return;
  }
  if (!holds(a)) {
    if (t > 2 && t < 14 && !calm) for (let i = 0; i < 6; i++) arc(g, a.x + (hash(i * 3 + k) - 0.5) * 220, i % 2 ? -4 : floor + 6, a.x, a.y - 84, i + k, i % 2 ? 'white' : glow[0], 1, 12);
    return;
  }
  const o = foeOf(a);
  const [x, y] = [sx(v, o.x), sy(v, o.y + 40)];
  if (t >= UP + 10 && t < HUSH) {
    // Through him, from both heads, a new way for every shock.
    const shock = specFor('adam', true, 'final').hits.findIndex((h) => t >= h.from && t < h.from + 5);
    for (const side of [-1, 1]) {
      strikeArc(g, x + side * 68, floor - 124, x + side * 6, y, k * 2 + side, glow, shock < 0 ? 1 : 2, 12);
      if (shock >= 0) for (let i = 0; i < 2; i++) arc(g, x, y, x + side * (20 + hash(i + k) * 40), floor + 4, i * 7 + k, i ? 'white' : glow[0], 1, 9);
    }
    // And from him to whoever holds the other end.
    if (t % 16 < 8 || calm) arc(g, a.x + a.f.face * 18, a.y - 74, x + (a.x < x ? -68 : 68), floor - 124, k, glow[0], 2, 14);
    return;
  }
  if (t < SWITCH) {
    // Quiet. Two sparks climb the poles, that is all.
    if (t >= HUSH) for (const side of [-1, 1]) {
      const up = Math.min(1, (t - HUSH) / 14);
      for (const [r, c] of [[4, glow[0]], [2, 'white']] as const) {
        g.fillStyle = C[c];
        g.fillRect(Math.round(x + side * 68 - r), Math.round(floor - 10 - up * 116 - r), r * 2, r * 2);
      }
    }
    return;
  }
  // The switch.
  const since = t - SWITCH;
  const wide = calm ? 40 : since < 3 ? 40 + since * 26 : Math.max(0, 118 - (since - 3) * 7);
  if (wide < 3) return;
  for (const [share, c] of [[1, glow[2]], [0.8, glow[0]], [0.5, 'white']] as const) {
    g.fillStyle = C[c];
    for (let i = 0, top = floor + 8; top > 0; i++) {
      const h = 14 + Math.floor(hash(i * 3 + k) * 20);
      const off = Math.floor((hash(i + k * 5) - 0.5) * 16 * share);
      g.fillRect(Math.round(x - (wide * share) / 2 + off), Math.round(top - h), Math.round(wide * share), h + 1);
      top -= h;
    }
  }
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) strikeArc(g, x + (side * wide) / 2, floor - 30 - i * 46, side < 0 ? -6 : v.w + 6, floor - 10 - hash(i + k) * 150, i * 4 + k + side, glow, 1, 14);
}
