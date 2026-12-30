// What Adam throws, pours and sends down the line.

import type { Shot } from '@/lib/games/fight';
import { SHOTS } from '@/lib/games/fight';
import { box, hash, picture, type Ctx } from '../../threadline/kit';
import { drawBeam } from './beams';
import { arc, strikeArc } from './fx-adam-arc';
import type { Around, Glow } from './fx';
import { C, type Shade } from './palette';
import { around, kept, shape, stamp } from './pics';

const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, x, y, w, h, C[c]);

/** A bead of molten solder: it wobbles, and it is heavier at the front. */
export const solder = () => kept('solder', () => [0, 1, 2, 3].map((k) => picture(34, 22, (g) => {
  const w = Math.sin((k / 4) * Math.PI * 2);
  shape(g, [[1, 11 + w * 2], [12, 6 - w], [18, 4], [18, 18], [12, 16 - w], [5, 13]], 'hotDark');
  shape(g, [[6, 11 + w], [14, 7], [18, 6], [18, 16], [13, 15]], 'hot');
  shape(g, around(23, 11, 12, () => 8.6), 'base');
  shape(g, around(23, 11, 12, (i) => 7.4 + (i % 3 === k % 3 ? 0.8 : 0)), 'hot');
  shape(g, around(23.4, 10.6, 12, () => 5.6), 'yellow');
  shape(g, around(24, 9.6, 8, () => 3), 'white');
})));

/** A wave of current out of the floor. The first two pictures only warn. */
export const eruption = (glow: Glow) => kept(`eruption${glow[0]}`, () => [0, 1, 2, 3, 4, 5].map((k) => picture(56, 84, (g) => {
  if (k < 2) {
    for (let i = 0; i < 5; i++) b(g, 8 + i * 10 - k, 78 - ((i + k) % 3) * 3, 3, 6, i % 2 ? 'white' : glow[0]);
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
    jag(x, h, 10, glow[2], s);
    jag(x, h - 2, 6, glow[0], s);
    jag(x, h - 5, 2, 'white', s);
  }
  b(g, 4, 80, 48, 4, glow[0]);
  b(g, 10, 82, 36, 2, 'white');
})));

/** The same wave with reduced motion: dim and low, so nothing on the way flickers. */
export const swell = (glow: Glow) => kept(`swell${glow[0]}`, () => [picture(56, 84, (g) => {
  for (const [x, h] of [[14, 34], [28, 48], [42, 30]]) {
    b(g, x - 4, 84 - h, 8, h, glow[2]);
    b(g, x - 6, 84 - h, 12, 3, glow[2]);
  }
  b(g, 4, 81, 48, 3, glow[2]);
})])[0];

/** Flux on the floor: four sizes while it spreads, the last three with bubbles in it. `hot`: solder instead. */
export const puddle = (hot: boolean) => kept(`puddle${hot}`, () => [0.45, 0.8, 1, 1, 1].map((size, k) => picture(56, 16, (g) => {
  const [edge, body, shine]: [Shade, Shade, Shade] = hot ? ['hotDark', 'hot', 'yellow'] : ['warnDark', 'warn', 'yellow'];
  const r = (i: number) => 25 * size * (0.9 + 0.14 * hash(i * 2.7));
  shape(g, around(28, 9, 18, (i) => r(i) + 1.6, 0, 0.25), 'base');
  shape(g, around(28, 9, 18, r, 0, 0.23), edge);
  shape(g, around(27, 8.4, 18, (i) => r(i) * 0.86, 0, 0.2), body);
  b(g, 28 - 16 * size, 6, 13 * size, 1, shine);
  b(g, 28 - 2 * size, 5, 5 * size, 1, 'white');
  if (k > 1) for (const [x, s] of [[14, 0], [33, 1], [41, 2]]) {
    const up = (k + s) % 3;
    if (up === 2) continue;
    b(g, x, 7 - up, 4, 3 + up, edge);
    b(g, x + 1, 6 - up, 2, 2, up ? 'white' : shine);
  }
})));

/** It has caught: tongues of burning flux, in blocks. */
export const blaze = () => kept('blaze', () => [0, 1, 2, 3].map((k) => picture(56, 52, (g) => {
  const tongue = (x: number, h: number, w: number, c: Shade, s: number) => {
    for (let i = 0; i * 4 < h; i++) {
      const u = (i * 4) / h;
      const wide = Math.max(2, Math.round(w * (1 - u * u)));
      b(g, x - wide / 2 + Math.round(Math.sin(i * 1.1 + k * 1.6 + s) * 2.4 * u), 50 - (i + 1) * 4, wide, 5, c);
    }
  };
  const all = [[9, 20, 9], [19, 34, 13], [31, 44, 15], [42, 28, 12], [50, 16, 7]] as const;
  all.forEach(([x, h, w], i) => tongue(x, h * (0.8 + 0.2 * Math.sin(k * 1.6 + i * 2)), w, 'hotDark', i));
  all.forEach(([x, h, w], i) => tongue(x, h * 0.78 * (0.8 + 0.2 * Math.sin(k * 1.6 + i * 2)), w * 0.74, 'hot', i));
  all.forEach(([x, h, w], i) => tongue(x, h * 0.46, w * 0.42, i % 2 ? 'yellow' : 'white', i));
})));

/** A square wave as an outline: high, low, high, running outwards. */
const square = (long: number, speed: number, low: number) => (u: number, t: number) => ((((u - t * speed) % long) + long) % long < long / 2 ? 1 : low);

/** The signal itself, one line with corners, `high` from the middle. */
function signal(p: Parameters<NonNullable<NonNullable<Parameters<typeof drawBeam>[5]>['pattern']>>[0], long: number, speed: number, shift: number, high: number, c: Shade, w: number): void {
  const half = long / 2;
  const first = Math.floor((-p.t * speed - shift) / half);
  for (let i = first; ; i++) {
    const u = i * half + p.t * speed + shift;
    if (u > p.n) break;
    if (u + half < 0) continue;
    const up = (((i % 2) + 2) % 2 ? 1 : -1) * high;
    p.box(u, up - w / 2, half + w / 2, w, c);
    p.box(u, -high - w / 2, w, high * 2 + w, c);
  }
}

const serial = (g: Ctx, s: Shot, x: number, y: number, a: Around) => drawBeam(g, s, x, y, a, {
  shape: square(28, 5, 0.6), grain: 2, fill: [0.8, 0, 0], muzzle: 'box', head: 'flat',
  colours: [a.glow[2], a.glow[0], 'white', 'white'],
  pattern: (p) => {
    p.box(0, -p.h * 0.2, p.n, p.h * 0.4, a.glow[2]);
    signal(p, 28, 5, 0, p.h * 0.36, 'white', 3);
  },
});

/** Two signals on one line, one going out, one coming back. */
const duplex = (g: Ctx, s: Shot, x: number, y: number, a: Around) => drawBeam(g, s, x, y, a, {
  shape: square(40, 7, 0.76), grain: 2, fill: [0.86, 0, 0], muzzle: 'box', head: 'flat',
  colours: ['greenDark', a.glow[2], 'white', 'white'].map((c) => (c === 'greenDark' && a.glow[0] === 'yellow' ? 'yellowDark' : c)) as [Shade, Shade, Shade, Shade],
  pattern: (p) => {
    p.box(0, -p.h * 0.56, p.n, p.h * 1.12, p.calm ? a.glow[2] : a.glow[0]);
    signal(p, 40, 7, 0, p.h * 0.56, 'white', 4);
    signal(p, 26, -5, 9, p.h * 0.28, 'hot', 2);
  },
});

const bead = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  stamp(g, solder()[((a.calm ? 0 : a.t) >> 2) & 3], x - s.face * 6, y, s.face);
  // Root's come with a spark in tow.
  if (s.kind !== 'adam:solder') arc(g, x - s.face * 30, y - s.vy * -4, x, y, (a.t >> 2) + s.id, a.glow[0], 1, 4);
};

const wave = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const y = a.y + a.f.y - 40;
  if (a.calm) return stamp(g, swell(a.glow), x, y, s.face);
  stamp(g, eruption(a.glow)[s.t < 3 ? s.t & 1 : 2 + ((s.t >> 1) & 3)], x, y, s.face);
};

const spill = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const y = a.y + a.f.y + 1;
  const spec = SHOTS[s.kind];
  const left = spec.life - s.t;
  const hot = s.kind === 'adam:pool';
  // At the end it dries up the way it came.
  const size = Math.min(s.t < 4 ? 0 : s.t < 8 ? 1 : 2, left < 5 ? 0 : left < 10 ? 1 : 2);
  stamp(g, puddle(hot)[size < 2 ? size : 2 + (((a.calm ? 0 : s.t) >> 4) % 3)], x, y, 1);
  const burns = s.hitsLeft < spec.hits || (hot && s.t < 22);
  if (burns && left > 5) stamp(g, blaze()[((a.calm ? 0 : a.t) >> 2) & 3], x, y - 24, 1);
  else if (!hot && !a.calm && (s.t >> 3) % 6 === 0) b(g, x - 12 + (s.t % 5) * 5, y - 8, 2, 4, 'yellow');
};

/** A live end that races along the floor, with all of it back to his fists still glowing. */
const fuse = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const y = a.y + a.f.y;
  const k = a.calm ? 0 : s.t >> 1;
  const from = a.x + a.f.face * 28;
  strikeArc(g, from, y - 2, x, y - 2, k, a.glow, 2, 5);
  arc(g, from, y - 6, x, y + 4, k + 9, a.glow[0], 1, 9);
  for (let i = 0; i < 4; i++) strikeArc(g, x, y, x + s.face * (6 - i * 9), y - 34 - hash(i + k) * 46, i * 5 + k, a.glow, 1, 8);
};

export const ADAM_SHOTS = {
  'adam:solder': bead, 'adam:bead': bead, 'adam:beadUp': bead, 'adam:beadDown': bead,
  'adam:flux': spill, 'adam:pool': spill, 'adam:serial': serial, 'adam:duplex': duplex,
  'adam:eruption': wave, 'adam:surge': wave, 'adam:fuse': fuse,
};
