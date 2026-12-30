// What Ping sends: her dish, which comes back, and parcels, which don't.

import { SHOTS, type Shot } from '@/lib/games/fight';
import { hash, type Ctx } from '../../threadline/kit';
import { drawBeam, type BeamPen } from './beams';
import type { Around } from './fx';
import { digit, floorOf, jet, parcel, ring, signal, specks, spinning } from './fx-ping-gear';
import { C } from './palette';
import { around, shape, stamp } from './pics';

/** Echo Request: the dish lies on the air and spins. Going out it calls; coming home it brings the answer. */
const echo = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const k = a.calm ? 0 : a.t;
  const away = (s.vx || s.face) > 0 ? 1 : -1;
  const pace = Math.hypot(s.vx, s.vy) || 1;
  const [dx, dy] = [s.vx / pace, -s.vy / pace];
  // The air it cuts: two edges that close behind it.
  for (const [off, long, c] of [[-7, 34, a.glow[0]], [6, 30, a.glow[2]], [-1, 44, 'white']] as const) {
    g.fillStyle = C[c];
    for (let i = 0; i < long; i += 2) {
      const thin = Math.max(1, Math.round(3 * (1 - i / long)));
      g.fillRect(Math.round(x - dx * (12 + i)), Math.round(y + off * (1 - i / long) - dy * (12 + i)), 2, off === -1 ? 1 : thin);
    }
  }
  if (!s.back) signal(g, x + away * 8, y - 3, Math.atan2(dy, dx) / 6.283, 24, a.glow, k * 1.4);
  else for (let i = 0; i < 2; i++) ring(g, x, y, 20 + ((k + i * 5) % 10) * 1.4, 9 + ((k + i * 5) % 10) * 0.7, i ? 'white' : a.glow[0], { thick: 1 });
  const pics = spinning(a.f.form ? 16 : 15, a.f.form);
  stamp(g, pics[(k >> 1) % 8], x, y, away);
};

/** Time to Live: it sticks to him and counts. */
const ttl = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const left = Math.max(1, 3 - Math.floor(s.t / 7));
  const beat = a.calm ? 0 : s.t % 7;
  ring(g, x, y, 30 - beat * 2, 30 - beat * 2, left === 1 ? 'hot' : a.glow[0], { thick: 3 });
  ring(g, x, y, 34 - beat * 2, 34 - beat * 2, 'white', { thick: 1, gap: 4, turn: s.t * 0.01 });
  stamp(g, parcel(22, 20, a.f.form), x, y, 1);
  digit(g, x, y - 24, left, beat < 3 ? 5 : 4, left === 1 ? 'hot' : 'white');
};

/** Zero. The lid goes, and he goes with it. */
const zero = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const floor = floorOf(a);
  const u = Math.min(1, (s.t + 1) / 12);
  const high = 110 * Math.min(1, (s.t + 1) / 4);
  const w = 26 * (1 - u) + 4;
  for (const [k, c] of [[1, a.glow[2]], [0.74, a.glow[0]], [0.36, 'white']] as const) {
    shape(g, [[x - w * k * 0.7, floor], [x - w * k, floor - high * 0.8], [x, floor - high * (0.86 + k * 0.14)], [x + w * k, floor - high * 0.8], [x + w * k * 0.7, floor]], c);
  }
  // Four walls of cardboard fall open.
  for (const d of [-1, 1]) {
    const q = Math.min(1, s.t / 5);
    shape(g, [[x + d * 11, floor], [x + d * (11 + 22 * q), floor - 22 * (1 - q) - 2], [x + d * (13 + 22 * q), floor - 22 * (1 - q) + 2], [x + d * 13, floor + 3]], a.f.form ? 'pingTeal' : 'warn');
  }
  ring(g, x, floor, 16 + s.t * 7, (16 + s.t * 7) * 0.2, 'white', { thick: 3 });
  ring(g, x, floor - 36, 14 + s.t * 5, 14 + s.t * 5, a.glow[0], { thick: s.t < 6 ? 4 : 2 });
  if (s.t < 8) digit(g, x, floor - 48 - s.t * 3, 0, 7, 'white');
};

/** A parcel on its way, with the air behind it. */
const thrown = (w: number, h: number) => (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  for (let i = 0; i < 4; i++) {
    const long = 10 + hash(i + s.id) * (w > 20 ? 34 : 22);
    g.fillStyle = C[i % 2 ? a.glow[0] : 'white'];
    g.fillRect(Math.round(s.face > 0 ? x - w / 2 - long - 2 : x + w / 2 + 2), Math.round(y - h / 2 + 2 + (i * (h - 4)) / 3), long, w > 20 ? 3 : 2);
  }
  // It tumbles: every few steps it is a pixel higher or lower.
  const hop = a.calm ? 0 : (s.t >> 1) % 2;
  stamp(g, parcel(w, h, a.f.form), x, y - hop, s.t & 4 ? 1 : -1);
  if (w > 20) ring(g, x + s.face * 6, y, 5, h * 0.8, 'white', { thick: 2, from: s.face > 0 ? 0.75 : 0.25, to: s.face > 0 ? 1.25 : 0.75 });
};

/** Rings that stand across the beam and run out along it. */
function across(p: BeamPen, off: number, high: number, every: number, speed: number): void {
  for (let i = 0; i * every < p.n; i++) {
    const u = (i * every + p.t * speed) % Math.max(every, p.n);
    p.poly(around(u, off, 14, () => high, 0, 1).map(([q, w]) => [u + (q - u) * 0.3, w] as const), 'base');
    p.poly(around(u, off, 14, () => high - 1, 0, 1).map(([q, w]) => [u + (q - u) * 0.3, w] as const), i % 2 ? 'white' : p.glow[0]);
    p.poly(around(u, off, 14, () => high - 3, 0, 1).map(([q, w]) => [u + (q - u) * 0.2, w] as const), p.glow[2]);
    p.box(u - 1, off - 2, 3, 4, 'white');
  }
}

/** The bowl throws it: rings that open in front of the dish, and light gathered in its horn. */
const mouth = (r: number) => (p: BeamPen) => {
  for (let i = 0; i < 3; i++) {
    const u = p.calm ? i / 3 : ((p.t * 0.12 + i / 3) % 1);
    const q = around(0, 0, 16, () => r * (0.5 + u * 0.6));
    p.poly(q.map(([a, b]) => [4 + u * 18 + a * 0.3, b] as const), i % 2 ? 'white' : p.glow[0]);
    p.poly(q.map(([a, b]) => [4 + u * 18 + a * 0.2, b * 0.8] as const), p.glow[2]);
  }
  const b = p.h * 1.25;
  p.poly([[-6, 0], [2, b], [14, 0], [2, -b]], p.glow[0]);
  p.poly([[-3, 0], [2, b * 0.62], [9, 0], [2, -b * 0.62]], 'white');
};

/** Where it reaches nobody it goes on for ever: an arrow, and what flies off it. */
const tip = (p: BeamPen) => {
  const b = p.h * 1.9;
  p.poly([[p.n - 4, b], [p.n + b * 2, 0], [p.n - 4, -b], [p.n + 3, 0]], p.glow[0]);
  p.poly([[p.n - 2, b * 0.5], [p.n + b * 1.3, 0], [p.n - 2, -b * 0.5]], 'white');
};

/** Uplink: a thread of light, with packets that go through it faster than you can count. */
const uplink = (g: Ctx, s: Shot, x: number, y: number, a: Around) => drawBeam(g, s, x, y, a, {
  shape: () => 0.8, grain: 8, fill: [0.7, 0.56, 0.34], muzzle: mouth(13), head: tip,
  pattern: (p) => {
    for (let i = 0; i * 34 < p.n + 34; i++) p.box(((i * 34 + p.t * 23) % (p.n + 34)) - 34, -p.h * 0.8, 15, p.h * 1.6, 'white');
    across(p, 0, 9, 92, 17);
  },
});

/** In the form three of them, side by side, that change places. */
const downlink = (g: Ctx, s: Shot, x: number, y: number, a: Around) => drawBeam(g, s, x, y, a, {
  bare: 'body', muzzle: mouth(20), head: tip,
  pattern: (p) => {
    const lights = p.glow[0] === 'pingGlow' ? (['pingGlow', 'cobaltPale', 'mint'] as const) : (['warn', 'yellow', 'lavender'] as const);
    const lanes = [0, 1, 2].map((i) => (u: number) => Math.sin(u * 0.03 - p.t * 0.32 + i * 2.094) * p.h * 0.86 * Math.min(1, u / 30));
    for (const [thick, pick] of [[11, 0], [8, 1], [3, 2]] as const) lanes.forEach((at, i) => {
      for (let u = 0; u < p.n; u += 5) p.box(u, at(u) - thick / 2, 5, thick, pick === 0 ? 'base' : pick === 1 ? lights[i] : 'white');
    });
    lanes.forEach((at, i) => {
      for (let q = 0; q * 58 < p.n + 58; q++) {
        const u = ((q * 58 + p.t * 25 + i * 19) % (p.n + 58)) - 20;
        if (u > 0) p.box(u, at(u) - 5, 13, 10, 'white');
      }
    });
    across(p, 0, 17, 110, 19);
  },
});

/** Out of the sky, one for every question. */
const drop = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const floor = floorOf(a);
  shape(g, around(x, floor + 1, 12, () => 13, 0, 0.2), 'base');
  for (const [d, c] of [[-7, a.glow[0]], [0, 'white'], [7, a.glow[0]]] as const) {
    g.fillStyle = C[c];
    g.fillRect(Math.round(x + d - 1), Math.round(y - 46 - Math.abs(d)), 2, 34);
  }
  stamp(g, parcel(s.id % 2 ? 20 : 17, s.id % 2 ? 17 : 15, a.f.form), x, y, s.id & 1 ? 1 : -1);
};

/** And the last one is freight. */
export const crate = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const floor = floorOf(a);
  const near = Math.max(0.3, 1 - (floor - y) / 200);
  shape(g, around(x, floor + 1, 16, () => 58 * near, 0, 0.13), 'base');
  for (let i = 0; i < 9; i++) {
    g.fillStyle = C[i % 2 ? 'white' : a.glow[0]];
    g.fillRect(Math.round(x - 38 + i * 9.5), Math.round(y - 44 - hash(i + (a.calm ? 0 : a.t)) * 60), 3, 52);
  }
  stamp(g, parcel(76, 58, a.f.form), x, y, 1);
};

/** Low Orbit: found. Four corners close round him. */
const lock = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const q = a.calm ? 0 : Math.max(0, 1 - s.t / 8);
  const [w, h] = [28 + q * 70, 42 + q * 60];
  for (const [grow, c] of [[2, 'base'], [0, s.t % 4 < 2 && !a.calm ? 'white' : 'hot']] as const) {
    g.fillStyle = C[c];
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
      const [px, py] = [Math.round(x + dx * w), Math.round(y + dy * h)];
      g.fillRect(Math.min(px, px - dx * 14) - grow, py - 1 - grow, 14 + grow * 2, 3 + grow * 2);
      g.fillRect(px - 1 - grow, Math.min(py, py - dy * 14) - grow, 3 + grow * 2, 14 + grow * 2);
    }
  }
  ring(g, x, floorOf(a) + 1, 34 + q * 40, 7 + q * 8, 'hot', { thick: 2, gap: 6, turn: s.t * 0.01 });
};

/** The light from up there: straight down, as wide as a lift shaft, in steps like everything that comes in packets. */
const orbit = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const floor = floorOf(a);
  const k = a.calm ? 0 : a.t;
  const left = SHOTS[s.kind].life - s.t;
  const open = s.t < 3 ? 0.16 : s.t < 6 ? 1.3 : left < 8 ? Math.max(0.06, left / 8) : 1;
  const w = 29 * open;
  const top = -4;
  for (const [share, c, wild] of [[1.14, 'base', 0], [1.06, a.glow[2], 1], [0.82, a.glow[0], 2], [0.52, 'cobaltPale', 1], [0.36, 'white', 0]] as const) {
    g.fillStyle = C[c];
    // Knots run down it.
    for (let y = top; y < floor; y += 6) {
      const r = Math.max(1, Math.round(w * share + (((y >> 2) - k) % 5 === 0 ? 1.4 * wild : 0) + (floor - y < 14 ? (14 - (floor - y)) * 0.7 * share : 0)));
      g.fillRect(x - r, y, r * 2, 6);
    }
  }
  // Packets on their way down on both sides.
  if (open > 0.5) for (let i = 0; i < 12; i++) {
    const d = (i % 2 ? 1 : -1) * w * (0.62 + hash(i) * 0.26);
    const y = ((k * (9 + (i % 3) * 3) + hash(i + 5) * 260) % (floor + 30)) - 20;
    g.fillStyle = C[i % 3 ? 'white' : a.glow[2]];
    g.fillRect(Math.round(x + d) - 2, Math.round(y), 5, Math.min(12, floor - y));
  }
  for (let i = 0; i < 3; i++) {
    const u = ((k * 0.07 + i / 3) % 1);
    ring(g, x, floor, w * (1.1 + u * 2.4), w * (1.1 + u * 2.4) * 0.2, i ? a.glow[0] : 'white', { thick: u < 0.5 ? 4 : 2 });
  }
  for (const d of [-1, 1]) jet(g, x + d * w, floor - 3, d, -0.12, 60 * open, 10, a.glow, k);
  specks(g, x, floor - 10, 60 * open, 14, k >> 1, a.glow);
};

export const PING_SHOTS: Record<string, (g: Ctx, s: Shot, x: number, y: number, a: Around) => void> = {
  'ping:echo': echo, 'ping:echoHigh': echo, 'ping:echoLow': echo,
  'ping:ttl': ttl, 'ping:zero': zero, 'ping:packet': thrown(13, 12), 'ping:parcel': thrown(24, 21),
  'ping:uplink': uplink, 'ping:downlink': downlink, 'ping:drop': drop, 'ping:crate': crate, 'ping:lock': lock, 'ping:orbit': orbit,
};
