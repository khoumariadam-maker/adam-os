// Bodies: states, speed, floor, and two fighters who can't stand in the same place.
import { inSuper } from './own';
import { ROSTER, specFor } from './roster';
import { RULES, type Fighter, type MoveId, type MoveSpec, type Side, type State, type World } from './types';
import { beyond } from './walls';

/** Where the other one was before anyone moved this step, so neither side gets to react first. */
export interface Seen {
  x: number; y: number; vx: number; vy: number; state: State; combo: number; body: number;
  /** Nothing can touch him. */
  safe: boolean;
  /** His super has caught the one who looks, and still has blows to come. */
  holds: boolean;
}

/** How much of its speed a body keeps each step. */
const GRIP = { rest: 0.68, slide: 0.86, attack: 0.8, air: 0.985, hang: 0.82 };
/** A slide of speed v goes v / SLIDES_FOR px, all together. */
export const SLIDES_FOR = 1 - GRIP.slide;
/** Someone blown across the stage flies flat: this share of his weight, as long as he is this fast. */
const FLAT = { weight: 0.38, from: 3 };
const SLIDES = new Set<State>(['hurt', 'blockstun', 'broken']);
const KEEPS = new Set<State>(['dash', 'backdash', 'crouch']);
/** States in which nothing pulls him down. */
const HANGS = new Set<State>(['dash', 'backdash', 'fly', 'chase', 'splat', 'strain']);
/** States he can be in on his own wings. Any other one ends the flight. */
const WINGED = new Set<State>(['fly', 'dash', 'backdash', 'attack', 'block', 'blockstun', 'strain']);
/** States in which the other one can walk through him. */
const GROUNDED = new Set<State>(['down', 'win', 'lose', 'chase']);
/** The moves that always keep him in the air. */
const FLOATS = new Set<MoveId>(['shot', 'special', 'beam']);
export const AIR_STRING = new Set<MoveId>(['airLight', 'airLight2', 'airLight3']);

export const specOf = (f: Fighter) => ROSTER[f.id];
export const moveOf = (f: Fighter): MoveSpec | null => (f.state === 'attack' && f.move ? specFor(f.id, f.form, f.move) : null);
export const foe = (w: World, f: Fighter) => w.fighters[(1 - f.side) as Side];
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Rounds a distance to 1/256 px the same way in both directions: a mirrored fight stays exactly mirrored. */
export const grid = (v: number) => (Math.sign(v) * Math.round(Math.abs(v) * 256)) / 256;
export const inStage = (x: number) => clamp(x, RULES.WALL, RULES.STAGE_W - RULES.WALL);
/** The form makes him faster, a sticky hit slower. */
export const pace = (f: Fighter) => (f.form ? specOf(f).form.speed : 1) * (f.slow.left > 0 ? f.slow.to : 1);
/** Nothing touches him in a dash. */
export const ghostly = (f: Fighter) => !!(specOf(f).dash.ghost || (f.form && specOf(f).form.ghost));
/** Blown flat across the stage. */
export const blown = (f: Fighter) => f.state === 'launched' && f.pain.kind === 'blast' && Math.abs(f.vx) > FLAT.from;

/** A super that caught him and still has blows to come holds him until they are through. */
export function held(w: World, f: Fighter): boolean {
  const o = foe(w, f);
  const m = moveOf(o);
  return w.phase === 'fight' && !!m && inSuper(o) && o.touched === 'hit' && f.combo.hits > 0 && m.hits.some((h, i) => h.at === 'target' && !(o.landed & (1 << i)));
}

/** `f` as the other one sees him. */
export const look = (w: World, f: Fighter): Seen => ({
  x: f.x, y: f.y, vx: f.vx, vy: f.vy, state: f.state, combo: f.combo.hits, body: specOf(f).body, safe: f.safe > 0, holds: held(w, foe(w, f)),
});

export function enter(f: Fighter, state: State) {
  if (f.state === 'dash' || f.state === 'backdash') {
    f.shotSafe = 0;
    if (ghostly(f)) f.safe = 0;
  }
  // A broken guard comes back half full however the stagger ends, so it can't break again at once.
  if (f.state === 'broken') f.guard = Math.max(f.guard, 60);
  if (!WINGED.has(state)) f.own.aloft = false;
  f.state = state;
  f.t = 0;
  f.move = null;
  f.stun = 0;
  f.overHold = 0;
}

/** Free again, wherever he is: on his feet, on his wings, or falling. */
export function release(f: Fighter) {
  enter(f, f.y <= 0 ? 'idle' : f.own.aloft && f.wings > 0 ? 'fly' : 'air');
}

/** Turns to the other one; not while they stand in the same spot, or he would turn round every step. */
export function faceFoe(f: Fighter, o: { x: number }) {
  if (Math.abs(o.x - f.x) > 3) f.face = o.x > f.x ? 1 : -1;
}

/** Off the floor and thrown: the one way anybody loses his feet. */
export function throwOff(f: Fighter, vx: number, vy: number) {
  enter(f, 'launched');
  f.spiked = false;
  f.vx = vx;
  f.vy = vy;
  f.y = Math.max(f.y, 0.01);
}

const drives = (m: MoveSpec, t: number) => !!m.motion?.some((go) => go.at <= t && go.vx !== undefined);
const lifts = (m: MoveSpec, t: number) => !!m.motion?.some((go) => go.at <= t && (go.vy !== undefined || go.warp));

/** Does this move keep him in the air right now? After a hit of an air string he falls with the one he hit. */
const floats = (f: Fighter, m: MoveSpec) => m.float || FLOATS.has(m.id) || (f.own.aloft && !(AIR_STRING.has(m.id) && f.touched === 'hit'));

/** Moves one body by its speed. Returns true on the step it reaches the floor. */
export function moveBody(w: World, f: Fighter): boolean {
  if (f.own.through) return beyond(f);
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
  f.y += f.vy;
  const guards = f.own.aloft && (f.state === 'block' || f.state === 'blockstun');
  if (guards || (move && floats(f, move))) {
    if (guards || !drives(move!, f.t)) f.vx *= guards ? GRIP.slide : GRIP.hang;
    if (guards || !lifts(move!, f.t)) f.vy *= GRIP.hang;
  } else if (!HANGS.has(f.state)) {
    if (f.state === 'launched' || (move && !drives(move, f.t))) f.vx *= GRIP.air;
    let g = specOf(f).gravity;
    if (f.state === 'launched') g *= (1 + 0.1 * f.combo.juggle) * (blown(f) ? FLAT.weight : 1);
    else if (f.state === 'air' && f.pad.charge && f.vy < 0 && w.phase === 'fight') g *= 1.7; // hold down to drop faster
    f.vy = Math.max(f.vy - g, -9);
  }
  if (f.y > RULES.CEILING) {
    f.y = RULES.CEILING;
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
const ghost = (f: Fighter) =>
  GROUNDED.has(f.state) || !!f.own.through || f.hp <= 0 || ((f.state === 'dash' || f.state === 'backdash') && ghostly(f)) || passes(f);

/** How much closer two bodies get when one of them is in the air. */
const SLIM = 12;

/** Nobody walks through anybody, and nobody leaves the picture. `before` is where both stood at the start of the step. */
export function keepApart(w: World, before: readonly [number, number]) {
  const [a, b] = w.fighters;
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
  // Someone outside, behind a broken wall, counts as standing at it.
  const [ax, bx] = [inStage(a.x), inStage(b.x)];
  const over = Math.abs(ax - bx) - RULES.MAX_GAP;
  if (over <= 0) return;
  const dir = ax > bx ? 1 : -1;
  const outA = Math.max(0, (ax - inStage(before[0])) * dir);
  const outB = Math.max(0, (inStage(before[1]) - bx) * dir);
  // Whoever walked away is held back; both did: half each, and a 1/256 px more rather than less. But nothing holds
  // someone who is blown across the stage: the other one is drawn along behind him.
  const [goA, goB] = [a, b].map((f) => blown(f) || !!f.own.through);
  const both = goA === goB && outA > 0 === outB > 0;
  const heldA = goA === goB ? outA > 0 : goB;
  const half = Math.ceil(over * 128) / 256;
  if (!a.own.through) a.x -= dir * (both ? half : heldA ? over : 0);
  if (!b.own.through) b.x += dir * (both ? half : heldA ? 0 : over);
}

/** How fast someone sinks who is too far above the other one, falling included, how softly that ends, and how many steps
 *  ahead he looks: a fall gets quicker than he may sink, so he starts early. */
const SINK = { most: 4, least: 0.3, ease: 0.25, ahead: 7 };

/** Nobody gets further above the other one than the picture is high. He stops there like at the ceiling, and if the lower
 *  one drops away he comes down after him. `before` is how high both were at the start of the step. */
export function keepLow(w: World, before: readonly [number, number]) {
  const [a, b] = w.fighters;
  if (a.y === b.y) return;
  const [f, o] = a.y > b.y ? [a, b] : [b, a];
  const limit = Math.max(0, o.y + Math.min(0, o.vy) * SINK.ahead) + RULES.MAX_RISE;
  // Who comes back from behind a broken wall starts out of sight anyway.
  if (f.y <= limit || f.own.through) return;
  // First his own way up is taken back, then he sinks by a part of what is left.
  f.y = Math.min(f.y, Math.max(before[f.side], limit));
  f.vy = Math.min(f.vy, 0);
  const over = f.y - limit;
  const fell = Math.max(0, before[f.side] - f.y);
  f.y -= Math.min(over, Math.max(over * SINK.ease, SINK.least), Math.max(0, SINK.most - fell));
}

/** Is he at the wall in direction `dir`? */
export const against = (x: number, dir: number) => (dir < 0 ? x <= RULES.WALL + 1 : x >= RULES.STAGE_W - RULES.WALL - 1);
