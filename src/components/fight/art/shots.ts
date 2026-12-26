// Everything that leaves a fighter: beads, packets, rings, cursors, waves of current, threads and beams.

import type { Shot, World } from '@/lib/games/fight';
import { box, line, picture, type Ctx, type Pic } from '../../threadline/kit';
import { glowOf, isTwin } from './cast';
import { C, type Shade } from './palette';
import { around, kept, shape, type P2 } from './pics';
import { FLOOR } from './stage';

const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, x, y, w, h, C[c]);

/** A bead of molten solder: it wobbles, and it is heavier at the front. */
const solder = () => kept('solder', () => [0, 1, 2, 3].map((k) => picture(34, 22, (g) => {
  const w = Math.sin((k / 4) * Math.PI * 2);
  shape(g, [[1, 11 + w * 2], [12, 6 - w], [18, 4], [18, 18], [12, 16 - w], [5, 13]], 'hotDark');
  shape(g, [[6, 11 + w], [14, 7], [18, 6], [18, 16], [13, 15]], 'hot');
  shape(g, around(23, 11, 12, () => 8.6), 'base');
  shape(g, around(23, 11, 12, (i) => 7.4 + (i % 3 === k % 3 ? 0.8 : 0)), 'hot');
  shape(g, around(23.4, 10.6, 12, () => 5.6), 'yellow');
  shape(g, around(24, 9.6, 8, () => 3), 'white');
})));

/** A parcel, tied up with thread. */
const packet = () => kept('packet', () => [0, 1, 2, 3].map((k) => picture(24, 24, (g) => {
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

/** The reset pulse: a tall square-cornered ring, notched like a gear. */
const ring = () => kept('ring', () => [0, 1, 2].map((k) => picture(34, 62, (g) => {
  const ov = (rx: number, ry: number, n = 16) => around(17, 31, n, () => 1).map(([x, y]) => [17 + (x - 17) * rx, 31 + (y - 31) * ry] as const);
  shape(g, ov(14.6, 30), 'base');
  shape(g, ov(13, 28), 'warn');
  shape(g, ov(11, 26), 'yellow');
  shape(g, ov(8.6, 23.4), 'white');
  shape(g, ov(6.4, 21), 'warnDark');
  shape(g, ov(5, 19), null);
  for (let i = 0; i < 8; i++) {
    const a = ((i + k / 3) / 8) * Math.PI * 2;
    b(g, 17 + Math.cos(a) * 11.6 - 1.5, 31 + Math.sin(a) * 26 - 1.5, 3, 3, 'base');
  }
})));

/** A mouse pointer that has lost its mouse. It tips the way it flies. */
const pointer = () => kept('pointer', () => [-2, -1, 0, 1, 2].map((k) => picture(28, 28, (g) => {
  const a = k * 0.3;
  const q = (x: number, y: number): P2 => [14 + x * Math.cos(a) + y * Math.sin(a), 14 + x * Math.sin(a) - y * Math.cos(a)];
  shape(g, [q(12.6, 0), q(-6, 10.6), q(-3.4, 3.4), q(-12.6, 3.6), q(-12.6, -3.6), q(-3.4, -3.4), q(-6, -10.6)], 'base');
  shape(g, [q(10.4, 0), q(-4, 8), q(-1.4, 1.8), q(-11, 2), q(-11, -2), q(-1.4, -1.8), q(-4, -8)], 'white');
  shape(g, [q(-2, 1), q(-11, 1.8), q(-11, -2), q(-2, -1.4)], 'red');
})));

/** A wave of current out of the floor. The first two pictures only warn. */
const eruption = () => kept('eruption', () => [0, 1, 2, 3, 4, 5].map((k) => picture(56, 84, (g) => {
  if (k < 2) {
    for (let i = 0; i < 5; i++) b(g, 8 + i * 10 - k, 78 - ((i + k) % 3) * 3, 3, 6, i % 2 ? 'white' : 'green');
    return;
  }
  // Three traces that climb straight, step aside, and climb on.
  const jag = (x: number, h: number, w: number, c: Shade, s: number) => {
    let [px, y] = [x, 84];
    for (let i = 0; y > 84 - h; i++) {
      const up = 9 + ((i * 7 + s * 5 + k * 3) % 8);
      const to = Math.max(84 - h, y - up);
      b(g, px - w / 2, to, w, y - to, c);
      const side = ((i + s + k) % 2 ? 1 : -1) * (4 + ((i + k) % 3));
      if (to > 84 - h) b(g, Math.min(px, px + side) - w / 2, to - w / 2, Math.abs(side) + w, w, c);
      px += side;
      y = to;
    }
    b(g, px - w / 2 - 1, 84 - h - 3, w + 2, 4, c);
  };
  const tall = [0, 0, 62, 78, 72, 66][k];
  for (const [x, h, s] of [[14, tall * 0.7, 1], [42, tall * 0.62, 2], [28, tall, 0]]) {
    jag(x, h, 10, 'greenDark', s);
    jag(x, h - 2, 6, 'green', s);
    jag(x, h - 5, 2, 'white', s);
  }
  b(g, 4, 80, 48, 4, 'green');
  b(g, 10, 82, 36, 2, 'white');
})));

/** The same wave with reduced motion: dim and low, so nothing on the way flickers. */
const swell = () => kept('swell', () => [picture(56, 84, (g) => {
  for (const [x, h] of [[14, 34], [28, 48], [42, 30]]) {
    b(g, x - 4, 84 - h, 8, h, 'greenDark');
    b(g, x - 6, 84 - h, 12, 3, 'greenDark');
  }
  b(g, 4, 81, 48, 3, 'greenDark');
})])[0];

/** The cut: one stroke, falling apart into blocks at its ends. */
const slice = () => kept('slice', () => [0, 1].map((k) => picture(48, 58, (g) => {
  shape(g, [[10, 2], [30, 16], [38, 32], [30, 46], [12, 56], [24, 42], [28, 30], [22, 16]], 'blood');
  shape(g, [[12, 4], [32, 18], [40, 31], [32, 45], [14, 54], [28, 42], [32, 30], [26, 17]], 'red');
  shape(g, [[22, 11], [36, 23], [40, 31], [35, 41], [24, 49], [32, 40], [35, 31], [31, 21]], 'white');
  for (const [x, y, s] of [[4, 6, 4], [8 - k * 3, 14, 3], [3, 48, 3], [9 - k * 3, 40, 4], [15, 28 + k * 3, 3]]) b(g, x, y, s, s, 'red');
})));

const stamp = (g: Ctx, p: Pic, x: number, y: number, face: 1 | -1) => {
  if (face === 1) return g.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2));
  g.save();
  g.translate(Math.round(x + p.width / 2), Math.round(y - p.height / 2));
  g.scale(-1, 1);
  g.drawImage(p, 0, 0);
  g.restore();
};

export function drawShot(g: Ctx, s: Shot, w: World, left: number, t: number, calm: boolean): void {
  if (s.gone) return;
  const [x, y] = [s.x - left, FLOOR - s.y];
  const k = calm ? 0 : t;
  switch (s.kind) {
    case 'solder': return stamp(g, solder()[(k >> 2) & 3], x - s.face * 6, y, s.face);
    case 'packet': {
      // A length of thread still hangs on it.
      g.fillStyle = C.lavender;
      for (let i = 1; i < 6; i++) g.fillRect(Math.round(x - s.face * (8 + i * 5)), Math.round(y + Math.sin((k + i * 9) / 5) * 2), 4, 1);
      return stamp(g, packet()[(k >> 2) & 3], x, y, s.face);
    }
    case 'ring': return stamp(g, ring()[(k >> 2) % 3], x, y, s.face);
    case 'pointer': {
      const tip = Math.max(0, Math.min(4, 2 + Math.round(-s.vy * 1.2)));
      for (const [d, c] of [[13, 'red'], [20, 'blood']] as const) {
        g.fillStyle = C[c];
        g.fillRect(Math.round(x - s.face * d) - 2, Math.round(y + (s.vy * d) / 4) - 2, 4, 4);
      }
      return stamp(g, pointer()[tip], x, y, s.face);
    }
    case 'eruption': {
      if (calm) return stamp(g, swell(), x, FLOOR - 40, s.face);
      const pics = eruption();
      return stamp(g, pics[s.t < 3 ? s.t & 1 : 2 + ((s.t >> 1) & 3)], x, FLOOR - 40, s.face);
    }
    case 'thread': {
      const f = w.fighters[s.owner];
      const [hx, hy] = [f.x + f.face * 34 - left, FLOOR - f.y - 44];
      line(g, hx, hy - 1, x, y - 1, C.white);
      line(g, hx, hy, x, y, C.lavender);
      line(g, hx, hy + 1, x, y + 1, C.cobaltPale);
      return stamp(g, packet()[(k >> 1) & 3], x, y, s.face);
    }
    case 'beam': return beam(g, s, w, x, y, k);
    case 'slice': return stamp(g, slice()[(k >> 1) & 1], x, y, s.face);
  }
}

/** A square wave of light: straight edges, steps running along it, a hard front. */
function beam(g: Ctx, s: Shot, w: World, x: number, y: number, k: number): void {
  const [main, bright, dark] = glowOf(w, s.owner);
  const f = s.face;
  const n = Math.round(s.w);
  const open = Math.min(1, s.t / 5) * (s.t > 42 ? Math.max(0.2, (48 - s.t) / 6) : 1);
  const h = Math.round((s.h / 2 + 3) * open);
  const bar = (from: number, len: number, half: number, c: Shade) => {
    if (len > 0 && half > 0) b(g, f === 1 ? x + from : x - from - len, y - half, len, half * 2, c);
  };
  bar(0, n, h + 2, 'base');
  bar(0, n, h, dark);
  bar(0, n, Math.round(h * 0.82), isTwin(w, s.owner) ? 'mint' : 'warn');
  // Steps that run outwards along both edges.
  for (let i = -1; i * 24 < n; i++) {
    const at = i * 24 + ((k * 5) % 24);
    const [a, z] = [Math.max(0, at), Math.min(n, at + 12)];
    bar(a, z - a, h, main);
  }
  bar(0, n, Math.round(h * 0.62), main);
  bar(4, n - 8, Math.round(h * 0.36), bright);
  // The front and the root.
  bar(n - 5, 7, h + 5, main);
  bar(n - 2, 6, Math.round(h * 0.7), bright);
  bar(-3, 7, h + 4, main);
  bar(-3, 5, Math.round(h * 0.8), bright);
}

/** Paints them all once, ahead of the fight, one kind at a time. */
export const shotJobs: Array<() => void> = [solder, packet, ring, pointer, eruption, slice];
