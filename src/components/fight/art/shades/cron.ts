// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 12; every
// name starts with "cron" so that no two lists share one.
import { mix, P, T } from '../tokens';

/** The violet of late evening: red and cobalt in equal parts. */
const DUSK = mix(T.red, T.spidey, 0.5);

export const CRON_SHADES = {
  cronGlow: mix(DUSK, T.lavender, 0.3), cronGlowDark: mix(DUSK, T.base, 0.3),
  cronCoat: mix(DUSK, T.base, 0.46), cronCoatLight: mix(DUSK, T.lavender, 0.08), cronCoatDark: mix(DUSK, T.base, 0.68), cronCoatDeep: mix(DUSK, T.base, 0.84),
  cronIvory: mix(T.yellow, T.text, 0.72), cronIvoryDark: mix(mix(T.yellow, T.text, 0.6), DUSK, 0.34), cronIvoryDeep: mix(mix(P.goldDark, T.text, 0.3), DUSK, 0.56),
  cronSteel: mix(T.lavender, DUSK, 0.16), cronSteelDark: mix(T.lavender, DUSK, 0.56),
  cronBrass: mix(T.yellow, P.goldDark, 0.5),
} as const;
