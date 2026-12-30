// Adam's guard, which every other pose starts from, and the colours of what his hands leave in the air.

import type { Pose } from './pose';

export const G: Pose = {
  hip: [-2, 28.6], lean: 8, twist: 0, head: [0, 0, 0], nh: [8, 41], fh: [20, 43], nb: 1, fb: 1, ns: 'fist', fs: 'fist',
  nf: [-13, 0], ff: [11, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'focus', rot: 0, wind: [0, 0], prop: 0,
};
export const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
/** The glove, the iron, and everything that is only fast. */
export const CHIP = { c: 'chip', core: 'white' } as const;
export const HOT = { c: 'hot', core: 'yellow' } as const;
export const PALE = { c: 'lavender', core: 'white' } as const;
