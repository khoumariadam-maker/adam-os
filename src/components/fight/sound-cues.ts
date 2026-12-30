// The announcer without words: rounds, the clock, the menus, and the end of a match.

import { call } from './sound-big';
import type { Kit } from './sound-kit';
import type { Instrument } from './sound-tools';

const note = (semis: number, base = 440) => base * 2 ** (semis / 12);

/** `last` is the round that decides, or sudden death: lower and darker. */
export function round(k: Kit, last: boolean) {
  const v = k.voice(8);
  const base = (last ? 146.8 : 220) * k.key;
  [0, 0.16, 0.32].forEach((at, i) => v.tone({ type: 'pulse', f: note([0, 0, last ? 1 : 7][i], base), d: i === 2 ? 0.55 : 0.12, v: 0.22, at, lp: 3600 }));
  v.tone({ f: [110, 55], d: 0.5, v: 0.45, at: 0.32 });
  v.noise({ f: [500, 3200], d: 0.34, a: 0.3, v: 0.22 });
}
export function fight(k: Kit) {
  const v = k.voice(8);
  v.tone({ f: [180, 42], d: 0.45, v: 0.55 });
  v.noise({ f: [4200, 500], d: 0.32, v: 0.5, q: 0.5 });
  [0, 7, 12, 17].forEach((s) => v.tone({ type: 'pulse', f: note(s, 293.7 * k.key), d: 0.5, v: 0.12, lp: [6000, 1400] }));
}
export function timeup(k: Kit) {
  const v = k.voice(9);
  [0, 0.22, 0.44].forEach((at, i) => {
    v.tone({ type: 'square', f: 392, d: i === 2 ? 0.7 : 0.2, v: 0.17, at, lp: 2200 });
    v.tone({ type: 'square', f: 370, d: i === 2 ? 0.7 : 0.2, v: 0.17, at, lp: 2200 });
  });
}
/** The last ten seconds; the last three are higher and double. */
export function tick(k: Kit, left: number) {
  const v = k.voice(6);
  const f = left <= 3 ? 1568 : 1047;
  v.tone({ type: 'square', f, d: 0.06, v: 0.15 });
  if (left <= 3) v.tone({ type: 'square', f, d: 0.06, v: 0.13, at: 0.11 });
}

export type UiCue = 'move' | 'pick' | 'back' | 'start' | 'won' | 'lost';
/** `who`: whoever just won the match; his own tune comes after the fanfare. */
export function ui(k: Kit, cue: UiCue, who: Instrument | null = null) {
  const v = k.voice(8);
  v.stays = true;
  const seq = (steps: number[], gap: number, d: number, base: number, loud: number) =>
    steps.forEach((s, i) => v.tone({ type: 'pulse', f: note(s, base), d: i === steps.length - 1 ? d * 3 : d, v: loud, at: i * gap, lp: 4600 }));
  switch (cue) {
    case 'move': v.tone({ type: 'square', f: 660, d: 0.045, v: 0.13, lp: 3000 }); break;
    case 'pick': seq([0, 7], 0.05, 0.08, 587, 0.17); break;
    case 'back': seq([5, 0], 0.05, 0.07, 392, 0.17); break;
    case 'start':
      v.noise({ f: [300, 5200], d: 0.3, a: 0.26, v: 0.32 });
      v.tone({ f: [160, 40], d: 0.5, v: 0.36, at: 0.28 });
      seq([0, 7, 10, 15], 0.07, 0.12, 293.7, 0.18);
      break;
    case 'won': {
      const base = 293.7 * k.key;
      seq([0, 3, 7, 5, 10, 14, 12], 0.12, 0.2, base, 0.2);
      [0, 7].forEach((s) => v.tone({ type: 'triangle', f: note(s, base / 2), d: 1.1, v: 0.16, at: 0.72 }));
      if (who) call(v, who, 0.8, 1.1);
      break;
    }
    case 'lost':
      seq([12, 8, 6, 1, 0], 0.17, 0.26, 220 * k.key, 0.2);
      v.tone({ type: 'triangle', f: [110 * k.key, 55 * k.key], d: 1.2, v: 0.26, at: 0.68 });
      break;
  }
}
