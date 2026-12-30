// Who is who: the poses, the pen and the light of each fighter, each from its own files.

import { RULES, type Fighter, type FighterId, type Side, type World } from '@/lib/games/fight';
import { drawAdam } from './adam';
import { drawBaud } from './baud';
import type { Book } from './book';
import type { Cel } from './cel';
import { drawCron } from './cron';
import { drawFirewall } from './firewall';
import type { Fx, Glow } from './fx';
import { ADAM_FX } from './fx-adam';
import { BAUD_FX } from './fx-baud';
import { CRON_FX } from './fx-cron';
import { FIREWALL_FX } from './fx-firewall';
import { NULL_FX } from './fx-null';
import { PING_FX } from './fx-ping';
import { SPIDER_FX } from './fx-spider';
import { WATCHDOG_FX } from './fx-watchdog';
import { drawNull } from './null';
import { SHADES, type Swap } from './palette';
import { drawPing } from './ping';
import type { Pose } from './pose';
import { ADAM } from './poses-adam';
import { BAUD } from './poses-baud';
import { CRON } from './poses-cron';
import { FIREWALL } from './poses-firewall';
import { NULL } from './poses-null';
import { PING } from './poses-ping';
import { SPIDER } from './poses-spider';
import { WATCHDOG } from './poses-watchdog';
import { drawSpider } from './spider';
import { drawWatchdog } from './watchdog';

export interface Part {
  book: Book;
  /** `form`: after the Overclock. That is another drawing, not only other colours. */
  draw: (c: Cel, p: Pose, face: 1 | -1, tick: number, form: boolean) => void;
  fx: Fx;
}

export const CAST: Record<FighterId, Part> = {
  adam: { book: ADAM, draw: drawAdam, fx: ADAM_FX },
  spider: { book: SPIDER, draw: drawSpider, fx: SPIDER_FX },
  watchdog: { book: WATCHDOG, draw: drawWatchdog, fx: WATCHDOG_FX },
  null: { book: NULL, draw: drawNull, fx: NULL_FX },
  baud: { book: BAUD, draw: drawBaud, fx: BAUD_FX },
  ping: { book: PING, draw: drawPing, fx: PING_FX },
  firewall: { book: FIREWALL, draw: drawFirewall, fx: FIREWALL_FX },
  cron: { book: CRON, draw: drawCron, fx: CRON_FX },
};

/** In his form, or at the point of the power-up scene where he comes out of the light. */
export const changed = (f: Fighter): boolean => f.form || (f.state === 'overclock' && f.t >= RULES.FORM_AT);

/** Two of the same: the one on the right wears his second colours. */
export const isTwin = (w: World, side: Side): boolean => side === 1 && w.fighters[0].id === w.fighters[1].id;

/** First the lights of Overclock, then the second colours over all of it. */
export function dress(id: FighterId, twin: boolean, lit?: Swap): Swap {
  if (!twin) return lit ?? {};
  const change = CAST[id].fx.twin;
  return Object.fromEntries(SHADES.map((n) => [n, change[lit?.[n] ?? n] ?? lit?.[n] ?? n]));
}

/** The colours of his light: `form` after the Overclock, `twin` for the second of two of the same. */
const glows = new Map<string, Glow>();
export function glowFor(id: FighterId, twin: boolean, form = false): Glow {
  const { fx } = CAST[id];
  const own = form ? fx.formGlow : fx.glow;
  if (!twin) return own;
  const name = id + form;
  if (!glows.has(name)) glows.set(name, own.map((n) => fx.twin[n] ?? n) as unknown as Glow);
  return glows.get(name)!;
}
export const glowOf = (w: World, side: Side): Glow => glowFor(w.fighters[side].id, isTwin(w, side), changed(w.fighters[side]));
