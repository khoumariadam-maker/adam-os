// What is on the screen besides the fight itself: camera, shake, sparks, bursts, after-images, stones, lightning.
// Everything lives in lists of a fixed size, so a wild fight costs no more than a calm one.

import { RULES, type FighterId, type Shot, type Side } from '@/lib/games/fight';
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
export interface Wire { x0: number; y0: number; x1: number; y1: number; t: number; life: number; c: Shade }
/** A line of speed: it stands where it was left, and gets shorter from behind. `len` runs along (dx, dy). */
export interface Streak { x: number; y: number; dx: number; dy: number; len: number; t: number; life: number; c: Shade; thick: number }
/** A flash of lightning, corner by corner. */
export interface Bolt { pts: ReadonlyArray<readonly [number, number]>; t: number; life: number; c: Shade; core: Shade; thick: number }
/** A piece of the place. `of`: who lifts it (it hangs in the air as long as he charges), or null: it just falls. */
export interface Stone { x: number; y: number; vx: number; vy: number; t: number; size: 0 | 1 | 2; turn: number; spin: number; of: Side | null; high: number; rest: number }
/** Cracks in the floor under someone's power. `hot`: they glow for so long; afterwards they are only dark. */
export interface Crack { x: number; size: number; grown: number; hot: number; c: Shade }

export interface Show {
  camX: number;
  /** How far the camera has climbed after them, in art pixels. */
  camY: number;
  /** How far it looks ahead of someone fast. */
  lead: number;
  /** Holes in the floor; they stay for the round. */
  craters: Array<{ x: number; t: number; big: boolean }>;
  /** Steps since the start; only for effects. */
  t: number;
  bits: Bit[];
  nextBit: number;
  bursts: Burst[];
  ghosts: Ghost[];
  wires: Wire[];
  streaks: Streak[];
  bolts: Bolt[];
  stones: Stone[];
  cracks: Crack[];
  /** Glowing footprints of someone in his form. */
  prints: Array<{ x: number; t: number; c: Shade }>;
  /** Beams that are over but still thin out. */
  fades: Array<{ shot: Shot; t: number }>;
  shake: number;
  shakeX: number;
  shakeY: number;
  flash: { c: Shade; left: number };
  lastFlash: number;
  /** Two steps in two tones, on the biggest hits. */
  impact: { x: number; y: number; t: number; by: Side; c: Shade } | null;
  lastSlam: number;
  /** Until this step the picture is as pale as a flash already: an impact in two tones would beat against it. */
  pale: number;
  /** How dark the stage is behind them, 0 to 3. */
  dim: number;
  /** The picture enlarged round a place on the stage: 1, 1.5 or 2 times. */
  lens: { z: number; x: number; y: number };
  /** Air rushing past behind a blast or a chase: which way, and the steps left. */
  rush: { dir: 1 | -1; left: number; c: Shade };
  /** A light that runs along the traces from here. */
  pulses: Array<{ x: number; t: number; c: Shade; reach: number }>;
  /** Shock waves over the floor after an Overclock. */
  waves: Array<{ x: number; t: number; c: Shade }>;
  /** The super flash: whose, and for how long already. */
  band: { side: Side; id: FighterId; t: number; final?: boolean } | null;
  /** The knock-out: where, and how long ago. */
  ko: { x: number; y: number; t: number; side: Side } | null;
  /** The struggle just won: the light that rolls over the loser's beam. */
  roll: { by: Side; x: number; y: number; t: number } | null;
  /** Until when somebody is drawn white. */
  struck: [number, number];
  lastStruck: number;
  /** How far a body lying by the wall is drawn further in, so its head stays in the picture. */
  tuck: [number, number];
  /** Last picture of each, to leave behind. */
  last: [Sprite | null, Sprite | null];
  /** When each came down on the floor. */
  landed: [number, number];
}

export const newShow = (): Show => ({
  camX: RULES.STAGE_W / 2, camY: 0, lead: 0, craters: [], t: 0, bits: [], nextBit: 0, bursts: [], ghosts: [], wires: [], streaks: [], bolts: [], stones: [], cracks: [], prints: [], fades: [],
  shake: 0, shakeX: 0, shakeY: 0, flash: { c: 'white', left: 0 }, lastFlash: -FLASH_GAP, impact: null, lastSlam: -999, pale: -1, dim: 0, lens: { z: 1, x: 0, y: 0 }, rush: { dir: 1, left: 0, c: 'slate' },
  pulses: [], waves: [], band: null, ko: null, roll: null, struck: [0, 0], lastStruck: -99, tuck: [0, 0], last: [null, null], landed: [-99, -99],
});
/** A new round: the floor is whole again. The clock of the flashes goes on. */
export function sweep(s: Show): void {
  const { t, lastFlash, lastSlam, camX, camY } = s;
  Object.assign(s, newShow(), { t, lastFlash, lastSlam, camX, camY });
}

const MOST_BITS = 240;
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
export function pulse(s: Show, x: number, c: Shade, reach = 120): void {
  s.pulses.push({ x, t: 0, c, reach });
  cap(s.pulses, 5);
}
/** A line of speed behind something that flies along (dx, dy), which needn't be of length 1. */
export function streak(s: Show, x: number, y: number, dx: number, dy: number, len: number, c: Shade, life = 10, thick = 1): void {
  const d = Math.hypot(dx, dy) || 1;
  s.streaks.push({ x, y, dx: dx / d, dy: dy / d, len, t: 0, life, c, thick });
  cap(s.streaks, 40);
}
/** Lightning between two places, with corners up to `rough` px off the straight line. */
export function bolt(s: Show, x0: number, y0: number, x1: number, y1: number, c: Shade, core: Shade = 'white', life = 5, thick = 1, rough = 6): void {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(2, Math.round(d / 9));
  const [nx, ny] = [-(y1 - y0) / (d || 1), (x1 - x0) / (d || 1)];
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const off = i === 0 || i === n ? 0 : rnd(rough, -rough);
    return [x0 + ((x1 - x0) * i) / n + nx * off, y0 + ((y1 - y0) * i) / n + ny * off] as const;
  });
  s.bolts.push({ pts, t: 0, life, c, core, thick });
  cap(s.bolts, 14);
}
/** A piece that flies off and falls. */
export function stone(s: Show, x: number, y: number, vx: number, vy: number, size: 0 | 1 | 2): void {
  s.stones.push({ x, y, vx, vy, t: 0, size, turn: rnd(4), spin: rnd(0.4, -0.4), of: null, high: 0, rest: 0 });
  cap(s.stones, 44);
}
/** A piece that comes loose and hangs in the air, `high` px up, until `of` lets go. */
export function lift(s: Show, of: Side, x: number, high: number, size: 0 | 1 | 2): void {
  s.stones.push({ x, y: 0, vx: 0, vy: 0, t: 0, size, turn: rnd(4), spin: rnd(0.12, -0.12), of, high, rest: 0 });
  cap(s.stones, 44);
}
export const rock = (s: Show, power: number, calm: boolean) => {
  if (!calm) s.shake = Math.min(MAX_SHAKE, Math.max(s.shake, power));
};

/** Asks for the whole screen, and takes it: false if that would be too soon after the last time. */
function take(s: Show, calm: boolean): boolean {
  if (calm || s.t - s.lastFlash < FLASH_GAP) return false;
  s.lastFlash = s.t;
  return true;
}
/** Lights up the whole screen, unless that would be too soon after the last time. */
export function flash(s: Show, c: Shade, steps: number, calm: boolean): boolean {
  if (!take(s, calm)) return false;
  s.flash = { c, left: steps };
  return true;
}
/** The frame of the hit itself, in two tones. Counts as a flash. */
export function slam(s: Show, x: number, y: number, by: Side, c: Shade, calm: boolean): boolean {
  if (s.t < s.pale) return flash(s, 'white', 3, calm);
  if (!take(s, calm)) return false;
  s.impact = { x, y, t: 0, by, c };
  s.lastSlam = s.t;
  return true;
}
/** Steps an impact lasts: two in each tone. */
export const IMPACT = 4;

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
  tidy(s.wires, (w) => ++w.t < w.life);
  tidy(s.streaks, (w) => ++w.t < w.life);
  tidy(s.bolts, (w) => ++w.t < w.life);
  tidy(s.stones, fall);
  tidy(s.prints, (p) => ++p.t < 46);
  tidy(s.fades, (p) => ++p.t < 8);
  tidy(s.pulses, (p) => ++p.t * 6 < p.reach + 40);
  tidy(s.waves, (w) => ++w.t < 46);
  for (const c of s.cracks) if (c.hot > 0) c.hot--;
  if (s.flash.left > 0) s.flash.left--;
  if (s.rush.left > 0) s.rush.left--;
  if (s.impact && ++s.impact.t >= IMPACT) s.impact = null;
  if (s.roll && ++s.roll.t > 40) s.roll = null;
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

/** One step in the life of a stone. False: it is gone. */
function fall(p: Stone): boolean {
  p.t++;
  p.turn += p.spin;
  if (p.of !== null) {
    // Slowly up to its height, and there it bobs.
    const want = p.high + Math.sin((p.t + p.x) * 0.09) * 2.4;
    p.vy = Math.max(-0.5, Math.min(1.5, (want - p.y) * 0.05));
    p.y += p.vy;
    return true;
  }
  p.x += p.vx;
  p.y += p.vy;
  p.vy -= 0.3;
  if (p.y <= 0 && p.vy < 0) {
    p.y = 0;
    p.vy = -p.vy > 1.6 ? -p.vy * 0.36 : 0;
    p.vx *= 0.6;
    p.spin *= 0.5;
    if (!p.vy) p.spin = p.vx = 0;
  }
  // It lies there for a moment before it goes.
  return p.y > 0 || p.vy > 0 || ++p.rest < 34 + p.size * 16;
}
/** Throws out what is over, without making a new list. */
function tidy<T>(list: T[], stays: (v: T) => boolean): void {
  let n = 0;
  for (const v of list) if (stays(v)) list[n++] = v;
  list.length = n;
}
