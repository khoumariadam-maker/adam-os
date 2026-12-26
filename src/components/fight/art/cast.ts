// Who is who: the poses and the pen of each fighter, and the colour of his energy.

import type { FighterId, Side, World } from '@/lib/games/fight';
import { drawAdam } from './adam';
import type { Book } from './book';
import type { Cel } from './cel';
import { drawNull } from './null';
import { SHADES, type Shade, type Swap } from './palette';
import type { Pose } from './pose';
import { ADAM } from './poses-adam';
import { NULL } from './poses-null';
import { SPIDER } from './poses-spider';
import { WATCHDOG } from './poses-watchdog';
import { drawSpider } from './spider';
import { drawWatchdog } from './watchdog';

export interface Part {
  book: Book;
  draw: (c: Cel, p: Pose, face: 1 | -1, tick: number) => void;
  /** His light: main, bright, dark. */
  glow: Glow;
  /** What lights up on his body while he is overclocked, in two beats. Nothing changes shape. */
  lit: readonly [Swap, Swap];
  /** What he wears when he meets himself. Hair and skin stay as they are. */
  twin: Swap;
}
export type Glow = readonly [Shade, Shade, Shade];

export const CAST: Record<FighterId, Part> = {
  adam: { book: ADAM, draw: drawAdam, glow: ['green', 'white', 'greenDark'], lit: [{ trace: 'green', traceDim: 'green', chipDark: 'chipDim', gloveLight: 'chipDim' }, { trace: 'white', traceDim: 'green', chipDark: 'chip', chip: 'white', gloveLight: 'chip' }],
    twin: { jacket: 'redCoat', jacketLight: 'redCoatLight', jacketDark: 'redCoatDark', jacketDeep: 'redCoatDeep', trace: 'yellow', traceDim: 'warn', chip: 'yellow', chipDim: 'warnDark', chipDark: 'warnDark', green: 'yellow', greenDark: 'yellowDark' } },
  spider: { book: SPIDER, draw: drawSpider, glow: ['cobaltPale', 'white', 'cobaltDark'], lit: [{ web: 'cobaltPale', webDark: 'spidey', seam: 'cobaltPale', accDark: 'spidey', eyeShade: 'cobaltPale' }, { web: 'lavender', webDark: 'cobaltPale', seam: 'lavender', accDark: 'cobaltPale', eyeShade: 'lavender' }],
    twin: { hood: 'rain', hoodMid: 'rainMid', hoodDark: 'rainDark', web: 'mint', webDark: 'greenDark', accDark: 'greenDark', spidey: 'mint', cobaltPale: 'green', cobaltDark: 'greenDark' } },
  watchdog: { book: WATCHDOG, draw: drawWatchdog, glow: ['yellow', 'white', 'yellowDark'], lit: [{ joint: 'yellowDark', jointLight: 'warn', warnDark: 'warn' }, { joint: 'warnDark', jointLight: 'yellow', warnDark: 'yellow', warn: 'white' }],
    twin: { metal: 'steel', metalLight: 'steelLight', metalFar: 'steelFar', metalDark: 'steelDark', metalDeep: 'steelDeep', hull: 'steelDark', yellow: 'green', warn: 'mint', warnLight: 'green', warnDark: 'greenDark', yellowDark: 'greenDark' } },
  null: { book: NULL, draw: drawNull, glow: ['red', 'white', 'redDark'], lit: [{ clothDark: 'redDark', blood: 'red' }, { clothDark: 'blood', blood: 'white', clothDeep: 'redDark' }],
    twin: { clothLight: 'redCoatLight', cloth: 'redCoat', clothDark: 'redCoatDark', clothDeep: 'redCoatDeep', red: 'lavender', blood: 'cobaltPale', redDark: 'lavenderDark' } },
};

/** Two of the same: the one on the right wears his second colours. */
export const isTwin = (w: World, side: Side): boolean => side === 1 && w.fighters[0].id === w.fighters[1].id;

/** First the lights of Overclock, then the second colours over all of it. */
export function dress(id: FighterId, twin: boolean, lit?: Swap): Swap {
  if (!twin) return lit ?? {};
  const change = CAST[id].twin;
  return Object.fromEntries(SHADES.map((n) => [n, change[lit?.[n] ?? n] ?? lit?.[n] ?? n]));
}

const twinGlow = Object.fromEntries((Object.keys(CAST) as FighterId[]).map((id) => {
  const { glow, twin } = CAST[id];
  return [id, glow.map((c) => twin[c] ?? c) as unknown as Glow];
})) as Record<FighterId, Glow>;
export const glowFor = (id: FighterId, twin: boolean): Glow => (twin ? twinGlow[id] : CAST[id].glow);
export const glowOf = (w: World, side: Side): Glow => glowFor(w.fighters[side].id, isTwin(w, side));
