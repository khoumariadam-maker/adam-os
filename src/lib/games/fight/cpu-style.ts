// Who plays how. HANDS is how good the player behind the fighter is, STYLE is what each fighter likes to do.
import type { FighterId, Skill } from './types';

export interface Hands {
  /** How late he sees things, in steps. It wanders between the two during a match. */
  late: [number, number];
  /** Chance to answer a blow, a shot or a jump that he saw coming. */
  answer: number;
  /** Chance that he presses block cleanly. A clean press can become a perfect block; a nervous double press can't. */
  perfect: number;
  /** How often he blocks on a hunch, up close. */
  hunch: number;
  /** Chance to use an opening: a missed heavy, a broken guard, someone charging. */
  punish: number;
  /** Chance to take his turn after a blocked string, and how many steps late he may be with it. */
  turn: number;
  turnLate: number;
  /** Chance to lose the thread at each further hit of a combo. */
  drop: number;
  /** Which combos he knows: index into ROUTES, up to this one. */
  knows: number;
  /** Steps of doing nothing much between two ideas. */
  breath: [number, number];
  /** Share of ideas that are attacks. */
  push: number;
  /** Chance to use a super or Overclock once it makes sense. */
  big: number;
}

export const HANDS: Record<Skill, Hands> = {
  easy: { late: [26, 32], answer: 0.5, perfect: 0, hunch: 0.7, punish: 0.35, turn: 0.5, turnLate: 9, drop: 0.3, knows: 1, breath: [12, 38], push: 0.85, big: 0.35 },
  normal: { late: [18, 23], answer: 0.55, perfect: 0.15, hunch: 0.65, punish: 0.45, turn: 0.45, turnLate: 8, drop: 0.28, knows: 3, breath: [9, 30], push: 1, big: 0.6 },
  hard: { late: [10, 14], answer: 0.85, perfect: 0.3, hunch: 1.25, punish: 0.85, turn: 0.94, turnLate: 1, drop: 0.06, knows: 5, breath: [0, 9], push: 1.4, big: 0.9 },
};

/** Somewhere between his own hands (0) and easy ones (1). */
export function handsOf(skill: Skill, ease: number): Hands {
  const [a, b] = [HANDS[skill], HANDS.easy];
  const mix = (x: number, y: number) => x + (y - x) * ease;
  const pair = (x: [number, number], y: [number, number]): [number, number] => [mix(x[0], y[0]), mix(x[1], y[1])];
  return {
    late: pair(a.late, b.late), answer: mix(a.answer, b.answer), perfect: mix(a.perfect, b.perfect), hunch: mix(a.hunch, b.hunch), punish: mix(a.punish, b.punish),
    turn: mix(a.turn, b.turn), turnLate: mix(a.turnLate, b.turnLate), drop: mix(a.drop, b.drop), knows: Math.round(mix(a.knows, b.knows)), breath: pair(a.breath, b.breath), push: mix(a.push, b.push), big: mix(a.big, b.big),
  };
}

/** On Normal the ladder starts gentle and gets harder with each fight. Other fights get there over a visitor's first wins. */
export const RAMP = [0.8, 0.6, 0.3];
const FIRST = [0.7, 0.45, 0.2];
/** How much the edge comes off for this fight. `rung` is the fight of the ladder, from 0, or null for any other fight. */
export const easeOf = (skill: Skill, rung: number | null, wins: number): number => (skill !== 'normal' ? 0 : rung !== null ? RAMP[rung] ?? 0 : FIRST[wins] ?? 0);

/** Combos, simple to hard. l light, L launcher, H heavy, j jump after him, a air light, A the spike, s shot, S super. */
export const ROUTES: string[][] = [
  ['l', 'll', 'H'],
  ['ll', 'lll', 'lll'],
  ['lll', 'lL', 'lLja'],
  ['lll', 'lLja', 'llLjA', 'lLjaA'],
  ['lLjaaA', 'llLjaA', 'lll', 'llLjaaA'],
  ['llLjaaA', 'lLjaaA', 'llls', 'llLjaA'],
];

export interface Style {
  /** The distance he likes to wait at. */
  room: [number, number];
  /** How much he likes each idea. 1 is normal. */
  walkIn: number;
  dashIn: number;
  jumpIn: number;
  poke: number;
  heavy: number;
  shot: number;
  charge: number;
  guard: number;
  sway: number;
  /** Chance to get away again after a string, hit or blocked. */
  leave: number;
  /** Chance that a dash carries him past the other one or away again instead of hitting. */
  trick: number;
}

export const STYLE: Record<FighterId, Style> = {
  // A bit of everything, and he likes a full meter.
  adam: { room: [70, 130], walkIn: 1, dashIn: 1, jumpIn: 1, poke: 1, heavy: 1, shot: 1, charge: 1.3, guard: 1, sway: 1, leave: 0.3, trick: 0.1 },
  // In, two or three quick hits, out again.
  spider: { room: [80, 150], walkIn: 0.6, dashIn: 2, jumpIn: 1.6, poke: 1.2, heavy: 0.6, shot: 0.8, charge: 0.8, guard: 1.1, sway: 1.4, leave: 0.65, trick: 0.2 },
  // Walks at you behind his guard, rings first.
  watchdog: { room: [60, 170], walkIn: 2, dashIn: 0.5, jumpIn: 0.35, poke: 0.9, heavy: 1.9, shot: 1.8, charge: 0.9, guard: 1.2, sway: 0.4, leave: 0.08, trick: 0 },
  // Never where you left him.
  null: { room: [100, 190], walkIn: 0.5, dashIn: 1.6, jumpIn: 1, poke: 0.9, heavy: 0.9, shot: 1.8, charge: 1, guard: 0.5, sway: 1, leave: 0.55, trick: 0.5 },
};
