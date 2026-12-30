// Every colour of Fight.exe: the 11 tokens of the OS, the mascot's own colours, and solid shades mixed from two of
// those. What only one fighter or the stages need is in shades/. No more than 255 in all: a drawing keeps one byte per pixel.

import { ADAM_SHADES } from './shades/adam';
import { BAUD_SHADES } from './shades/baud';
import { CRON_SHADES } from './shades/cron';
import { EFFECTS_SHADES } from './shades/effects';
import { FIREWALL_SHADES } from './shades/firewall';
import { NULL_SHADES } from './shades/null';
import { PING_SHADES } from './shades/ping';
import { SPIDER_SHADES } from './shades/spider';
import { STAGES_SHADES } from './shades/stages';
import { WATCHDOG_SHADES } from './shades/watchdog';
import { mix, P, T } from './tokens';

export { mix, TOKENS } from './tokens';

const HEX = {
  ...T,
  ...P,
  // skin
  skin: mix(P.seam, P.hood, 0.24), skinLight: mix(P.seam, P.hood, 0.68), skinDark: mix(P.seam, P.hair, 0.3), skinDeep: mix(P.seam, P.hair, 0.62),
  mouth: mix(P.hairDeep, T.red, 0.22), tooth: P.shoe,
  // Adam: cobalt jacket, work boots, the glove
  jacket: mix(T.spidey, P.webDark, 0.18), jacketLight: mix(T.spidey, T.lavender, 0.34), jacketDark: mix(P.webDark, T.spidey, 0.14), jacketDeep: mix(P.webDark, T.base, 0.5),
  trace: mix(T.spidey, T.lavender, 0.66), traceDim: mix(T.spidey, T.lavender, 0.42),
  jean: mix(P.pantsLight, T.slate, 0.2), jeanLight: mix(P.pantsLight, T.slate, 0.5), jeanDark: mix(P.pantsLight, T.panel, 0.3),
  trouser: mix(P.pants, P.pantsLight, 0.6), trouserLight: mix(P.pantsLight, T.lavender, 0.22),
  boot: mix(P.goldDark, P.hair, 0.3), bootLight: mix(P.goldDark, P.hood, 0.3), bootDark: mix(P.goldDark, P.hairDeep, 0.66),
  glove: mix(T.slate, T.panel, 0.7), gloveLight: mix(T.slate, T.panel, 0.4), gloveDark: mix(T.slate, T.panel, 0.88),
  chip: T.green, chipDim: mix(T.green, T.base, 0.45), chipDark: mix(T.green, T.base, 0.72),
  lens: mix(T.green, T.lavender, 0.45), lensDark: mix(T.green, T.panel, 0.55), strap: mix(P.hair, P.goldDark, 0.3),
  hot: mix(T.red, T.yellow, 0.5), hotDark: mix(T.red, T.base, 0.35),
  // Watchdog: metal
  metal: mix(T.slate, T.panel2, 0.34), metalLight: mix(T.slate, T.text, 0.1), metalDark: mix(T.slate, T.panel2, 0.68), metalDeep: mix(T.slate, T.panel2, 0.86),
  metalFar: mix(T.slate, T.panel2, 0.56), hull: mix(T.slate, T.panel2, 0.7),
  joint: mix(T.slate, T.base, 0.76), jointLight: mix(T.slate, T.base, 0.58),
  warn: mix(T.yellow, P.goldDark, 0.35), warnLight: T.yellow, warnDark: mix(P.goldDark, P.hairDeep, 0.4),
  // Null: cloth and the hole in it
  cloth: mix(T.lavender, P.maskNavy, 0.42), clothLight: mix(T.lavender, P.maskNavy, 0.08), clothDark: mix(T.lavender, P.maskNavy, 0.7), clothDeep: mix(P.maskNavy, T.base, 0.25),
  hole: T.base, blood: mix(T.red, T.base, 0.4),
  // glows on things
  greenDark: mix(T.green, T.base, 0.6), redDark: mix(T.red, T.base, 0.55), yellowDark: mix(T.yellow, T.base, 0.5), cobaltDark: mix(T.spidey, T.base, 0.55),
  cobaltPale: mix(T.spidey, T.lavender, 0.5), white: T.text,
  // The second colours, for a fight between two of the same: a red work jacket, a yellow raincoat, blue plates, a crimson robe
  redCoat: mix(T.red, T.base, 0.24), redCoatLight: mix(T.red, T.text, 0.26), redCoatDark: mix(T.red, T.base, 0.5), redCoatDeep: mix(T.red, T.base, 0.72),
  rain: mix(T.yellow, P.goldDark, 0.18), rainMid: mix(T.yellow, P.goldDark, 0.55), rainDark: mix(P.goldDark, P.hair, 0.25),
  steel: mix(T.spidey, T.slate, 0.4), steelLight: mix(T.spidey, T.lavender, 0.72), steelFar: mix(mix(T.spidey, T.slate, 0.3), T.base, 0.3), steelDark: mix(mix(T.spidey, T.slate, 0.3), T.base, 0.5), steelDeep: mix(T.spidey, T.base, 0.72),
  mint: mix(T.green, T.base, 0.2), lavenderDark: mix(T.lavender, T.base, 0.55),
  // The stage: night, haze and the board
  sky: mix(T.base, T.spidey, 0.04), sky1: mix(T.base, T.spidey, 0.09), sky2: mix(T.base, T.spidey, 0.15), haze: mix(T.base, T.spidey, 0.22), haze2: mix(T.base, P.pantsLight, 0.62),
  farA: mix(T.base, P.pantsLight, 0.24), farB: mix(T.base, P.pantsLight, 0.36), farEdge: mix(T.base, P.pantsLight, 0.55),
  midA: mix(T.base, P.pants, 0.62), midB: mix(T.base, P.pants, 0.36), midEdge: mix(P.pants, T.lavender, 0.18), midLine: mix(P.pants, T.base, 0.12),
  board: mix(T.base, T.green, 0.13), boardDark: mix(T.base, T.green, 0.07), boardLight: mix(T.base, T.green, 0.21), boardEdge: mix(T.base, T.green, 0.34),
  track: mix(T.base, T.green, 0.29), trackLit: mix(T.base, T.green, 0.62), pad: mix(P.goldDark, T.base, 0.38), padLight: P.goldDark,
  shadow: mix(T.base, T.green, 0.03), silk: mix(T.slate, T.base, 0.55),
  winOff: mix(T.base, P.pantsLight, 0.5), winDim: mix(T.base, T.yellow, 0.3), winLit: mix(T.base, T.yellow, 0.62),
  ...ADAM_SHADES, ...SPIDER_SHADES, ...WATCHDOG_SHADES, ...NULL_SHADES, ...BAUD_SHADES, ...PING_SHADES, ...FIREWALL_SHADES, ...CRON_SHADES, ...EFFECTS_SHADES, ...STAGES_SHADES,
} as const;

export type Shade = keyof typeof HEX;
export const SHADES = Object.keys(HEX) as Shade[];

/** Its place in a sprite's palette; 0 is see-through. */
export const ID = Object.fromEntries(SHADES.map((n, i) => [n, i + 1])) as Record<Shade, number>;
/** For the canvas. */
export const C = Object.fromEntries(SHADES.map((n) => [n, `#${HEX[n]}`])) as Record<Shade, string>;

export type Swap = Partial<Record<Shade, Shade>>;
/** The palette as pixels (little-endian RGBA, what ImageData holds), with some colours swapped for others. */
export function pixels(swap: Swap = {}): Uint32Array {
  const out = new Uint32Array(SHADES.length + 1);
  SHADES.forEach((n, i) => (out[i + 1] = rgba(swap[n] ?? n)));
  return out;
}
/** One colour for everything: after-images and the white of a hit. */
export const flat = (c: Shade): Uint32Array => new Uint32Array(SHADES.length + 1).fill(rgba(c)).fill(0, 0, 1);

function rgba(n: Shade): number {
  const v = parseInt(HEX[n], 16);
  return ((255 << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
}
