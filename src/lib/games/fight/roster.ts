// The cast. Each fighter's numbers are in their own file in fighters/.
import { adam } from './fighters/adam';
import { baud } from './fighters/baud';
import { cron } from './fighters/cron';
import { firewall } from './fighters/firewall';
import { nil } from './fighters/null';
import { ping } from './fighters/ping';
import { spider } from './fighters/spider';
import { watchdog } from './fighters/watchdog';
import type { FighterId, FighterSpec, MoveId, MoveSpec } from './types';

export { SHOTS } from './fighters/shots';
export const ROSTER: Record<FighterId, FighterSpec> = { adam, spider, watchdog, null: nil, baud, ping, firewall, cron };

/** A move as this fighter does it now: in his form some of them are others. */
export const specFor = (id: FighterId, form: boolean, move: MoveId): MoveSpec => (form ? ROSTER[id].form.moves[move] : undefined) ?? ROSTER[id].moves[move];
