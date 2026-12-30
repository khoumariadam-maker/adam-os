// What all of Ping's poses start from: how she stands, and where the dish is.
import { hold, type Hold } from './ping-dish';
import type { Pose } from './pose';

/** On her back, like a shell. The first one made: it is what a drawing without a word about it gets. */
export const BACK = hold({ on: 'back', turn: 8, open: 0.42, rear: true });
export const AWAY = hold({ on: 'away' });
export const near = (turn: number, open = 0.5, more: Partial<Hold> = {}): number => hold({ on: 'near', turn, open, ...more });
export const far = (turn: number, open = 0.5, more: Partial<Hold> = {}): number => hold({ on: 'far', turn, open, ...more });
export const free = (x: number, y: number, turn: number, open = 0.5, more: Partial<Hold> = {}): number => hold({ on: 'free', at: [x, y], turn, open, ...more });

/** Never quite still: knees bent, one skate back, weight on the toes. */
export const G: Pose = {
  hip: [-1, 26], lean: 10, twist: 0.15, head: [0, 0, -4], nh: [8, 36], fh: [19, 41], nb: 1, fb: 1, ns: 'fist', fs: 'open',
  nf: [-11, 0], ff: [8, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: BACK,
};
export const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
export const BEEP = { c: 'pingGlow', core: 'white' } as const;
export const DISH = { c: 'textDim', core: 'white' } as const;
