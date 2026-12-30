// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 12; every
// name starts with "baud" so that no two lists share one.
import { mix, P, T } from '../tokens';

export const BAUD_SHADES = {
  // The operator's coat, a deep mulberry; her silver hair needs no shades of its own.
  baudCoat: mix(T.red, P.maskNavy, 0.52), baudCoatLight: mix(T.red, P.pantsLight, 0.4), baudCoatDark: mix(T.red, P.maskNavy, 0.74), baudCoatDeep: mix(T.red, P.maskNavy, 0.88),
  baudSkin: mix(P.seam, P.hairLight, 0.55), baudSkinLight: mix(P.seam, P.hairLight, 0.1), baudSkinDark: mix(P.hairLight, P.hairDeep, 0.18), baudSkinDeep: mix(P.hairLight, P.hairDeep, 0.6),
  // Coils of the cable that lie in the shade.
  baudCord: mix(T.lavender, P.pantsLight, 0.5),
} as const;
