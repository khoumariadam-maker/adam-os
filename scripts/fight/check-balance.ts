// Proves the eight fighters are fair: sound data, strings that connect, no combo that takes half a bar, and nobody who
// wins or loses too much, with two very different players: the CPU on Hard and a stand-in for a decent person.
//
// Run: npx tsx scripts/fight/check-balance.ts                 (two helpers, well under a minute)
//      npx tsx scripts/fight/check-balance.ts long [games] [helpers]   (the real measurement, some minutes)
//
// What is wanted: everybody between 40 and 60 % over all opponents, and no pairing worse than 25:75. The quick run can't
// see that finely. With 24 games a pair a fighter has 168 matches, so a fair one shows 50 % give or take 4 (one time in
// three it is further off), and a pair 48, give or take 7. So the quick run stops what is outside by more than luck, and
// `long` holds the numbers to the wish itself. After a change of numbers, run `long`.
import { FIGHTER_IDS } from '../../src/lib/games/fight';
import { combos } from './balance/combos';
import { data } from './balance/data';
import { emptyTable, games, merge, overall, print, type Mode, type Table } from './balance/table';
import { median, pct } from './cpu/watch';
import { check, tally, title } from './engine/kit';
import { farm, helper } from './farm';

const started = Date.now();
const [mode, count, helpers] = process.argv.slice(2);
const long = mode === 'long';
const GAMES = long ? Number(count ?? 150) : 24;
const PIECE = 4;
const LIMIT = long ? { low: 0.4, high: 0.6, pair: 0.25, first: 0.7 } : { low: 0.34, high: 0.66, pair: 0.15, first: 0.73 };
const MODES: Mode[] = ['cpu', 'player'];
const NAME = { cpu: 'the CPU on Hard against itself', player: 'a decent player against another' };

const jobs = MODES.flatMap((m) => Array.from({ length: Math.ceil(GAMES / PIECE) }, (_, k) => () => ({ m, t: games(m, k * PIECE, Math.min(GAMES, (k + 1) * PIECE)) })));
/** Normal is what most visitors see, so the length of a round is measured there. */
const slow = () => ({ m: 'normal' as const, t: games('cpu', 0, 2, 'normal') });

function fair(m: Mode, t: Table) {
  title(`Who beats whom, in %: ${NAME[m]}, ${overall(t, 0).games} matches for each fighter, ${GAMES} for each pair`);
  print(t);
  const rate = FIGHTER_IDS.map((id, i) => ({ id, r: overall(t, i).rate }));
  const off = rate.filter(({ r }) => r < LIMIT.low || r > LIMIT.high);
  const sorted = rate.slice().sort((a, b) => a.r - b.r);
  check(`nobody wins less than ${LIMIT.low * 100} or more than ${LIMIT.high * 100} %`, !off.length, `${sorted[0].id} ${pct(sorted[0].r, 1)} to ${sorted[7].id} ${pct(sorted[7].r, 1)}`);
  const share = t.firstWon / Math.max(1, t.formed);
  check('changing first is worth it but does not decide the round', share > 0.5 && share <= LIMIT.first, `wins ${pct(share, 1)} of ${t.formed} rounds`);
  const hard = Object.entries(t.worst).sort((a, b) => b[1].share - a[1].share)[0];
  check('nobody lost half a bar to a combo without a super', hard[1].share <= 0.5, `most: ${hard[0]}, ${pct(hard[1].share, 1)} of ${hard[1].foe}: ${hard[1].by}`);
}

if (!helper) { data(); combos(); }
void farm<{ m: Mode | 'normal'; t: Table }>([...jobs, slow], long ? Number(helpers ?? 3) : 2).then((all) => {
  if (helper) return;
  const of = (m: Mode | 'normal') => all.filter((x) => x.m === m).reduce((a, x) => merge(a, x.t), emptyTable());
  const tables = MODES.map((m) => of(m));
  MODES.forEach((m, i) => fair(m, tables[i]));
  // A pair is only unfair if it is with both kinds of player: one alone may just not know what to do.
  const both = merge(merge(emptyTable(), tables[0]), tables[1]);
  title('Pairs, both players together');
  const pairs = FIGHTER_IDS.flatMap((a, i) => FIGHTER_IDS.map((b, j) => ({ a, b, r: both.wins[i][j] / Math.max(1, both.games[i][j]) })).filter((x) => x.a !== x.b)).sort((x, y) => x.r - y.r);
  check(`no pair is worse than ${LIMIT.pair * 100}:${100 - LIMIT.pair * 100}`, pairs[0].r >= LIMIT.pair, pairs.slice(0, 3).map((x) => `${x.a} wins ${pct(x.r, 1)} against ${x.b}`).join(', '));
  if (long) MODES.forEach((m, k) => {
    const alone = FIGHTER_IDS.flatMap((a, i) => FIGHTER_IDS.map((b, j) => ({ a, b, r: tables[k].wins[i][j] / Math.max(1, tables[k].games[i][j]) })).filter((x) => x.a !== x.b)).sort((x, y) => x.r - y.r)[0];
    check(`nor with ${NAME[m]}`, alone.r >= LIMIT.pair, `${alone.a} wins ${pct(alone.r, 1)} against ${alone.b}`);
  });
  const secs = of('normal').seconds.sort((x, y) => x - y);
  const at = (q: number) => secs[Math.floor(secs.length * q)];
  check('a round on Normal lasts 25 to 60 s', median(secs) >= 25 && median(secs) <= 60 && at(0.9) <= 70, `median ${median(secs).toFixed(0)}, most between ${at(0.1).toFixed(0)} and ${at(0.9).toFixed(0)}, ${secs.length} rounds`);
  console.log(`\n${((Date.now() - started) / 1000).toFixed(1)} s`);
  if (tally.failed) {
    console.error(`\n${tally.failed} check(s) failed`);
    process.exit(1);
  }
  console.log('\nAll checks passed.\n');
});
