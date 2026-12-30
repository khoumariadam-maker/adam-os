// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 6; every
// name starts with "spider" so that no two lists share one.
import { mix, P, T } from '../tokens';

export const SPIDER_SHADES = {
  // The woven cape of his form, the dark sleeves under it, and thread with light running through it.
  spiderCape: mix(P.webDark, T.lavender, 0.3), spiderCapeLight: mix(P.web, T.lavender, 0.62), spiderCapeDark: mix(P.webDark, T.base, 0.12),
  spiderSuit: mix(P.maskNavy, T.spidey, 0.3), spiderSuitLight: mix(P.webDark, T.lavender, 0.36), spiderGlow: mix(T.lavender, T.text, 0.55),
} as const;
