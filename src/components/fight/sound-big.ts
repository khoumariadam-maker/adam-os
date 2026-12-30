// The big moments: supers, finals, the power-up scene, two beams that lock, the end of a round.

import { RULES, STEP } from '@/lib/games/fight';
import type { Kit, Voice } from './sound-kit';
import { crumbs, metal, off, solo, thump, tuned, type Instrument } from './sound-tools';

/** His little tune. */
function call(v: Voice, who: Instrument, loud: number, at = 0, lift = 0) {
  const last = who.call.length - 1;
  who.call.forEach((s, i) => who.note(v, s + lift, at + who.beat[i], i === last ? 0.7 : 0.18, loud));
}

/** Air is sucked in for as long as the picture stands still, over his own chord. The final goes further down first. */
export function flash(k: Kit, x: number, who: Instrument, time: number, big: boolean) {
  const v = k.voice(9, x * 0.4);
  v.noise({ f: [5200, 1800], d: 0.12, v: 0.4 });
  v.noise({ f: [260, 1100, 7200], d: time, a: time * 0.95, v: big ? 0.4 : 0.46, q: 1.2 });
  v.tone({ f: [420, 110, 70], d: time, a: time * 0.9, v: 0.17 });
  if (big) {
    thump(v, 150, 27, time * 0.8, 0.72);
    v.noise({ pass: 'lowpass', f: [6000, 300], d: 0.5, v: 0.5 });
    // Three beats, closer and closer.
    [0.34, 0.6, 0.8].forEach((s, i) => thump(v, 95, 42, 0.16, 0.34 + i * 0.1, time * s));
  }
  who.flash(solo(k, 9, x * 0.4, 1.6), time, big);
}
/** And lets go. */
export function go(k: Kit, x: number, who: Instrument, big: boolean) {
  const v = k.voice(big ? 9 : 8, x * 0.5);
  const { low, bright } = who.boom;
  thump(v, 170 * low, (big ? 27 : 36) * low ** 0.5, (big ? 1.1 : 0.6) / low ** 0.5, big ? 0.85 : 0.62);
  v.noise({ pass: 'lowpass', f: [(big ? 9000 : 7000) * bright, 400], d: (big ? 0.8 : 0.45) * bright ** 0.5, v: big ? 0.55 : 0.42 });
  who.go(solo(k, big ? 9 : 8, x * 0.5, 1.9), big);
}

// ------------------------------------------------------------------ the power-up scene

/** The stages, in steps, as the picture has them (art/boost.ts): the rumble starts, the floor jolts, everything is gathered. */
const RUMBLE = 12;
const JOLTS = [8, 17, 26, 35];
const HUSH = 50;
/** `alone`: nobody else changes at this very moment, so he makes the common part. */
export function rise(k: Kit, x: number, who: Instrument, alone: boolean) {
  const v = k.voice(10, x * 0.4);
  const end = HUSH * STEP - 0.02;
  const from = RUMBLE * STEP;
  if (alone) {
    // The light goes out of the room and something very low starts to turn.
    v.noise({ f: [2600, 300], d: 0.34, v: 0.3 });
    v.tone({ f: [36, 44, 62], d: end, a: end * 0.85, v: 0.36 });
    v.noise({ pass: 'lowpass', f: [110, 240, 420], d: end - from, a: (end - from) * 0.8, v: 0.62, chop: 13, at: from });
    // The floor cracks, stones come loose and rise: first a few, then many.
    JOLTS.forEach((s, i) => {
      v.noise({ f: off(1500 + i * 300, 0.2), q: 2, d: 0.035, v: 0.7 + i * 0.08, at: s * STEP });
      thump(v, 120, 46, 0.14, 0.3 + i * 0.07, s * STEP);
    });
    crumbs(v, 6, 900, end - from - 0.12, 0.34, from + 0.05);
    v.tone({ type: 'triangle', f: [55, 98, 330], d: end - from, a: (end - from) * 0.95, v: 0.2, at: from });
    k.lull(end, RULES.FORM_AT * STEP + 0.03);
  }
  who.gather(solo(k, 10, x * 0.4, 1.9), from, end);
}
/** He comes out of the light, changed. The biggest sound of the game; everything else has just been silent for it. */
export function form(k: Kit, x: number, who: Instrument) {
  k.wakeUp();
  const v = k.voice(11, x * 0.3);
  const { low, bright } = who.boom;
  v.tone({ f: [190 * low, 58 * low, 32 * low ** 0.5], d: 1.4 / low ** 0.5, v: 0.85 });
  v.tone({ type: 'triangle', f: [330 * low, 52 * low], d: 0.5, v: 0.36 });
  v.noise({ pass: 'highpass', f: 2200, d: 0.07, v: 0.6 });
  v.noise({ pass: 'lowpass', f: [9000 * bright, 1400 * bright, 260], d: 0.6 + 0.5 * bright, v: 0.3 + 0.34 * bright, q: 0.4 });
  // The pillar of light.
  v.noise({ f: [3200, 5600], q: 2.4, d: 0.9, a: 0.12, v: 0.2 });
  who.open(solo(k, 11, x * 0.3, 2.2));
}
/** The shock wave, from him to both ends of the stage, and the stones that come down behind it. */
export function wave(k: Kit, x: number) {
  for (const side of [-1, 1]) {
    const v = k.voice(9, x);
    v.glide(side, 0.04, 0.4);
    v.noise({ f: [420, 2300, 300], q: 0.8, d: 0.8, a: 0.2, v: 0.5, at: 0.03 });
    crumbs(v, 4, 1100, 0.7, 0.36, 0.28);
  }
}
/** The scene is over and time goes on: whoever stood too near is swept off his feet. */
export function sweep(k: Kit, x: number) {
  const v = k.voice(5, x);
  v.tone({ f: [120, 44], d: 0.3, v: 0.4 });
  v.noise({ f: [500, 1500, 320], q: 0.8, d: 0.4, a: 0.05, v: 0.34 });
}
/** One tick of a form that runs out: `left` counts down to 1. Faint, but his. */
export function lastSeconds(k: Kit, x: number, who: Instrument, left: number) {
  const v = k.voice(5, x);
  who.click(v, 0, left < 3 ? 0.26 : 0.2);
  v.tone({ type: 'triangle', f: tuned(v, left % 2 ? 19 : 24), d: 0.05, v: left < 3 ? 0.13 : 0.1 });
}
export function cooldown(k: Kit, x: number, who: Instrument) {
  const v = k.voice(6, x);
  v.tone({ type: 'sawtooth', f: [700, 90], d: 0.5, v: 0.2, lp: [2600, 300] });
  v.noise({ f: [3000, 500], d: 0.4, v: 0.18 });
  who.stuff(v, 0, 0.5, 0.8, -1);
  who.click(v, 0.44, 0.4);
}

export function full(k: Kit, x: number, who: Instrument) {
  const v = k.voice(5, x);
  v.tone({ type: 'pulse', f: tuned(v, 22), d: 0.14, v: 0.17, lp: 4200 });
  v.tone({ type: 'pulse', f: tuned(v, 29), d: 0.4, v: 0.19, at: 0.08, lp: [6000, 1800] });
  who.note(v, who.call[who.call.length - 1] + 12, 0.08, 0.4, 0.5);
}
export function empty(k: Kit, x: number) {
  const v = k.voice(3, x);
  [0, 0.08].forEach((at) => v.tone({ type: 'square', f: [150, 118], d: 0.075, v: 0.26, at, lp: 900 }));
}

// ------------------------------------------------------------------ two beams that lock

export function lock(k: Kit, x: number) {
  const v = k.voice(8, x);
  metal(v, 220, 0.8, 0.34);
  metal(v, 233, 0.7, 0.24);
  v.noise({ f: [5600, 700], d: 0.36, v: 0.62, q: 0.6 });
  thump(v, 160, 36, 0.6, 0.72);
}
export interface Roar { voice: Voice; set: (t: number, lead: number) => void }
/** It grows for as long as it lasts, and climbs as one of them gets the upper hand. Each side has a voice of its own in it:
 *  the one who is winning is the one you hear. */
export function roar(k: Kit): Roar {
  const voice = k.voice(Infinity);
  const low = voice.tone({ type: 'sawtooth', f: 55, d: Infinity, a: 0.15, v: 0.3, lp: 500, chop: 21 })!;
  const sides = [voice.tone({ type: 'sawtooth', f: 165, d: Infinity, a: 0.2, v: 0.1, lp: 1200, chop: 27 })!, voice.tone({ type: 'square', f: 123.5, d: Infinity, a: 0.2, v: 0.08, lp: 1200, chop: 34 })!];
  const air = voice.noise({ f: 700, q: 0.6, d: Infinity, a: 0.2, v: 0.32 })!;
  voice.level.gain.value = 0.22;
  return {
    voice,
    set(t, lead) {
      const now = k.ctx.currentTime;
      const to = (p: AudioParam, v: number) => p.setTargetAtTime(v, now, 0.05);
      const far = Math.min(1, Math.abs(lead));
      const heat = Math.min(1, t * 0.6 + far * 0.6);
      to(voice.level.gain, 0.22 + heat ** 1.4 * 0.58);
      voice.glide(-lead * 0.8, 0, 0.2);
      to(low.osc!.frequency, 55 * 2 ** (heat * 0.9));
      to(low.filter!.frequency, 500 + heat * 1500);
      to(air.filter!.frequency, 700 * 2 ** (heat * 1.8));
      sides.forEach((s, i) => {
        const ahead = Math.max(0, i ? -lead : lead);
        to(s.env.gain, 0.05 + ahead * 0.16);
        to(s.osc!.frequency, [165, 123.5][i] * 2 ** (heat * 0.7 + ahead * 0.5));
        to(s.filter!.frequency, 1200 + ahead * 2600);
      });
    },
  };
}
/** One press that counted. `lead`: how far ahead he is now, -1 to 1. */
export function push(k: Kit, x: number, who: Instrument, lead: number) {
  const v = k.voice(4, x);
  const p = off(2 ** (lead * 0.5));
  v.tone({ type: 'triangle', f: [150 * p, 260 * p], d: 0.08, v: 0.3 });
  v.noise({ f: [900 * p, 2200 * p], d: 0.07, v: 0.34 });
  who.click(v, 0, 0.16);
}
/** One gets both beams in the face; or, without a winner, both are thrown back. */
export function unlock(k: Kit, x: number, who: Instrument | null) {
  const v = k.voice(9, x);
  thump(v, 180, 28, 1, 0.92);
  v.noise({ pass: 'lowpass', f: [8000, 600, 200], d: 0.9, v: 0.76 });
  v.noise({ pass: 'highpass', f: 2600, d: 0.07, v: 0.5 });
  if (who) return who.go(solo(k, 9, x, 1.5), false);
  metal(v, 330, 0.5, 0.24);
  [0.02, 0.1].forEach((at) => v.noise({ f: [2400, 400], q: 1.4, d: 0.4, a: 0.05, v: 0.36, at }));
}

// ------------------------------------------------------------------ the end

/** The last hit: a boom that goes on, and a machine that loses its power. */
export function ko(k: Kit, x: number) {
  const v = k.voice(10, x * 0.4);
  v.tone({ f: [140, 52, 32], d: 2.4, v: 0.95 });
  v.noise({ pass: 'lowpass', f: [6500, 700, 120], d: 2.1, v: 0.7, q: 0.4 });
  v.noise({ f: 3200, d: 0.09, v: 0.5 });
  v.tone({ type: 'sawtooth', f: [330, 120, 32], d: 1.7, v: 0.24, at: 0.12, lp: [2400, 260] });
  metal(v, 164, 1.3, 0.16, 0.02);
}
/** The round is his: his own tune. A draw has two even notes and no name. */
export function roundWon(k: Kit, x: number, who: Instrument | null) {
  const v = k.voice(8, x * 0.5);
  if (who) return call(v, who, 0.95);
  [0, 0.12].forEach((at) => v.tone({ type: 'pulse', f: tuned(v, 12), d: 0.24, v: 0.2, at, lp: 3600 }));
}
export { call };
