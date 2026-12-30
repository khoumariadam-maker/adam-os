// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 12; every
// name starts with "ping" so that no two lists share one.
import { mix, P, T } from '../tokens';

export const PING_SHADES = {
  // The courier's teal: her jacket and cap, and one tone brighter for her light.
  pingTeal: mix(T.green, P.webDark, 0.42), pingTealLight: mix(T.green, P.webDark, 0.16), pingTealDark: mix(T.green, P.maskNavy, 0.6), pingTealDeep: mix(T.green, P.maskNavy, 0.84),
  pingGlow: mix(T.green, T.spidey, 0.22),
  pingSkin: mix(P.seam, P.goldDark, 0.16), pingSkinLight: mix(P.seam, P.hood, 0.42), pingSkinDark: mix(P.seam, P.hairLight, 0.62), pingSkinDeep: mix(P.seam, P.hairDeep, 0.72),
  // Auburn, in two puffs under the cap.
  pingHair: mix(P.hairLight, T.red, 0.26), pingHairLight: mix(P.seam, T.red, 0.34), pingHairDark: mix(P.hair, T.red, 0.14),
} as const;
