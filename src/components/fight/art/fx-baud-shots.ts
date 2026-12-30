// What Baud sends: sound you can see, and cable, a great deal of cable.

import { SHOTS, type Shot } from '@/lib/games/fight';
import { hash, type Ctx } from '../../threadline/kit';
import { drawBeam, type BeamPen } from './beams';
import type { Around } from './fx';
import { bow, cable, channels, handset, hoop } from './fx-baud-wave';
import { C, type Shade } from './palette';
import { stamp } from './pics';

const ground = (a: Around) => a.y + a.f.y;

/** Handshake: two machines shouting at each other. Wave fronts, one behind the other, each with its own pitch. */
const shake = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const tones = channels(a);
  const k = a.calm ? 0 : a.t;
  const n = a.f.form ? 5 : 4;
  const w = Math.max(12, s.w);
  for (let i = n - 1; i >= 0; i--) {
    const at = x + s.face * (w * 0.62 - (i * w * 1.24) / n);
    const high = s.h * (1.1 - i * 0.2) * Math.min(1, 0.35 + s.t / 12);
    const look = { amp: 1.3, turn: k * 0.9 + i * 2, waves: 3 + (i % 2) };
    bow(g, at + s.face, y, high + 4, 14, s.face, 'base', { ...look, thick: 9 - i });
    bow(g, at, y, high, 14, s.face, tones[i % tones.length], { ...look, thick: 7 - i });
    bow(g, at - s.face, y, high * 0.7, 11, s.face, 'white', { ...look, thick: 2 });
  }
  // And the noise in between: ones and zeros nobody can read.
  g.fillStyle = C.white;
  if (!a.calm) for (let i = 0; i < 6; i++) g.fillRect(Math.round(x + (hash(i + (k >> 1)) - 0.5) * w), Math.round(y + (hash(i * 3 + (k >> 1)) - 0.5) * s.h * 0.8), i % 2 ? 4 : 2, 2);
};

/** Long Distance: all the cable there is, thrown like a fishing line, and back. */
const line = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const left = SHOTS[s.kind].life - s.t;
  const out = s.w * (left < 5 ? Math.max(0.2, left / 5) : 1);
  const at = (u: number) => [x + s.face * out * u, y + Math.sin(u * 9 - (a.calm ? 0 : s.t)) * 7 * Math.sin(u * Math.PI) * (s.t < 7 ? 1 : 0.35) + (left < 5 ? Math.sin(u * Math.PI) * 14 : 0)] as const;
  cable(g, at, out, a, { big: 1.4 });
  const [hx, hy] = at(1);
  stamp(g, handset(1.6, a.f.form), hx + s.face * 6, hy, s.face);
  if (s.t >= 5 && left > 5) for (let i = 0; i < 2; i++) bow(g, hx + s.face * (30 + i * 9 + (a.calm ? 0 : s.t)), hy, 30 - i * 6, 8, s.face, i ? a.glow[0] : 'white', { thick: 4 - i, amp: 1, turn: s.t });
};

/** Party Line: a hump that runs down the cable on the floor, and somebody's ankle at the end of it. */
const party = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const y = ground(a) - 2;
  const from = a.x + a.f.face * 24;
  const long = Math.abs(x - from);
  if (long < 2) return;
  const tone = channels(a)[s.id % channels(a).length];
  const k = a.calm ? 0 : s.t;
  const high = s.kind === 'baud:party' ? 15 : 22;
  const at = (u: number) => {
    const near = Math.exp(-(((1 - u) * long - 14) ** 2) / 130);
    return [from + (x - from) * u, y - near * high - Math.abs(Math.sin(u * long * 0.12 - k * 0.7)) * 3] as const;
  };
  cable(g, at, long, a, { c: a.f.form ? tone : a.glow[0], big: 1.4, run: k * 0.06 });
  // The loop at the end, open, looking for a foot.
  hoop(g, x + s.face * 5, y - 6, 9, 8, 'base', { amp: 0, thick: 5 });
  hoop(g, x + s.face * 5, y - 6, 9, 8, a.f.form ? tone : a.glow[0], { amp: 0, thick: 3 });
  hoop(g, x, y + 1, 18 + (k % 6) * 2, 4, 'white', { amp: 1, turn: k, thick: 1 });
  for (let i = 0; i < 3; i++) hoop(g, x - s.face * (14 + i * 13), y + 1, 12 - i * 3, 3, a.glow[i ? 2 : 0], { amp: 1, turn: k + i, thick: 2 });
};

/** Call Waiting: it lies there and says nothing yet. Its light blinks faster and faster. */
const waiting = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const y = ground(a);
  const spec = SHOTS[s.kind];
  const left = spec.life - s.t;
  const soon = left < 14;
  const hop = !a.calm && soon ? (s.t % 4 < 2 ? 3 : 0) : 0;
  // Its cable still runs back to her for a moment, then slips away.
  if (s.t < 10) cable(g, (u) => [a.x + (x - a.x) * u, y - 3 - Math.sin(u * Math.PI) * (10 - s.t)] as const, Math.abs(x - a.x), a, { from: s.t / 10 });
  for (const r of [0, 1]) {
    const u = ((s.t + r * 10) % 20) / 20;
    hoop(g, x, y - 2, 12 + u * 26, 3 + u * 5, r ? a.glow[2] : a.glow[0], { amp: 1.4, turn: a.calm ? 0 : s.t * 0.4, thick: u < 0.6 ? 2 : 1 });
  }
  stamp(g, handset(1.25, a.f.form), x, y - 8 - hop, s.face);
  if (a.calm || s.t % (soon ? 4 : 12) < (soon ? 2 : 5)) {
    g.fillStyle = C.base;
    g.fillRect(x - 3, y - 25 - hop, 7, 7);
    g.fillStyle = C[soon ? 'red' : 'yellow'];
    g.fillRect(x - 2, y - 24 - hop, 5, 5);
  }
};

/** And then it rings: hoops stand up out of the floor, one over the other. */
const rings = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const y = ground(a);
  const k = a.calm ? 0 : s.t;
  const tones = channels(a);
  const left = SHOTS[s.kind].life - s.t;
  const n = Math.min(6, 2 + (s.t >> 1));
  for (let i = 0; i < n; i++) {
    const r = 20 + i * 3 + (k % 4) * 3;
    const thick = left < 5 ? 2 : 5;
    hoop(g, x, y - i * 15 - k * 0.8, r + 1, r * 0.28 + 1, 'base', { amp: 3, turn: k * 1.4 + i, waves: 9, thick: thick + 2 });
    hoop(g, x, y - i * 15 - k * 0.8, r, r * 0.28, tones[i % tones.length], { amp: 3, turn: k * 1.4 + i, waves: 9, thick });
  }
  stamp(g, handset(1.25, a.f.form), x, y - 20 - k * 4 + k * k * 0.22, k % 6 < 3 ? 1 : -1);
};

/** The tube her tone travels in: rings that run outwards, the near side of each brighter than the far one. */
function tube(p: BeamPen, tones: readonly Shade[], every: number, speed: number): void {
  for (let i = 0, u = (p.t * speed) % every; u < p.n; u += every, i++) {
    const turn = Math.floor((p.t * speed) / every);
    const c = tones[(((i - turn) % tones.length) + tones.length) % tones.length];
    const r = p.edge(u) * 0.96;
    for (let v = -r; v < r; v += 2) {
      const bend = Math.sqrt(Math.max(0, 1 - (v / r) ** 2)) * 5;
      p.box(u + bend, v, 3, 2, c);
      p.box(u - bend, v, 1, 2, p.glow[2]);
    }
  }
}

/** Where it comes out of the receiver: three hoops, and the cup itself lit. */
const mouth = (tones: readonly Shade[]) => (p: BeamPen) => {
  const oval = (u: number, r: number, wide: number, c: Shade) => p.poly(Array.from({ length: 16 }, (_, i) => [u + Math.cos((i / 16) * 6.283) * r * wide, Math.sin((i / 16) * 6.283) * r] as const), c);
  const beat = p.calm ? 0 : p.t % 4;
  for (let i = 2; i >= 0; i--) {
    const r = p.h * (1.15 + i * 0.32) + beat;
    const u = -3 + i * 9;
    oval(u, r + 2, 0.24, 'base');
    oval(u, r, 0.24, tones[i % tones.length]);
    // The far ones are rings: you see through them.
    oval(u + 0.5, r - 3, 0.18, i ? 'base' : 'white');
  }
};
/** What runs ahead of it: three wave fronts. */
const crest = (g: Ctx, x: number, y: number, face: 1 | -1, tones: readonly Shade[]) => (p: BeamPen) => {
  for (let i = 0; i < 3; i++) bow(g, x + face * (p.n + 8 - i * 8), y, p.h * (3.2 - i * 0.7), 11, face, tones[i % tones.length], { thick: 6 - i, amp: 1.5, turn: p.t * 0.8 + i });
};

/** Carrier Tone. The near hum of it bulges as it runs out; in the form four channels wind round each other in the tube. */
const tone = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const tones = channels(a);
  const { form } = a.f;
  drawBeam(g, s, x, y, a, {
    grain: 3,
    shape: (u, t) => 0.86 + 0.14 * Math.sin(u * 0.13 - t * 0.7),
    fill: form ? [0.88, 0, 0] : [0.86, 0, 0],
    colours: [a.glow[0], form ? 'base' : a.glow[2], 'white', 'white'],
    pattern: (p) => {
      tube(p, form ? [a.glow[2]] : [a.glow[0]], form ? 26 : 17, form ? 6 : 4.5);
      // The voice in the middle.
      const lines = form ? 4 : 1;
      for (let i = 0; i < lines; i++) {
        let was = 0;
        for (let u = 0; u < p.n; u += 3) {
          const v = Math.sin(u * (form ? 0.075 : 0.16) - p.t * 0.62 + (i / lines) * 6.283) * p.edge(u) * (form ? 0.6 : 0.5);
          const [lo, hi] = [Math.min(v, was), Math.max(v, was)];
          p.box(u, lo - (form ? 2 : 1.5), 3, hi - lo + (form ? 5 : 3), form ? tones[i] : 'white');
          was = v;
        }
      }
      if (form) p.box(0, -1, p.n, 2, 'white');
    },
    muzzle: mouth(tones), head: crest(g, x, y, s.face, tones),
  });
};

/** Broadband's blow into the floor comes up under him: loops of light, one inside the other, both feet of each in the floor. */
const roots = (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const y = ground(a);
  const spec = SHOTS[s.kind];
  const tones = channels(a);
  const k = a.calm ? 6 : s.t;
  const since = s.t - (spec.delay ?? 0);
  if (since < 0) {
    for (let i = 0; i < 3; i++) hoop(g, x, y, 10 + i * 9 + s.t, 3 + i, tones[i], { amp: 1, turn: k, thick: 2 });
    return;
  }
  const left = spec.life - s.t;
  const up = Math.min(1, (since + 1) / 5) * Math.min(1, left / 5);
  hoop(g, x, y, 40, 7, 'white', { amp: 2, turn: k, thick: 2, part: 'back' });
  for (let i = 0; i < 5; i++) {
    const high = (134 - i * 24) * up;
    const wide = 38 - i * 6;
    // It swings like a skipping rope somebody is turning.
    const at = (u: number) => [x + Math.cos(Math.PI * (1 - u)) * wide * (1 + Math.sin(u * Math.PI) * 0.25) + Math.sin(k * 0.6 + i) * 7 * Math.sin(u * Math.PI), y + 2 - Math.sin(u * Math.PI) ** 0.7 * high] as const;
    cable(g, at, high * 2.2, a, { c: tones[i % 4], run: k * 0.08 + i * 0.2, big: i % 2 ? 1 : 1.8 });
  }
  hoop(g, x, y, 40, 7, a.glow[0], { amp: 2, turn: k, thick: 3, part: 'front' });
};

/** The super's bell: hoops that close round him. He can't put this one on hold. */
const ring = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const k = a.calm ? 6 : s.t;
  const tones = channels(a);
  const shut = Math.min(1, s.t / 6);
  for (let i = 0; i < 4; i++) {
    const r = 76 - shut * 46 + i * 3 + (s.t > 6 ? Math.sin(k * 2.6 + i) * 3 : 0);
    const yy = y + 34 - i * 23;
    hoop(g, x, yy, r, r * 0.27, 'base', { amp: 3, turn: k * 1.3 + i * 2, waves: 11, thick: 6 });
    hoop(g, x, yy, r, r * 0.27, tones[i % tones.length], { amp: 3, turn: k * 1.3 + i * 2, waves: 11, thick: 4 });
  }
};

export const BAUD_SHOTS: Record<string, (g: Ctx, s: Shot, x: number, y: number, a: Around) => void> = {
  'baud:shake': shake, 'baud:shake56': shake, 'baud:line': line, 'baud:party': party, 'baud:trunk': party, 'baud:waiting': waiting, 'baud:rings': rings,
  'baud:tone': tone, 'baud:wide': tone, 'baud:roots': roots, 'baud:ring': ring,
};
