// What the pads say: presses, remembered for a few steps, and the double tap that dashes.
import { BUTTONS, RULES, type Button, type Fighter, type Pad } from './types';

/** "Long ago" for every age counted here. */
export const LONG = 999;
/** Two taps of the same direction within this many steps are a dash. */
const TAP_WINDOW = 14;
/** Pressing block again sooner than this is no perfect block, so hammering the button doesn't pay. */
const BLOCK_MASH = 18;
/** Down still counts for a press this many steps after it was let go. */
const DOWN_MEMORY = 8;
/** A press made early in a move waits this long for the string to go on: longer than any other press is remembered. */
const EARLY = 20;

/** Reads a pad. While `frozen` (hitstop, a flash) presses still come in but don't get old. */
export function readPad(f: Fighter, pad: Pad, frozen: boolean) {
  if (!frozen) {
    for (const b of BUTTONS) if (f.pressed[b] < LONG) f.pressed[b]++;
    if (f.blockAge < LONG) f.blockAge++;
    if (f.own.down < LONG) f.own.down++;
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
      if (b === 'block') f.blockAge = f.blockAge <= BLOCK_MASH ? RULES.PERFECT_WINDOW + 1 : 0;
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
export const low = (f: Fighter, b: Button) => f.own.down - f.pressed[b] <= DOWN_MEMORY;

/** Is the button that began his move still down, without having been let go since? */
export const stillHeld = (f: Fighter, b: Button) => f.pad[b] && f.pressed[b] >= LONG;

/** Oldest press first, so "heavy, then jump" typed during a hitstop comes out in that order. Ties: this order. */
const ORDER: Button[] = ['dash', 'up', 'shot', 'heavy', 'light'];

/** The remembered presses, in the order they should be tried. Super always goes first. In the middle of a move that is
 *  `since` steps old, light and heavy are remembered from its start, so a string typed too fast still comes out. */
export function remembered(f: Fighter, since = 0): Button[] {
  const early = Math.max(RULES.BUFFER, Math.min(since, EARLY));
  const list = ORDER.filter((b) => f.pressed[b] <= (b === 'light' || b === 'heavy' ? early : RULES.BUFFER)).sort((a, b) => f.pressed[b] - f.pressed[a]);
  if (f.pressed.super <= RULES.BUFFER) list.unshift('super');
  return list;
}

export const used = (f: Fighter, b: Button) => {
  f.pressed[b] = LONG;
  if (b === 'dash' && f.tap.age < 0) f.tap.age = LONG;
};
