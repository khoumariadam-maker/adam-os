// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 6; every
// name starts with "watchdog" so that no two lists share one.

import { mix, P, T } from '../tokens';

export const WATCHDOG_SHADES = {
  // The display in the form. Only it has this shade: fx-watchdog.ts writes the seconds left wherever it finds it.
  watchdogScreen: mix(T.base, T.red, 0.1),
  // Off the leash the plates are lit from inside.
  watchdogEmber: mix(T.red, P.goldDark, 0.45),
  watchdogCore: mix(T.yellow, T.text, 0.55),
  watchdogScorch: mix(mix(T.slate, T.panel2, 0.6), T.red, 0.24),
  // Steam, near and far.
  watchdogSteam: mix(T.slate, T.text, 0.5),
  watchdogMist: mix(T.slate, T.panel2, 0.42),
} as const;
