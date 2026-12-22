// What the game remembers between visits.

import { BOSSES, type Mode, type Skill } from '@/lib/games/threadline';
import { readJSON, readStorage, writeStorage } from '@/lib/storage';

const BEST = 'adam_os_threadline_best'; // Endless, in metres: the same key as before there was a story
const STORY = 'adam_os_threadline_story';

export interface Save {
  mode: Mode;
  skill: Skill;
  /** The furthest level he may start, and whether he has met its boss. */
  open: number;
  met: boolean;
  /** The hardest difficulty each boss was beaten on. */
  beaten: Array<Skill | null>;
}
export const SKILL_ORDER: Skill[] = ['easy', 'normal', 'hard'];

export const readBest = () => Math.max(0, Number(readStorage(BEST)) || 0);
export const writeBest = (m: number) => writeStorage(BEST, String(m));

export function readSave(): Save {
  const raw = readJSON<Partial<Save> | null>(STORY, null);
  const skill = SKILL_ORDER.includes(raw?.skill as Skill) ? (raw?.skill as Skill) : 'normal';
  const open = Math.max(0, Math.min(BOSSES.length - 1, Math.floor(Number(raw?.open)) || 0));
  const beaten = BOSSES.map((_, i) => (Array.isArray(raw?.beaten) && SKILL_ORDER.includes(raw.beaten[i] as Skill) ? raw.beaten[i] : null));
  return { mode: raw?.mode === 'endless' ? 'endless' : 'story', skill, open, met: raw?.met === true, beaten };
}
export const writeSave = (s: Save) => writeStorage(STORY, JSON.stringify(s));

/** After a boss goes down. */
export function beat(s: Save, level: number): Save {
  const was = s.beaten[level];
  const beaten = s.beaten.map((b, i) => (i === level && SKILL_ORDER.indexOf(s.skill) > SKILL_ORDER.indexOf(was ?? ('' as Skill)) ? s.skill : b));
  const open = Math.max(s.open, Math.min(BOSSES.length - 1, level + 1));
  return { ...s, beaten, open, met: open === s.open && s.met };
}
