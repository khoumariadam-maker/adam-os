// Proves the CPU of Fight.exe is a fair and lively opponent: Easy loses to someone mashing buttons and Hard doesn't, the
// ladder gets harder, nobody stands around, everything of the game gets used, and it only knows what is on the screen.
// Two helpers play the matches. Run: npx tsx scripts/fight/check-cpu.ts
import { easeOf, FIGHTER_IDS, MOVE_IDS, type FighterId, type Side, type Skill } from '../../src/lib/games/fight';
import { ladderOf } from '../../src/components/fight/save';
import { beamer, beginner, jabber, masher, type Bot } from './bots';
import { honest, SKILLS, struggles } from './cpu/honest';
import { cpu, median, PAIRS, pct, play, sum, type Habits, type Match } from './cpu/watch';
import { check, tally, title } from './engine/kit';
import { farm, helper } from './farm';

const started = Date.now();
type Maker = (side: Side, seed: number) => Bot;
interface Job { key: string; me: FighterId; foe: FighterId; side: Side; m: Match }
const jobs: Array<() => Job> = [];
/** One match of `a` against `b`, with `a` on this side. */
const add = (key: string, me: FighterId, foe: FighterId, side: Side, seed: number, a: Maker, b: Maker) => jobs.push(() => {
  const bots: [Bot, Bot] = side ? [b(0, seed + 5), a(1, seed)] : [a(0, seed), b(1, seed + 5)];
  return { key, me, foe, side, m: play(side ? [foe, me] : [me, foe], seed, bots) };
});
const by = (skill: Skill, ease = 0): Maker => (side, seed) => cpu(side, skill, seed, ease);

// ------------------------------------------------------------------ the list of matches

type Range = [number, number];
const PEOPLE: Array<[string, Maker, Record<Skill, Range>]> = [
  ['masher', masher, { easy: [0.7, 1], normal: [0.25, 0.6], hard: [0, 0.15] }],
  ['jabber', jabber, { easy: [0.6, 1], normal: [0.1, 0.7], hard: [0, 0.2] }],
  ['beginner', beginner, { easy: [0.7, 1], normal: [0.2, 0.7], hard: [0, 0.2] }],
];
const seedOf = (x: FighterId, y: FighterId, s: number) => 1000 + s * 97 + FIGHTER_IDS.indexOf(x) * 11 + FIGHTER_IDS.indexOf(y) * 41;
// Everybody against everybody, on both sides.
for (const [name, make] of PEOPLE) for (const skill of SKILLS) for (const x of FIGHTER_IDS) for (const y of FIGHTER_IDS) {
  for (let s = 0; s < (skill === 'easy' ? 1 : 2); s++) {
    const side = ((s + FIGHTER_IDS.indexOf(x) + FIGHTER_IDS.indexOf(y)) % 2) as Side;
    add(`${name} ${skill}`, x, y, side, seedOf(x, y, s), make, by(skill));
  }
}
// The first thing a visitor plays is Adam's ladder on Normal. The first fight is judged for each fighter and each kind of
// person alone, so it needs more matches: with six, one unlucky row in thirty fails a fight people win two times in three.
for (const [name, make] of PEOPLE) for (const x of FIGHTER_IDS) ladderOf(x).forEach((foe, rung) => {
  for (let s = 0; s < (rung ? 4 : 20); s++) add(`rung ${rung} ${name}`, x, foe, 0, 1 + s * 13 + rung, make, by('normal', easeOf('normal', rung, 0)));
});
for (const [a, b] of [['hard', 'normal'], ['normal', 'easy']] as Array<[Skill, Skill]>) PAIRS.forEach(([x, y], k) => {
  add(`${a} over ${b}`, x, y, (k % 2) as Side, 5000 + k * 7, by(a), by(b));
  add(`${a} over ${b}`, y, x, (k % 2) as Side, 7000 + k * 7, by(a), by(b));
});
for (const skill of SKILLS) PAIRS.forEach(([x, y], k) => {
  add(`cpu ${skill}`, x, y, 0, 9000 + k * 7, by(skill), by(skill));
  add(`cpu ${skill}`, x, y, 1, 11000 + k * 7, by(skill), by(skill));
});
// The more matches, the less luck: a struggle is a rare thing.
for (const skill of SKILLS) for (const x of FIGHTER_IDS) for (const y of FIGHTER_IDS) for (let s = 0; s < (skill === 'easy' ? 1 : 2); s++) {
  add(`beams ${skill}`, x, y, 0, seedOf(x, y, 5 + s), (side, seed) => beamer(side, seed, 6), by(skill));
}

// ------------------------------------------------------------------ what came out

const won = (j: Job) => (j.m.winner === null ? 0.5 : j.m.winner === j.side ? 1 : 0);
const rateOf = (list: Job[]) => sum(list.map(won)) / Math.max(1, list.length);

function people(all: Job[]) {
  title('People against the CPU: how often the person wins');
  for (const [name, , want] of PEOPLE) for (const skill of SKILLS) {
    const list = all.filter((j) => j.key === `${name} ${skill}`);
    const [low, high] = want[skill];
    const against = FIGHTER_IDS.map((id) => `${id} ${pct(rateOf(list.filter((j) => j.foe === id)), 1)}`).join(', ');
    check(`${name} against ${skill}`, rateOf(list) >= low && rateOf(list) <= high, `${pct(rateOf(list), 1)} of ${list.length}, wanted ${low * 100} to ${high * 100} %; against ${against}`);
  }
  for (const skill of SKILLS) {
    const p = all.filter((j) => PEOPLE.some(([n]) => j.key === `${n} ${skill}`)).map((j) => j.m.habits[j.side ? 0 : 1].perfect);
    check(`${skill}: perfect blocks are rare`, sum(p) / p.length <= { easy: 0.4, normal: 1.5, hard: 4 }[skill], `${(sum(p) / p.length).toFixed(2)} a match`);
  }
  title('The ladder on Normal, fight by fight');
  const rungs = [0, 1, 2, 3, 4].map((r) => all.filter((j) => j.key.startsWith(`rung ${r} `)));
  const rate = rungs.map(rateOf);
  const told = rate.map((r, i) => `${pct(r, 1)} of ${rungs[i].length}`).join(', ');
  check('it gets harder rung by rung', rate.every((r, i) => !i || r < rate[i - 1] + 0.03) && rate[0] > rate[2] + 0.08 && rate[2] > rate[4] + 0.08, told);
  check('people have a chance in the last fight', rate[4] >= 0.25);
  for (const id of FIGHTER_IDS) {
    const first = rungs[0].filter((j) => j.me === id);
    const each = PEOPLE.map(([n]) => rateOf(first.filter((j) => j.key.endsWith(n))));
    check(`${id}: people usually win the first one`, rateOf(first) >= 0.55 && Math.min(...each) >= 0.33, `${pct(rateOf(first), 1)} of ${first.length}, least ${pct(Math.min(...each), 1)}, against ${first[0].foe}`);
  }
}

const used = (h: Habits[], k: string) => sum(h.map((x) => x.used.get(k) ?? 0)) / h.length;

function lively(all: Job[]) {
  title('CPU against CPU');
  for (const [a, b] of [['hard', 'normal'], ['normal', 'easy']]) {
    const list = all.filter((j) => j.key === `${a} over ${b}`);
    check(`${a} beats ${b}`, rateOf(list) > 0.75, `${pct(rateOf(list), 1)} of ${list.length}`);
  }
  const told: string[] = [];
  for (const skill of SKILLS) {
    const list = all.filter((j) => j.key === `cpu ${skill}`).map((j) => j.m);
    const both = list.flatMap((m) => m.habits);
    const rounds = list.flatMap((m) => m.rounds);
    const secs = rounds.map((r) => r.seconds);
    const share = (has: (m: Match) => boolean) => list.filter(has).length / list.length;
    const worst = (of: (h: Habits) => number) => Math.max(...both.map(of)) / 60;
    const turns = sum(both.map((h) => h.turns)) / ((2 * sum(list.map((m) => m.steps))) / 60);
    const long = (n: number) => sum(both.map((h) => h.strings.filter((k) => k >= n).length)) / list.length;
    const hard = skill === 'hard';
    const easy = skill === 'easy';
    check(`${skill}: rounds end by knockout`, rounds.filter((r) => r.ko).length / rounds.length > 0.75, `${pct(rounds.filter((r) => r.ko).length, rounds.length)} of ${rounds.length}`);
    check(`${skill}: a round takes 20 to 60 s`, median(secs) >= 20 && median(secs) <= 60, `median ${median(secs).toFixed(0)} s, ${Math.min(...secs).toFixed(0)} to ${Math.max(...secs).toFixed(0)}`);
    check(`${skill}: something always happens`, Math.max(...list.map((m) => m.quiet)) / 60 <= 2.5, `longest pause ${(Math.max(...list.map((m) => m.quiet)) / 60).toFixed(2)} s`);
    check(`${skill}: nobody freezes`, worst((h) => h.still) <= 1.1, `longest stand ${worst((h) => h.still).toFixed(2)} s`);
    check(`${skill}: nobody hides behind his hands`, worst((h) => h.block) <= 3, `longest block ${worst((h) => h.block).toFixed(2)} s`);
    check(`${skill}: hands like a person`, turns < 1.6, `turns round ${turns.toFixed(2)} times a second`);
    const form = share((m) => m.rounds.some((r) => r.first !== null));
    const final = share((m) => m.habits.some((h) => h.used.has('final')));
    check(`${skill}: somebody changes in ${easy ? 'some' : 'most'} matches`, form >= (easy ? 0.2 : 0.75), pct(form, 1));
    check(`${skill}: finals happen`, final >= (hard ? 0.4 : easy ? 0.05 : 0.25), `in ${pct(final, 1)} of the matches`);
    check(`${skill}: strings, not single blows`, long(3) >= 6 && long(5) >= { easy: 1, normal: 3, hard: 5 }[skill], `a match: ${long(3).toFixed(1)} of three and more, ${long(5).toFixed(1)} of five, ${long(8).toFixed(1)} of eight`);
    check(`${skill}: up in the air and after him`, used(both, 'fly') >= 0.5 && used(both, 'chase') >= { easy: 0.2, normal: 1, hard: 2 }[skill], `each flies ${used(both, 'fly').toFixed(1)} times, chases ${used(both, 'chase').toFixed(1)}, leaves a combo ${used(both, 'escape').toFixed(1)}`);
    if (!easy) check(`${skill}: supers and finals are not wasted`, sum(both.map((h) => h.caught)) / sum(both.map((h) => h.bigs)) > 0.45, `${sum(both.map((h) => h.caught))} of ${sum(both.map((h) => h.bigs))} caught him`);
    told.push(`  ${skill}: perfect blocks ${(sum(both.map((h) => h.perfect)) / both.length).toFixed(2)}, guard breaks ${(sum(both.map((h) => h.breaks)) / both.length).toFixed(2)}, struggles in ${pct(share((m) => m.struggles.length > 0), 1)} of the matches`);
  }
  title('Against someone who loves his beam');
  for (const skill of SKILLS) {
    const list = all.filter((j) => j.key === `beams ${skill}`);
    const n = list.filter((j) => j.m.struggles.length).length;
    const [low, high] = skill === 'easy' ? [0, 0.4] : [0.2, 0.7];
    check(`${skill}: beams ${skill === 'easy' ? 'seldom lock' : 'lock in a fair share of the matches'}`, n / list.length >= low && n / list.length <= high, `${n} of ${list.length} matches`);
  }
  title('Everything there is');
  for (const id of FIGHTER_IDS) {
    const his = all.flatMap((j) => (/^cpu|over/.test(j.key) ? j.m.habits.filter((_, i) => j.m.ids[i] === id) : []));
    const missing = [...MOVE_IDS, 'jump', 'dash', 'backdash', 'airdash', 'charge', 'overclock', 'fly', 'chase', 'escape'].filter((k) => !his.some((h) => h.used.has(k)));
    check(`${id} uses the whole move list`, !missing.length, missing.length ? `never: ${missing.join(', ')}` : `${his.length} matches`);
    const hard = all.flatMap((j) => (j.key === 'cpu hard' ? j.m.habits.filter((_, i) => j.m.ids[i] === id) : []));
    told.push(`  ${id.padEnd(9)} ${[...MOVE_IDS, 'fly', 'chase', 'escape', 'overclock'].map((k) => `${k} ${used(hard, k).toFixed(1)}`).join('  ')}`);
  }
  console.log(`\nWhat they do on Hard, each in a match\n${told.join('\n')}\n`);
}

void farm(jobs).then((all) => {
  if (helper) return;
  people(all);
  lively(all);
  struggles();
  honest();
  console.log(`\n${all.length} matches, ${((Date.now() - started) / 1000).toFixed(1)} s`);
  if (tally.failed) {
    console.error(`\n${tally.failed} check(s) failed`);
    process.exit(1);
  }
  console.log('\nAll checks passed.\n');
});
