// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 12; every
// name starts with "firewall" so that no two lists share one.
import { mix, P, T } from '../tokens';

/** Burnt clay: what the bricks and the coals under them are made of. */
const CLAY = mix(T.red, P.goldDark, 0.5);

export const FIREWALL_SHADES = {
  firewallEmber: CLAY,
  firewallBrick: mix(CLAY, P.hairDeep, 0.3), firewallBrickLight: mix(CLAY, P.hairDeep, 0.08), firewallBrickDark: mix(CLAY, P.hairDeep, 0.56), firewallJoint: mix(CLAY, P.hairDeep, 0.86),
  firewallIron: mix(T.slate, P.hairDeep, 0.6), firewallIronLight: mix(T.slate, P.hairDeep, 0.28), firewallIronDark: mix(T.slate, P.hairDeep, 0.82),
  firewallCoal: mix(CLAY, T.base, 0.84), firewallCoalLight: mix(CLAY, T.base, 0.68), firewallCoalDark: mix(CLAY, T.base, 0.94),
} as const;
