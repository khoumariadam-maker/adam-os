// Everything that lands. Hits are three layers: a thump you feel, a crack of noise you notice, and a short ring that says
// what kind it was. On top, quietly, the instrument of whoever hit.

import type { HitKind, ShotSort, StageId } from '@/lib/games/fight';
import type { Kit, Voice } from './sound-kit';
import { crumbs, metal, off, solo, thump, tuned, type Instrument } from './sound-tools';

/** The scale a combo climbs. */
const CLIMB = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
const RANK: Record<HitKind, number> = { light: 4, trip: 4, shot: 4, beam: 3, super: 5, heavy: 6, launch: 6, spike: 6, blast: 7 };

export interface Blow { kind: HitKind; damage: number; combo: number; hot: boolean; sort: ShotSort | null }
export function hit(k: Kit, x: number, who: Instrument, b: Blow) {
  const v = k.voice(RANK[b.kind], x);
  // A big fist sounds lower than a small one.
  const p = off(who.boom.low ** 0.45);
  // A blow that does more damage goes deeper and lasts longer.
  const w = Math.max(0.75, Math.min(1.25, 0.7 + b.damage / 200));
  // What is his, a little louder than the rest: you know who hit without looking.
  const own = () => solo(k, RANK[b.kind], x, 1.9);
  switch (b.kind) {
    case 'light':
      thump(v, 210 * p, 62, 0.13, 0.5 * w);
      v.noise({ f: [3000 * p, 1100], d: 0.07, v: 0.5 * w });
      v.tone({ type: 'triangle', f: [640 * p, 520 * p], d: 0.07, v: 0.14 });
      who.click(own(), 0.012, 0.16);
      break;
    case 'heavy':
      thump(v, 165 * p, 38, 0.32 * w, 0.75 * w);
      v.noise({ f: [2100 * p, 260], d: 0.22 / p, v: 0.5 + 0.14 * who.boom.bright, q: 0.6 });
      v.noise({ pass: 'highpass', f: 4200, d: 0.045, v: 0.24 });
      v.tone({ type: 'square', f: [330 * p, 88], d: 0.16, v: 0.18, lp: 1700 });
      who.stuff(own(), 0.01, 0.28, 1.1, -1);
      who.click(own(), 0, 0.3);
      break;
    case 'launch': // everything goes up
      thump(v, 150 * p, 46, 0.2, 0.62 * w);
      v.noise({ f: [1300, 4600 * p], d: 0.24, v: 0.5, q: 0.7 });
      v.tone({ type: 'square', f: [170 * p, 860 * p], d: 0.26, v: 0.14, lp: 2600 });
      who.note(own(), 12, 0.05, 0.18, 0.5);
      break;
    case 'spike': // down, and through the floor
      v.tone({ type: 'square', f: [980 * p, 90], d: 0.17, v: 0.15, lp: 2600 });
      thump(v, 190 * p, 34, 0.36, 0.75 * w);
      v.noise({ f: [3600, 320], d: 0.2, v: 0.56, q: 0.7 });
      who.stuff(own(), 0, 0.2, 0.7, -1);
      break;
    case 'blast': // the biggest one: a crack, a boom, and a body that is already far away
      v.noise({ pass: 'highpass', f: 2600, d: 0.06, v: 0.5 });
      thump(v, 185 * p, 29, 0.55 * w, 0.92);
      v.tone({ type: 'triangle', f: [420 * p, 60], d: 0.2, v: 0.34 });
      v.noise({ pass: 'lowpass', f: [5200, 420], d: 0.3, v: 0.66 });
      v.noise({ f: [2900, 420], q: 1.8, d: 0.6, a: 0.09, v: 0.4, at: 0.05 });
      who.stuff(own(), 0.02, 0.4, 0.9, -1);
      break;
    case 'trip': // a scrape over the floor, and his feet are gone
      v.noise({ f: [420, 1500, 700], q: 1.6, d: 0.17, a: 0.02, v: 0.55 });
      v.tone({ type: 'triangle', f: [330 * p, 120, 170], d: 0.16, v: 0.34 });
      thump(v, 130 * p, 55, 0.14, 0.4 * w);
      break;
    case 'shot': struck(v, who, b.sort ?? 'bolt', p, w); break;
    case 'beam': // it burns; the beam itself is already loud
      thump(v, 130 * p, 60, 0.12, 0.42);
      v.noise({ f: [1500 * p, 600], q: 0.7, d: 0.13, v: 0.42, chop: 55 });
      who.click(v, 0, 0.16);
      break;
    case 'super':
      thump(v, 140 * p, 30, 0.4, 0.72 * w);
      v.noise({ f: [2600 * p, 200], d: 0.3, v: 0.58, q: 0.5 });
      v.tone({ type: 'sawtooth', f: [420 * p, 70], d: 0.22, v: 0.14, lp: 2200, chop: 46 });
      who.note(v, CLIMB[b.combo % 5], 0, 0.14, 0.4);
      break;
  }
  if (b.hot) v.tone({ type: 'sawtooth', f: [2200 * p, 900], d: 0.1, v: 0.09, lp: 5200, chop: 90 });
  if (b.combo > 1) v.tone({ type: 'pulse', f: tuned(v, 17 + CLIMB[Math.min(b.combo - 2, CLIMB.length - 1)]), d: 0.17, v: 0.13, at: 0.015, lp: 4200 });
}

/** What a shot does where it lands, by what it is. */
function struck(v: Voice, who: Instrument, sort: ShotSort, p: number, w: number) {
  switch (sort) {
    case 'bolt':
    case 'beam':
      thump(v, 240 * p, 70, 0.15, 0.5 * w);
      v.noise({ f: [1700 * p, 700], d: 0.11, v: 0.42 });
      who.note(v, 7, 0.01, 0.2, 0.45);
      break;
    case 'wave':
      thump(v, 120 * p, 42, 0.3, 0.6 * w);
      v.noise({ pass: 'lowpass', f: [700, 2400, 300], d: 0.28, a: 0.03, v: 0.5 });
      who.stuff(v, 0, 0.24, 0.6, 1);
      break;
    case 'trap': // it shuts
      v.noise({ f: 2400, q: 2, d: 0.03, v: 0.6 });
      thump(v, 170 * p, 80, 0.2, 0.52 * w, 0.02);
      who.note(v, 0, 0.02, 0.26, 0.5);
      who.stuff(v, 0.03, 0.26, 0.5, -1);
      break;
    case 'blade':
      v.noise({ f: [6400 * p, 1900], q: 1.4, d: 0.13, v: 0.6 });
      v.tone({ type: 'triangle', f: 2100 * p, d: 0.16, v: 0.12, fm: [1.73, 0.4] });
      thump(v, 200 * p, 80, 0.1, 0.42 * w);
      break;
    case 'rain':
      thump(v, 300 * p, 110, 0.08, 0.4 * w);
      v.noise({ f: 2600 * p, q: 1.6, d: 0.05, v: 0.4 });
      who.click(v, 0.01, 0.24);
      break;
  }
}

export function block(k: Kit, x: number, kind: HitKind) {
  const big = kind === 'heavy' || kind === 'launch' || kind === 'spike' || kind === 'blast' || kind === 'super';
  const v = k.voice(3, x);
  const p = off(1);
  metal(v, (big ? 205 : 290) * p, big ? 0.2 : 0.13, big ? 0.25 : 0.23);
  v.noise({ pass: 'lowpass', f: [1500, 500], d: big ? 0.13 : 0.08, v: big ? 0.36 : 0.3 });
  if (big) thump(v, 120, kind === 'blast' ? 40 : 52, kind === 'blast' ? 0.28 : 0.18, 0.3);
}
export function perfect(k: Kit, x: number) {
  const v = k.voice(7, x);
  metal(v, 1180, 0.7, 0.26);
  v.tone({ type: 'pulse', f: [880, 1760], d: 0.12, v: 0.16 });
  v.tone({ f: 2640, d: 0.55, v: 0.13, at: 0.05 });
  v.noise({ pass: 'highpass', f: 5200, d: 0.05, v: 0.26 });
}
export function guardbreak(k: Kit, x: number) {
  const v = k.voice(8, x);
  thump(v, 180, 30, 0.45, 0.72);
  v.noise({ pass: 'highpass', f: [1400, 5200], d: 0.4, v: 0.42 });
  // The guard falls to pieces.
  [1480, 1130, 1290, 820, 610].forEach((f, i) => metal(v, off(f, 0.06), 0.16, 0.13, 0.03 + i * 0.055));
  v.tone({ type: 'square', f: [520, 70], d: 0.4, v: 0.12, lp: 1800 });
}

/** He takes it and walks on: all the weight, none of the crack. */
export function armour(k: Kit, x: number, who: Instrument) {
  const v = k.voice(5, x);
  v.tone({ type: 'triangle', f: [off(132), 118], d: 0.26, v: 0.42, fm: [1.59, 0.9] });
  v.noise({ pass: 'lowpass', f: [700, 240], d: 0.14, v: 0.6 });
  who.click(v, 0.05, 0.24);
}
/** The blow stops in his hand; what follows is his. */
export function caught(k: Kit, x: number, who: Instrument) {
  const v = k.voice(7, x);
  v.noise({ f: 1500, q: 1.4, d: 0.035, v: 0.75 });
  v.tone({ type: 'triangle', f: [260, 240], d: 0.12, v: 0.4 });
  metal(v, 1480, 0.36, 0.14, 0.02);
  // Backwards: it is gathering for the answer.
  v.noise({ f: [600, 3800], d: 0.2, a: 0.185, v: 0.44, at: 0.04 });
  who.note(v, 12, 0.03, 0.24, 0.6);
}

/** Someone hits the floor with his back. `hard`: driven into it, and the floor gives. */
export function bounce(k: Kit, x: number, hard: boolean) {
  const v = k.voice(hard ? 7 : 4, x);
  if (!hard) {
    thump(v, off(130), 34, 0.36, 0.42);
    v.noise({ pass: 'lowpass', f: [1700, 160], d: 0.26, v: 0.56 });
    v.tone({ type: 'triangle', f: [off(240), 180], d: 0.12, v: 0.13, at: 0.05 });
    return;
  }
  thump(v, off(125), 25, 0.75, 0.95);
  v.noise({ pass: 'lowpass', f: [3800, 160], d: 0.5, v: 0.8 });
  v.noise({ f: [2600, 900], q: 0.8, d: 0.06, v: 0.5 });
  v.tone({ type: 'square', f: [96, 41], d: 0.24, v: 0.2, lp: 600 });
  crumbs(v, 7, 1300, 0.6, 0.34, 0.12);
}

/** What the walls are made of: the pieces that come off sound like it. */
const RUBBLE: Record<StageId, { f: number; ring: number; bend: number }> = {
  board: { f: 3000, ring: 1750, bend: 0.4 }, // thin plates of glass fibre
  cloud: { f: 2200, ring: 940, bend: 0.9 }, // racks and their rails
  scrap: { f: 1300, ring: 520, bend: 1.6 }, // rusted iron
  psu: { f: 1800, ring: 1240, bend: 1.1 }, // copper and ceramic
};
/** A body goes into the wall. Twice it cracks; the third time there is no wall any more. */
export function wall(k: Kit, x: number, level: number, stage: StageId) {
  const v = k.voice(level > 2 ? 9 : 7, x);
  const m = RUBBLE[stage];
  const shard = (f: number, d: number, loud: number, at: number) => v.tone({ type: 'triangle', f: off(f, 0.3), d, v: loud, fm: [2.41, m.bend], at });
  if (level < 3) {
    const deep = level === 2;
    thump(v, deep ? 140 : 170, deep ? 31 : 44, deep ? 0.46 : 0.3, deep ? 0.85 : 0.7);
    v.noise({ pass: 'lowpass', f: [2800, 260], d: deep ? 0.34 : 0.2, v: 0.64 });
    // The crack runs: a few snaps, each further off.
    for (let i = 0; i < (deep ? 5 : 3); i++) v.noise({ f: off(m.f, 0.3), q: 2.4, d: 0.028, v: 0.6 - i * 0.08, at: 0.02 + i * 0.038 + i * i * 0.006 });
    crumbs(v, deep ? 5 : 2, m.f * 0.8, deep ? 0.5 : 0.3, 0.26, 0.16);
    if (deep) shard(m.ring, 0.4, 0.2, 0.03);
    return;
  }
  thump(v, 170, 24, 1.1, 0.98);
  v.tone({ type: 'square', f: [130, 38], d: 0.4, v: 0.26, lp: [1400, 200] });
  v.noise({ pass: 'highpass', f: 1800, d: 0.09, v: 0.7 });
  v.noise({ pass: 'lowpass', f: [8000, 900, 180], d: 1, v: 0.86, q: 0.4 });
  // It comes down in pieces, large ones first, and wind blows in through the hole.
  for (let i = 0; i < 6; i++) shard(m.ring * (0.6 + i * 0.22), 0.36, 0.22 - i * 0.02, 0.05 + i * 0.075 + i * i * 0.008);
  crumbs(v, 9, m.f, 1.1, 0.4, 0.2);
  v.noise({ f: [380, 720, 460], q: 1.6, d: 1.7, a: 0.5, v: 0.3, at: 0.25 });
}
