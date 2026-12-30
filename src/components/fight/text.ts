// Everything Fight.exe says, in both languages. Kept here and not in lib/i18n, so it loads with the game.
// The words are in text-en.ts and text-ar.ts; the names of fighters and moves come from names/.

import type { FighterId, MoveId, StageId } from '@/lib/games/fight';
import { AR } from './text-ar';
import { EN } from './text-en';

export type ButtonName = 'light' | 'heavy' | 'block' | 'dash' | 'shot' | 'super' | 'move' | 'jump' | 'charge';
/** The three things a newcomer is told once. */
export type HintId = 'charge' | 'over' | 'fly' | 'shot' | 'chase';
/** What the help dialog explains besides the buttons. */
export type TrickId = 'fly' | 'over' | 'perfect' | 'chase' | 'escape' | 'struggle';

export interface Text {
  canvas: string;
  names: Record<FighterId, string>;
  /** One line for the select screen. */
  about: Record<FighterId, string>;
  /** What each is called after the Overclock. */
  forms: Record<FighterId, string>;
  /** Names of the moves. `moveName` below never leaves one out. */
  moves: Record<FighterId, Partial<Record<MoveId, string>>>;
  /** What a move is called while its owner has no name for it. */
  plain: Record<MoveId, string>;
  stages: Record<StageId, string>; stage: string; random: string;
  ladder: string; versus: string; mode: string;
  you: string; opponent: string; cpu: string; friend: string; player: (n: number) => string;
  skill: string; easy: string; normal: string; hard: string;
  fight: string; next: string; again: string; menu: string; resume: string; rematch: string; retry: string;
  paused: string; pause: string; full: string; leave: string; mute: string; unmute: string; close: string;
  /** The two tabs of the help dialog, and its title. */
  help: string; moveList: string; helpTitle: string;
  health: string; charge: string; guard: string; time: string; rounds: string;
  roundN: (n: number) => string; lastRound: string; sudden: string; go: string;
  ko: string; timeUp: string; draw: string; perfectRound: string;
  wins: (id: FighterId) => string; youWin: string; youLose: string;
  ladderStep: (n: number, of: number) => string; ladderDone: string;
  /** The last one of a ladder, and what is special about that fight. */
  rival: (id: FighterId) => string; rivalNote: (id: FighterId) => string;
  /** Small calls next to the bars. */
  perfect: string; guardBreak: string; full100: string; overclock: string; formOver: string; noCharge: string; clash: string;
  wallBreak: string; escape: string; chase: string;
  hits: (n: number) => string; damage: (n: number) => string;
  /** Two beams have locked. */
  push: string; pushHow: string; struggle: string; ahead: (id: FighterId) => string;
  buttons: Record<ButtonName, string>;
  /** What is written on a thumb button while it does something else. */
  pads: Record<'special' | 'launch' | 'sweep' | 'final' | 'chase' | 'escape', string>;
  /** `{key}` is where the key goes. */
  hints: Record<HintId, string>; touchHints: Record<HintId, string>;
  /** Help: controls. */
  helpTips: string; tricks: Record<TrickId, { name: string; how: string }>; touchTips: string[]; turn: string;
  keyMouse: { space: string; shift: string; or: string; twice: string; left: string; right: string };
  onePlayer: string; action: string;
  /** Help: the move list. */
  groups: { ground: string; air: string; charge: string };
  hold: string; down: string; then: string;
  /** What a move is for, where that isn't plain, for everyone and for one fighter. */
  notes: Partial<Record<MoveId, string>>; own: Record<FighterId, Partial<Record<MoveId, string>>>;
  costs: (n: number) => string; fullMeter: string;
  formOf: (name: string) => string; inForm: (name: string) => string; onlyInForm: string; whose: string;
  /** Under the menu on a first visit. */
  quick: string; quickTouch: string;
  won: (n: number) => string; cleared: (id: FighterId, skill: string) => string;
  /** The result: the numbers, what comes next, and what the winner has to say. */
  longest: string; dealt: string; upNext: string;
  lines: Record<FighterId, [string, string]>;
  /** The end of the ladder. */
  endings: Record<FighterId, string>;
}

export const TEXT: Record<'en' | 'ar', Text> = { en: EN, ar: AR };

/** Every move has a name on the screen, also one that nobody has named yet. */
export const moveName = (ui: Text, id: FighterId, move: MoveId): string => ui.moves[id][move] ?? ui.plain[move];
