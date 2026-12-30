// What the engine keeps about a fighter for itself. Nobody else needs it; what the picture and the CPU may use is in types.ts.
import { RULES, type Fighter } from './types';

export interface Own {
  /** Steps since down (the charge button) was last held; 0 while it is. */
  down: number;
  /** Light and heavy presses that wait for their turn, oldest first: how a string typed faster than it hits still comes out. */
  typed: Array<{ b: 'light' | 'heavy'; age: number }>;
  /** He holds himself in the air: flying, or doing something out of flying. His wings run down. */
  aloft: boolean;
  /** Steps left in which a dash is a free vanish, after a perfect block. */
  riposte: number;
  /** The combo he is suffering: how many steps old it is, blows (a beam is one, however often it ticks), the last thing that hit him, how often
   *  a wall caught him, and whether it was a super that hit him last. */
  age: number;
  blows: number;
  lastShot: number;
  splats: number;
  big: boolean;
  /** He went through a wall: steps since then while he is out of the picture, FALLING on his way back. */
  through: number;
  /** Which side of the other one a chase comes out on. */
  side: -1 | 0 | 1;
}

declare module './types' {
  interface Fighter { own: Own }
}

export const newOwn = (): Own => ({ down: 999, typed: [], aloft: false, riposte: 0, age: 0, blows: 0, lastShot: 0, splats: 0, big: false, through: 0, side: 0 });

/** `own.through` of someone who comes back down after he went through a wall. */
export const FALLING = 1000;

/** What a paid move costs him now. */
export const costOf = (f: Fighter, m: keyof typeof RULES.COST) => RULES.COST[m][f.form ? 1 : 0];
export const isPaid = (m: string | null): m is keyof typeof RULES.COST => !!m && m in RULES.COST;
/** In the middle of a super or a final. */
export const inSuper = (f: Fighter) => f.state === 'attack' && (f.move === 'super' || f.move === 'final');
