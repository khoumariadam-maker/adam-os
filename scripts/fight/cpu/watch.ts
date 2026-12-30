// Plays whole matches and writes down what everybody did. What the CPU check and the balance check are built on.
import {
  FIGHTER_IDS, newBrain, newMatch, ROSTER, step, think,
  type FighterId, type MoveId, type Pad, type Side, type Skill, type World,
} from '../../../src/lib/games/fight';
import type { Bot } from '../bots';

/** What one side did in a match. */
export interface Habits {
  /** How often he turned round while walking, longest stand and longest block, in steps. */
  turns: number; still: number; block: number;
  perfect: number; breaks: number;
  /** Moves, dashes, flights, chases, changes: how often each of them. */
  used: Map<string, number>;
  /** Longest combo, and how many of each length. */
  combo: number;
  strings: number[];
  /** The hardest combo without a super or a final, as a share of the other one's health, and what was in it. */
  worst: number; worstBy: string;
  /** Supers and finals begun, and how many of them caught him. */
  bigs: number; caught: number;
}
export interface Round { winner: Side | null; seconds: number; /** Who was in his form first in this round. */ first: Side | null; ko: boolean }
export interface Match {
  ids: [FighterId, FighterId];
  winner: Side | null;
  rounds: Round[];
  /** Longest time in which nobody did anything, and all steps. */
  quiet: number; steps: number;
  habits: [Habits, Habits];
  struggles: Array<Side | null>;
  hash: number;
}
const habits = (): Habits => ({ turns: 0, still: 0, block: 0, perfect: 0, breaks: 0, used: new Map(), combo: 0, strings: [], worst: 0, worstBy: '', bigs: 0, caught: 0 });
const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

export const cpu = (side: Side, skill: Skill, seed: number, ease = 0): Bot => {
  const b = newBrain(side, skill, seed, ease);
  return (w) => think(b, w);
};

const DEEDS = new Set(['overclock', 'dash', 'backdash', 'airdash', 'jump', 'charge', 'fly', 'chase', 'escape', 'catch', 'armour']);
const LAZY = new Set(['idle', 'walk', 'back', 'block']);

export function play(ids: [FighterId, FighterId], seed: number, bots: [Bot, Bot], see?: (w: World, pads: [Pad, Pad]) => void): Match {
  const w = newMatch({ fighters: ids, seed });
  const out: Match = { ids, winner: null, rounds: [], quiet: 0, steps: 0, habits: [habits(), habits()], struggles: [], hash: 0 };
  let [quiet, length] = [0, 0];
  let first: Side | null = null;
  let ko = false;
  const dir = [0, 0];
  const still = [0, 0];
  const block = [0, 0];
  const line: MoveId[][] = [[], []];
  const big = [false, false];
  while (w.phase !== 'over' && w.time < 60 * 60 * 8) {
    const pads: [Pad, Pad] = [bots[0](w), bots[1](w)];
    step(w, pads);
    see?.(w, pads);
    out.steps++;
    const live = w.phase === 'fight' && !w.stop && !w.flash;
    if (live) {
      length++;
      const busy = w.shots.length > 0 || w.fighters.some((f) => !LAZY.has(f.state));
      quiet = busy ? 0 : quiet + 1;
      out.quiet = Math.max(out.quiet, quiet);
    }
    w.fighters.forEach((f, i) => {
      const h = out.habits[i];
      const d = (pads[i].right ? 1 : 0) - (pads[i].left ? 1 : 0);
      if (d && d !== dir[i]) {
        if (dir[i]) h.turns++;
        dir[i] = d;
      }
      if (!live) return;
      still[i] = f.state === 'idle' ? still[i] + 1 : 0;
      block[i] = f.state === 'block' || f.state === 'blockstun' ? block[i] + 1 : 0;
      h.still = Math.max(h.still, still[i]);
      h.block = Math.max(h.block, block[i]);
    });
    for (const e of w.events) {
      if (e.type === 'swing') {
        const h = out.habits[e.side];
        bump(h.used, e.move);
        line[e.side].push(e.move);
        if (e.move === 'super' || e.move === 'final') h.bigs++;
      } else if (e.type === 'hit') {
        const h = out.habits[e.side];
        const me = w.fighters[e.side];
        if (e.combo === 1) {
          big[e.side] = false;
          line[e.side].splice(0, line[e.side].length - 1);
        }
        if (e.kind === 'super' || me.move === 'super' || me.move === 'final') {
          if (!big[e.side]) h.caught++;
          big[e.side] = true;
        }
        h.combo = Math.max(h.combo, e.combo);
      } else if (e.type === 'combo') {
        const h = out.habits[e.side];
        h.strings.push(e.hits);
        const him = w.fighters[e.side ? 0 : 1];
        const share = e.damage / ROSTER[him.id].health;
        if (!big[e.side] && share > h.worst) {
          h.worst = share;
          h.worstBy = `${w.fighters[e.side].form ? 'form: ' : ''}${line[e.side].join(' ')}`;
        }
      } else if (e.type === 'perfect') out.habits[e.side].perfect++;
      else if (e.type === 'guardbreak') out.habits[e.side].breaks++;
      else if (e.type === 'struggleEnd') out.struggles.push(e.winner);
      else if (e.type === 'form') first ??= e.side;
      else if (e.type === 'ko') ko = true;
      else if (e.type === 'roundEnd') {
        out.rounds.push({ winner: e.winner, seconds: length / 60, first, ko });
        length = 0;
        first = null;
        ko = false;
      } else if (e.type === 'matchEnd') out.winner = e.winner;
      if (DEEDS.has(e.type) && 'side' in e) bump(out.habits[e.side as Side].used, e.type);
    }
    out.hash = (out.hash * 31 + Math.round(w.fighters[0].x * 8) + Math.round(w.fighters[1].hp)) | 0;
  }
  out.winner ??= w.winner;
  return out;
}

export const pct = (n: number, of: number) => `${Math.round((100 * n) / Math.max(1, of))} %`;
export const median = (a: number[]) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Every pair of two different fighters, once. */
export const PAIRS = FIGHTER_IDS.flatMap((a, i) => FIGHTER_IDS.slice(i + 1).map((b) => [a, b] as [FighterId, FighterId]));
