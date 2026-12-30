// How Firewall stands, and the traces its doors leave. Its poses, its moves and its form all start from here.

import type { Pose } from './pose';

const G: Pose = {
  hip: [-2, 25.4], lean: 3, twist: 0, head: [2, 0, 0], nh: [-7, 25], fh: [31, 38], nb: 1, fb: 1, ns: 'fist', fs: 'fist',
  nf: [-15, 0], ff: [14, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: 0,
};
export const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });

/** Iron through the air; and iron with the fire behind it. */
export const COLD = { c: 'firewallIronLight', core: 'white' } as const;
export const FIRE = { c: 'hot', core: 'yellow' } as const;
