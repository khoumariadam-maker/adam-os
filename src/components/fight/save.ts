// What Fight.exe remembers between visits.

import { FIGHTER_IDS, type FighterId, type Skill, type World } from '@/lib/games/fight';
import { readJSON, writeStorage } from '@/lib/storage';

const KEY = 'adam_os_fight';

export type Mode = 'ladder' | 'versus';
export const SKILLS: Skill[] = ['easy', 'normal', 'hard'];

export interface Save {
  mode: Mode;
  skill: Skill;
  me: FighterId;
  /** Versus: who stands on the other side, and whether a friend plays him. */
  foe: FighterId;
  friend: boolean;
  /** How many of the three each fighter has already beaten on the ladder. */
  rung: Record<FighterId, number>;
  /** The easiest difficulty used since this climb began: that is what finishing it counts as. */
  low: Record<FighterId, Skill | null>;
  /** The hardest difficulty each fighter finished the ladder on. */
  cleared: Record<FighterId, Skill | null>;
  /** Fights won against the CPU. */
  wins: number;
}

const each = <T,>(make: (id: FighterId) => T) => Object.fromEntries(FIGHTER_IDS.map((id) => [id, make(id)])) as Record<FighterId, T>;
const whole = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const oneOf = <T, U>(v: unknown, list: readonly T[], other: U): T | U => (list.includes(v as T) ? (v as T) : other);

/** The other three, in the order he meets them. */
export const ladderOf = (me: FighterId) => FIGHTER_IDS.filter((id) => id !== me);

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
    rung: each((id) => whole(raw.rung?.[id], FIGHTER_IDS.length - 2)),
    low: each((id) => oneOf(raw.low?.[id], SKILLS, null)),
    cleared: each((id) => oneOf(raw.cleared?.[id], SKILLS, null)),
    wins: whole(raw.wins, 99_999),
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
