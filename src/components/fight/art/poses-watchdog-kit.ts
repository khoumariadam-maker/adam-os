// What all of Watchdog's pose files share: how it stands, and the colours of what a blow leaves in the air.

import type { Swing } from './book';
import type { Frame, Pose, V } from './pose';
import { FRAME, WILD } from './watchdog-parts';

/** Its guard: square, heavy, the far fist a little ahead. */
export const G: Pose = {
  hip: [-2, 23], lean: 6, twist: 0, head: [2, 0, 0], nh: [-4, 24], fh: [24, 32], nb: 1, fb: 1, ns: 'fist', fs: 'fist',
  nf: [-14, 0], ff: [14, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'focus', rot: 0, wind: [0, 0], prop: 3,
};
export const p = (d: Partial<Pose>): Pose => ({ ...G, ...d });
/** Off the leash: low, wide, leaning into it, both arms hanging ready. */
export const W: Pose = { ...G, hip: [-6, 20], lean: 24, head: [4, 2, -4], nh: [0, 16], fh: [31, 22], nf: [-20, 0], ff: [16, 0], look: 'grit', prop: 0 };
export const q = (d: Partial<Pose>): Pose => ({ ...W, ...d });

export const WARM = { c: 'warn', core: 'yellow' } as const;
export const PALE = { c: 'slate', core: 'white' } as const;
export const FIRE = { c: 'hot', core: 'watchdogCore' } as const;

/** Stretches an arm out straight from its shoulder, `deg` up from forward: what a piston or a clamp needs to point the right way. */
function straight(pose: Pose, f: Frame, near: number | null, far: number | null): Pose {
  const a = (pose.lean * Math.PI) / 180;
  const from = (u: number, v: number): V => [pose.hip[0] + u * Math.cos(a) + v * Math.sin(a), pose.hip[1] - u * Math.sin(a) + v * Math.cos(a)];
  const wide = f.shoulder * (pose.twist * 0.9 - 0.62);
  const len = (f.upper + f.fore) * 1.06;
  const to = ([x, y]: V, deg: number): V => [x + Math.cos((deg * Math.PI) / 180) * len, y + Math.sin((deg * Math.PI) / 180) * len];
  return { ...pose, nh: near === null ? pose.nh : to(from(wide, f.back - f.drop), near), fh: far === null ? pose.fh : to(from(-wide, f.back - f.drop + 0.5), far) };
}
export const pa = (near: number | null, far: number | null, d: Partial<Pose>): Pose => straight(p(d), FRAME, near, far);
export const qa = (near: number | null, far: number | null, d: Partial<Pose>): Pose => straight(q(d), WILD, near, far);

/** The same pose `n` px higher: in the air there is no floor to stand on, only the edge of the drawing to stay clear of. */
export const up = (n: number, d: Pose): Pose => {
  const at = ([x, y]: V): V => [x, y + n];
  return { ...d, hip: at(d.hip), nh: at(d.nh), fh: at(d.fh), nf: at(d.nf), ff: at(d.ff) };
};
export const upAll = (n: number, s: Swing): Swing => ({ wind: s.wind.map((d) => up(n, d)), hit: s.hit.map((d) => up(n, d)), rest: s.rest.map((d) => up(n, d)) });
