// What all of Null's pose files share: how it hangs there, and the colours of what a blow leaves in the air.

import type { Pose, V } from './pose';

export const G: Pose = {
  hip: [0, 32], lean: 8, twist: 0, head: [1, 0, 2], nh: [6, 36], fh: [20, 42], nb: 1, fb: 1, ns: 'open', fs: 'open',
  nf: [-10, 5], ff: [5, 4], na: 0, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: 0,
};
export const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
/** Segfault: tall, and the hands are wherever they like, far from the rest. */
export const N: Pose = { ...G, hip: [-2, 32], lean: 2, head: [1, 0, 0], nh: [-34, 34], fh: [38, 54], nf: [-6, 5], ff: [2, 4], look: 'focus', wind: [1, -2] };
export const n = (d: Partial<Pose>): Pose => ({ ...N, ...d });

export const CUT = { c: 'red', core: 'white' } as const;
export const PALE = { c: 'clothLight', core: 'white' } as const;
export const RAW = { c: 'nullBrick', core: 'nullPink' } as const;

/** The same pose `by` px higher. */
export const up = (by: number, d: Pose): Pose => {
  const at = ([x, y]: V): V => [x, y + by];
  return { ...d, hip: at(d.hip), nh: at(d.nh), fh: at(d.fh), nf: at(d.nf), ff: at(d.ff) };
};
