// The parts every fighter is built from: what each kind of hit does by default, and the shape of a move table.
import type { ActiveHit, Box, Hit, HitKind, Link, MoveId, MoveSpec } from '../types';

/** What a hit of this kind does unless a move says otherwise. The table is the feel of the game: change it here first. */
const FEEL: Record<HitKind, Omit<Hit, 'kind' | 'damage'>> = {
  light: { stun: 16, blockStun: 11, push: 1.5, lift: 0, guard: 6, stop: 5 },
  heavy: { stun: 28, blockStun: 17, push: 4.4, lift: 0, guard: 20, stop: 10 },
  launch: { stun: 44, blockStun: 15, push: 1.1, lift: 7, guard: 12, stop: 9 },
  spike: { stun: 40, blockStun: 16, push: 2.4, lift: -8, guard: 18, stop: 10 },
  blast: { stun: 44, blockStun: 18, push: 9, lift: 3, guard: 22, stop: 12 },
  trip: { stun: 40, blockStun: 13, push: 1.4, lift: 2.6, guard: 12, stop: 6 },
  shot: { stun: 20, blockStun: 13, push: 2.2, lift: 0, guard: 10, stop: 5 },
  beam: { stun: 26, blockStun: 14, push: 2.6, lift: 1.6, guard: 9, stop: 3 },
  super: { stun: 34, blockStun: 16, push: 0.8, lift: 0, guard: 6, stop: 3 },
};

/** The effect of a hit. */
export const hit = (kind: HitKind, damage: number, but: Partial<Hit> = {}): Hit => ({ kind, damage, ...FEEL[kind], ...but });

/** A box from `near` to `far` in front of him, between two heights. */
export const reach = (near: number, far: number, low: number, high: number): Box => ({ x: near, y: low, w: far - near, h: high - low });

/** A hit with a place and a time: hurts in steps `from` to `to`. */
export const strike = (kind: HitKind, from: number, to: number, box: Box, damage: number, but: Partial<ActiveHit> = {}): ActiveHit =>
  ({ ...hit(kind, damage), from, to, box, ...but });

/** A hit that finds the opponent wherever he is. Only used after something else has already caught him. */
export const onTarget = (at: number, damage: number, but: Partial<ActiveHit> = {}): ActiveHit =>
  strike('super', at, at + 1, { x: -20, y: -4, w: 40, h: 92 }, damage, { at: 'target', ...but });

export type Moves = Record<MoveId, MoveSpec>;

/** The strings of the buttons, the same for every fighter, so they are learned once. */
const TREE: Partial<Record<MoveId, Array<Omit<Link, 'from'>>>> = {
  light1: [{ press: 'light', to: 'light2', need: 'none' }, { press: 'heavy', to: 'launch', need: 'hit' }],
  light2: [{ press: 'light', to: 'light3', need: 'none' }, { press: 'heavy', to: 'mixA', need: 'touch' }],
  light3: [{ press: 'light', to: 'light4', need: 'none' }, { press: 'heavy', to: 'mixB', need: 'touch' }],
  heavy: [{ press: 'heavy', to: 'heavy2', need: 'none' }, { press: 'light', to: 'mixC', need: 'touch' }],
  heavy2: [{ press: 'heavy', to: 'heavy3', need: 'none' }, { press: 'light', to: 'mixD', need: 'touch' }],
  airLight: [{ press: 'light', to: 'airLight2', need: 'none' }, { press: 'heavy', to: 'airHeavy', need: 'none' }],
  airLight2: [{ press: 'light', to: 'airLight3', need: 'none' }, { press: 'heavy', to: 'airMix', need: 'touch' }],
  airLight3: [{ press: 'heavy', to: 'airHeavy', need: 'none' }],
};

/** A move as a fighter's file writes it. `link`: the step from which its strings go on; left out, two steps after the first hit. */
export type Draft = Omit<MoveSpec, 'id' | 'next'> & { link?: number };

/** Keep the button down and it turns into the big one. So `heavy` hits after step 9 and `shot` leaves him after step 10. */
const HOLD: Partial<Record<MoveId, MoveSpec['hold']>> = { heavy: { at: 9, into: 'smash' }, shot: { at: 10, into: 'beam' } };

/** One move, with its id and its strings. For the moves of a form. */
export function move(id: MoveId, { link, ...m }: Draft): MoveSpec {
  const from = link ?? (m.hits[0]?.to ?? 0) + 2;
  return { id, ...(HOLD[id] ? { hold: HOLD[id] } : {}), ...m, ...(TREE[id] ? { next: TREE[id]!.map((l) => ({ ...l, from })) } : {}) };
}
/** Fills in each move's id and strings, so a fighter's file only says what is special about it. */
export const table = <K extends MoveId>(moves: Record<K, Draft>): Record<K, MoveSpec> =>
  Object.fromEntries(Object.entries(moves).map(([id, m]) => [id, move(id as MoveId, m as Draft)])) as Record<K, MoveSpec>;
