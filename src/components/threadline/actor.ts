// The spider in the game: which strip and which frame to show, from how he is really moving.
// The strips come from scripts/mascot/flight.py and are only fetched by this game.

import { metres, STEP, VIEW, type World } from '@/lib/games/threadline';

export type Trick = 'trick-flip' | 'trick-twist' | 'trick-dive' | 'trick-spin';
export type FlightAnim = 'rope' | 'air' | 'fall' | 'splat' | Trick;

interface Strip {
  frames: number;
  fps: number;
  w: number;
  h: number;
}
// Mirrors public/mascot/v3/anims.json.
export const STRIPS: Record<FlightAnim, Strip> = {
  rope: { frames: 69, fps: 8, w: 128, h: 112 },
  air: { frames: 8, fps: 14, w: 96, h: 96 },
  fall: { frames: 6, fps: 14, w: 96, h: 96 },
  splat: { frames: 12, fps: 14, w: 96, h: 96 },
  'trick-flip': { frames: 12, fps: 22, w: 96, h: 96 },
  'trick-twist': { frames: 12, fps: 20, w: 96, h: 96 },
  'trick-dive': { frames: 12, fps: 16, w: 96, h: 96 },
  'trick-spin': { frames: 12, fps: 20, w: 96, h: 96 },
};
export const FLIGHT_ANIMS = Object.keys(STRIPS) as FlightAnim[];

/** The gripping hand in a rope frame, and his middle in the others (art pixels). */
export const GRIP = { x: 81, y: 56 };
export const MIDDLE = { x: 48, y: 50 };

export interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** How much gravity it feels. */
  g: number;
  life: number;
  fade: number;
  size: number;
  colour: string;
}

/** Everything that is only for show: it follows the world and never changes it. */
export interface Show {
  puffs: Puff[];
  /** Where he has just been, for the ribbon behind him. */
  trail: Array<{ x: number; y: number }>;
  ropeAge: number;
  /** The thread he is holding, kept so that letting go knows where it was. */
  held: null | { x: number; y: number };
  /** The thread he let go of, springing back. */
  loose: null | { x: number; y: number; tx: number; ty: number; age: number };
  trick: Trick | null;
  trickAge: number;
  tricks: number;
  deadAge: number;
  shake: number;
  /** Seconds left of the "that was close" sign, and the last tower that caused one. */
  close: number;
  closeX: number;
  passedBest: boolean;
}

export const newShow = (): Show => ({ puffs: [], trail: [], ropeAge: 9, held: null, loose: null, trick: null, trickAge: 0, tricks: 0, deadAge: 0, shake: 0, close: 0, closeX: -1, passedBest: false });

const GOLDS = ['#ffe55c', '#fff7c4', '#c9a227'];
const BLUES = ['#a3aaff', '#ffffff', '#4d58ff'];
const DUSTS = ['#c3c6ed', '#8f97ff', '#5a63d8'];
const PARTY = ['#ffe55c', '#72ffb4', '#ff3a66', '#ffffff', '#4d58ff'];

function burst(s: Show, x: number, y: number, n: number, colours: string[], speed: number, o: Partial<Puff> = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3;
    const v = speed * (0.6 + 0.4 * ((i * 7) % 5) / 4);
    s.puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, life: 1, fade: 2.4, size: 1 + (i % 2), colour: colours[i % colours.length], ...o });
  }
}

/** Which trick suits this release: long and flat, or high. They take turns so no two in a row match. */
const pickTrick = (w: World, n: number): Trick => (Math.abs(w.vx) > Math.abs(w.vy) * 1.25 ? (n % 2 ? 'trick-twist' : 'trick-dive') : n % 2 ? 'trick-spin' : 'trick-flip');

/** One step of the show, after the world's own step. */
export function follow(s: Show, w: World, best: number, calm: boolean) {
  const at = { x: w.x, y: w.y };
  s.ropeAge += STEP;
  s.trickAge += STEP;
  s.close = Math.max(0, s.close - STEP);
  if (s.loose && (s.loose.age += STEP) > 0.3) s.loose = null;
  if (w.dead) s.deadAge += STEP;

  for (const e of w.events) {
    if (e === 'attach' && w.rope) {
      s.ropeAge = 0;
      s.trick = null;
      s.loose = null;
      if (!calm) burst(s, w.rope.x, w.rope.y + 2, 6, BLUES, 60, { g: 200, fade: 3 });
    } else if (e === 'release') {
      if (s.held) s.loose = { ...s.held, tx: w.x, ty: w.y - 18, age: 0 };
      if (w.vy < -60) {
        s.trick = pickTrick(w, s.tricks++);
        s.trickAge = 0;
      }
    } else if (e === 'bit') {
      if (!calm) burst(s, w.x, w.y, 8, GOLDS, 110);
    } else if (e === 'dead') {
      s.shake = calm ? 0 : 0.28;
      if (w.dead === 'fall') {
        for (let i = 0; i < (calm ? 0 : 14); i++) s.puffs.push({ x: w.x + (i - 7) * 7, y: VIEW.h - 6, vx: (i - 7) * 9, vy: -60 - ((i * 5) % 7) * 16, g: 220, life: 1, fade: 1.3, size: 2 + (i % 2), colour: DUSTS[i % 3] });
      } else if (!calm) burst(s, w.x + 14, w.y, 14, ['#ffffff', '#ffe55c', '#ff3a66'], 190, { g: 300, fade: 1.6 });
    }
  }
  s.shake = Math.max(0, s.shake - STEP);
  s.held = w.rope ? { x: w.rope.x, y: w.rope.y } : null;

  if (!w.dead) {
    if (!calm && Math.round(w.time / STEP) % 3 === 0) {
      s.trail.push(at);
      if (s.trail.length > 14) s.trail.shift();
    }
    // Skimming a tower.
    for (const t of w.spikes) {
      const gap = t.top - w.y;
      if (t.x !== s.closeX && w.x > t.x && w.x < t.x + t.w && gap > 0 && gap < 34) {
        s.closeX = t.x;
        s.close = 0.6;
        if (!calm) burst(s, w.x, t.top, 8, ['#ffffff', '#ffe55c'], 120, { g: 260, fade: 2 });
      }
    }
    if (!s.passedBest && best > 5 && metres(w) > best) {
      s.passedBest = true;
      if (!calm) burst(s, w.x, w.y - 10, 32, PARTY, 230, { g: 260, fade: 0.9, size: 2 });
    }
  } else if (s.trail.length) s.trail.shift();

  s.puffs = s.puffs.filter((p) => {
    p.vy += p.g * STEP;
    p.x += p.vx * STEP;
    p.y += p.vy * STEP;
    p.life -= STEP * p.fade;
    return p.life > 0;
  });
}

/** How long the ending plays before the result appears, in seconds. */
export const endingTime = (w: World) => (w.dead === 'crash' ? 0.85 : 0.45);

/** The thread's angle from straight down, in degrees: positive when he is ahead of where it holds. */
export const ropeAngle = (w: World) => (w.rope ? (Math.atan2(w.x - w.rope.x, w.y - w.rope.y) * 180) / Math.PI : 0);

/** Legs trail on the way down, stretch through the bottom and kick forward on the way up. */
export const ropeFrame = (angle: number, forward: boolean) => {
  const step = Math.max(0, Math.min(22, Math.round((-angle + 88) / 8)));
  const legs = !forward ? 0 : angle < -14 ? 0 : angle < 18 ? 1 : 2;
  return step * 3 + legs;
};

export function pose(w: World, s: Show, calm: boolean): { anim: FlightAnim; frame: number } {
  const at = (anim: FlightAnim, age: number, loop: boolean) => {
    const { frames, fps } = STRIPS[anim];
    const f = Math.floor(age * fps);
    return { anim, frame: loop ? f % frames : Math.min(frames - 1, f) };
  };
  if (w.dead === 'crash') return calm ? { anim: 'splat', frame: 6 } : at('splat', s.deadAge, false);
  if (w.rope) return { anim: 'rope', frame: ropeFrame(ropeAngle(w), w.vx >= 0) };
  if (calm) return { anim: w.vy > 300 ? 'fall' : 'air', frame: 0 };
  if (s.trick && s.trickAge < STRIPS[s.trick].frames / STRIPS[s.trick].fps) return at(s.trick, s.trickAge, false);
  return at(w.vy > 330 ? 'fall' : 'air', w.time, true);
}
