// How good the player behind the fighter is: Easy, Normal, Hard, and everything between two of them.
import type { Skill } from './types';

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
  /** Chance to lose the thread at each further blow of a string. */
  drop: number;
  /** Which strings he knows: the ones of a fighter up to this level (see ROUTES). */
  knows: number;
  /** Steps of doing nothing much between two ideas. */
  breath: [number, number];
  /** Share of ideas that are attacks. */
  push: number;
  /** Chance to use a super or a final once it makes sense. */
  big: number;
  /** Chance to go after someone he sent flying, and to leave a combo when he can. */
  chase: number;
  escape: number;
  /** Chance to want his form in a round. */
  over: number;
  /** How gladly he takes off. */
  fly: number;
  /** Presses a second when two beams lock. */
  mash: number;
}

export const HANDS: Record<Skill, Hands> = {
  easy: {
    late: [26, 32], answer: 0.45, perfect: 0, hunch: 0.6, punish: 0.3, turn: 0.45, turnLate: 9, drop: 0.3, knows: 1, breath: [14, 40], push: 0.8, big: 0.3,
    chase: 0.12, escape: 0.03, over: 0.3, fly: 0.35, mash: 4,
  },
  normal: {
    late: [20, 26], answer: 0.48, perfect: 0.15, hunch: 0.7, punish: 0.5, turn: 0.5, turnLate: 6, drop: 0.36, knows: 3, breath: [15, 38], push: 0.8, big: 0.4,
    chase: 0.4, escape: 0.14, over: 0.7, fly: 0.8, mash: 6,
  },
  hard: {
    late: [10, 14], answer: 0.88, perfect: 0.3, hunch: 1.4, punish: 0.85, turn: 0.94, turnLate: 1, drop: 0.05, knows: 5, breath: [0, 9], push: 1.4, big: 0.92,
    chase: 0.85, escape: 0.3, over: 0.82, fly: 1, mash: 8,
  },
};

/** Somewhere between his own hands (0) and easy ones (1). */
export const handsOf = (skill: Skill, ease: number): Hands => blend(HANDS[skill], HANDS.easy, ease);

/** Against someone who never stops swinging, Normal plays this much more like Hard. Beginners look before they hit, and rarely meet it.
 *  The gentle fights of the ladder stay gentle: there it counts for less. */
export const WISE = { from: 0.88, sharp: 0.45 };
export const wiseOf = (hands: Hands, ease: number): Hands => blend(hands, HANDS.hard, WISE.sharp * (1 - ease));

function blend(a: Hands, b: Hands, ease: number): Hands {
  const mix = (x: number, y: number) => x + (y - x) * ease;
  const pair = (x: [number, number], y: [number, number]): [number, number] => [mix(x[0], y[0]), mix(x[1], y[1])];
  return {
    late: pair(a.late, b.late), answer: mix(a.answer, b.answer), perfect: mix(a.perfect, b.perfect), hunch: mix(a.hunch, b.hunch), punish: mix(a.punish, b.punish),
    turn: mix(a.turn, b.turn), turnLate: mix(a.turnLate, b.turnLate), drop: mix(a.drop, b.drop), knows: Math.round(mix(a.knows, b.knows)), breath: pair(a.breath, b.breath),
    push: mix(a.push, b.push), big: mix(a.big, b.big), chase: mix(a.chase, b.chase), escape: mix(a.escape, b.escape), over: mix(a.over, b.over), fly: mix(a.fly, b.fly), mash: mix(a.mash, b.mash),
  };
}

/** On Normal the ladder starts gentle and gets harder with each of its five fights. Other fights get there over a visitor's first wins. */
export const RAMP = [0.9, 0.7, 0.5, 0.3, 0.1];
const FIRST = [0.7, 0.45, 0.2];
/** How much the edge comes off for this fight. `rung` is the fight of the ladder, from 0, or null for any other fight. */
export const easeOf = (skill: Skill, rung: number | null, wins: number): number => (skill !== 'normal' ? 0 : rung !== null ? RAMP[rung] ?? 0 : FIRST[wins] ?? 0);
