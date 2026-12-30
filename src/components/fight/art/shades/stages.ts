// More shades, solid and mixed from two colours of tokens.ts: `name: mix(T.spidey, T.base, 0.4)`. At most 40; every
// name starts with "stages" so that no two lists share one.

import { mix, P, T } from '../tokens';

/** The light each place lives in: dusk, dust, and what glows inside a power supply. */
const violet = mix(T.red, T.spidey, 0.6);
const rose = mix(T.red, T.lavender, 0.42);
const peach = mix(T.red, T.yellow, 0.5);
const dust = mix(mix(P.seam, P.goldDark, 0.45), T.red, 0.16);
const teal = mix(T.green, T.spidey, 0.4);
const copper = mix(T.red, P.goldDark, 0.62);

export const STAGES_SHADES = {
  // The Cloud
  stagesDusk0: mix(T.base, violet, 0.12), stagesDusk1: mix(T.base, violet, 0.21), stagesDusk2: mix(T.base, violet, 0.31),
  stagesDusk3: mix(T.base, mix(violet, rose, 0.45), 0.37), stagesDusk4: mix(T.base, rose, 0.42), stagesDusk5: mix(T.base, peach, 0.5), stagesSun: mix(T.base, peach, 0.78),
  stagesPuffRim: mix(T.base, rose, 0.62), stagesPuff: mix(T.base, mix(violet, T.lavender, 0.4), 0.36), stagesPuffDark: mix(T.base, mix(violet, T.lavender, 0.2), 0.24),
  stagesRack: mix(T.base, mix(T.spidey, T.lavender, 0.3), 0.12), stagesRackLit: mix(T.base, mix(T.spidey, T.lavender, 0.4), 0.25), stagesRackEdge: mix(T.base, rose, 0.34),
  stagesRoof: mix(T.base, mix(T.spidey, T.lavender, 0.6), 0.2), stagesRoofLit: mix(T.base, T.lavender, 0.36),
  // The Recycle Bin
  stagesDust0: mix(T.base, P.hairLight, 0.24), stagesDust1: mix(T.base, dust, 0.27), stagesDust2: mix(T.base, dust, 0.39), stagesDust3: mix(T.base, dust, 0.54), stagesDisc: mix(T.base, P.hoodDark, 0.72),
  stagesBin: mix(T.base, mix(P.hairLight, T.slate, 0.3), 0.36), stagesBinLit: mix(T.base, mix(P.seamDark, T.slate, 0.3), 0.56),
  stagesJunk0: mix(T.base, P.hair, 0.42), stagesJunk1: mix(T.base, P.seamDark, 0.32), stagesJunk2: mix(T.base, P.seamDark, 0.5), stagesJunkLit: mix(T.base, P.hoodDark, 0.6),
  stagesGround: mix(T.base, P.hairLight, 0.46), stagesGroundDark: mix(T.base, P.hairLight, 0.3),
  // The Power Supply
  stagesDeep: mix(T.base, teal, 0.05), stagesCase: mix(T.base, teal, 0.11), stagesCaseLit: mix(T.base, teal, 0.21), stagesGlow: mix(T.base, teal, 0.36), stagesGlowLit: mix(T.base, teal, 0.6),
  stagesCopper: mix(T.base, copper, 0.72), stagesCopperMid: mix(T.base, copper, 0.45), stagesCopperDark: mix(T.base, copper, 0.24),
  stagesCan: mix(T.base, mix(T.spidey, T.slate, 0.6), 0.2), stagesCanLit: mix(T.base, mix(T.spidey, T.slate, 0.7), 0.38),
} as const;
