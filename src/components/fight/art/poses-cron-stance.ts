// How Cron stands, and the traces his blades leave. The two blades are the hands of a clock, so a pose also says where
// they point: `long` and `short`, in degrees from straight ahead, upwards.

import { FRAME, pack } from './cron';
import { solve, type Pose } from './pose';

const G: Pose = {
  hip: [-2, 29], lean: 2, twist: 0, head: [1, 0, 0], nh: [-13, 34], fh: [18, 42], nb: 1, fb: 1, ns: 'open', fs: 'open',
  nf: [-13, 0], ff: [11, 0], na: 0, fa: 0, nk: 1, fk: 1, look: 'calm', rot: 0, wind: [0, 0], prop: 0,
};
export type Set = Partial<Pose> & { long?: number; short?: number; gone?: number };

export function p({ long = 208, short = 62, gone = 0, ...d }: Set): Pose {
  const q: Pose = { ...G, ...d };
  // The angle of each forearm; the blade is kept against it, so that it swings with the arm between two poses.
  const j = solve({ ...q, rot: 0 }, FRAME, 1);
  const of = (a: readonly [number, number], b: readonly [number, number]) => (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI;
  return { ...q, prop: pack(long - of(j.nElb, j.nHand), short - of(j.fElb, j.fHand), gone) };
}

/** Steel through the air; and the hour, when it strikes. */
export const EDGE = { c: 'cronGlow', core: 'white' } as const;
export const STAB = { c: 'cronGlow', core: 'cronSteelDark' } as const;
export const THIN = { c: 'cronSteelDark', core: 'cronIvory' } as const;
