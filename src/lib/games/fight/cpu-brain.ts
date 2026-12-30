// What the CPU keeps in its head between two steps, and the hands it presses buttons with.
import { guessX, guessY, newEyes, recall, type Eyes, type Seen } from './cpu-eyes';
import { handsOf, wiseOf, type Hands } from './cpu-hands';
import { STYLE, type Style } from './cpu-style';
import { RULES, type Fighter, type MoveId, type PaidMove, type Pad, type Side, type Skill, type State, type World } from './types';

export type PlanKind =
  | 'rest' | 'walkIn' | 'sway' | 'leave' | 'guard' | 'string' | 'dashIn' | 'jumpIn' | 'charge' | 'hop' | 'backdash' | 'fly';

/** One idea and how far along it is. There is only ever one, and it is reused. */
export interface Plan {
  kind: PlanKind;
  t: number;
  /** Steps after which he gives up on it. */
  left: number;
  /** The string he has in mind (see cpu-style), and the next letter of it. For a flight: what he wants up there. */
  route: string;
  i: number;
  stage: number;
  /** Which way, for ideas that move. In screen directions. */
  dir: -1 | 0 | 1;
  /** Distance to stop at. For a string: 1 when he is set on it and won't be scared out of the first blow. */
  goal: number;
}

export type Tap = 'light' | 'heavy' | 'dash' | 'shot' | 'super';
export const TAPS: Tap[] = ['light', 'heavy', 'dash', 'shot', 'super'];

export interface Brain {
  side: Side;
  skill: Skill;
  hands: Hands;
  /** On Normal he has two pairs: his own, and sharper ones for someone who only hammers. */
  own: Hands;
  wise: Hands;
  rng: number;
  eyes: Eyes;
  /** His reaction right now, in steps, and the steps until it changes a little. */
  late: number;
  lateLeft: number;
  plan: Plan;
  /** Steps a finger stays down (above 0), or has to stay up (below 0). */
  finger: Record<Tap, number>;
  /** The way he walks, how long he keeps to it, and the way he last walked and when that ended. */
  dir: -1 | 0 | 1;
  dirLeft: number;
  lastDir: -1 | 0 | 1;
  since: number;
  /** Up or down on his wings, and how long he keeps to it. */
  rise: -1 | 0 | 1;
  riseLeft: number;
  /** The attack he was in a step ago, to notice when the next one starts. */
  move: MoveId | null;
  moveT: number;
  /** The last thing he decided to react to (or not), and what he wants to do about it. */
  threat: number;
  answer: Answer;
  answerAge: number;
  /** The last opening he thought about. */
  opening: number;
  /** Steps since block went down in a nervous double press, or -1. */
  double: number;
  /** Steps he has been blocking without a break. */
  blocking: number;
  /** While he is held by a block: what he does the moment he is free, and how many steps late. A block that lets go
   *  means the string is over, and that is his turn. Judged once per blow. */
  turn: 'hit' | 'heavy' | 'away' | 'stay' | null;
  turnLate: number;
  /** He knows this string and waits for the end of it. */
  waits: boolean;
  /** The state he was in a step ago, and its age. */
  was: State;
  wasT: number;
  /** What he will do when he can act again after a hit. */
  wake: 'guard' | 'light' | 'jump' | 'away' | null;
  /** This round he wants his form, and keeps the meter for it. */
  vow: boolean;
  /** Someone flies away from his fist: 0 not yet decided, 1 he goes after him, -1 he doesn't. */
  hunt: -1 | 0 | 1;
  huntIn: number;
  /** In someone's combo: the steps until he vanishes out of it, or -1: he takes it. 0: not decided. */
  leaveIn: number;
  /** While two beams are locked: steps until the next press, steps the finger stays down, and which one it is. */
  mashIn: number;
  mashDown: number;
  mashKey: 0 | 1;
  /** How often he has seen the other one fire a beam. */
  beams: number;
  /** What he has learned about the other one: the share of time he swings when they are close, 0 to 1. */
  wild: number;
  /** Steps since he last did something: attacked, dashed, shot, charged. */
  quiet: number;
}
export type Answer = 'none' | 'guard' | 'jump' | 'away' | 'hit' | 'shoot' | 'beam' | 'rise' | 'catch' | 'step';

/** `ease` takes the edge off: 0 is the plain difficulty, 1 has the hands of Easy. `touch`: the other one plays on glass,
 *  where nobody can hammer a button as fast, so he presses slower too when two beams lock. */
export function newBrain(side: Side, skill: Skill, seed: number, ease = 0, touch = false): Brain {
  const hands = handsOf(skill, ease);
  if (touch) hands.mash *= 0.75;
  const wise = skill === 'normal' ? { ...wiseOf(hands, ease), mash: hands.mash } : hands;
  return {
    side, skill, hands, own: hands, wise, rng: (seed ^ (side ? 0x5bd1e995 : 0x1b873593)) >>> 0, eyes: newEyes(), late: Math.round(hands.late[1]), lateLeft: 0,
    plan: { kind: 'rest', t: 0, left: 0, route: '', i: 0, stage: 0, dir: 0, goal: 0 },
    finger: { light: 0, heavy: 0, dash: 0, shot: 0, super: 0 }, dir: 0, dirLeft: 0, lastDir: 0, since: 99, rise: 0, riseLeft: 0,
    move: null, moveT: 0, threat: -1, answer: 'none', answerAge: 999, opening: -1, double: -1, blocking: 0, turn: null, turnLate: 0, waits: false, was: 'idle', wasT: 0, wake: null,
    vow: false, hunt: 0, huntIn: 0, leaveIn: 0, mashIn: 0, mashDown: 0, mashKey: 0, beams: 0, wild: 0.3, quiet: 0,
  };
}

/** mulberry32, kept in the brain so the same seed always gives the same player. */
export function rnd(b: Brain): number {
  b.rng = (b.rng + 0x6d2b79f5) >>> 0;
  let t = b.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const between = (b: Brain, lo: number, hi: number) => lo + rnd(b) * (hi - lo);
export const pick = <T,>(b: Brain, list: readonly T[]): T => list[Math.floor(rnd(b) * list.length)];

/** Everything one step of thinking needs. */
export interface Now {
  b: Brain;
  w: World;
  me: Fighter;
  /** The page he reads, how old it is in steps of the fight, and where he thinks the other one is now. */
  seen: Seen;
  lag: number;
  ox: number;
  oy: number;
  gap: number;
  toward: 1 | -1;
  /** Floor left behind him, and behind the other one. */
  room: number;
  his: number;
  hands: Hands;
  style: Style;
  out: Pad;
  /** Set by `walk`: the stick was thought of in this step. */
  steered: boolean;
}

export function sense(b: Brain, w: World, out: Pad): Now {
  const me = w.fighters[b.side];
  const seen = recall(b.eyes, b.late);
  const lag = b.eyes.tick - seen.tick;
  const ox = guessX(seen, lag);
  const toward = ox >= me.x ? 1 : -1;
  return {
    b, w, me, seen, lag, ox, oy: guessY(seen, lag), gap: Math.abs(ox - me.x), toward,
    room: toward > 0 ? me.x : RULES.STAGE_W - me.x, his: toward > 0 ? RULES.STAGE_W - ox : ox, hands: b.hands, style: STYLE[me.id], out, steered: false,
  };
}

export function plan(b: Brain, kind: PlanKind, left: number, route = '', goal = 0): true {
  Object.assign(b.plan, { kind, t: 0, left: Math.round(left), route, i: 0, stage: 0, dir: 0, goal });
  return true;
}

/** Nobody holds the stick any more. */
export function letGo(n: Now) {
  const { b } = n;
  if (n.steered || !b.dir) return;
  b.lastDir = b.dir;
  b.since = 0;
  b.dir = 0;
  b.dirLeft = 0;
}

/** Presses a button like a finger does: down for a few steps, then up for a few. Calling it again keeps tapping. */
export function tap(b: Brain, button: Tap) {
  if (b.finger[button] === 0) b.finger[button] = 4 + Math.floor(rnd(b) * 3);
}

/** Walks, but never changes direction like a machine: each way is kept for a while. `now` is for dashes and combos. */
export function walk(n: Now, dir: -1 | 0 | 1, now = false) {
  const { b } = n;
  n.steered = true;
  if (dir !== b.dir && (now || b.dirLeft <= 0)) {
    // The same way again right after letting go would be a double tap, and that is a dash.
    if (dir && dir === b.lastDir && b.since < 16 && (!now || n.me.y > 0)) dir = 0;
    if (b.dir) {
      b.lastDir = b.dir;
      b.since = 0;
    }
    b.dir = dir;
    b.dirLeft = dir ? between(b, 13, 26) : between(b, 6, 12);
  }
  n.out.left = b.dir < 0;
  n.out.right = b.dir > 0;
}

/** Up or down in flight, held for a while too. */
export function climb(n: Now, dir: -1 | 0 | 1) {
  const { b } = n;
  if (dir !== b.rise && b.riseLeft <= 0) {
    b.rise = dir;
    b.riseLeft = between(b, 8, 16);
  }
  n.out.up = b.rise > 0;
  n.out.charge = b.rise < 0;
}

/** Can he do anything at all on the ground, or on his wings? */
export const canAct = (f: Fighter) => f.y <= 0 && (f.state === 'idle' || f.state === 'walk' || f.state === 'back' || f.state === 'block' || f.state === 'charge');
export const aloft = (f: Fighter) => f.y > 0 && (f.state === 'fly' || f.state === 'block');
export const flying = (f: Fighter) => f.state === 'air' || f.state === 'crouch';

/** Has he the charge for it now? */
export const can = (f: Fighter, m: PaidMove) => f.charge >= RULES.COST[m][f.form ? 1 : 0];
/** The meter is for the change, and only for that. */
export const saving = ({ me, b }: Now) => !me.form && !me.rest && b.vow && me.charge >= 25;
