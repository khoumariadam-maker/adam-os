// Everything that flies, runs or shines, from every fighter's own file.
import type { ShotKind, ShotSpec } from '../types';
import { adamShots } from './adam';
import { baudShots } from './baud';
import { cronShots } from './cron';
import { firewallShots } from './firewall';
import { nilShots } from './null';
import { pingShots } from './ping';
import { spiderShots } from './spider';
import { watchdogShots } from './watchdog';

export const SHOTS = { ...adamShots, ...spiderShots, ...watchdogShots, ...nilShots, ...baudShots, ...pingShots, ...firewallShots, ...cronShots } as Record<ShotKind, ShotSpec>;
