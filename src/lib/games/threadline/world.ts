// Threadline.exe: hold to shoot a thread at the ceiling and swing, let go to fly.
// The whole game state advances in fixed steps, so runs are repeatable and testable without a screen.
// Units: pixels of a 640 × 360 view; 40 px = 1 m.

import { seeded } from '../random';
import type { Boss } from './bosses';

export const VIEW = { w: 640, h: 360 };
export const STEP = 1 / 120;
export const PX_PER_M = 40;
export const BODY = 15; // collision radius
export const START_X = 120;
/** How long a zone is, in metres, and how many there are before they start again. */
export const ZONE_M = 150;
export const ZONE_COUNT = 5;
export const FLOOR = VIEW.h - 30; // top of the keys on the floor

export type Mode = 'endless' | 'story';
export type Skill = 'easy' | 'normal' | 'hard';

/** What the three difficulties change. Times are in seconds. */
export const SKILLS: Record<Skill, { hearts: number; warn: number; rest: number; wrap: number; ring: number; window: number; dense: number }> = {
  easy: { hearts: 3, warn: 1, rest: 1, wrap: 4, ring: 1.15, window: 0.2, dense: 0.7 },
  normal: { hearts: 2, warn: 0.8, rest: 0.7, wrap: 6, ring: 0.95, window: 0.15, dense: 1 },
  hard: { hearts: 1, warn: 0.62, rest: 0.45, wrap: 8, ring: 0.8, window: 0.11, dense: 1.35 },
};

interface Placed {
  /** Which part of the journey it stands in. */
  leg: number;
}
export interface Slab extends Placed {
  /** A piece of ceiling. `hot` slabs don't hold a thread. */
  x: number;
  w: number;
  y: number;
  hot: boolean;
}
export interface Spike extends Placed {
  /** A tower rising from the floor. */
  x: number;
  w: number;
  top: number;
  kind: number;
  /** Knocked down while overclocked. */
  broken?: boolean;
}
export interface Bit {
  x: number;
  y: number;
  taken: boolean;
}
/** A keyboard key on the floor that throws him back up. */
export interface Key {
  x: number;
  w: number;
  letter: number;
  /** World time of the last bounce. */
  hit: number;
}
/** A loop of wire in the air: through it, he goes faster. */
export interface Ring {
  x: number;
  y: number;
  taken: boolean;
}
export type GiftKind = 'heart' | 'shield' | 'magnet' | 'gloves';
export interface Gift {
  x: number;
  y: number;
  kind: GiftKind;
  taken: boolean;
}
/** A dust bunny. It hurts to touch; a web wraps it up. */
export interface Bunny {
  x: number;
  y: number;
  beat: number;
  /** World time when it was wrapped, or 0. */
  wrapped: number;
  gone: boolean;
}
export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  /** Seconds until it is spent after hitting something; 0 while it flies. */
  spent: number;
}

export type GameEvent =
  | 'attach' | 'release' | 'perfect' | 'bit' | 'miss' | 'close' | 'bounce' | 'ring' | 'gift'
  | 'shoot' | 'wrap' | 'block' | 'emote'
  | 'hurt' | 'shield' | 'save' | 'smash' | 'charged' | 'overclock' | 'cooldown' | 'dead'
  | 'boss' | 'warn' | 'gust' | 'strike' | 'open' | 'bossWrap' | 'bound' | 'pull' | 'slip' | 'round' | 'bossDown' | 'level' | 'won';

export interface World {
  mode: Mode;
  skill: Skill;
  rnd: () => number;
  slabs: Slab[];
  spikes: Spike[];
  bits: Bit[];
  keys: Key[];
  rings: Ring[];
  gifts: Gift[];
  bunnies: Bunny[];
  shots: Shot[];
  /** World is built up to this x. */
  built: number;
  /** Where each part of the journey starts. */
  gates: number[];
  x: number;
  y: number;
  vx: number;
  vy: number;
  rope: null | { x: number; y: number; len: number };
  time: number;
  hearts: number;
  /** Seconds he can't be hurt after a hit. */
  safe: number;
  shield: boolean;
  magnet: number;
  gloves: number;
  /** 0 to 1: how much of the Overclock meter is full, and how many seconds of it are left. */
  meter: number;
  over: number;
  combo: number;
  comboLeft: number;
  /** Points for style. */
  style: number;
  bitsTaken: number;
  shotAt: number;
  emote: null | { kind: number; age: number };
  emoteAt: number;
  boss: Boss | null;
  /** x where the current story level began. */
  levelX: number;
  won: boolean;
  /** Hanging at the start, until the first press. */
  idle: boolean;
  lastClose: number;
  dead: null | 'fall' | 'crash' | 'bunny' | 'boss';
  /** Things that happened in the last step, for sound and particles. */
  events: GameEvent[];
}

/** What the player is doing. `hold` lasts; the others are used up by the next step. */
export interface Input {
  hold: boolean;
  press: boolean;
  shoot: boolean;
  power: boolean;
  emote: number;
}
export const idleInput = (): Input => ({ hold: false, press: false, shoot: false, power: false, emote: 0 });

const LEG = ZONE_M * PX_PER_M;

/** The part of the journey at x. */
export const legAt = (w: World, x: number) => {
  let i = w.gates.length - 1;
  while (i > 0 && w.gates[i] > x) i--;
  return i;
};
export const metres = (w: World) => Math.max(0, Math.floor((w.x - START_X) / PX_PER_M));
export const score = (w: World) => metres(w) + w.bitsTaken * 2 + w.style;
/** How far through the story level he is, 0 to 1. The boss waits at 1. */
export const progress = (w: World) => Math.max(0, Math.min(1, (w.x - w.levelX) / LEG));
/** From here on the way is clear for the boss. */
export const arenaX = (w: World) => (w.mode === 'story' ? w.levelX + LEG - 700 : Infinity);

const free = (w: World, x: number, y: number, r: number) => !w.spikes.some((s) => x > s.x - r && x < s.x + s.w + r && y > s.top - r);

export function build(w: World, until: number) {
  const dense = SKILLS[w.skill].dense;
  while (w.built < until) {
    if (w.mode === 'endless' && w.built >= w.gates[w.gates.length - 1] + LEG) w.gates.push(w.gates[w.gates.length - 1] + LEG);
    const leg = legAt(w, w.built);
    const arena = w.built > arenaX(w);
    // Story levels ramp up on their own; Endless keeps getting harder for a long time.
    const m = w.mode === 'story' ? (w.built - w.levelX) / PX_PER_M + leg * 70 : (w.built - START_X) / PX_PER_M;
    const hard = Math.min(1, m / 400);
    const long = Math.max(0, Math.min(1, (m - 400) / 900));
    const width = 150 + w.rnd() * 160;
    const prev = w.slabs[w.slabs.length - 1];
    // Hot stretches never follow each other, so there is always something to hold.
    const hot = !arena && m > 40 && !prev?.hot && w.rnd() < (0.16 + 0.3 * hard) * dense;
    const y = hot ? prev.y : 14 + w.rnd() * (30 + 26 * hard);
    const slab: Slab = { x: w.built, w: hot ? 80 + 90 * hard + 60 * long : width, y, hot, leg };
    w.slabs.push(slab);
    if (!arena && m > 18 && w.rnd() < (0.4 + 0.45 * hard) * dense) {
      const h = 44 + w.rnd() * (50 + 80 * hard + 20 * long);
      const sw = 26 + w.rnd() * 26;
      const x = slab.x + w.rnd() * Math.max(1, slab.w - sw);
      const last = w.spikes[w.spikes.length - 1];
      if (!last || x - (last.x + last.w) > 230 - 50 * hard - 30 * long) w.spikes.push({ x, w: sw, top: VIEW.h - h, kind: Math.floor(w.rnd() * 3), leg });
    }
    // A key to bounce on, in a gap between towers.
    const key = w.keys[w.keys.length - 1];
    if (m > 6 && slab.x - (key?.x ?? 0) > (arena ? 420 : 620 + 500 * hard) && w.rnd() < 0.7) {
      const kw = 54;
      const x = slab.x + w.rnd() * Math.max(1, slab.w - kw);
      if (free(w, x, VIEW.h, 60) && free(w, x + kw, VIEW.h, 60)) w.keys.push({ x, w: kw, letter: Math.floor(w.rnd() * 5), hit: -9 });
    }
    // A short arc of bits along a natural swing.
    const cx = slab.x + slab.w / 2;
    if (m > 4 && w.rnd() < 0.6) {
      const n = 3 + Math.floor(w.rnd() * 3);
      const cy = 170 + w.rnd() * 40;
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1)) * 2 - 1;
        const bit = { x: cx + u * 50, y: cy - u * u * 26, taken: false };
        if (free(w, bit.x, bit.y, 24)) w.bits.push(bit);
      }
    } else if (m > 14 && w.rnd() < 0.45 && slab.x - (w.rings[w.rings.length - 1]?.x ?? 0) > 700) {
      const ring = { x: cx, y: 120 + w.rnd() * 70, taken: false };
      if (free(w, ring.x, ring.y, 40)) w.rings.push(ring);
    }
    const gift = w.gifts[w.gifts.length - 1];
    if (m > 20 && slab.x - (gift?.x ?? START_X) > 900 + w.rnd() * 700) {
      const r = w.rnd();
      const kind: GiftKind = r < 0.34 ? 'heart' : r < 0.58 ? 'shield' : r < 0.82 ? 'magnet' : 'gloves';
      const at = { x: slab.x + slab.w * 0.9, y: 110 + w.rnd() * 80, kind, taken: false };
      if (free(w, at.x, at.y, 34)) w.gifts.push(at);
    }
    const bunny = w.bunnies[w.bunnies.length - 1];
    if (!arena && m > 26 && slab.x - (bunny?.x ?? 0) > (760 - 320 * hard - 120 * long) / dense && w.rnd() < 0.5 + 0.3 * hard) {
      const at = { x: slab.x + w.rnd() * slab.w, y: 130 + w.rnd() * 110, beat: w.rnd() * 6, wrapped: 0, gone: false };
      if (free(w, at.x, at.y, 40)) w.bunnies.push(at);
    }
    w.built += slab.w;
  }
}

/** Forgets what is far behind. */
export function forget(w: World) {
  if (w.slabs.length > 40) w.slabs = w.slabs.filter((s) => s.x + s.w > w.x - 900);
  const keep = <T extends { x: number }>(list: T[], max: number) => (list.length > max ? list.filter((o) => o.x > w.x - 800) : list);
  w.bits = keep(w.bits, 60);
  w.spikes = keep(w.spikes, 20);
  w.keys = keep(w.keys, 10);
  w.rings = keep(w.rings, 10);
  w.gifts = keep(w.gifts, 8);
  w.bunnies = keep(w.bunnies, 16);
}

/** `atBoss` starts a story level a few swings before its boss. */
export function newWorld(seed: number, mode: Mode = 'endless', skill: Skill = 'normal', level = 0, atBoss = false): World {
  const first = mode === 'story' ? level : 0;
  const start = mode === 'story' && atBoss ? START_X - LEG + 620 : START_X;
  const w: World = {
    mode, skill, rnd: seeded(seed),
    slabs: [{ x: -400, w: 400 + START_X + 160, y: 24, hot: false, leg: first }], spikes: [], bits: [], keys: [], rings: [], gifts: [], bunnies: [], shots: [],
    built: START_X + 160, gates: Array.from({ length: first + 1 }, (_, i) => (i === first ? start : -1e9)),
    x: START_X, y: 130, vx: 0, vy: 0, rope: { x: START_X, y: 24, len: 106 }, time: 0,
    hearts: SKILLS[skill].hearts, safe: 0, shield: false, magnet: 0, gloves: 0, meter: 0, over: 0, combo: 0, comboLeft: 0, style: 0, bitsTaken: 0,
    shotAt: -9, emote: null, emoteAt: -9, boss: null, levelX: start, won: false, idle: true, lastClose: -1, dead: null, events: [],
  };
  build(w, 1400);
  return w;
}

/** A look at the world m metres in, for the start screen. Never used for a run. */
export function preview(seed: number, m: number): World {
  const w = newWorld(seed);
  w.x = START_X + m * PX_PER_M;
  if (m) {
    w.rope = null;
    w.idle = false;
  }
  build(w, w.x + 1400);
  return w;
}
