// Who plays how: what each fighter likes to do, and the strings he goes for.
import type { FighterId, MoveId } from './types';

export { easeOf } from './cpu-hands';

export interface Style {
  /** The distance he likes to wait at. */
  room: [number, number];
  /** How much he likes each idea. 1 is normal. */
  walkIn: number;
  dashIn: number;
  jumpIn: number;
  poke: number;
  heavy: number;
  sweep: number;
  shot: number;
  beam: number;
  charge: number;
  guard: number;
  sway: number;
  fly: number;
  chase: number;
  /** Chance to get away again after a string, hit or blocked. */
  leave: number;
  /** Chance that a dash carries him past the other one or away again instead of hitting. */
  trick: number;
  /** His special: from where to where it makes sense, how much he likes it, and how much more while the other one is on the
   *  floor. `high`: it finds someone in the air too. */
  special: { near: number; far: number; like: number; down: number; high?: boolean };
  /** His special stops a blow: how often he answers one with it. */
  stop?: number;
  /** His strings, each with how good one has to be to know it: 0 anyone, 1 Easy, 3 Normal, 5 Hard. Letters: see cpu-strings. */
  strings: ReadonlyArray<readonly [number, string]>;
  /** The blows a super or a final still catches him after. check-balance tries them all. */
  ends: { super: readonly MoveId[]; final: readonly MoveId[] };
}

export const STYLE: Record<FighterId, Style> = {
  // A bit of everything, and he likes a full meter.
  adam: {
    room: [70, 130], walkIn: 1.1, dashIn: 0.5, jumpIn: 0.8, poke: 2.6, heavy: 0.3, sweep: 1, shot: 1.4, beam: 1.2, charge: 1.2, guard: 1.2, sway: 0.7, fly: 0.6, chase: 1, leave: 0.15, trick: 0.1,
    special: { near: 40, far: 90, like: 1.4, down: 2.4 },
    strings: [[0, 'll'], [1, 'llll'], [1, 'lll'], [2, 'llh'], [2, 'hhh'], [2, 'lhjll'], [3, 'hhl'], [3, 'lllhjllh'], [4, 'hl.hhl'], [4, 'lhjlllh'], [5, 'hhljlllh'], [5, 'lllhjlllh'], [5, 'llh']],
    ends: { super: ['light2', 'light3', 'mixB', 'heavy', 'heavy2', 'heavy3', 'mixC', 'mixD'], final: ['light2', 'light3', 'heavy', 'heavy2', 'mixC'] },
  },
  // In, two or three quick hits, out again. Wires for whoever comes after him.
  spider: {
    room: [80, 150], walkIn: 0.6, dashIn: 2, jumpIn: 1.6, poke: 1.2, heavy: 0.6, sweep: 1, shot: 0.8, beam: 0.7, charge: 0.8, guard: 1, sway: 1.3, fly: 1.1, chase: 1.1, leave: 0.6, trick: 0.2,
    special: { near: 80, far: 170, like: 0.8, down: 1.8 },
    strings: [[0, 'll'], [1, 'llll'], [1, 'lll'], [2, 'llh'], [2, 'lhjll'], [3, 'lllh'], [3, 'hhl'], [3, 'lhjllh'], [4, 'hljllh'], [4, 'llhjllh'], [5, 'hljlllh'], [5, 'llhjlllh'], [5, 'hhh']],
    ends: { super: ['light3', 'light4', 'mixA', 'mixB', 'heavy', 'heavy2', 'heavy3', 'mixD'], final: ['light3', 'light4', 'mixA', 'mixB', 'heavy', 'heavy2', 'heavy3', 'mixD'] },
  },
  // Walks at you behind his guard, rings first, and brings back whoever leaves.
  watchdog: {
    room: [60, 170], walkIn: 2, dashIn: 0.5, jumpIn: 0.3, poke: 0.9, heavy: 1.8, sweep: 0.8, shot: 1.5, beam: 1, charge: 0.9, guard: 1.2, sway: 0.4, fly: 0.35, chase: 0.8, leave: 0.06, trick: 0,
    special: { near: 90, far: 205, like: 1.8, down: 0.2 },
    strings: [[0, 'll'], [1, 'llll'], [1, 'h'], [2, 'hhh'], [2, 'hl'], [3, 'hhl'], [3, 'llh'], [3, 'lllh'], [4, 'lhjllh'], [4, 'hl.hhh'], [5, 'hl.lllh'], [5, 'hhh'], [5, 'hljlllh']],
    ends: { super: ['light3', 'light4', 'launch', 'mixA', 'heavy', 'heavy2', 'heavy3', 'mixC'], final: ['light3', 'light4', 'mixA', 'heavy', 'heavy2', 'heavy3', 'mixC'] },
  },
  // Never where you left him.
  null: {
    room: [100, 190], walkIn: 0.6, dashIn: 1.2, jumpIn: 0.8, poke: 1.8, heavy: 1, sweep: 0.9, shot: 1.5, beam: 0.9, charge: 1, guard: 1.2, sway: 1, fly: 0.7, chase: 1.1, leave: 0.25, trick: 0.4,
    special: { near: 0, far: 52, like: 1.5, down: 0.6 },
    strings: [[0, 'll'], [1, 'llll'], [1, 'lll'], [2, 'lllh'], [2, 'lhjll'], [3, 'hhh'], [3, 'hhl'], [3, 'hljllh'], [4, 'lhjlllh'], [4, 'llh.hhh'], [5, 'hl.hhh'], [5, 'hljlllh'], [5, 'hhhclllh']],
    ends: { super: ['light3', 'mixA', 'heavy', 'heavy2', 'mixC'], final: ['light3', 'light4', 'launch', 'mixA', 'mixB', 'heavy', 'heavy2', 'heavy3', 'mixC'] },
  },
  // Keeps you at the end of her cable, and pulls the floor from under you.
  baud: {
    room: [80, 170], walkIn: 0.9, dashIn: 0.3, jumpIn: 0.3, poke: 1.2, heavy: 1.2, sweep: 1.6, shot: 1.6, beam: 1, charge: 1.2, guard: 1.2, sway: 0.9, fly: 0.35, chase: 0.6, leave: 0.55, trick: 0,
    special: { near: 80, far: 215, like: 1.7, down: 0.3 },
    strings: [[0, 'll'], [1, 'llll'], [1, 'lll'], [2, 'lllh'], [2, 'llh'], [2, 'hl'], [3, 'hhl'], [3, 'hhh'], [3, 'hl.llll'], [4, 'lhjllh'], [5, 'hl.hhh'], [5, 'hl.lllh'], [5, 'lhjlllh']],
    ends: { super: ['light3', 'mixB', 'heavy', 'heavy2', 'heavy3', 'mixC'], final: ['light3', 'launch', 'heavy', 'heavy2', 'heavy3', 'mixC', 'mixD'] },
  },
  // Lives in the air, comes down on you, and is up again.
  ping: {
    room: [80, 150], walkIn: 0.6, dashIn: 1.6, jumpIn: 2, poke: 1, heavy: 0.6, sweep: 0.9, shot: 1.1, beam: 0.7, charge: 0.8, guard: 0.8, sway: 1.1, fly: 3, chase: 1.2, leave: 0.55, trick: 0.2,
    special: { near: 30, far: 105, like: 1.2, down: 0.2, high: true },
    strings: [[0, 'll'], [1, 'llll'], [1, 'lll'], [2, 'lhjll'], [2, 'lhjllh'], [2, 'llh'], [3, 'lllh'], [3, 'hhl'], [3, 'lhjlllh'], [4, 'hl.hhl'], [4, 'hljllh'], [5, 'hhhjlllh'], [5, 'hljlllh'], [5, 'lhjlllh']],
    ends: { super: ['light3', 'launch', 'mixA', 'heavy', 'heavy2', 'heavy3', 'mixC', 'mixD'], final: ['light3', 'launch', 'mixA', 'heavy', 'heavy2', 'heavy3', 'mixC', 'mixD'] },
  },
  // Comes closer, whatever you throw. Holds up a hand for whoever swings first.
  firewall: {
    room: [40, 110], walkIn: 2.2, dashIn: 0.9, jumpIn: 0.3, poke: 1, heavy: 2, sweep: 0.8, shot: 0.8, beam: 0.7, charge: 0.8, guard: 0.9, sway: 0.3, fly: 0.3, chase: 0.9, leave: 0, trick: 0,
    special: { near: 0, far: 60, like: 0.3, down: 0 }, stop: 0.3,
    strings: [[0, 'll'], [1, 'llll'], [1, 'h'], [2, 'hhh'], [2, 'hl'], [3, 'llh'], [3, 'hhl'], [3, 'lllh'], [4, 'lhjllh'], [4, 'hhl'], [5, 'lhjlllh'], [5, 'hhh']],
    ends: { super: ['light3', 'launch', 'mixA', 'mixB', 'heavy', 'heavy2', 'heavy3'], final: ['light3', 'launch', 'mixA', 'mixB', 'heavy', 'heavy2'] },
  },
  // Appointments first, then he comes to see them kept.
  cron: {
    room: [80, 150], walkIn: 0.8, dashIn: 0.9, jumpIn: 0.6, poke: 1.1, heavy: 1.5, sweep: 1.1, shot: 1.4, beam: 1.1, charge: 1, guard: 0.9, sway: 0.9, fly: 0.7, chase: 0.9, leave: 0.4, trick: 0.05,
    special: { near: 50, far: 228, like: 1.6, down: 1.6, high: true },
    strings: [[0, 'll'], [1, 'llll'], [1, 'lll'], [2, 'llh'], [2, 'hhh'], [2, 'hl'], [3, 'hhl'], [3, 'lllhjllh'], [4, 'lhjllh'], [4, 'hhl'], [5, 'lhjlllh'], [5, 'lllhjlllh'], [5, 'hhh']],
    ends: { super: ['light3', 'light4', 'launch', 'mixB', 'heavy', 'heavy2', 'heavy3'], final: ['light3', 'light4', 'launch', 'mixB', 'heavy', 'heavy2', 'heavy3'] },
  },
};
