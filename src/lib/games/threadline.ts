// Threadline.exe: hold to shoot a thread at the ceiling and swing, let go to fly.
// The whole game state advances in fixed steps, so runs are repeatable and testable without a screen.
// Units: pixels of a 640 × 360 view; 40 px = 1 m.

import { seeded } from './random';

export const VIEW = { w: 640, h: 360 };
export const STEP = 1 / 120;
export const PX_PER_M = 40;
const G = 760;
const MAX_V = 580;
const REACH = 300;
export const BODY = 15; // collision radius

export interface Slab {
  /** A piece of ceiling. `hot` slabs don't hold a thread. */
  x: number;
  w: number;
  y: number;
  hot: boolean;
}
export interface Spike {
  /** A tower rising from the floor. */
  x: number;
  w: number;
  top: number;
  kind: number;
}
export interface Bit {
  x: number;
  y: number;
  taken: boolean;
}
export interface World {
  rnd: () => number;
  slabs: Slab[];
  spikes: Spike[];
  bits: Bit[];
  /** World is built up to this x. */
  built: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rope: null | { x: number; y: number; len: number };
  time: number;
  bitsTaken: number;
  dead: null | 'fall' | 'crash';
  /** Things that happened in the last step, for sound and particles. */
  events: Array<'attach' | 'release' | 'bit' | 'miss' | 'dead'>;
}

const START_X = 120;

function build(w: World, until: number) {
  while (w.built < until) {
    const m = (w.built - START_X) / PX_PER_M;
    const hard = Math.min(1, m / 400);
    const width = 150 + w.rnd() * 160;
    const prev = w.slabs[w.slabs.length - 1];
    // Hot stretches are short and never follow each other, so there is always something to hold.
    const hot = m > 40 && !prev?.hot && w.rnd() < 0.16 + 0.3 * hard;
    const y = hot ? prev.y : 14 + w.rnd() * (30 + 26 * hard);
    w.slabs.push({ x: w.built, w: hot ? 80 + 90 * hard : width, y, hot });
    const slab = w.slabs[w.slabs.length - 1];
    if (m > 18 && w.rnd() < 0.4 + 0.45 * hard) {
      const h = 44 + w.rnd() * (50 + 80 * hard);
      const sw = 26 + w.rnd() * 26;
      const x = slab.x + w.rnd() * Math.max(1, slab.w - sw);
      const last = w.spikes[w.spikes.length - 1];
      if (!last || x - (last.x + last.w) > 230 - 50 * hard) w.spikes.push({ x, w: sw, top: VIEW.h - h, kind: Math.floor(w.rnd() * 3) });
    }
    // A short arc of bits along a natural swing.
    if (m > 4 && w.rnd() < 0.6) {
      const n = 3 + Math.floor(w.rnd() * 3);
      const cx = slab.x + slab.w / 2;
      const cy = 170 + w.rnd() * 40;
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1)) * 2 - 1;
        const bit = { x: cx + u * 50, y: cy - u * u * 26, taken: false };
        if (!w.spikes.some((s) => bit.x > s.x - 24 && bit.x < s.x + s.w + 24 && bit.y > s.top - 24)) w.bits.push(bit);
      }
    }
    w.built += slab.w;
  }
}

export function newWorld(seed: number): World {
  const w: World = {
    rnd: seeded(seed), slabs: [{ x: -400, w: 400 + START_X + 160, y: 24, hot: false }], spikes: [], bits: [], built: START_X + 160,
    x: START_X, y: 130, vx: 210, vy: -120, rope: null, time: 0, bitsTaken: 0, dead: null, events: [],
  };
  build(w, 1400);
  return w;
}

/** A look at the world m metres in, for the start screen. Never used for a run. */
export function preview(seed: number, m: number): World {
  const w = newWorld(seed);
  w.x = START_X + m * PX_PER_M;
  build(w, w.x + 1400);
  return w;
}

export const metres = (w: World) => Math.max(0, Math.floor((w.x - START_X) / PX_PER_M));
export const score = (w: World) => metres(w) + w.bitsTaken * 2;

/** Where a thread shot now would land: up and ahead, on the ceiling. Null if nothing holds there. */
export function aim(w: World): { x: number; y: number; hot: boolean } | null {
  // 45° ahead, meeting the slab above that point (a couple of rounds settle on its height).
  let y = 30;
  let slab: Slab | undefined;
  let x = w.x;
  for (let i = 0; i < 3; i++) {
    x = w.x + (w.y - y) * 0.95;
    slab = w.slabs.find((s) => x >= s.x && x < s.x + s.w);
    if (!slab) return null;
    y = slab.y;
  }
  if (Math.hypot(x - w.x, y - w.y) > REACH) return null;
  return { x, y, hot: !!slab?.hot };
}

export function step(w: World, holding: boolean): World {
  w.events = [];
  if (w.dead) return w;
  w.time += STEP;

  if (holding && !w.rope) {
    const a = aim(w);
    if (a && !a.hot) {
      w.rope = { x: a.x, y: a.y, len: Math.hypot(a.x - w.x, a.y - w.y) };
      w.events.push('attach');
    } else w.events.push('miss');
  } else if (!holding && w.rope) {
    w.rope = null;
    // Letting go on the way up is rewarded with a little spring.
    if (w.vy < 0) w.vy -= 95;
    w.events.push('release');
  }

  w.vy += G * STEP;
  if (w.rope) {
    // Pumping: a gentle push along the swing, and the thread reels in a little.
    const speed = Math.hypot(w.vx, w.vy) || 1;
    const push = w.vx > 0 ? 240 : 0;
    w.vx += (w.vx / speed) * push * STEP;
    w.vy += (w.vy / speed) * push * STEP;
    w.rope.len = Math.max(70, w.rope.len - 40 * STEP);
  }
  const v = Math.hypot(w.vx, w.vy);
  if (v > MAX_V) {
    w.vx *= MAX_V / v;
    w.vy *= MAX_V / v;
  }
  w.x += w.vx * STEP;
  w.y += w.vy * STEP;

  if (w.rope) {
    const dx = w.x - w.rope.x;
    const dy = w.y - w.rope.y;
    const d = Math.hypot(dx, dy);
    if (d > w.rope.len) {
      // The thread is taut: back onto the circle, and no speed along the thread.
      const nx = dx / d;
      const ny = dy / d;
      w.x = w.rope.x + nx * w.rope.len;
      w.y = w.rope.y + ny * w.rope.len;
      const out = w.vx * nx + w.vy * ny;
      if (out > 0) {
        w.vx -= out * nx;
        w.vy -= out * ny;
      }
    }
  }

  // Ceiling: bump and slide.
  const above = w.slabs.find((s) => w.x >= s.x && w.x < s.x + s.w);
  if (above && w.y - BODY < above.y) {
    w.y = above.y + BODY;
    if (w.vy < 0) w.vy *= -0.2;
  }

  for (const b of w.bits) {
    if (!b.taken && Math.abs(b.x - w.x) < 24 && Math.abs(b.y - w.y) < 26) {
      b.taken = true;
      w.bitsTaken++;
      w.events.push('bit');
    }
  }
  for (const s of w.spikes) {
    const cx = Math.max(s.x, Math.min(s.x + s.w, w.x));
    const cy = Math.max(s.top, w.y);
    if (Math.hypot(w.x - cx, w.y - cy) < BODY - 3) w.dead = 'crash';
  }
  if (w.y > VIEW.h + BODY) w.dead = 'fall';
  if (w.dead) w.events.push('dead');

  build(w, w.x + 1300);
  // Forget what is far behind.
  if (w.slabs.length > 40) w.slabs = w.slabs.filter((s) => s.x + s.w > w.x - 900);
  if (w.bits.length > 60) w.bits = w.bits.filter((b) => b.x > w.x - 700);
  if (w.spikes.length > 20) w.spikes = w.spikes.filter((s) => s.x + s.w > w.x - 700);
  return w;
}
