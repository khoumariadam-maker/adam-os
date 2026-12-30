// The whole band: who plays what.

import { adam } from './sound-adam';
import { baud } from './sound-baud';
import { cron } from './sound-cron';
import { firewall } from './sound-firewall';
import { nil } from './sound-null';
import { ping } from './sound-ping';
import { spider } from './sound-spider';
import type { Band } from './sound-tools';
import { watchdog } from './sound-watchdog';

export const BAND: Band = { adam, spider, watchdog, null: nil, baud, ping, firewall, cron };
