// The parts every fighter is built from: what each kind of hit does by default, and the shape of a move table.
import type { ActiveHit, Box, Hit, HitKind, MoveId, MoveSpec } from '../types';

/** What a hit of this kind does unless a move says otherwise. The table is the feel of the game: change it here first. */
const FEEL: Record<HitKind, Omit<Hit, 'kind' | 'damage'>> = {
  light: { stun: 16, blockStun: 11, push: 1.5, lift: 0, guard: 6, stop: 5 },
  heavy: { stun: 28, blockStun: 17, push: 4.4, lift: 0, guard: 20, stop: 10 },
  launch: { stun: 44, blockStun: 15, push: 1.1, lift: 7, guard: 12, stop: 9 },
  spike: { stun: 40, blockStun: 16, push: 2.4, lift: -8, guard: 18, stop: 10 },
  shot: { stun: 20, blockStun: 13, push: 2.2, lift: 0, guard: 10, stop: 5 },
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

/** Fills in each move's id, so a fighter's file only says what is special about it. */
export const table = (moves: Record<MoveId, Omit<MoveSpec, 'id'>>): Moves =>
  Object.fromEntries(Object.entries(moves).map(([id, m]) => [id, { id, ...m }])) as Moves;
