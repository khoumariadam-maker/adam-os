// The cast. Each fighter's numbers are in their own file in fighters/.
import { adam } from './fighters/adam';
import { nil } from './fighters/null';
import { spider } from './fighters/spider';
import { watchdog } from './fighters/watchdog';
import type { FighterId, FighterSpec } from './types';

export { SHOTS } from './fighters/shots';
export const ROSTER: Record<FighterId, FighterSpec> = { adam, spider, watchdog, null: nil };
