// Bodies: states, speed, floor, walls, and two fighters who can't stand in the same place.
import { ROSTER } from './roster';
import { RULES, type Fighter, type MoveSpec, type Side, type State, type World } from './types';

/** Where the other one was before anyone moved this step, so neither side gets to react first. */
export interface Seen { x: number; y: number; state: State; combo: number; body: number }

/** Highest anyone goes, so the head stays in the picture. */
const CEILING = 150;
/** How much of its speed a body keeps each step. */
const GRIP = { rest: 0.68, slide: 0.86, attack: 0.8, air: 0.985 };
const SLIDES = new Set<State>(['hurt', 'blockstun', 'broken']);
const KEEPS = new Set<State>(['dash', 'backdash', 'crouch']);
/** States in which the other one can walk through him. */
const GROUNDED = new Set<State>(['down', 'win', 'lose']);

export const specOf = (f: Fighter) => ROSTER[f.id];
export const moveOf = (f: Fighter): MoveSpec | null => (f.state === 'attack' && f.move ? ROSTER[f.id].moves[f.move] : null);
export const foe = (w: World, f: Fighter) => w.fighters[(1 - f.side) as Side];
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Rounds a distance to 1/256 px the same way in both directions: a mirrored fight stays exactly mirrored. */
const grid = (v: number) => (Math.sign(v) * Math.round(Math.abs(v) * 256)) / 256;
export const inStage = (x: number) => clamp(x, RULES.WALL, RULES.STAGE_W - RULES.WALL);
/** Overclock makes him faster, a sticky hit slower. */
export const pace = (f: Fighter) => (f.over > 0 ? 1.18 : 1) * (f.slow.left > 0 ? f.slow.to : 1);

export function enter(f: Fighter, state: State) {
  if (f.state === 'dash' || f.state === 'backdash') {
    f.shotSafe = 0;
    if (specOf(f).dash.ghost) f.safe = 0;
  }
  // A broken guard comes back half full however the stagger ends, so it can't break again at once.
  if (f.state === 'broken') f.guard = Math.max(f.guard, 60);
  f.state = state;
  f.t = 0;
  f.move = null;
  f.stun = 0;
  f.overHold = 0;
}

/** Turns to the other one; not while they stand in the same spot, or he would turn round every step. */
export function faceFoe(f: Fighter, o: Seen) {
  if (Math.abs(o.x - f.x) > 3) f.face = o.x > f.x ? 1 : -1;
}

const drives = (m: MoveSpec, t: number) => !!m.motion?.some((go) => go.at <= t && go.vx !== undefined);

/** Moves one body by its speed. Returns true on the step it reaches the floor. */
export function moveBody(w: World, f: Fighter): boolean {
  const spec = specOf(f);
  const move = moveOf(f);
  const airborne = f.y > 0 || f.vy > 0;
  f.x = inStage(f.x + grid(f.vx + (f.shove ?? 0)));
  if (f.shove) f.shove = Math.abs(f.shove) < 0.1 ? 0 : f.shove * GRIP.slide;
  if (!airborne) {
    f.vy = 0;
    // A move that sets its own speed keeps it until it sets another; everything else slides to a stop.
    if (!KEEPS.has(f.state) && !(move && drives(move, f.t))) f.vx *= move ? GRIP.attack : SLIDES.has(f.state) ? GRIP.slide : GRIP.rest;
    if (Math.abs(f.vx) < 0.05) f.vx = 0;
    return false;
  }
  const hangs = move?.float || f.state === 'dash' || f.state === 'backdash';
  if (f.state === 'launched' || (move && !drives(move, f.t))) f.vx *= GRIP.air;
  f.y += f.vy;
  if (!hangs) {
    let g = spec.gravity;
    if (f.state === 'launched') g *= 1 + 0.1 * f.combo.juggle;
    else if (f.move === 'shot') g *= 0.55;
    else if (f.state === 'air' && f.pad.charge && f.vy < 0 && w.phase === 'fight') g *= 1.7; // hold down to drop faster
    f.vy = Math.max(f.vy - g, -9);
  }
  if (f.y > CEILING) {
    f.y = CEILING;
    f.vy = Math.min(f.vy, 0);
  }
  if (f.y > 0) return false;
  f.y = 0;
  f.vy = Math.min(f.vy, 0);
  return true;
}

/** A super that caught someone and jumps around him goes through him. */
const passes = (f: Fighter) => {
  const m = moveOf(f);
  return !!m?.follow && f.touched === 'hit' && f.t >= m.follow.from;
};

/** How much closer two bodies get when one of them is in the air. */
const SLIM = 12;

/** Nobody walks through anybody, and nobody leaves the picture. `before` is where both stood at the start of the step. */
export function keepApart(w: World, before: readonly [number, number]) {
  const [a, b] = w.fighters;
  const ghost = (f: Fighter) => GROUNDED.has(f.state) || (f.state === 'launched' && f.hp <= 0) || ((f.state === 'dash' || f.state === 'backdash') && !!specOf(f).dash.ghost) || passes(f);
  // Off the floor there is less in the way: everyone but Watchdog can jump over everyone.
  const room = specOf(a).body + specOf(b).body - (a.y > 0 || b.y > 0 ? SLIM : 0);
  const lap = room - Math.abs(a.x - b.x);
  if (lap > 0 && Math.abs(a.y - b.y) < 52 && !ghost(a) && !ghost(b)) {
    // A few px per step, so landing on someone's head slides off instead of jumping aside.
    // On the very same spot, looking the same way, any fixed side will do: it is the same for both in a mirror.
    const dir = Math.sign(a.x - b.x) || Math.sign(before[0] - before[1]) || (a.face === b.face ? 1 : -a.face);
    const push = grid(Math.min(lap / 2, 3.5));
    a.x = inStage(a.x + dir * push);
    b.x = inStage(b.x - dir * push);
    // Someone with his back to the wall stays put, and the other one gives way for both.
    const left = Math.min(room - Math.abs(a.x - b.x), push);
    if (left > 0) {
      if (against(b.x, -dir)) a.x = inStage(a.x + dir * left);
      else if (against(a.x, dir)) b.x = inStage(b.x - dir * left);
    }
  }
  const over = Math.abs(a.x - b.x) - RULES.MAX_GAP;
  if (over > 0) {
    const dir = a.x > b.x ? 1 : -1;
    const outA = Math.max(0, (a.x - before[0]) * dir);
    const outB = Math.max(0, (before[1] - b.x) * dir);
    const both = outA > 0 === outB > 0;
    // Whoever walked away is held back. Both did: half each, and a 1/256 px more rather than less.
    const half = Math.ceil(over * 128) / 256;
    a.x -= dir * (both ? half : outA > 0 ? over : 0);
    b.x += dir * (both ? half : outB > 0 ? over : 0);
  }
}

/** Is he at the wall in direction `dir`? */
export const against = (x: number, dir: number) => (dir < 0 ? x <= RULES.WALL + 1 : x >= RULES.STAGE_W - RULES.WALL - 1);
