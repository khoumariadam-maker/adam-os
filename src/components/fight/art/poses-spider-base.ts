// Pixel Spider's guard, which every other pose starts from, and the colours of what his feet leave in the air.

import type { Pose } from './pose';

export const G: Pose = {
  hip: [-1, 24], lean: 16, twist: -0.1, head: [0, 0, -4], nh: [9, 28], fh: [24, 32], nb: 1, fb: 1, ns: 'open', fs: 'open',
  nf: [-14, 0], ff: [13, 0], na: -4, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: 0,
};
export const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
export const PALE = { c: 'lavender', core: 'white' } as const;
export const BLUE = { c: 'cobaltPale', core: 'white' } as const;
/** His form's: brighter, over cobalt. */
export const DEEP = { c: 'spidey', core: 'spiderGlow' } as const;
/** The step into a throw, for everything he throws. */
export const throwAt = p({ hip: [3, 23], lean: 20, twist: 0.8, chin: true, nh: [28, 42], fh: [-8, 34], nf: [-17, 1], na: -24, ff: [16, 0], look: 'focus', head: [-3, 1, -6], wind: [3, 0], smear: [{ kind: 'arc', at: [2, 40], r: 32, from: -110, to: 4, w: 9, ...PALE }] });
