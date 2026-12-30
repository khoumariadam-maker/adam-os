// The two moments that belong to Ping alone: Ping Flood, where her dish stands over him as big as a roof and calls down all
// the post in the world, and Low Orbit, where she stands over the edge of the planet and a satellite takes aim for her.

import { fade, hash, picture, type Ctx } from '../../threadline/kit';
import { sx, sy, type Around } from './fx';
import { floorOf, marks, parcel, ring, specks, spinning } from './fx-ping-gear';
import { C } from './palette';
import { around, kept, shape, stamp } from './pics';
import type { Show } from './show';

/** Steps of the super (as in fighters/ping.ts): the dish is up, the last small one falls, the crate falls, it is over. */
const [UP, CRATE, ENDS] = [8, 78, 114];
/** Of the final: she is gone, the light starts, it stops, she comes back, she hits. */
const [GONE, AIM, LIGHT, OUT, DIVES, HITS] = [16, 28, 40, 100, 108, 112];
const place = new WeakMap<Show, number>();

/** Whoever it is meant for. Once the crate falls, or she dives, the place is settled. */
const foeX = (a: Around, until: number): number => {
  const x = a.f.t < until ? a.w.fighters[1 - a.f.side].x : place.get(a.s) ?? a.w.fighters[1 - a.f.side].x;
  place.set(a.s, x);
  return sx(a.v, x);
};

export function pingUnder(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return space(g, a);
  const { t } = a.f;
  if (t < UP) return;
  const { calm, glow, v } = a;
  const k = calm ? 0 : t;
  const x = foeX(a, CRATE);
  const floor = sy(v, 0);
  const shown = Math.min(1, (t - UP) / 8) * Math.min(1, Math.max(0, (ENDS - t) / 10));
  if (shown <= 0) return;
  // The address: rings on the floor and lines up to the dish.
  for (let i = 0; i < 4; i++) {
    const u = (k * 0.03 + i / 4) % 1;
    ring(g, x, floor + 1, (20 + u * 92) * shown, (20 + u * 92) * 0.2 * shown, i % 2 ? glow[0] : 'white', { thick: u < 0.5 ? 3 : 2 });
  }
  const dy = 26 - (1 - shown) * 80;
  // What it sends down: ring after ring, wider on the way.
  for (let i = 0; i < 7; i++) {
    const u = (k * 0.034 + i / 7) % 1;
    const y = dy + 24 + u * (floor - dy - 30);
    ring(g, x, y, (26 + u * 46) * shown, (26 + u * 46) * 0.17, u < 0.3 ? 'white' : i % 2 ? glow[0] : glow[2], { thick: 2, gap: i % 2 ? 6 : 0, turn: k * 0.004 });
  }
}

/** The dish, as big as a roof, over everything it rains out of. */
function roof(g: Ctx, a: Around, x: number): void {
  const { t } = a.f;
  const shown = Math.min(1, (t - UP) / 8) * Math.min(1, Math.max(0, (ENDS - t) / 10));
  if (shown <= 0) return;
  const y = Math.round(22 - (1 - shown) * 90);
  stamp(g, spinning(58, a.f.form)[a.calm ? 0 : (t >> 2) % 8], x, y, 1);
  if (!a.calm && t % 6 < 3) ring(g, x, y - 4, 66, 30, 'white', { thick: 2, from: 0.02, to: 0.48 });
}

export function pingOver(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return dive(g, a);
  const { t } = a.f;
  if (t < UP) return;
  const x = foeX(a, CRATE);
  roof(g, a, x);
  // The crate has arrived: it stands there for a moment, askew, with the lid gone.
  const flying = a.w.shots.some((s) => s.owner === a.f.side && s.kind === 'ping:crate' && !s.gone);
  if (t <= CRATE + 6 || flying || t > ENDS) return;
  const floor = floorOf(a);
  const since = t - CRATE - 14;
  const sinks = Math.max(0, t - ENDS + 9) * 8;
  g.save();
  g.beginPath();
  g.rect(0, 0, a.v.w, floor + 5);
  g.clip();
  stamp(g, parcel(76, 58, a.f.form), x, floor - 26 + (since < 4 && !a.calm ? 4 : 0) + sinks, 1);
  g.restore();
  // And what was in it.
  if (!a.calm) for (let i = 0; i < 8; i++) {
    const q = since + 6;
    const px = x + (i - 3.5) * q * 1.3;
    const py = floor - 60 - (5 + hash(i) * 3) * q + 0.36 * q * q;
    if (q > 0 && py < floor - 6) stamp(g, parcel(i % 2 ? 13 : 17, i % 2 ? 12 : 15, i % 3 === 0), px, py, i % 2 ? 1 : -1);
  }
}

/** Her satellite: the dish looks down, three panels to each side. 150 x 44. */
const satellite = () => kept('pingsat', () => [picture(152, 58, (g) => {
  const plate = (x: number) => {
    shape(g, [[x - 1, 5], [x + 18, 5], [x + 18, 31], [x - 1, 31]], 'base');
    shape(g, [[x, 6], [x + 17, 6], [x + 17, 30], [x, 30]], 'white');
    for (const dx of [0, 1]) for (const dy of [0, 1, 2]) {
      const [px, py] = [x + 1 + dx * 8, 7 + dy * 8];
      shape(g, [[px, py], [px + 7, py], [px + 7, py + 7], [px, py + 7]], 'spidey');
      shape(g, [[px + 1, py + 1], [px + 4, py + 1], [px + 1, py + 4]], 'cobaltPale');
    }
  };
  shape(g, [[2, 16], [150, 16], [150, 20], [2, 20]], 'slate');
  for (const x of [2, 22, 42, 92, 112, 132]) plate(x);
  // The body, and the bowl under it.
  shape(g, [[62, 4], [90, 4], [90, 32], [62, 32]], 'base');
  shape(g, [[64, 6], [88, 6], [88, 30], [64, 30]], 'warn');
  shape(g, [[64, 6], [88, 6], [84, 12], [64, 12]], 'yellow');
  shape(g, [[80, 12], [88, 6], [88, 30], [80, 30]], 'warnDark');
  shape(g, around(76, 42, 24, () => 25, 0, 0.5), 'base');
  shape(g, around(76, 42, 24, () => 23, 0, 0.5), 'slate');
  shape(g, around(76, 44, 24, () => 21, 0, 0.42), 'pingGlow');
  shape(g, around(76, 45, 24, () => 16, 0, 0.4), 'pingTeal');
  shape(g, around(76, 52, 10, () => 4), 'white');
})])[0];

const night = () => kept('pingnight', () => [picture(500, 230, (g) => fade(g, 0, 0, 500, 230, C.maskNavy, (_, y) => Math.min(1, Math.max(0, (y - 20) / 110))))])[0];

/** Night, the edge of the planet, and the path round it. Then her satellite stands over him. */
function space(g: Ctx, a: Around): void {
  const { t } = a.f;
  const { v, calm, glow } = a;
  const k = calm ? 0 : t;
  if (t < GONE - 4 || t > HITS + 6) return;
  const x = foeX(a, DIVES);
  const floor = sy(v, 0);
  // It gets dark from the top down.
  const down = Math.min(1, (t - GONE + 4) / 10) * Math.min(1, Math.max(0, (HITS + 6 - t) / 6));
  const deep = Math.round((floor - 14) * down);
  g.fillStyle = C.base;
  g.fillRect(0, 0, v.w, deep);
  // Towards the planet the night is blue.
  if (deep > 0) g.drawImage(night(), 0, 0, v.w, deep, 0, 0, v.w, deep);
  if (down < 0.5) return;
  for (let i = 0; i < 46; i++) {
    const [px, py] = [Math.round(hash(i) * v.w), Math.round(hash(i + 77) * (floor - 30))];
    g.fillStyle = C[i % 5 ? 'slate' : (i + (k >> 3)) % 4 ? 'white' : glow[0]];
    g.fillRect(px, py, i % 7 ? 1 : 2, i % 7 ? 1 : 2);
  }
  // The planet, big and low, with the light of its towns.
  const [px, py, pr] = [v.w * 0.5, floor + 190, 262];
  shape(g, around(px, py, 60, () => pr + 5), glow[2]);
  shape(g, around(px, py, 60, () => pr + 2), glow[0]);
  shape(g, around(px, py, 60, () => pr), 'pingTealDeep');
  shape(g, around(px + 10, py + 16, 60, () => pr - 6), 'maskNavy');
  g.fillStyle = C.yellow;
  for (let i = 0; i < 34; i++) {
    const w = -1.571 + (hash(i + 5) - 0.5) * 1.1 + k * 0.002;
    const d = pr - 16 - hash(i + 11) * 40;
    const [lx, ly] = [Math.round(px + Math.cos(w) * d), Math.round(py + Math.sin(w) * d)];
    if (ly < floor) g.fillRect(lx, ly, i % 3 ? 1 : 2, 1);
  }
  // The path round it, and somebody else's satellite on it: over the edge of the world, behind it, and round again.
  const [ox, oy] = [v.w * 0.6, 84];
  ring(g, px, 92, ox, oy, glow[2], { thick: 1, gap: 5, turn: k * 0.0006 });
  if (t >= GONE && t < OUT) for (let i = 0; i < 20; i++) {
    const w = -1.9 + (calm ? 1 : (t - GONE) * 0.115) - i * 0.026;
    const [qx, qy] = [px + Math.cos(w) * ox, 92 + Math.sin(w) * oy];
    // Behind the planet it can't be seen.
    if (Math.hypot(qx - px, qy - py) < pr) continue;
    const z = Math.max(1, Math.round(6 - i * 0.28));
    g.fillStyle = C[i < 4 ? 'white' : i < 12 ? glow[0] : glow[2]];
    g.fillRect(Math.round(qx - z / 2), Math.round(qy - z / 2), z, z);
  }
  // The satellite glides in from the side and stops over him.
  if (t < AIM - 8) return;
  const glide = calm ? 0 : Math.max(0, 1 - (t - AIM + 8) / 14) ** 2;
  const lifts = t > OUT ? (t - OUT) * 9 : 0;
  const sat: readonly [number, number] = [x + a.f.face * -260 * glide, 30 - lifts + (t >= LIGHT && t < OUT && !calm ? t % 2 : 0)];
  if (t >= AIM && t < LIGHT) {
    // First a thin red line: here.
    g.fillStyle = C.hot;
    for (let y = sat[1] + 26; y < floor; y += 6) g.fillRect(Math.round(x), y, 1, 4);
  }
  for (let i = 0; i < 2; i++) ring(g, sat[0], sat[1] + 24, 30 + ((k * 2 + i * 14) % 28), 8 + ((k * 2 + i * 14) % 28) * 0.3, glow[0], { thick: 2, to: 0.5 });
  stamp(g, satellite(), ...sat, 1);
}

/** Down she comes, dish first, with the sky behind her. And then the ring runs out of the picture on both sides. */
function dive(g: Ctx, a: Around): void {
  const { t } = a.f;
  const { v, calm, glow } = a;
  const floor = sy(v, 0);
  if (t < GONE + 8 && t > 12 && !calm) {
    // Gone: a line straight up where she was.
    const thin = Math.max(1, 14 - (t - 12) * 1.2);
    for (const [k, c] of [[1, glow[0]], [0.5, 'white']] as const) {
      g.fillStyle = C[c];
      const w = Math.max(1, Math.round(thin * k));
      g.fillRect(Math.round(a.x - w / 2), 0, w, Math.max(0, Math.min(floor, a.y + 6)));
    }
    for (let i = 0; i < 3; i++) ring(g, a.x, floor, 14 + (t - 12) * (5 + i * 2), (14 + (t - 12) * (5 + i * 2)) * 0.2, i ? glow[0] : 'white', { thick: 2 });
  }
  if (t < DIVES) return;
  const x = foeX(a, DIVES);
  // The blast opens while everything stands still for the blow.
  const at = t < HITS ? -1 : t === HITS && a.w.stop ? Math.max(0, 5 - a.w.stop / 4) : t - HITS + 5;
  if (at < 0) {
    // A wedge of light over her, down to the horn of the dish.
    const y = Math.min(floor, a.y + 4);
    for (const [w, c] of [[30, glow[2]], [21, glow[0]], [9, 'white']] as const) shape(g, [[a.x - w, -4], [a.x + w, -4], [a.x + w * 0.5, y - 76], [a.x - w * 0.5, y - 76]], c);
    return;
  }
  const u = Math.min(1, at / 34);
  if (u >= 1) return;
  for (let i = 0; i < 4; i++) {
    const r = (calm ? 10 : at) * (13 - i * 2.4);
    ring(g, x, floor, r, r * 0.17, i % 2 ? glow[0] : 'white', { thick: Math.max(1, Math.round(6 * (1 - u))) });
    ring(g, x, floor - 34, r * 0.8, r * 0.8, i % 2 ? 'white' : glow[0], { thick: Math.max(1, Math.round(4 * (1 - u))) });
  }
  marks(g, x, floor - 34, at * 9, 24, glow[0], 12 * (1 - u));
  if (at < 12) {
    const r = 74 * (1 - at / 14);
    for (const [k, c] of [[1, glow[0]], [0.66, 'white']] as const) shape(g, Array.from({ length: 16 }, (_, i) => [x + Math.cos((i / 16) * 6.283) * r * k * (i % 2 ? 0.34 : i % 4 ? 0.8 : 1.5), floor - 30 + Math.sin((i / 16) * 6.283) * r * k * (i % 2 ? 0.34 : i % 4 ? 0.8 : 1.3)] as const), c);
  }
  specks(g, x, floor - 34, 30 + at * 7, Math.round(30 * (1 - u)), at >> 1, glow);
}

export const bigJobs = [
  () => void night(), () => void satellite(), () => void parcel(76, 58, false), () => void parcel(76, 58, true),
  () => void spinning(58, false), () => void spinning(58, true),
];
