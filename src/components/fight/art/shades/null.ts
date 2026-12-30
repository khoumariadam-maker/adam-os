// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 6; every
// name starts with "null" so that no two lists share one.

import { mix, P, T } from '../tokens';

export const NULL_SHADES = {
  // What is under the cloak: almost nothing, and where it breaks it glows.
  nullVoid: mix(P.maskNavy, T.base, 0.55),
  nullBrick: mix(T.red, P.maskNavy, 0.5),
  nullPink: mix(T.red, T.text, 0.42),
  // Its text and its fog.
  nullDust: mix(T.lavender, T.base, 0.62),
} as const;
