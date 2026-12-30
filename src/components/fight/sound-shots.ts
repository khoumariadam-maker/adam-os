// What leaves a fighter. His shot, his special and his beam are written out on his instrument; everything else (supers,
// eruptions, things that burst later) is built from what it is (`sort`) and whose it is, so a new one always has a sound.

import type { MoveId, ShotKind, ShotSort, ShotSpec } from '@/lib/games/fight';
import type { Kit, Voice } from './sound-kit';
import { OWN } from './sound-own';
import { off, solo, thump, type Instrument } from './sound-tools';

const RANK: Record<ShotSort, number> = { bolt: 5, wave: 6, beam: 7, trap: 5, blade: 4, rain: 3 };

export interface Leave { kind: ShotKind; sort: ShotSort; move: MoveId | null; n: number; big: boolean; form: boolean; /** Only a mark for now: it goes off later. */ waits: boolean }
/** `move`: the one it came out of, if it did; `n`: how many of the same came out before; `big`: a super's; `form`: he is changed. */
export function shoot(k: Kit, x: number, who: Instrument, { kind, sort, move, n, big, form, waits }: Leave) {
  const v = k.voice(big ? Math.max(6, RANK[sort]) : RANK[sort], x);
  if (form && !big && !n) {
    // The same thing with more behind it: his matter, a deeper push, and the last note of his tune on top.
    const more = solo(k, RANK[sort], x, 1.4);
    who.stuff(more, 0, 0.36, 0.8, 1);
    who.note(more, who.call[who.call.length - 1] + 12, 0.02, 0.24, 0.5);
    thump(more, 150, 48, 0.24, 0.3);
  }
  if (move === 'shot') return who.shot(v, n);
  if (move === 'special') return who.special(v, n);
  if (move === 'beam') return who.ray(v);
  const own = OWN[kind];
  if (own) return own(v, n);
  if (waits) {
    who.click(v, 0, 0.36);
    who.note(v, who.call[n % who.call.length], 0.01, 0.16, 0.3);
    return;
  }
  leave(v, who, sort, n, big);
}

/** Does it lie there first and go off at one moment, whether someone stands in it or not? */
export const pending = (s?: ShotSpec) => !!s && !s.attached && (s.delay ?? 0) >= 14 && s.life > s.delay! && s.life - s.delay! < 40;
/** And that moment. `n`: any number that goes up, so three in a row are three notes. */
export function due(k: Kit, x: number, who: Instrument, spec: ShotSpec, n: number) {
  const big = spec.hit.damage >= 70;
  const v = k.voice(big ? 6 : 5, x);
  const p = off(1);
  if (spec.sort === 'blade' || !big) {
    v.noise({ f: [6800 * p, 1500], q: 1.3, d: 0.16, v: 0.5 });
    who.stuff(v, 0, 0.18, 1, -1);
  }
  if (big) {
    thump(v, 170 * p, 40, 0.34, 0.6);
    v.noise({ pass: 'lowpass', f: [5200, 500], d: 0.3, v: 0.5 });
    who.stuff(solo(k, 6, x, 1.6), 0, 0.34, 1, 1);
  }
  who.note(v, who.call[n % who.call.length], 0, 0.3, 0.7);
}

function leave(v: Voice, who: Instrument, sort: ShotSort, n: number, big: boolean) {
  const loud = big ? 1.2 : 1;
  const p = off(1);
  switch (sort) {
    case 'bolt':
      v.tone({ type: 'triangle', f: [900 * p, 260], d: 0.16, v: 0.3 * loud });
      who.stuff(v, 0, 0.24, 0.9 * loud, -1);
      who.note(v, who.call[n % who.call.length] + 12, 0, 0.18, 0.6 * loud);
      break;
    case 'wave': // it comes out of the floor and rolls away
      v.noise({ pass: 'lowpass', f: [400, 4200, 500], d: 0.7, a: 0.05, v: 0.5 * loud });
      v.tone({ type: 'sawtooth', f: [64 * p, 170, 72], d: 0.7, a: 0.04, v: 0.3 * loud, lp: 1800 });
      who.stuff(v, 0, 0.5, loud, 1);
      break;
    case 'beam':
      thump(v, 150, 42, 0.5, 0.5 * loud);
      v.noise({ f: [600, 3000, 900], d: 0.6, a: 0.04, v: 0.44 * loud, q: 0.5 });
      who.ray(v);
      break;
    case 'trap': // set down, and it waits
      thump(v, 190 * p, 90, 0.12, 0.42 * loud);
      who.click(v, 0.03, 0.4);
      who.note(v, 0, 0.08, 0.4, 0.4 * loud);
      break;
    case 'blade': // paper-thin
      v.noise({ f: [off(2600, 0.3), off(6400, 0.2)], d: 0.11, a: 0.02, v: 0.36 * loud, q: 2.2 });
      v.tone({ type: 'triangle', f: [off(2100, 0.2), 900], d: 0.09, v: 0.13 });
      who.click(v, 0.02, 0.2);
      break;
    case 'rain': // one drop of many
      v.tone({ type: 'triangle', f: [off(1500, 0.15), 420], d: 0.12, v: 0.2 });
      v.noise({ f: [3600, 1500], q: 1.8, d: 0.12, a: 0.03, v: 0.24 });
      who.note(v, who.call[n % who.call.length], 0.02, 0.1, 0.36);
      break;
  }
}

/** Two shots meet and are gone. */
export function clash(k: Kit, x: number) {
  const v = k.voice(6, x);
  for (const [f, d, loud] of [[560, 0.4, 0.28], [596, 0.36, 0.2]]) v.tone({ type: 'triangle', f: off(f), d, v: loud, fm: [1.83, 0.8] });
  v.noise({ f: [4200, 700], d: 0.18, v: 0.5 });
  thump(v, 220, 60, 0.18, 0.45);
}
/** One that comes back to the hand that threw it. */
export function caughtAgain(k: Kit, x: number, who: Instrument) {
  const v = k.voice(3, x);
  v.noise({ f: 1500, q: 1.4, d: 0.03, v: 0.5 });
  v.tone({ f: [240, 150], d: 0.08, v: 0.3 });
  who.click(v, 0.01, 0.4);
}
/** One that ran out: the last of what it was made of. */
export function fizzle(k: Kit, x: number, who: Instrument) {
  const v = k.voice(0, x);
  v.noise({ f: [3800, 700], d: 0.2, v: 0.16 });
  who.stuff(v, 0, 0.16, 0.24, -1);
}
