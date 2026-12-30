// What all of Baud's poses start from: how she stands, and the cable over her arm.
import { lay } from './baud-cable';
import type { Pose, V } from './pose';

/** Two loops over the forearm, the receiver hanging in front. */
export const REST = lay({ near: false, arm: [2, 16], path: [[-1, -8], [-0.5, -16]], hangs: true, end: -90 });
/** No cable in the drawing. */
export const EMPTY = lay({ near: true });

export const G: Pose = {
  hip: [-1, 29.6], lean: 1, twist: 0.1, head: [0, 0, 0], nh: [-11, 33], fh: [22, 43], nb: 1, fb: 1, ns: 'fist', fs: 'fist',
  nf: [-7, 0], ff: [6, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: REST, nearUnder: true,
};
export const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });

/** A blow with the near arm: the far hand goes behind her back, the near arm is in front. `path`: the cable from the hand on. */
export const n = (path: readonly V[] | null, d: Partial<Pose>, end?: number): Pose =>
  p({ nearUnder: false, fh: [-8, 34], prop: path ? lay({ near: true, path, end }) : EMPTY, ...d });
/** With the far arm; the near hand stays behind her back. */
export const f = (path: readonly V[] | null, d: Partial<Pose>, end?: number): Pose =>
  p({ farOver: true, prop: path ? lay({ near: false, path, end }) : EMPTY, ...d });

export const TONE = { c: 'lavender', core: 'white' } as const;
export const DEEP = { c: 'cobaltPale', core: 'white' } as const;
