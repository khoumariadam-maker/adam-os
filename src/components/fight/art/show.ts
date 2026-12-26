// What is on the screen besides the fight itself: camera, shake, sparks, bursts, after-images, panels.
// Everything lives in lists of a fixed size, so a wild fight costs no more than a calm one.

import { RULES, type FighterId, type Side } from '@/lib/games/fight';
import type { Pic } from '../../threadline/kit';
import type { Shade } from './palette';
import type { Sprite } from './sprites';

/** Steps between two flashes of the whole screen: 400 ms. Nothing may flash faster than that, ever. */
export const FLASH_GAP = 24;
export const MAX_SHAKE = 6;

export interface Bit {
  x: number; y: number; vx: number; vy: number; g: number;
  t: number; life: number; size: number;
  /** Young, then old. */
  a: Shade; b: Shade;
  /** 0 and 1 are drawn as digits. */
  digit: -1 | 0 | 1;
  /** Bounces on the floor once. */
  floor: boolean;
}
export interface Burst { pics: Pic[]; x: number; y: number; t: number; pace: number; flip: boolean; under: boolean }
export interface Ghost { sprite: Sprite; x: number; y: number; t: number; life: number; tint: Shade }
export interface Panel { text: readonly [string, string]; x: number; y: number; t: number; life: number; w: number }
export interface Wire { x0: number; y0: number; x1: number; y1: number; t: number; life: number; c: Shade }

export interface Show {
  camX: number;
  /** Steps since the start; only for effects. */
  t: number;
  bits: Bit[];
  nextBit: number;
  bursts: Burst[];
  ghosts: Ghost[];
  panels: Panel[];
  wires: Wire[];
  shake: number;
  shakeX: number;
  shakeY: number;
  flash: { c: Shade; left: number };
  lastFlash: number;
  /** A light that runs along the traces from here. */
  pulses: Array<{ x: number; t: number; c: Shade; reach: number }>;
  /** Waves of the clock out of the ground after an Overclock. */
  waves: Array<{ x: number; t: number; c: Shade }>;
  /** The super flash: whose, and for how long already. */
  band: { side: Side; id: FighterId; t: number } | null;
  /** The knock-out: where, and how long ago. */
  ko: { x: number; y: number; t: number; side: Side } | null;
  /** How many panels Null has shown. */
  said: number;
  /** Until when somebody is drawn white. */
  struck: [number, number];
  lastStruck: number;
  /** How far a body lying by the wall is drawn further in, so its head stays in the picture. */
  tuck: [number, number];
  /** Last picture of each, to leave behind. */
  last: [Sprite | null, Sprite | null];
}

export const newShow = (): Show => ({
  camX: RULES.STAGE_W / 2, t: 0, bits: [], nextBit: 0, bursts: [], ghosts: [], panels: [], wires: [], shake: 0, shakeX: 0, shakeY: 0,
  flash: { c: 'white', left: 0 }, lastFlash: -FLASH_GAP, pulses: [], waves: [], band: null, ko: null, said: 0, struck: [0, 0], lastStruck: -99, tuck: [0, 0], last: [null, null],
});

const MOST_BITS = 220;
const cap = <T>(list: T[], most: number) => {
  while (list.length > most) list.shift();
};

/** Repeatable enough, and cheap. The rules have their own dice; these are only for looks. */
let dice = 1;
export const rnd = (a = 1, b = 0) => {
  dice = (Math.imul(dice, 48271) >>> 0) % 2147483647 || 1;
  return b + (dice / 2147483647) * (a - b);
};

export function bit(s: Show, x: number, y: number, vx: number, vy: number, life: number, size: number, a: Shade, b: Shade, g = 0.16, floor = false, digit: -1 | 0 | 1 = -1): void {
  const old = s.bits[s.nextBit];
  if (old) Object.assign(old, { x, y, vx, vy, g, t: 0, life, size, a, b, digit, floor });
  else s.bits[s.nextBit] = { x, y, vx, vy, g, t: 0, life, size, a, b, digit, floor };
  s.nextBit = (s.nextBit + 1) % MOST_BITS;
}

export function burst(s: Show, pics: Pic[], x: number, y: number, pace = 2, flip = false, under = false): void {
  s.bursts.push({ pics, x, y, t: 0, pace, flip, under });
  cap(s.bursts, 26);
}
export function ghost(s: Show, sprite: Sprite, x: number, y: number, tint: Shade, life = 14): void {
  s.ghosts.push({ sprite, x, y, t: 0, life, tint });
  cap(s.ghosts, 14);
}
export function wire(s: Show, x0: number, y0: number, x1: number, y1: number, c: Shade, life: number): void {
  s.wires.push({ x0, y0, x1, y1, t: 0, life, c });
  cap(s.wires, 12);
}
export function panel(s: Show, text: readonly [string, string], x: number, y: number, life: number): void {
  s.panels.push({ text, x, y, t: 0, life, w: Math.max(text[0].length, text[1].length) * 4 + 13 });
  cap(s.panels, 12);
}
export function pulse(s: Show, x: number, c: Shade, reach = 120): void {
  s.pulses.push({ x, t: 0, c, reach });
  cap(s.pulses, 5);
}
export const rock = (s: Show, power: number, calm: boolean) => {
  if (!calm) s.shake = Math.min(MAX_SHAKE, Math.max(s.shake, power));
};

/** Lights up the whole screen, unless that would be too soon after the last time. */
export function flash(s: Show, c: Shade, steps: number, calm: boolean): boolean {
  if (calm || s.t - s.lastFlash < FLASH_GAP) return false;
  s.flash = { c, left: steps };
  s.lastFlash = s.t;
  return true;
}

/** Moves everything on by one step. */
export function advance(s: Show): void {
  s.t++;
  for (const p of s.bits) {
    if (p.t >= p.life) continue;
    p.t++;
    p.x += p.vx;
    p.y += p.vy;
    p.vy -= p.g;
    p.vx *= 0.97;
    if (p.floor && p.y < 0) {
      p.y = 0;
      p.vy = Math.abs(p.vy) * 0.42;
      p.vx *= 0.6;
    }
  }
  tidy(s.bursts, (b) => ++b.t < b.pics.length * b.pace);
  tidy(s.ghosts, (g) => ++g.t < g.life);
  tidy(s.panels, (p) => ++p.t < p.life);
  tidy(s.wires, (w) => ++w.t < w.life);
  tidy(s.pulses, (p) => ++p.t * 6 < p.reach + 40);
  tidy(s.waves, (w) => ++w.t < 60);
  if (s.flash.left > 0) s.flash.left--;
  if (s.ko) s.ko.t++;
  if (s.shake > 0) {
    // A new direction every second step, a little weaker each time.
    if (s.t % 2 === 0) {
      s.shakeX = Math.round(rnd(1, -1) * s.shake);
      s.shakeY = Math.round(rnd(1, -1) * s.shake * 0.7);
    }
    s.shake *= 0.88;
    if (s.shake < 0.6) s.shake = s.shakeX = s.shakeY = 0;
  }
}
/** Throws out what is over, without making a new list. */
function tidy<T>(list: T[], stays: (v: T) => boolean): void {
  let n = 0;
  for (const v of list) if (stays(v)) list[n++] = v;
  list.length = n;
}
