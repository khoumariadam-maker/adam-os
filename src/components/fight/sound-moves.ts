// Everything that moves the air: swings, jumps, dashes, flying, and the ways to vanish.

import { STEP, type MoveId, type MoveSpec } from '@/lib/games/fight';
import type { Kit, Voice } from './sound-kit';
import { off, solo, type Instrument } from './sound-tools';

/**
 * How each attack moves the air: pitch before, at and after the blow, how long, how loud, the weight behind it (0 to 3),
 * and the note it has in its string, so L L L L and L L H are two different little tunes.
 */
type Swing = readonly [before: number, at: number, after: number, d: number, loud: number, weight: number, note: number];
const SWING: Record<MoveId, Swing> = {
  light1: [700, 2300, 1100, 0.1, 0.24, 0, 0],
  light2: [820, 2700, 1200, 0.1, 0.24, 0, 3],
  light3: [600, 2200, 700, 0.14, 0.28, 0, 5],
  light4: [420, 2500, 500, 0.24, 0.36, 2, 12],
  heavy: [240, 1300, 380, 0.26, 0.36, 1, -5],
  heavy2: [300, 1550, 340, 0.24, 0.37, 1, 0],
  heavy3: [200, 1900, 260, 0.32, 0.42, 2, 7],
  smash: [130, 1000, 170, 0.4, 0.5, 3, -12],
  launch: [260, 1000, 2900, 0.24, 0.35, 1, 10],
  mixA: [380, 1700, 2500, 0.22, 0.34, 1, 7],
  mixB: [320, 2100, 420, 0.26, 0.36, 2, 10],
  mixC: [900, 1500, 500, 0.18, 0.32, 1, 3],
  mixD: [180, 1200, 2000, 0.3, 0.38, 2, 5],
  sweep: [340, 900, 260, 0.2, 0.3, 0, -7],
  lunge: [420, 2600, 800, 0.22, 0.34, 1, 2],
  ram: [160, 1150, 300, 0.32, 0.42, 2, -10],
  airLight: [900, 2900, 1400, 0.1, 0.22, 0, 5],
  airLight2: [1050, 3200, 1500, 0.1, 0.22, 0, 7],
  airLight3: [800, 2700, 900, 0.13, 0.26, 0, 10],
  airHeavy: [1700, 950, 280, 0.24, 0.36, 2, 0],
  airMix: [500, 2400, 380, 0.26, 0.38, 2, 12],
  shot: [500, 1100, 700, 0.12, 0.14, 0, 0],
  special: [260, 800, 420, 0.18, 0.18, 0, 0],
  beam: [180, 640, 1200, 0.26, 0.2, 1, 0],
  super: [180, 900, 240, 0.34, 0.36, 2, 0],
  final: [120, 900, 200, 0.4, 0.4, 3, 0],
};
const PAID: readonly MoveId[] = ['shot', 'special', 'beam', 'super', 'final'];

/** One swing; the whoosh is at its loudest when the blow is due, however long this fighter winds up. */
export function swing(k: Kit, x: number, who: Instrument, move: MoveSpec, form = false): Voice {
  const [a, b, c, d, loud, weight, semis] = SWING[move.id];
  const v = k.voice(1, x);
  const due = (move.hits[0]?.from ?? move.spawn?.[0]?.at ?? 6) * STEP;
  const p = off(who.air.p, 0.06);
  const f = who.air.steps ? [a * p, b * p * 0.7, b * p, c * p * 1.5, c * p] : [a * p, b * p, c * p];
  const whoosh = (at: number, share: number) =>
    v.noise({ f, d: d * 1.5, a: d * 0.45, v: loud * 1.5 * share, q: who.air.q, steps: who.air.steps, at: Math.max(0, at - d * 0.45) });
  whoosh(due, 1);
  if (weight) v.tone({ f: [90 * p, 150 * p, 60], d: d * 1.2, a: d * 0.5, v: loud * 0.3 * weight ** 0.5, at: Math.max(0, due - d * 0.5) });
  // Something heavy is lifted first, and you hear what it is made of.
  if (weight > 1 && due > 0.12) who.stuff(v, 0, due, 0.16 + weight * 0.07, 1);
  if (PAID.includes(move.id)) {
    who.click(v, 0, 0.2);
    return v;
  }
  // Changed, he is louder in everything he does.
  who.note(v, semis, Math.max(0, due - 0.02), 0.09 + weight * 0.05, (0.24 + weight * 0.08) * (form ? 1.5 : 1));
  if (form) who.stuff(v, Math.max(0, due - 0.08), 0.16, 0.35, weight % 2 ? 1 : -1);
  // A move with more blows has a rhythm of its own.
  let last = due;
  for (const h of move.hits.slice(1, 5)) {
    const at = h.from * STEP;
    if (at - last < 0.07) continue;
    whoosh(at, 0.8);
    last = at;
  }
  return v;
}

export function dash(k: Kit, x: number, who: Instrument, way: 'dash' | 'backdash' | 'airdash', ghost: boolean) {
  const v = k.voice(2, x);
  const p = (way === 'backdash' ? 0.7 : way === 'airdash' ? 1.25 : 1) * off(1);
  const own = who.air.p ** 0.5;
  v.noise({ f: [700 * p * own, 4800 * p * own, 2400 * p * own], d: 0.2, a: 0.03, v: 0.38, q: 1.4 });
  if (ghost) v.tone({ type: 'triangle', f: [1700 * p, 240, 1300 * p], d: 0.24, a: 0.02, v: 0.18, chop: 38 });
  else v.tone({ type: 'sawtooth', f: [260 * p, 1250 * p], d: 0.13, v: 0.13, lp: 2400 });
  who.stuff(solo(k, 2, x, 1.5), 0, 0.2, 0.45, way === 'backdash' ? -1 : 1);
  who.click(v, 0, 0.12);
}
export function jump(k: Kit, x: number, who: Instrument) {
  const v = k.voice(1, x);
  const p = off(who.air.p ** 0.4);
  v.tone({ type: 'triangle', f: [190 * p, 460 * p], d: 0.15, v: 0.26 });
  v.noise({ f: [600, 1500], d: 0.09, v: 0.16 });
}
export function land(k: Kit, x: number, who: Instrument) {
  const v = k.voice(1, x);
  // The heavy ones shake the floor a little.
  const p = who.air.p ** 0.5;
  v.tone({ f: [off(125) * p, 48], d: 0.13 / p, v: 0.22 / p });
  v.noise({ pass: 'lowpass', f: [900, 240], d: 0.09, v: 0.22 });
}
/** Off the ground on his own power: a push, and his own matter carries him. */
export function lift(k: Kit, x: number, who: Instrument) {
  const v = k.voice(3, x);
  v.tone({ f: [110, 230], d: 0.3, a: 0.02, v: 0.34 });
  v.noise({ f: [300, 2400, 1500], q: 0.9, d: 0.42, a: 0.08, v: 0.46 });
  who.stuff(v, 0.02, 0.36, 0.7, 1);
}

/** Out here, in there. */
export function warp(k: Kit, from: number, to: number) {
  const a = k.voice(4, from);
  a.tone({ type: 'triangle', f: [1900, 170], d: 0.1, v: 0.28 });
  a.noise({ f: [4600, 600], d: 0.1, v: 0.24 });
  const b = k.voice(4, to);
  b.tone({ type: 'triangle', f: [170, 1700], d: 0.13, v: 0.26, at: 0.06 });
  b.noise({ f: [600, 4600], d: 0.12, v: 0.24, at: 0.06 });
}
/** After someone he sent flying: a snap, a streak across the picture, and he is there. */
export function chase(k: Kit, from: number, to: number, who: Instrument) {
  const v = k.voice(6, from);
  v.glide(to, 0.02, 0.16);
  v.noise({ pass: 'highpass', f: 3000, d: 0.03, v: 0.5 });
  v.noise({ f: [900, 6800, 3000], q: 1.6, d: 0.28, a: 0.12, v: 0.7 });
  v.tone({ type: 'sawtooth', f: [220, 1760], d: 0.2, a: 0.1, v: 0.18, lp: 3600 });
  thump(v, 0.17);
  who.note(v, 12, 0.17, 0.2, 0.6);
}
/** Out of a combo: the sound is pulled inside out, a gap, and he stands behind. */
export function escape(k: Kit, from: number, to: number, who: Instrument) {
  const a = k.voice(7, from);
  a.noise({ f: [500, 5600], q: 1.2, d: 0.13, a: 0.125, v: 0.62 });
  a.tone({ type: 'triangle', f: [240, 1500], d: 0.13, a: 0.12, v: 0.3 });
  const b = k.voice(7, to);
  thump(b, 0.2);
  b.tone({ type: 'triangle', f: [1500, 180], d: 0.3, v: 0.26, at: 0.2, chop: 29 });
  who.click(b, 0.2, 0.5);
  who.stuff(b, 0.2, 0.3, 0.7, -1);
}
const thump = (v: Voice, at: number) => v.tone({ f: [210, 58], d: 0.18, v: 0.5, at });
