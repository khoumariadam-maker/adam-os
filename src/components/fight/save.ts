// What Fight.exe remembers between visits.

import { FIGHTER_IDS, STAGE_IDS, type FighterId, type Skill, type StageId, type World } from '@/lib/games/fight';
import { readJSON, writeStorage } from '@/lib/storage';
import type { HintId } from './text';

const KEY = 'adam_os_fight';

export type Mode = 'ladder' | 'versus';
export const SKILLS: Skill[] = ['easy', 'normal', 'hard'];
/** Where to fight, or: surprise me. */
export type Place = StageId | 'random';
export const PLACES: Place[] = [...STAGE_IDS, 'random'];
const HINTS: HintId[] = ['charge', 'over', 'fly', 'shot', 'chase'];

export interface Save {
  mode: Mode;
  skill: Skill;
  me: FighterId;
  /** Versus: who stands on the other side, and whether a friend plays him. */
  foe: FighterId;
  friend: boolean;
  /** Versus: where. The ladder has its own places. */
  place: Place;
  /** How many of the five each fighter has already beaten on the ladder. */
  rung: Record<FighterId, number>;
  /** The easiest difficulty used since this climb began: that is what finishing it counts as. */
  low: Record<FighterId, Skill | null>;
  /** The hardest difficulty each fighter finished the ladder on. */
  cleared: Record<FighterId, Skill | null>;
  /** Fights won against the CPU. */
  wins: number;
  /** What a newcomer has already been told. Each thing is said once, ever. */
  told: HintId[];
}

const each = <T,>(make: (id: FighterId) => T) => Object.fromEntries(FIGHTER_IDS.map((id) => [id, make(id)])) as Record<FighterId, T>;
const whole = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const oneOf = <T, U>(v: unknown, list: readonly T[], other: U): T | U => (list.includes(v as T) ? (v as T) : other);

/** Five fights, easiest first, each in its place and never twice in a row in the same one. The last is his rival, who
 * starts with a full meter. */
const LADDERS: Record<FighterId, Array<[FighterId, StageId]>> = {
  adam: [['spider', 'board'], ['ping', 'cloud'], ['baud', 'scrap'], ['watchdog', 'psu'], ['null', 'scrap']],
  spider: [['adam', 'board'], ['baud', 'cloud'], ['watchdog', 'scrap'], ['firewall', 'psu'], ['cron', 'cloud']],
  watchdog: [['spider', 'board'], ['null', 'scrap'], ['ping', 'cloud'], ['cron', 'board'], ['firewall', 'psu']],
  null: [['spider', 'board'], ['baud', 'scrap'], ['cron', 'cloud'], ['watchdog', 'psu'], ['adam', 'board']],
  baud: [['spider', 'board'], ['null', 'scrap'], ['firewall', 'psu'], ['cron', 'board'], ['ping', 'cloud']],
  ping: [['adam', 'board'], ['watchdog', 'psu'], ['cron', 'cloud'], ['firewall', 'psu'], ['baud', 'scrap']],
  firewall: [['adam', 'board'], ['ping', 'cloud'], ['null', 'scrap'], ['baud', 'board'], ['watchdog', 'psu']],
  cron: [['ping', 'cloud'], ['null', 'scrap'], ['firewall', 'psu'], ['adam', 'board'], ['spider', 'cloud']],
};
export const RUNGS = 5;
export const ladderOf = (me: FighterId): FighterId[] => LADDERS[me].map(([id]) => id);
/** Where each fight of his ladder is. */
export const placesOf = (me: FighterId): StageId[] => LADDERS[me].map(([, place]) => place);

/** Anything can be in storage, so every field is checked. */
export function readSave(): Save {
  const saved = readJSON<unknown>(KEY, null);
  const raw = (saved && typeof saved === 'object' ? saved : {}) as Partial<Save>;
  return {
    mode: oneOf(raw.mode, ['ladder', 'versus'] as const, 'ladder'),
    skill: oneOf(raw.skill, SKILLS, 'normal'),
    me: oneOf(raw.me, FIGHTER_IDS, 'adam'),
    foe: oneOf(raw.foe, FIGHTER_IDS, 'spider'),
    friend: raw.friend === true,
    place: oneOf(raw.place, PLACES, 'random'),
    // The ladder had three fights once. Whoever had won one or two of them has still won as many.
    rung: each((id) => whole(raw.rung?.[id], RUNGS - 1)),
    low: each((id) => oneOf(raw.low?.[id], SKILLS, null)),
    cleared: each((id) => oneOf(raw.cleared?.[id], SKILLS, null)),
    wins: whole(raw.wins, 99_999),
    told: Array.isArray(raw.told) ? HINTS.filter((h) => raw.told!.includes(h)) : [],
  };
}
export const writeSave = (s: Save) => writeStorage(KEY, JSON.stringify(s));

/** Rounds won, with the deciding one when it took a sudden death after two draws. */
export const scoreOf = (w: World | undefined): number[] => {
  if (!w) return [0, 0];
  const [a, b] = w.fighters.map((f) => f.wins);
  return a === b && w.sudden && w.winner !== null ? [a + (w.winner === 0 ? 1 : 0), b + (w.winner === 1 ? 1 : 0)] : [a, b];
};

/** Who the next fight is against. */
export const foeOf = (s: Save): FighterId => (s.mode === 'ladder' ? ladderOf(s.me)[s.rung[s.me]] : s.foe);

const rank = (s: Skill | null) => (s ? SKILLS.indexOf(s) : -1);

/** After a fight won against the CPU. `done` when it was the last of the ladder: the difficulty the climb counts as. */
export function won(s: Save, mode: Mode, me: FighterId): { save: Save; done: Skill | null } {
  const next: Save = { ...s, wins: s.wins + 1 };
  if (mode !== 'ladder') return { save: next, done: null };
  const at = s.rung[me] + 1;
  const low = s.low[me];
  const climb = low && rank(low) < rank(s.skill) ? low : s.skill;
  const done = at >= ladderOf(me).length;
  next.rung = { ...s.rung, [me]: done ? 0 : at };
  next.low = { ...s.low, [me]: done ? null : climb };
  if (done && rank(climb) > rank(s.cleared[me])) next.cleared = { ...s.cleared, [me]: climb };
  return { save: next, done: done ? climb : null };
}
