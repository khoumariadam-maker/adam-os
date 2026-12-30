// The names of everyone and of everything they do.
import type { FighterId } from '@/lib/games/fight';
import { ADAM_NAMES } from './adam';
import { BAUD_NAMES } from './baud';
import { CRON_NAMES } from './cron';
import { FIREWALL_NAMES } from './firewall';
import { NULL_NAMES } from './null';
import { PING_NAMES } from './ping';
import { SPIDER_NAMES } from './spider';
import { WATCHDOG_NAMES } from './watchdog';
import type { Names } from './types';

export { ltr, type Names } from './types';
export const NAMES: Record<FighterId, Record<'en' | 'ar', Names>> = {
  adam: ADAM_NAMES, spider: SPIDER_NAMES, watchdog: WATCHDOG_NAMES, null: NULL_NAMES, baud: BAUD_NAMES, ping: PING_NAMES, firewall: FIREWALL_NAMES, cron: CRON_NAMES,
};
