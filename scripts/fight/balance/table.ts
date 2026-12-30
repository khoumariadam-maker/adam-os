// Who beats whom: plays a share of the matches between all pairs and counts. `share` lets several processes split the work.
import { cpu, PAIRS, play, type Match } from '../cpu/watch';
import { FIGHTER_IDS, type FighterId, type Skill } from '../../../src/lib/games/fight';
import { player } from './player';

export type Mode = 'cpu' | 'player';
/** What a worker sends home. `wins[a][b]`: matches a won against b; a draw counts half for both. */
export interface Table {
  wins: number[][]; games: number[][];
  /** Lengths of rounds, how many had a change in them, and how often the first to change won it. */
  seconds: number[]; formed: number; firstWon: number;
  worst: Record<string, { share: number; by: string; foe: string }>;
}
export const emptyTable = (): Table => ({ wins: FIGHTER_IDS.map(() => FIGHTER_IDS.map(() => 0)), games: FIGHTER_IDS.map(() => FIGHTER_IDS.map(() => 0)), seconds: [], formed: 0, firstWon: 0, worst: {} });

function add(t: Table, m: Match) {
  const [a, b] = m.ids.map((id) => FIGHTER_IDS.indexOf(id));
  t.games[a][b]++;
  t.games[b][a]++;
  t.wins[a][b] += m.winner === null ? 0.5 : m.winner === 0 ? 1 : 0;
  t.wins[b][a] += m.winner === null ? 0.5 : m.winner === 1 ? 1 : 0;
  for (const r of m.rounds) {
    t.seconds.push(r.seconds);
    if (r.first === null) continue;
    t.formed++;
    if (r.winner === r.first) t.firstWon++;
  }
  m.habits.forEach((h, i) => {
    if (h.worst > (t.worst[m.ids[i]]?.share ?? 0)) t.worst[m.ids[i]] = { share: h.worst, by: h.worstBy, foe: m.ids[i ? 0 : 1] };
  });
}

export function merge(a: Table, b: Table): Table {
  FIGHTER_IDS.forEach((_, i) => FIGHTER_IDS.forEach((_k, j) => { a.wins[i][j] += b.wins[i][j]; a.games[i][j] += b.games[i][j]; }));
  a.seconds.push(...b.seconds);
  a.formed += b.formed;
  a.firstWon += b.firstWon;
  for (const [id, x] of Object.entries(b.worst)) if (x.share > (a.worst[id]?.share ?? 0)) a.worst[id] = x;
  return a;
}

/** Plays games number `from` to `to` of every pair, both ways round in turn. */
export function games(mode: Mode, from: number, to: number, skill: Skill = 'hard', pairs: Array<[FighterId, FighterId]> = PAIRS): Table {
  const t = emptyTable();
  pairs.forEach(([a, b], k) => {
    for (let g = from; g < to; g++) {
      const seed = 1 + g * 101 + k * 7919;
      const bots = mode === 'cpu' ? [cpu(0, skill, seed + 3), cpu(1, skill, seed + 77)] : [player(0, seed + 3), player(1, seed + 77)];
      add(t, play(g % 2 ? [b, a] : [a, b], seed, [bots[0], bots[1]]));
    }
  });
  return t;
}

/** A fighter's share of won matches over everybody. */
export function overall(t: Table, i: number) {
  const n = t.games[i].reduce((x, y) => x + y, 0);
  return { rate: t.wins[i].reduce((x, y) => x + y, 0) / Math.max(1, n), games: n };
}
export function print(t: Table) {
  const cell = (s: string) => s.padStart(9);
  console.log(cell('') + FIGHTER_IDS.map(cell).join('') + cell('ALL'));
  FIGHTER_IDS.forEach((id, i) => console.log(id.padEnd(9) + FIGHTER_IDS.map((_, j) => cell(i === j ? '.' : `${Math.round((100 * t.wins[i][j]) / Math.max(1, t.games[i][j]))}`)).join('') + cell(`${(overall(t, i).rate * 100).toFixed(1)}`)));
}
