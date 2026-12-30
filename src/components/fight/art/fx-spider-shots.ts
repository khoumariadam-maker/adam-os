// What Pixel Spider throws and spins: parcels, wires, arrows, and the rope.

import { SHOTS, type Shot } from '@/lib/games/fight';
import { box, line, picture, type Ctx } from '../../threadline/kit';
import { drawBeam, type BeamPen } from './beams';
import { sx, sy, type Around, type Glow } from './fx';
import { arrowFor, arrows, cord, strands, thread } from './fx-spider-thread';
import { C, type Shade } from './palette';
import { around, kept, shape, stamp, type P2 } from './pics';

const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, x, y, w, h, C[c]);

/** A parcel, tied up with thread. */
export const packet = () => kept('packet', () => [0, 1, 2, 3].map((k) => picture(24, 24, (g) => {
  const a = (k / 8) * Math.PI;
  const q = (x: number, y: number): P2 => [12 + x * Math.cos(a) - y * Math.sin(a), 12 + x * Math.sin(a) + y * Math.cos(a)];
  shape(g, [q(-9, -8), q(9, -8), q(9, 8), q(-9, 8)], 'base');
  shape(g, [q(-7.4, -6.4), q(7.4, -6.4), q(7.4, 6.4), q(-7.4, 6.4)], 'lavender');
  shape(g, [q(-7.4, -6.4), q(5.4, -6.4), q(5.4, 4.4), q(-7.4, 4.4)], 'white');
  const [l, r, t, d, m] = [q(-7, 0), q(7, 0), q(0, -6), q(0, 6), q(0, 0)];
  line(g, l[0], l[1], r[0], r[1], C.spidey);
  line(g, t[0], t[1], d[0], d[1], C.spidey);
  b(g, m[0] - 1.5, m[1] - 1.5, 3, 3, 'spidey');
})));

const parcel = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const k = a.calm ? 0 : a.t;
  // A length of thread still hangs on it.
  g.fillStyle = C[strands(a.glow)[0]];
  for (let i = 1; i < 6; i++) g.fillRect(Math.round(x - s.face * (8 + i * 5)), Math.round(y + Math.sin((k + i * 9) / 5) * 2), 4, 1);
  stamp(g, packet()[(k >> 2) & 3], x, y, s.face);
};

/** The thread of World Wide Wrap, from his hand to the parcel at its end. */
const caster = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  cord(g, sx(a.v, a.f.x + a.f.face * 34), sy(a.v, a.f.y + 44), x, y, a.glow, 1);
  stamp(g, packet()[((a.calm ? 0 : a.t) >> 1) & 3], x, y, s.face);
};

/** Trip Wire: two pegs and what is between them. It lies almost flat; a light on its way along it gives it away. */
const wire = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const { life } = SHOTS[s.kind];
  const y = sy(a.v, 0) + 4;
  const mesh = s.kind === 'spider:mesh';
  const grow = Math.min(1, (s.t + 1) / 8);
  const half = (s.w / 2) * grow;
  if (life - s.t < 24 && !a.calm && s.t % 4 < 2) return;
  const [l, r] = [x - half, x + half];
  const rows = mesh ? 3 : 2;
  for (let i = 0; i < rows; i++) {
    const [dy, tall] = [i * 5 - 3, 9 - i * 2];
    thread(g, l + i * 3, y + dy - tall, r - i * 3, y + dy - tall, a.glow[2], 3, 1.6);
    thread(g, l + i * 3, y + dy - tall, r - i * 3, y + dy - tall, i ? a.glow[0] : 'white', 1, 1.6);
  }
  // Crossed, so that it is a net.
  const cells = mesh ? 7 : 5;
  for (let i = 0; i < cells; i++) thread(g, l + ((i + 0.5) / cells) * half * 2, y - 11, l + ((i + (i % 2 ? 0 : 1)) / cells) * half * 2, y + 4, a.glow[0]);
  const k = a.calm ? 0.5 : ((a.t * 1.4 + s.id * 20) % 60) / 60;
  b(g, l + half * 2 * k - 3, y - 13, 6, 3, 'white');
  for (const px of [l, r]) {
    b(g, px - 3, y - 15, 6, 21, 'base');
    b(g, px - 2, y - 14, 4, 19, a.glow[0]);
    b(g, px - 2, y - 14, 4, 3, 'white');
  }
};

const cursor = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const [dx, dy] = [s.vx, -s.vy];
  const d = Math.hypot(dx, dy) || 1;
  // It pulls a thread that is already coming loose.
  for (let i = 0; i < 5; i++) {
    const [u, w] = [8 + i * 7, 5];
    const wave = a.calm ? 0 : Math.sin((a.t + i * 5) / 3) * i * 0.7;
    thread(g, x - (dx / d) * u, y - (dy / d) * u + wave, x - (dx / d) * (u + w), y - (dy / d) * (u + w) + wave, i < 2 ? 'white' : i < 4 ? a.glow[0] : a.glow[2], i < 3 ? 2 : 1);
  }
  stamp(g, arrows(a.glow, 1)[arrowFor(dx, dy)], x, y, 1);
};

/** The arrow of Site Takedown, twice as big, with a ring round it that closes. */
const mark = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const [hx, hy] = [sx(a.v, a.f.x + a.f.face * 40), sy(a.v, a.f.y + 47)];
  cord(g, hx, hy, x, y, a.glow, 1);
  const r = a.calm ? 16 : 24 - (s.t % 6) * 2.4;
  const ring = around(x, y, 16, () => r);
  ring.forEach(([px, py], i) => { if (i % 2) thread(g, px, py, ...ring[(i + 1) % ring.length], 'white', 2); });
  stamp(g, arrows(a.glow, 1.7)[arrowFor(s.vx, -s.vy)], x, y, 1);
};

/** `n` strands laid round each other. The ones in front cover the ones behind, so it turns while it runs. */
function rope(n: number, thick: number, shades: readonly Shade[], dark: Shade) {
  return (p: BeamPen) => {
    const [step, turn] = [3, 0.13];
    // The dark round it.
    for (let u = 0; u < p.n; u += 6) {
      const r = p.edge(u);
      p.box(u, -r - 2, 6, r * 2 + 4, 'base');
    }
    for (const front of [false, true]) for (let i = 0; i < n; i++) {
      const c = shades[i % shades.length];
      for (let u = 0; u < p.n; u += step) {
        const a = u * turn - p.t * 0.62 + (i / n) * Math.PI * 2;
        if (Math.cos(a) > 0 !== front) continue;
        const r = p.edge(u);
        const v = Math.sin(a) * (r - thick * r * 0.5);
        const w = Math.max(2, thick * r);
        p.box(u, v - w / 2, step, w, front ? c : dark);
        if (front && w > 4) p.box(u, v + w * 0.1, step, w * 0.26, 'white');
      }
    }
  };
}

/** Where it comes out: three loops of it, one after the other, round the hand. */
const loops = (main: Shade, dark: Shade) => (p: BeamPen) => {
  for (const [i, u] of [[0, -3], [1, 3], [2, 9]]) {
    const r = p.h * (1.5 - i * 0.16) + (p.calm ? 0 : Math.sin(p.t * 0.5 + i * 2) * 1.5);
    const oval = (k: number, wide: number): P2[] => Array.from({ length: 14 }, (_, j) => [u + Math.cos((j / 14) * 6.283) * k * wide, Math.sin((j / 14) * 6.283) * k] as const);
    p.poly(oval(r + 2, 0.34), 'base');
    p.poly(oval(r, 0.32), i % 2 ? 'white' : main);
    p.poly(oval(r - 3.4, 0.26), dark);
  }
};
/** Where it ends in the air it comes apart: loose ends that whip about. */
const frayed = (main: Shade) => (p: BeamPen) => {
  for (let i = 0; i < 7; i++) {
    const v = ((i - 3) / 3) * p.h * 0.7;
    const whip = p.calm ? 0 : Math.sin(p.t * 0.8 + i * 1.9) * p.h * 0.5;
    const [n, end] = [p.n, p.n + 15 + (i % 3) * 8];
    p.poly([[n - 4, v + 2.4], [(n + end) / 2, v * 1.5 + whip * 0.4 + 1.8], [end, v * 1.8 + whip], [(n + end) / 2, v * 1.5 + whip * 0.4 - 1.8], [n - 4, v - 2.4]], i % 2 ? 'white' : main);
  }
};

const pool = (g: Ctx, s: Shot, x: number, y: number, a: Around, [main, second, dark] = strands(a.glow)) => drawBeam(g, s, x, y, a, {
  bare: 'body', shape: (u, t) => 0.94 + 0.07 * Math.sin(u * 0.11 - t * 0.5), pattern: rope(5, 0.56, [main, second, main, 'white', second], dark), muzzle: loops(main, dark), head: frayed(main),
});

/** Webmaster's: seven strands, and windows that ride along on it. */
const pipe = (g: Ctx, s: Shot, x: number, y: number, a: Around, [main, second, dark] = strands(a.glow)) => drawBeam(g, s, x, y, a, {
  bare: 'body', shape: (u, t) => 0.94 + 0.08 * Math.sin(u * 0.09 - t * 0.6), muzzle: loops(main, dark), head: frayed(main),
  pattern: (p) => {
    rope(7, 0.46, [main, second, 'white', main, second, main, second], dark)(p);
    for (let i = 0; i < 4; i++) {
      const u = (p.t * 8 + i * 74) % (p.n + 40) - 34;
      const v = p.h * (i % 2 ? 0.1 : -0.9);
      p.box(u - 1, v - 1, 32, p.h * 0.9 + 2, 'base');
      p.box(u, v, 30, p.h * 0.9, 'white');
      p.box(u, v + p.h * 0.9 - 5, 30, 5, dark);
      p.box(u + 2, v + p.h * 0.9 - 4, 3, 2, 'red');
      p.box(u + 7, v + p.h * 0.9 - 4, 3, 2, 'yellow');
      p.box(u + 4, v + 3, 14, 2, second);
    }
  },
});

export const shotJobs = (glow: Glow): Array<() => void> => [() => void arrows(glow, 1), () => void arrows(glow, 1.7)];

export const SPIDER_SHOTS = {
  'spider:packet': parcel, 'spider:thread': caster, 'spider:trip': wire, 'spider:mesh': wire, 'spider:mark': mark,
  'spider:cursor': cursor, 'spider:cursorUp': cursor, 'spider:cursorDown': cursor, 'spider:pool': pool, 'spider:pipe': pipe,
};
