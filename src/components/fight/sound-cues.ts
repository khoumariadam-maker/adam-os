// Every sound of Fight.exe, as recipes for the desk in sound-kit.ts. Hits are three layers: a thump you feel,
// a crack of noise you notice, and a short ring that says what kind it was.

import type { FighterId, HitKind, MoveId, ShotKind } from '@/lib/games/fight';
import type { Kit, Voice } from './sound-kit';

/** A little off every time, so ten light hits don't sound like a machine. */
const off = (f: number, by = 0.04) => f * (1 + (Math.random() * 2 - 1) * by);
const note = (semis: number, base = 440) => base * 2 ** (semis / 12);

/** The scale a combo climbs. */
const CLIMB = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];

/** Struck metal: partials that don't belong together. */
function metal(v: Voice, base: number, d: number, loud: number, at = 0) {
  [1, 1.83, 2.71].forEach((m, i) => v.tone({ type: 'triangle', f: base * m, d: d / (1 + i * 0.5), v: loud / (1 + i * 0.7), at }));
}

export function hit(k: Kit, x: number, kind: HitKind, combo: number, shot: ShotKind | null, hot: boolean) {
  const v = k.voice(kind === 'light' || kind === 'shot' ? 4 : 6, x);
  const p = off(1);
  switch (kind) {
    case 'light':
      v.tone({ f: [210 * p, 62], d: 0.13, v: 0.5 });
      v.noise({ f: [3000 * p, 1100], d: 0.07, v: 0.5 });
      v.tone({ type: 'triangle', f: [640 * p, 520 * p], d: 0.07, v: 0.14 });
      break;
    case 'heavy':
      v.tone({ f: [165 * p, 38], d: 0.32, v: 0.75 });
      v.noise({ f: [2100 * p, 260], d: 0.22, v: 0.62, q: 0.6 });
      v.noise({ pass: 'highpass', f: 4200, d: 0.045, v: 0.24 });
      v.tone({ type: 'square', f: [330 * p, 88], d: 0.16, v: 0.13, lp: 1500 });
      break;
    case 'launch':
      v.tone({ f: [150 * p, 46], d: 0.2, v: 0.62 });
      v.noise({ f: [1300, 4600 * p], d: 0.2, v: 0.5, q: 0.7 });
      v.tone({ type: 'square', f: [170 * p, 860 * p], d: 0.24, v: 0.13, lp: 2600 });
      break;
    case 'spike':
      v.tone({ type: 'square', f: [980 * p, 90], d: 0.17, v: 0.14, lp: 2600 });
      v.tone({ f: [190 * p, 34], d: 0.34, v: 0.75 });
      v.noise({ f: [3600, 320], d: 0.2, v: 0.56, q: 0.7 });
      break;
    case 'shot':
      v.tone({ f: [240 * p, 70], d: 0.14, v: 0.45 });
      v.noise({ f: [1700 * p, 800], d: 0.1, v: 0.4 });
      if (shot === 'solder') v.noise({ pass: 'highpass', f: [3200, 7000], d: 0.24, v: 0.2 }); // it sizzles
      if (shot === 'packet') v.tone({ type: 'triangle', f: [520, 190, 260], d: 0.2, v: 0.2 }); // it sticks
      if (shot === 'ring') metal(v, 196 * p, 0.4, 0.22);
      if (shot === 'pointer') v.tone({ type: 'square', f: [1500 * p, 700], d: 0.07, v: 0.12, lp: 4000 });
      break;
    case 'super':
      v.tone({ f: [140 * p, 30], d: 0.4, v: 0.72 });
      v.noise({ f: [2600 * p, 200], d: 0.3, v: 0.58, q: 0.5 });
      v.tone({ type: 'sawtooth', f: [420 * p, 70], d: 0.22, v: 0.14, lp: 2200, chop: 46 });
      break;
  }
  if (hot) v.tone({ type: 'sawtooth', f: [2200 * p, 900], d: 0.1, v: 0.09, lp: 5200, chop: 90 });
  if (combo > 1) {
    const f = note(CLIMB[Math.min(combo - 2, CLIMB.length - 1)], 392);
    v.tone({ type: 'pulse', f, d: 0.17, v: 0.13, at: 0.015, lp: 4200 });
  }
}

/** How each attack moves the air: from low to high and back, how long, how loud. */
const SWING: Record<MoveId, [number, number, number, number, number]> = {
  light1: [700, 2300, 1100, 0.1, 0.24],
  light2: [820, 2700, 1200, 0.1, 0.24],
  light3: [600, 2200, 700, 0.14, 0.28],
  heavy: [240, 1300, 380, 0.26, 0.36],
  launch: [260, 1000, 2600, 0.22, 0.34],
  lunge: [420, 2600, 800, 0.2, 0.34],
  airLight: [900, 2900, 1400, 0.1, 0.22],
  airHeavy: [1500, 900, 300, 0.24, 0.34],
  shot: [500, 1100, 700, 0.12, 0.16],
  super: [180, 900, 240, 0.34, 0.36],
};
export function swing(k: Kit, x: number, move: MoveId) {
  const [a, b, c, d, loud] = SWING[move];
  const p = off(1, 0.08);
  const v = k.voice(1, x);
  v.noise({ f: [a * p, b * p, c * p], d: d * 1.5, a: d * 0.45, v: loud * 1.5, q: 1.3 });
  if (d > 0.18) v.tone({ f: [90 * p, 150 * p, 60], d, a: d * 0.4, v: loud * 0.3 });
}

export function block(k: Kit, x: number, kind: HitKind) {
  const big = kind !== 'light' && kind !== 'shot';
  const v = k.voice(3, x);
  const p = off(1);
  metal(v, (big ? 205 : 290) * p, big ? 0.2 : 0.13, big ? 0.25 : 0.23);
  v.noise({ pass: 'lowpass', f: [1500, 500], d: big ? 0.13 : 0.08, v: big ? 0.36 : 0.3 });
  if (big) v.tone({ f: [120, 52], d: 0.18, v: 0.27 });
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
  v.tone({ f: [180, 30], d: 0.45, v: 0.72 });
  v.noise({ pass: 'highpass', f: [1400, 5200], d: 0.4, v: 0.42 });
  // The guard falls to pieces.
  [1480, 1130, 1290, 820, 610].forEach((f, i) => metal(v, off(f, 0.06), 0.16, 0.13, 0.03 + i * 0.055));
  v.tone({ type: 'square', f: [520, 70], d: 0.4, v: 0.12, lp: 1800 });
}

export function dash(k: Kit, x: number, way: 'dash' | 'backdash' | 'airdash', ghost: boolean) {
  const v = k.voice(2, x);
  const p = (way === 'backdash' ? 0.7 : way === 'airdash' ? 1.25 : 1) * off(1);
  v.noise({ f: [700 * p, 4800 * p, 2400 * p], d: 0.2, a: 0.03, v: 0.38, q: 1.4 });
  if (ghost) v.tone({ type: 'triangle', f: [1700 * p, 240, 1300 * p], d: 0.24, a: 0.02, v: 0.18, chop: 38 });
  else v.tone({ type: 'sawtooth', f: [260 * p, 1250 * p], d: 0.13, v: 0.13, lp: 2400 });
}

export function jump(k: Kit, x: number) {
  const v = k.voice(1, x);
  v.tone({ type: 'triangle', f: [off(190), 460], d: 0.15, v: 0.26 });
  v.noise({ f: [600, 1500], d: 0.09, v: 0.16 });
}
export function land(k: Kit, x: number) {
  const v = k.voice(1, x);
  v.tone({ f: [off(125), 48], d: 0.13, v: 0.22 });
  v.noise({ pass: 'lowpass', f: [900, 240], d: 0.09, v: 0.22 });
}
/** Someone hits the floor with his back. */
export function bounce(k: Kit, x: number) {
  const v = k.voice(4, x);
  v.tone({ f: [off(130), 34], d: 0.36, v: 0.42 });
  v.noise({ pass: 'lowpass', f: [1700, 160], d: 0.26, v: 0.56 });
  v.tone({ type: 'triangle', f: [off(240), 180], d: 0.12, v: 0.13, at: 0.05 });
}

export function full(k: Kit, x: number) {
  const v = k.voice(5, x);
  v.tone({ type: 'pulse', f: note(3), d: 0.14, v: 0.17, lp: 4200 });
  v.tone({ type: 'pulse', f: note(10), d: 0.4, v: 0.19, at: 0.08, lp: [6000, 1800] });
  v.tone({ f: note(22), d: 0.45, v: 0.1, at: 0.08 });
}
export function empty(k: Kit, x: number) {
  const v = k.voice(3, x);
  [0, 0.08].forEach((at) => v.tone({ type: 'square', f: [150, 118], d: 0.075, v: 0.26, at, lp: 900 }));
}

/** The rise before the burst: it climbs for as long as the picture stands still. */
export function overclockRise(k: Kit, x: number, time: number) {
  const v = k.voice(9, x * 0.4);
  v.tone({ type: 'sawtooth', f: [55, 160, 880], d: time, a: time * 0.93, v: 0.3, lp: [300, 1200, 6000], chop: 24 });
  v.tone({ type: 'pulse', f: [110, 320, 1760], d: time, a: time * 0.93, v: 0.12 });
  v.noise({ f: [240, 900, 6500], d: time, a: time * 0.93, v: 0.42 });
  // A clock that gets faster and faster.
  for (let i = 0, at = 0, gap = time * 0.2; i < 9; i++, at += gap, gap *= 0.82) v.tone({ type: 'square', f: 1500 + i * 130, d: 0.03, v: 0.13, at });
}
/** The biggest sound of the game. */
export function overclockBurst(k: Kit, x: number) {
  const v = k.voice(10, x * 0.3);
  v.tone({ f: [170, 58, 34], d: 1.5, v: 0.95 });
  v.tone({ type: 'triangle', f: [310, 52], d: 0.5, v: 0.4 });
  v.noise({ pass: 'lowpass', f: [9000, 1400, 260], d: 1.3, v: 0.72, q: 0.4 });
  v.tone({ type: 'sawtooth', f: [1400, 220, 110], d: 0.95, v: 0.22, lp: [5200, 700], chop: 57 });
  v.noise({ pass: 'highpass', f: [2600, 6500], d: 1.1, a: 0.06, v: 0.15 });
  // Open fifths, wide and bright.
  [0, 7, 12, 19].forEach((s, i) => v.tone({ type: 'pulse', f: note(s, 146.8), d: 1.2 - i * 0.12, v: 0.12, lp: [5200, 900] }));
  for (let i = 0; i < 6; i++) v.tone({ type: 'square', f: i % 2 ? 1500 : 2000, d: 0.035, v: 0.1, at: 0.28 + i * 0.13 });
}
export function cooldown(k: Kit, x: number) {
  const v = k.voice(5, x);
  v.tone({ type: 'sawtooth', f: [700, 90], d: 0.5, v: 0.22, lp: [2600, 300] });
  v.noise({ f: [3000, 500], d: 0.4, v: 0.18 });
  v.tone({ type: 'square', f: 240, d: 0.04, v: 0.16, at: 0.42, lp: 1200 });
}

export function shoot(k: Kit, x: number, kind: ShotKind) {
  const p = off(1);
  const v = k.voice(kind === 'slice' ? 3 : kind === 'beam' || kind === 'eruption' ? 7 : 5, x);
  switch (kind) {
    case 'solder': // a hot drop leaves the iron
      v.tone({ type: 'triangle', f: [1150 * p, 300, 420], d: 0.2, v: 0.36 });
      v.noise({ pass: 'highpass', f: [6500, 2600], d: 0.26, v: 0.26 });
      break;
    case 'packet': // two bytes and a pop
      v.tone({ type: 'pulse', f: 740 * p, d: 0.06, v: 0.24 });
      v.tone({ type: 'pulse', f: 1108 * p, d: 0.08, v: 0.24, at: 0.045 });
      v.tone({ f: [330 * p, 130], d: 0.12, v: 0.4 });
      break;
    case 'ring': // a slow bell under water
      v.tone({ f: 147 * p, d: 0.75, a: 0.03, v: 0.24 });
      v.tone({ type: 'triangle', f: [294 * p, 276 * p], d: 0.6, a: 0.03, v: 0.26, chop: 9 });
      v.noise({ pass: 'lowpass', f: [300, 1200, 300], d: 0.4, a: 0.05, v: 0.3 });
      break;
    case 'pointer': // click, then something gets away
      v.noise({ f: 3400, d: 0.022, v: 0.4 });
      v.noise({ f: 2600, d: 0.022, v: 0.3, at: 0.07 });
      v.tone({ type: 'triangle', f: [820 * p, 1500 * p, 980 * p], d: 0.3, a: 0.05, v: 0.3, at: 0.05 });
      break;
    case 'eruption': // current comes out of the floor
      v.noise({ pass: 'lowpass', f: [400, 5200, 500], d: 0.75, a: 0.05, v: 0.55 });
      v.tone({ type: 'sawtooth', f: [64, 210, 80], d: 0.75, a: 0.04, v: 0.36, lp: 2600, chop: 33 });
      v.noise({ pass: 'highpass', f: 5200, d: 0.5, v: 0.17 });
      break;
    case 'thread': // a cord pulled tight
      v.tone({ type: 'sawtooth', f: [310 * p, 930 * p], d: 0.26, v: 0.24, lp: 3200 });
      v.tone({ type: 'triangle', f: 1240 * p, d: 0.3, v: 0.2, at: 0.05, chop: 27 });
      v.noise({ f: [1600, 5200], d: 0.16, v: 0.34 });
      break;
    case 'beam': // the whole supply rail at once
      v.tone({ type: 'sawtooth', f: [74, 98, 92], d: 1.5, a: 0.05, v: 0.42, lp: [500, 2600, 900], chop: 30 });
      v.tone({ type: 'square', f: [147, 196, 185], d: 1.4, a: 0.05, v: 0.2, lp: 1800 });
      v.noise({ f: [600, 2400, 900], d: 1.4, a: 0.05, v: 0.44, q: 0.5 });
      v.tone({ f: [98, 40], d: 1, v: 0.3 });
      break;
    case 'slice': // paper-thin
      v.noise({ f: [off(2600, 0.3), off(6400, 0.2)], d: 0.11, a: 0.02, v: 0.36, q: 2.2 });
      v.tone({ type: 'triangle', f: [off(2100, 0.2), 900], d: 0.09, v: 0.13 });
      break;
  }
}

export function clash(k: Kit, x: number) {
  const v = k.voice(6, x);
  metal(v, off(560), 0.4, 0.28);
  metal(v, off(596), 0.36, 0.2);
  v.noise({ f: [4200, 700], d: 0.18, v: 0.5 });
  v.tone({ f: [220, 60], d: 0.18, v: 0.45 });
}
export function fizzle(k: Kit, x: number) {
  const v = k.voice(0, x);
  v.noise({ f: [3800, 700], d: 0.2, v: 0.2 });
  v.tone({ type: 'triangle', f: [600, 180], d: 0.12, v: 0.09 });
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

/** Supers: air is sucked in for as long as the flash lasts, over a chord of the fighter's own. */
const BODY: Record<FighterId, number[]> = { adam: [0, 7, 14], spider: [12, 17, 22], watchdog: [-12, -5, 1], null: [0, 6, 13] };
export function superFlash(k: Kit, x: number, id: FighterId, time: number) {
  const v = k.voice(9, x * 0.4);
  v.noise({ f: [5200, 1800], d: 0.12, v: 0.4 });
  v.noise({ f: [260, 1100, 7200], d: time, a: time * 0.95, v: 0.46, q: 1.2 });
  v.tone({ f: [420, 110, 70], d: time, a: time * 0.9, v: 0.17 });
  BODY[id].forEach((s) => v.tone({ type: 'pulse', f: note(s, 220), d: time, v: 0.15, lp: [5200, 1200] }));
  if (id === 'watchdog') [0, 0.2, 0.4].forEach((at) => v.tone({ type: 'square', f: 988, d: 0.07, v: 0.16, at })); // 3, 2, 1
  if (id === 'null') v.tone({ type: 'sawtooth', f: [233, 247, 220], d: time, v: 0.16, lp: 2400, chop: 17 });
}
export function superGo(k: Kit, x: number, id: FighterId) {
  const v = k.voice(8, x * 0.5);
  v.tone({ f: [170, 36], d: 0.6, v: 0.62 });
  v.noise({ pass: 'lowpass', f: [7000, 400], d: 0.45, v: 0.55 });
  switch (id) {
    case 'adam': v.tone({ type: 'sawtooth', f: [1100, 110], d: 0.5, v: 0.24, lp: 4200, chop: 60 }); break;
    case 'spider': v.tone({ type: 'triangle', f: [700, 2100], d: 0.22, v: 0.3 }); v.tone({ type: 'pulse', f: [350, 1050], d: 0.22, v: 0.13 }); break;
    case 'watchdog': metal(v, 131, 0.7, 0.36); v.tone({ type: 'square', f: 62, d: 0.5, v: 0.24, lp: 900 }); break;
    case 'null': [0, 0.05, 0.1, 0.15].forEach((at, i) => v.tone({ type: 'square', f: [1400, 233, 932, 117][i], d: 0.06, v: 0.17, at, lp: 3600 })); break;
  }
}

/** The last hit: a boom that goes on, and a machine that loses its power. */
export function ko(k: Kit, x: number) {
  const v = k.voice(10, x * 0.4);
  v.tone({ f: [140, 52, 32], d: 2.4, v: 0.95 });
  v.noise({ pass: 'lowpass', f: [6500, 700, 120], d: 2.1, v: 0.7, q: 0.4 });
  v.noise({ f: 3200, d: 0.09, v: 0.5 });
  v.tone({ type: 'sawtooth', f: [330, 120, 32], d: 1.7, v: 0.24, at: 0.12, lp: [2400, 260] });
  metal(v, 164, 1.3, 0.16, 0.02);
}

/** `last` is the round that decides, or sudden death: lower and darker. */
export function round(k: Kit, last: boolean) {
  const v = k.voice(8);
  const base = last ? 146.8 : 220;
  [0, 0.16, 0.32].forEach((at, i) => v.tone({ type: 'pulse', f: note([0, 0, last ? 1 : 7][i], base), d: i === 2 ? 0.55 : 0.12, v: 0.22, at, lp: 3600 }));
  v.tone({ f: [110, 55], d: 0.5, v: 0.45, at: 0.32 });
  v.noise({ f: [500, 3200], d: 0.34, a: 0.3, v: 0.22 });
}
export function fight(k: Kit) {
  const v = k.voice(8);
  v.tone({ f: [180, 42], d: 0.45, v: 0.55 });
  v.noise({ f: [4200, 500], d: 0.32, v: 0.5, q: 0.5 });
  [0, 7, 12, 17].forEach((s) => v.tone({ type: 'pulse', f: note(s, 293.7), d: 0.5, v: 0.12, lp: [6000, 1400] }));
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
export function roundWon(k: Kit, draw: boolean) {
  const v = k.voice(7);
  (draw ? [0, 0] : [0, 5, 12]).forEach((s, i) => v.tone({ type: 'pulse', f: note(s, 293.7), d: 0.24, v: 0.2, at: i * 0.1, lp: 3600 }));
}

export type UiCue = 'move' | 'pick' | 'back' | 'start' | 'won' | 'lost';
export function ui(k: Kit, cue: UiCue) {
  const v = k.voice(8);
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
    case 'won':
      seq([0, 3, 7, 5, 10, 14, 12], 0.12, 0.2, 293.7, 0.2);
      [0, 7].forEach((s) => v.tone({ type: 'triangle', f: note(s, 146.8), d: 1.1, v: 0.16, at: 0.72 }));
      break;
    case 'lost':
      seq([12, 8, 6, 1, 0], 0.17, 0.26, 220, 0.2);
      v.tone({ type: 'triangle', f: [110, 55], d: 1.2, v: 0.26, at: 0.68 });
      break;
  }
}

// ------------------------------------------------------------------ sounds that last

export interface Hum { voice: Voice; set: (level: number) => void }

/** Charging: `level` is how full the meter is (0 to 1), and the hum climbs with it. */
export function chargeHum(k: Kit, x: number): Hum {
  const voice = k.voice(Infinity, x);
  const a = voice.tone({ type: 'sawtooth', f: 70, d: Infinity, a: 0.12, v: 0.13, lp: 400, chop: 14 })!;
  const b = voice.tone({ type: 'pulse', f: 141, d: Infinity, a: 0.2, v: 0.08, lp: 900 })!;
  voice.noise({ f: 2400, d: Infinity, a: 0.3, v: 0.05, q: 2 });
  return {
    voice,
    set(level) {
      const t = k.ctx.currentTime;
      const f = 70 * 2 ** (level * 1.6);
      a.osc.frequency.setTargetAtTime(f, t, 0.06);
      b.osc.frequency.setTargetAtTime(f * 2.01, t, 0.06);
      a.filter!.frequency.setTargetAtTime(400 + level * 2200, t, 0.06);
      b.filter!.frequency.setTargetAtTime(900 + level * 3000, t, 0.06);
    },
  };
}
/** Overclock while it lasts: mains hum with a clock in it. `level` is what is left of it. */
export function overHum(k: Kit, x: number): Hum {
  const voice = k.voice(Infinity, x);
  const a = voice.tone({ type: 'sawtooth', f: 110, d: Infinity, a: 0.4, v: 0.05, lp: 900, chop: 10 })!;
  voice.tone({ type: 'triangle', f: 220.8, d: Infinity, a: 0.4, v: 0.03 });
  return { voice, set(level) { a.filter!.frequency.setTargetAtTime(300 + level * 900, k.ctx.currentTime, 0.1); } };
}
