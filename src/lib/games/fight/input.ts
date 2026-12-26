// What the pads say: presses, remembered for a few steps, and the double tap that dashes.
import { BUTTONS, RULES, type Button, type Fighter, type Pad } from './types';

/** "Long ago" for every age counted here. */
export const LONG = 999;
/** Two taps of the same direction within this many steps are a dash. */
const TAP_WINDOW = 14;
/** Pressing block again sooner than this is no perfect block, so hammering the button doesn't pay. */
const BLOCK_MASH = 18;

/** Reads a pad. While `frozen` (hitstop, a flash) presses still come in but don't get old. */
export function readPad(f: Fighter, pad: Pad, frozen: boolean) {
  if (!frozen) {
    for (const b of BUTTONS) if (f.pressed[b] < LONG) f.pressed[b]++;
    if (f.blockAge < LONG) f.blockAge++;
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

/** Oldest press first, so "heavy, then jump" typed during a hitstop comes out in that order. Ties: this order. */
const ORDER: Button[] = ['dash', 'up', 'shot', 'heavy', 'light'];

/** The remembered presses, in the order they should be tried. Super always goes first. */
export function remembered(f: Fighter): Button[] {
  const list = ORDER.filter((b) => f.pressed[b] <= RULES.BUFFER).sort((a, b) => f.pressed[b] - f.pressed[a]);
  if (f.pressed.super <= RULES.BUFFER) list.unshift('super');
  return list;
}

export const used = (f: Fighter, b: Button) => {
  f.pressed[b] = LONG;
  if (b === 'dash' && f.tap.age < 0) f.tap.age = LONG;
};
