// What the pads say: presses, remembered for a few steps, and the double tap that dashes.
import { BUTTONS, RULES, type Button, type Fighter, type MoveId, type Pad } from './types';

/** "Long ago" for every age counted here. */
export const LONG = 999;
/** Two taps of the same direction within this many steps are a dash. */
const TAP_WINDOW = 14;
/** Pressing block again sooner than this is no perfect block, so hammering the button doesn't pay. */
const BLOCK_MASH = 18;
/** Down still counts for a press this many steps after it was let go. */
const DOWN_MEMORY = 8;
/** A press made in the middle of a move, or left over from the move before it, waits this long for the string to go on. */
const EARLY = 40;
/** So many blows can still follow in a string, and so many presses wait at most. More of them would only come out where he no longer wants them. */
const ROOM: Partial<Record<MoveId, number>> = { light1: 3, light2: 2, light3: 1, heavy: 2, heavy2: 1, airLight: 3, airLight2: 2, airLight3: 1 };
const room = (f: Fighter) => (f.state !== 'attack' ? 3 : (f.move && ROOM[f.move]) || 1);

function typed(f: Fighter, b: 'light' | 'heavy') {
  const list = f.own.typed;
  // No room for another: the last one makes way, so someone who hammers light and then wants heavy gets it.
  if (list.length >= room(f)) list.pop();
  list.push({ b, age: 0 });
}

/** Reads a pad. While `frozen` (hitstop, a flash) presses still come in but don't get old. */
export function readPad(f: Fighter, pad: Pad, frozen: boolean) {
  if (!frozen) {
    for (const b of BUTTONS) if (f.pressed[b] < LONG) f.pressed[b]++;
    if (f.blockAge < LONG) f.blockAge++;
    if (f.own.down < LONG) f.own.down++;
    for (const p of f.own.typed) p.age++;
    if (f.own.typed.length && f.own.typed[0].age > EARLY) f.own.typed.shift();
    // A double tap waits below zero until it is used; at zero it is forgotten.
    if (f.tap.age < LONG && ++f.tap.age === 0) f.tap.age = LONG;
  }
  // Both ways on the same step is no tap: it would favour one side.
  const left = pad.left && !f.pad.left;
  if (left !== (pad.right && !f.pad.right)) tapped(f, left ? -1 : 1);
  for (const b of BUTTONS) {
    const held = !!pad[b];
    if (held && !f.pad[b]) {
      f.pressed[b] = 0;
      if (b === 'block') {
        f.blockAge = f.blockAge <= BLOCK_MASH ? RULES.PERFECT_WINDOW + 1 : 0;
        // He has changed his mind: the rest of the string is off.
        f.own.typed = [];
      }
      if (b === 'light' || b === 'heavy') typed(f, b);
    }
    f.pad[b] = held;
  }
  if (f.pad.charge) f.own.down = 0;
}

function tapped(f: Fighter, dir: -1 | 1) {
  if (f.tap.dir === dir && f.tap.age >= 0 && f.tap.age <= TAP_WINDOW) {
    f.pressed.dash = 0;
    f.tap.age = -(RULES.BUFFER + 1);
  } else f.tap = { dir, age: 0 };
}

export const heldDir = (f: Fighter): -1 | 0 | 1 => (f.pad.left === f.pad.right ? 0 : f.pad.left ? -1 : 1);

/** Which way a dash goes: the double tap, else the held direction, else forward. */
export const dashDir = (f: Fighter): -1 | 1 => (f.tap.age < 0 && f.tap.dir) || heldDir(f) || f.face;

/** Was down held when he pressed this button, or let go only just before? */
export const low = (f: Fighter, b: Button) => f.own.down - (f.own.typed.find((p) => p.b === b)?.age ?? f.pressed[b]) <= DOWN_MEMORY;

/** Is the button that began his move still down, without having been let go since? */
export const stillHeld = (f: Fighter, b: Button) => f.pad[b] && f.pressed[b] >= LONG;

/** Oldest press first, so "heavy, then jump" typed during a hitstop comes out in that order. Ties: this order. */
const ORDER: Button[] = ['dash', 'up', 'shot', 'heavy', 'light'];

/** The remembered presses, in the order they should be tried. Super always goes first. In the middle of a move that is
 *  `since` steps old, light and heavy are remembered from its start, so a string typed too fast still comes out. */
export function remembered(f: Fighter, since = 0): Button[] {
  const early = Math.max(RULES.BUFFER, Math.min(since, EARLY));
  const age = (b: Button) => (b === 'light' || b === 'heavy' ? f.own.typed.find((p) => p.b === b && p.age <= early)?.age ?? LONG : f.pressed[b] <= RULES.BUFFER ? f.pressed[b] : LONG);
  const list = ORDER.filter((b) => age(b) < LONG).sort((a, b) => age(b) - age(a));
  if (f.pressed.super <= RULES.BUFFER) list.unshift('super');
  return list;
}

export const used = (f: Fighter, b: Button) => {
  const i = f.own.typed.findIndex((p) => p.b === b);
  // What he typed after it belongs to the move that begins now, however early it came.
  if (i >= 0) f.own.typed = f.own.typed.slice(i + 1, i + 1 + room(f)).map((p) => ({ b: p.b, age: 0 }));
  if (!f.own.typed.some((p) => p.b === b)) f.pressed[b] = LONG;
  if (b === 'dash' && f.tap.age < 0) f.tap.age = LONG;
};
