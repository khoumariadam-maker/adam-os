// A beam that hangs on its owner, drawn the same solid way for everyone: a muzzle that flares, a body whose edge ripples
// outwards, a head, and what happens where it hits. Each fighter hands in his own pattern, shape and colours:
//
//   'adam:burst': (g, s, x, y, a) => drawBeam(g, s, x, y, a, { shape: square, pattern: (p) => p.box(20, 4, 8, 2, 'white') }),
//
// Growing, thinning out at the end, stopping at a body or at the other one's beam, sparks, and the light on the floor come by themselves.

import { SHOTS, type Shot, type World } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import type { Around, Glow } from './fx';
import { C, type Shade } from './palette';
import { shape, type P2 } from './pics';

/** Draws in the beam's own directions: `u` px out from the muzzle, `v` px up from its middle. Works to both sides. */
export interface BeamPen {
  /** How long it is right now, and half its height in the middle of the body. */
  n: number;
  h: number;
  /** Steps, for movement. 0 all the time when `calm`. */
  t: number;
  calm: boolean;
  glow: Glow;
  s: Shot;
  a: Around;
  /** Half its height at `u`: with the ripple, the muzzle and the head. Keep the pattern inside it. */
  edge: (u: number) => number;
  /** A box from (u, v), its lower near corner. Cut off at the muzzle and at the end. */
  box: (u: number, v: number, w: number, h: number, c: Shade) => void;
  /** A line of hard pixels, `thick` px high. Cut off likewise. */
  line: (u0: number, v0: number, u1: number, v1: number, c: Shade, thick?: number) => void;
  /** Any closed shape. Not cut off: for muzzles and heads. */
  poly: (pts: readonly P2[], c: Shade) => void;
}

export interface BeamLook {
  /** From the outside in: the edge, the body, the light in it, the core. Left out: dark, main, bright of his glow, white. */
  colours?: readonly [Shade, Shade, Shade, Shade];
  /** How much of the height each of the last three fills. Left out: 0.84, 0.5, 0.24. 0 leaves one away. */
  fill?: readonly [number, number, number];
  /** The outline: half the height at `u`, as a share (1 = the full `h` of the shot). Left out: a ripple that runs outwards. */
  shape?: (u: number, t: number) => number;
  /** The outline goes in columns of this many px. Left out: 4. */
  grain?: number;
  /** No black line round it, or no body at all (the pattern draws everything). */
  bare?: 'line' | 'body';
  /** Over the body, before muzzle and head. Left out: streaks that rush outwards. */
  pattern?: (p: BeamPen) => void;
  muzzle?: 'flare' | 'ring' | 'box' | 'none' | ((p: BeamPen) => void);
  /** Only seen while it reaches nobody. */
  head?: 'round' | 'point' | 'flat' | 'none' | ((p: BeamPen) => void);
}

const noise = (n: number) => {
  const x = Math.sin(n * 43.7 + 9.2) * 7841.3;
  return x - Math.floor(x);
};
const ripple = (u: number, t: number) => 0.92 + 0.08 * Math.sin(u * 0.16 - t * 0.9) + 0.05 * Math.sin(u * 0.37 - t * 1.7);

/** Where a beam ends: in the air, on the other one, or in the knot of two beams. */
export function beamEnd(w: World, s: Shot): { n: number; on: 'air' | 'body' | 'knot' } {
  if (w.struggle && SHOTS[s.kind].struggle) return { n: Math.max(6, Math.abs(w.struggle.at - s.x)), on: 'knot' };
  const o = w.fighters[1 - s.owner];
  const far = (o.x - s.x) * s.face - 9;
  const high = Math.abs(o.y + 40 - s.y) < s.h / 2 + 42;
  const struck = o.state === 'hurt' || o.state === 'launched' || o.state === 'blockstun' || o.state === 'splat' || o.state === 'broken';
  if (struck && high && far > 4 && far < s.w) return { n: far, on: 'body' };
  return { n: s.w, on: 'air' };
}

/** How wide open it is: a thin line first, then too wide, then right; at the end it thins out. */
function opening(s: Shot, calm: boolean): number {
  const left = SHOTS[s.kind].life - s.t;
  const shut = left < 7 ? Math.max(0.12, left / 7) : 1;
  if (calm) return shut;
  return shut * (s.t < 2 ? 0.2 : s.t < 4 ? 0.7 : s.t < 7 ? 1.3 : s.t < 9 ? 1.12 : 1);
}

export function drawBeam(g: Ctx, s: Shot, x: number, y: number, a: Around, look: BeamLook = {}): void {
  const { n: reach, on } = beamEnd(a.w, s);
  const n = Math.round(reach);
  const t = a.calm ? 0 : a.t;
  const open = opening(s, a.calm);
  // In the struggle the one who is pushing swells, the other one gets thinner.
  const lead = a.w.struggle && on === 'knot' ? a.w.struggle.lead * (s.owner ? -1 : 1) : 0;
  const h = Math.max(1, (s.h / 2) * open * (1 + lead * 0.22));
  const [dark, main, light, core] = look.colours ?? [a.glow[2], a.glow[0], a.glow[1] === 'white' ? 'lavender' : a.glow[1], 'white'];
  const outline = look.shape ?? ripple;
  const grain = look.grain ?? 4;
  const f = s.face;
  const head = on === 'air' ? look.head ?? 'round' : 'none';
  const cap = typeof head !== 'string' || head === 'none' ? 0 : head === 'point' ? h * 2.4 : head === 'flat' ? 6 : h * 1.3;
  const flares = (look.muzzle ?? 'flare') === 'flare';

  const edge = (u: number): number => {
    let r = h * outline(u, t);
    if (flares && u < h * 1.4) r *= 1 + 0.35 * (1 - u / (h * 1.4));
    const left = n - u;
    if (left < cap) {
      const q = Math.max(0, left / cap);
      r *= head === 'point' ? q : head === 'flat' ? 1.22 : Math.sqrt(q * (2 - q)) * (1 + 0.3 * q);
    } else if (head === 'round' && left < cap * 2.6) r *= 1 + 0.3 * (1 - (left - cap) / (cap * 1.6));
    else if (on === 'body' && left < h) r *= 1 + 0.3 * (1 - left / h);
    return r;
  };
  const flat = (u: number, v: number, w: number, tall: number, c: Shade) => {
    const [p, q] = [Math.max(0, Math.round(u)), Math.min(n, Math.round(u + w))];
    const [top, bottom] = [Math.round(v + tall), Math.round(v)];
    if (q <= p || top <= bottom) return;
    g.fillStyle = C[c];
    g.fillRect(f > 0 ? x + p : x - q, y - top, q - p, top - bottom);
  };
  /** One skin of it. Neighbours of the same height are one box, and what is out of the picture isn't drawn. */
  const skin = (share: number, more: number, c: Shade) => {
    if (!share) return;
    const [from, to] = f > 0 ? [-x, a.v.w - x] : [x - a.v.w, x];
    const first = Math.max(0, Math.floor(from / grain) * grain);
    let [start, was] = [first, -1];
    for (let u = first; u <= Math.min(n, to + grain) + grain; u += grain) {
      const r = u >= Math.min(n, to + grain) ? -1 : Math.round(edge(u + grain / 2) * share + more);
      if (r === was) continue;
      if (was > 0) flat(start, -was, u - start, was * 2, c);
      [start, was] = [u, r];
    }
  };
  const pen: BeamPen = {
    n, h, t, calm: a.calm, glow: a.glow, s, a, edge, box: flat,
    line: (u0, v0, u1, v1, c, thick = 1) => {
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0) / Math.max(1, thick))));
      for (let i = 0; i < steps; i++) flat(u0 + ((u1 - u0) * i) / steps, v0 + ((v1 - v0) * i) / steps, Math.max(1, Math.abs(u1 - u0) / steps), Math.max(thick, Math.abs(v1 - v0) / steps), c);
    },
    poly: (pts, c) => shape(g, pts.map(([u, v]) => [x + f * u, y - v] as const), c),
  };

  if (look.bare !== 'body') {
    if (!look.bare) {
      skin(1, 2, 'base');
      if (cap) flat(n - 1, -h * 0.5, 2, h, 'base');
    }
    const fill = look.fill ?? [0.84, 0.5, 0.24];
    skin(1, 0, dark);
    skin(fill[0], 0, main);
    if (look.pattern) look.pattern(pen);
    else streaks(pen, main, light);
    if (open > 0.4) skin(fill[1], 0, light);
    skin(fill[2], 0, core);
  } else look.pattern?.(pen);

  if (typeof look.muzzle === 'function') look.muzzle(pen);
  else if (look.muzzle !== 'none') muzzle(pen, look.muzzle ?? 'flare', dark, main, core);
  if (typeof look.head === 'function' && on === 'air') look.head(pen);
  if (on === 'body') splash(pen, dark, main, core);
}

/** The pattern of a beam that has none of its own. */
function streaks(p: BeamPen, main: Shade, light: Shade): void {
  for (let i = 0; i < 9; i++) {
    const len = 14 + noise(i) * 22;
    const u = ((p.t * (7 + noise(i + 20) * 5) + noise(i + 40) * 300) % (p.n + len)) - len;
    const v = (noise(i + 60) * 1.7 - 0.85) * p.h;
    p.box(u, v, len, 1, i % 3 ? light : main);
  }
}

function muzzle(p: BeamPen, kind: 'flare' | 'ring' | 'box', dark: Shade, main: Shade, core: Shade): void {
  const { h, t } = p;
  if (kind === 'box') {
    const r = h * 1.35;
    p.poly([[-4, r], [6, r], [6, -r], [-4, -r]], dark);
    p.poly([[-3, r - 2], [4, r - 2], [4, 2 - r], [-3, 2 - r]], main);
    p.poly([[-2, r * 0.55], [3, r * 0.55], [3, -r * 0.55], [-2, -r * 0.55]], core);
    return;
  }
  const oval = (r: number, wide: number, c: Shade) => p.poly(Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * 6.283) * r * wide, Math.sin((i / 14) * 6.283) * r] as const), c);
  if (kind === 'flare') {
    // Light thrown back past the hand, changing every other step.
    const k = t >> 1;
    for (let i = 0; i < 6; i++) {
      const turn = 1.75 + (i / 5) * 2.8 + (noise(i + k * 3) - 0.5) * 0.3;
      const len = h * (1.5 + noise(i * 5 + k) * 1.1);
      const side = 0.17;
      p.poly([[Math.cos(turn - side) * h * 0.7, Math.sin(turn - side) * h * 0.7], [Math.cos(turn) * len, Math.sin(turn) * len], [Math.cos(turn + side) * h * 0.7, Math.sin(turn + side) * h * 0.7]], i % 2 ? main : core);
    }
    oval(h * 1.24, 0.8, dark);
    oval(h * 1.06, 0.8, main);
    oval(h * 0.72, 0.85, core);
    return;
  }
  const beat = p.calm ? 0 : (t >> 1) % 3;
  oval(h * 1.5 + beat, 0.34, dark);
  oval(h * 1.32 + beat, 0.32, main);
  oval(h * 0.9, 0.34, core);
}

/** Against a body it bursts: tongues that are thrown back over and under it, round a bright spot. */
function splash(p: BeamPen, dark: Shade, main: Shade, core: Shade): void {
  const { n, h, t } = p;
  const k = p.calm ? 0 : t >> 1;
  const r = h * 1.1;
  for (const [grow, c] of [[1, dark], [0.8, main], [0.5, core]] as const) {
    for (let i = 0; i < 8; i++) {
      const turn = 1.1 + (i / 7) * 4.08;
      const len = r * grow * (1.35 + noise(i * 7 + k) * 1.25);
      const side = 0.26;
      p.poly([[n + Math.cos(turn - side) * r * 0.6 * grow, Math.sin(turn - side) * r * 0.75 * grow], [n + Math.cos(turn) * len, Math.sin(turn) * len], [n + Math.cos(turn + side) * r * 0.6 * grow, Math.sin(turn + side) * r * 0.75 * grow]], c);
    }
    p.poly(Array.from({ length: 12 }, (_, i) => [n + Math.cos((i / 12) * 6.283) * r * 0.72 * grow, Math.sin((i / 12) * 6.283) * r * grow] as const), c);
  }
}
