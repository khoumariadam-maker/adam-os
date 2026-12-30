// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 6; every
// name starts with "adam" so that no two lists share one.
import { mix, P, T } from '../tokens';

export const ADAM_SHADES = {
  // The rig under the jacket of his form, and the copper of the coils behind him.
  adamRig: mix(T.panel2, T.green, 0.1), adamRigLight: mix(T.slate, T.green, 0.35), adamPale: mix(T.green, T.text, 0.55),
  adamCopper: mix(P.goldDark, T.red, 0.42), adamCopperDark: mix(P.hair, T.red, 0.2), adamCopperLight: mix(T.yellow, T.red, 0.28),
} as const;
