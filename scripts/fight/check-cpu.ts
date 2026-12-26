// Proves the CPU of Fight.exe is a fair and lively opponent: easy loses to someone mashing buttons, hard doesn't,
// nobody stands around, everything in the move list gets used, and it only knows what is on the screen.
// Run: npx tsx scripts/fight/check-cpu.ts            (add fighter names to test only those)
import {
  easeOf, emptyPad, FIGHTER_IDS, MOVE_IDS, newBrain, newMatch, step, think,
  type Brain, type Fighter, type FighterId, type Pad, type Side, type Skill, type World,
} from '../../src/lib/games/fight';
import { ladderOf } from '../../src/components/fight/save';
import { beginner, jabber, masher, type Bot } from './bots';

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failed++;
};
const only = process.argv.slice(2).filter((a): a is FighterId => FIGHTER_IDS.includes(a as FighterId));
const cast = only.length ? only : FIGHTER_IDS;
const started = Date.now();
const SKILLS: Skill[] = ['easy', 'normal', 'hard'];
const pct = (n: number, of: number) => `${Math.round((100 * n) / Math.max(1, of))} %`;
const median = (a: number[]) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;

// ------------------------------------------------------------------ playing a match

const cpu = (side: Side, skill: Skill, seed: number, ease = 0): Bot => {
  const b = newBrain(side, skill, seed, ease);
  return (w) => think(b, w);
};

/** What one side did in a match. */
interface Habits { turns: number; still: number; block: number; perfect: number; breaks: number; used: Map<string, number>; combo: number; damage: number }
interface Match { winner: Side | null; rounds: number[]; kos: number; quiet: number; steps: number; habits: [Habits, Habits]; hash: number }
const habits = (): Habits => ({ turns: 0, still: 0, block: 0, perfect: 0, breaks: 0, used: new Map(), combo: 0, damage: 0 });
const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

function play(ids: [FighterId, FighterId], seed: number, bots: [Bot, Bot]): Match {
  const w = newMatch({ fighters: ids, seed });
  const out: Match = { winner: null, rounds: [], kos: 0, quiet: 0, steps: 0, habits: [habits(), habits()], hash: 0 };
  let quiet = 0;
  let length = 0;
  const dir = [0, 0];
  const still = [0, 0];
  const block = [0, 0];
  while (w.phase !== 'over' && w.time < 60 * 60 * 5) {
    const pads: [Pad, Pad] = [bots[0](w), bots[1](w)];
    step(w, pads);
    out.steps++;
    const fighting = w.phase === 'fight';
    if (fighting && !w.stop && !w.flash) {
      length++;
      const busy = w.shots.length > 0 || w.fighters.some((f) => f.state !== 'idle' && f.state !== 'walk' && f.state !== 'back' && f.state !== 'block');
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
      if (!fighting || w.stop || w.flash) return;
      still[i] = f.state === 'idle' ? still[i] + 1 : 0;
      block[i] = f.state === 'block' || f.state === 'blockstun' ? block[i] + 1 : 0;
      h.still = Math.max(h.still, still[i]);
      h.block = Math.max(h.block, block[i]);
    });
    for (const e of w.events) {
      if (e.type === 'swing') bump(out.habits[e.side].used, e.move);
      else if (e.type === 'overclock' || e.type === 'dash' || e.type === 'backdash' || e.type === 'airdash' || e.type === 'jump' || e.type === 'charge') bump(out.habits[e.side].used, e.type);
      else if (e.type === 'perfect') out.habits[e.side].perfect++;
      else if (e.type === 'guardbreak') out.habits[e.side].breaks++;
      else if (e.type === 'hit') {
        const h = out.habits[e.side];
        h.combo = Math.max(h.combo, e.combo);
        h.damage += e.damage;
      } else if (e.type === 'ko') out.kos++;
      else if (e.type === 'roundEnd') {
        out.rounds.push(length / 60);
        length = 0;
      } else if (e.type === 'matchEnd') out.winner = e.winner;
    }
    out.hash = (out.hash * 31 + Math.round(w.fighters[0].x * 8) + Math.round(w.fighters[1].hp)) | 0;
  }
  out.winner ??= w.winner;
  return out;
}

/** Every pairing of the cast, the first maker on side 0 and then on side 1. The answer: how often it won, and all matches. */
function series(a: (side: Side, seed: number) => Bot, b: (side: Side, seed: number) => Bot, seeds: number, base: number) {
  let wins = 0;
  const all: Array<{ m: Match; side: Side; ids: [FighterId, FighterId] }> = [];
  const lost = new Map<FighterId, [number, number]>();
  for (const x of cast) for (const y of cast) for (let s = 0; s < seeds; s++) {
    const seed = base + s * 97 + FIGHTER_IDS.indexOf(x) * 11 + FIGHTER_IDS.indexOf(y) * 41;
    const side = (s % 2) as Side;
    const ids: [FighterId, FighterId] = side ? [y, x] : [x, y];
    const m = play(ids, seed, side ? [b(0, seed + 5), a(1, seed)] : [a(0, seed), b(1, seed + 5)]);
    const won = m.winner === side;
    if (won) wins++;
    const row = lost.get(y) ?? [0, 0];
    row[0] += won ? 1 : 0;
    row[1]++;
    lost.set(y, row);
    all.push({ m, side, ids });
  }
  return { rate: wins / all.length, all, against: Array.from(lost, ([id, [n, of]]) => `${id} ${pct(n, of)}`).join(', ') };
}

// ------------------------------------------------------------------ people against the CPU

console.log('People against the CPU: how often the person wins');
const SEEDS = 4;
type Range = [number, number];
const people: Array<[string, (side: Side, seed: number) => Bot, Record<Skill, Range>]> = [
  ['masher', masher, { easy: [0.7, 1], normal: [0.25, 0.6], hard: [0, 0.15] }],
  ['jabber', jabber, { easy: [0.6, 1], normal: [0.1, 0.7], hard: [0, 0.2] }],
  ['beginner', beginner, { easy: [0.7, 1], normal: [0.2, 0.7], hard: [0, 0.2] }],
];
const versusPeople: Record<Skill, Match[]> = { easy: [], normal: [], hard: [] };
for (const [name, make, want] of people) for (const skill of SKILLS) {
  const r = series(make, (side, seed) => cpu(side, skill, seed), SEEDS, 1000);
  r.all.forEach(({ m, side }) => versusPeople[skill].push(side ? { ...m, habits: [m.habits[1], m.habits[0]] } : m));
  check(`${name} against ${skill}`, r.rate >= want[skill][0] && r.rate <= want[skill][1], `${pct(r.rate, 1)}, wanted ${want[skill].map((v) => v * 100).join(' to ')} %; against ${r.against}`);
}

// The first thing a visitor plays is Adam's ladder on Normal. The averages above hide how that goes, so it is played by itself.
console.log('The ladder on Normal, fight by fight');
for (const me of cast) {
  const seeds = 40;
  const rate = ladderOf(me).map((foe, rung) => {
    const each = people.map(([, make]) => {
      let wins = 0;
      for (let s = 1; s <= seeds; s++) if (play([me, foe], s, [make(0, s), cpu(1, 'normal', s + 999, easeOf('normal', rung, 0))]).winner === 0) wins++;
      return wins / seeds;
    });
    return { foe, least: Math.min(...each), mean: each.reduce((a, b) => a + b) / each.length };
  });
  const [first, , last] = rate;
  const told = rate.map((r) => `${r.foe} ${pct(r.mean, 1)}`).join(', ');
  check(`${me}: people usually win the first fight`, first.mean >= 0.55 && first.least >= 0.33, `${told}; least in the first ${pct(first.least, 1)}`);
  check(`${me}: and have a chance in the last one, which is harder`, last.mean >= 0.25 && last.mean < first.mean, `least ${pct(last.least, 1)}`);
}

// ------------------------------------------------------------------ CPU against CPU

console.log('CPU against CPU');
for (const [a, b] of [['hard', 'normal'], ['normal', 'easy']] as Array<[Skill, Skill]>) {
  const r = series((side, seed) => cpu(side, a, seed), (side, seed) => cpu(side, b, seed), SEEDS, 5000);
  check(`${a} beats ${b}`, r.rate > 0.75, `${pct(r.rate, 1)}; as ${r.against}`);
}

const table: string[] = [];
const seenMoves = new Map<FighterId, Set<string>>(cast.map((id) => [id, new Set<string>()]));
for (const skill of SKILLS) {
  const r = series((side, seed) => cpu(side, skill, seed), (side, seed) => cpu(side, skill, seed + 999), skill === 'easy' ? 3 : 4, 9000);
  const rounds = r.all.flatMap(({ m }) => m.rounds);
  const kos = r.all.reduce((n, { m }) => n + Math.min(m.kos, m.rounds.length), 0);
  const steps = r.all.reduce((n, { m }) => n + m.steps, 0);
  const mine = r.all.flatMap(({ m }) => m.habits);
  const turns = mine.reduce((n, h) => n + h.turns, 0) / ((2 * steps) / 60);
  const quiet = Math.max(...r.all.map(({ m }) => m.quiet)) / 60;
  const still = Math.max(...mine.map((h) => h.still)) / 60;
  const block = Math.max(...mine.map((h) => h.block)) / 60;
  const perfect = mine.reduce((n, h) => n + h.perfect, 0) / mine.length;
  r.all.forEach(({ m, ids }) => m.habits.forEach((h, i) => h.used.forEach((_, k) => seenMoves.get(ids[i])?.add(k))));
  check(`${skill}: rounds end by knockout`, kos / rounds.length > 0.75, `${pct(kos, rounds.length)} of ${rounds.length}`);
  check(`${skill}: a round takes 15 to 50 s`, median(rounds) >= 15 && median(rounds) <= 50, `median ${median(rounds).toFixed(0)} s, ${Math.min(...rounds).toFixed(0)} to ${Math.max(...rounds).toFixed(0)}`);
  check(`${skill}: something always happens`, quiet <= 2.5, `longest pause ${quiet.toFixed(2)} s`);
  check(`${skill}: nobody freezes`, still <= 1.1, `longest stand ${still.toFixed(2)} s`);
  check(`${skill}: nobody hides behind his hands`, block <= 3, `longest block ${block.toFixed(2)} s`);
  check(`${skill}: hands like a person`, turns < 1.6, `turns round ${turns.toFixed(2)} times a second`);
  table.push(`  ${skill.padEnd(8)} longest combo ${Math.max(...mine.map((h) => h.combo))}, median of the best per match ${median(mine.map((h) => h.combo))}, perfect blocks ${perfect.toFixed(2)} a match, guard breaks ${(mine.reduce((n, h) => n + h.breaks, 0) / mine.length).toFixed(2)}`);
  for (const id of cast) {
    const his = r.all.flatMap(({ m, ids }) => m.habits.filter((_, i) => ids[i] === id));
    const sum = new Map<string, number>();
    his.forEach((h) => h.used.forEach((n, k) => sum.set(k, (sum.get(k) ?? 0) + n)));
    const won = r.all.filter(({ m, ids }) => m.winner !== null && ids[0] !== ids[1] && ids[m.winner] === id).length;
    const of = r.all.filter(({ ids }) => ids[0] !== ids[1] && ids.includes(id)).length;
    table.push(`    ${id.padEnd(9)} wins ${pct(won, of).padEnd(5)} ` + [...MOVE_IDS, 'jump', 'dash', 'backdash', 'airdash', 'charge', 'overclock'].map((k) => `${k} ${((sum.get(k) ?? 0) / his.length).toFixed(1)}`).join('  '));
  }
}
for (const id of cast) {
  const missing = [...MOVE_IDS, 'jump', 'dash', 'backdash', 'charge', 'overclock'].filter((k) => !seenMoves.get(id)!.has(k));
  check(`${id} uses his whole move list`, !missing.length, missing.length ? `never: ${missing.join(', ')}` : '');
}
for (const skill of SKILLS) {
  const p = versusPeople[skill].map((m) => m.habits[1].perfect);
  const mean = p.reduce((a, b) => a + b, 0) / Math.max(1, p.length);
  const most = { easy: 0.4, normal: 1.5, hard: 4 }[skill];
  check(`${skill}: perfect blocks are rare`, mean <= most, `${mean.toFixed(2)} a match against people`);
}

// ------------------------------------------------------------------ honest, repeatable, quick

{
  const again = () => play(['adam', 'null'], 42, [cpu(0, 'hard', 7), cpu(1, 'normal', 8)]).hash;
  check('the same seed plays the same match', again() === again());
  const other = play(['adam', 'null'], 42, [cpu(0, 'hard', 9), cpu(1, 'normal', 10)]).hash;
  check('another seed plays another one', again() !== other);
}
{
  // The opponent's buttons are behind a door that shouts when it is opened.
  const peeks = new Set<string>();
  const guarded = (w: World, side: Side): World => {
    const him = new Proxy(w.fighters[side ? 0 : 1], {
      get(f, k) {
        if (k === 'pad' || k === 'pressed' || k === 'tap' || k === 'blockAge' || k === 'overHold') peeks.add(String(k));
        return f[k as keyof Fighter];
      },
    });
    return { ...w, fighters: side ? [him, w.fighters[1]] : [w.fighters[0], him] };
  };
  const brain = newBrain(1, 'hard', 3);
  play(['spider', 'adam'], 5, [masher(0, 5), (w) => think(brain, guarded(w, 1))]);
  check('it never looks at the other one\'s buttons', !peeks.size, Array.from(peeks).join(', '));
  // Whatever happens in the last 9 steps must not change what it does now.
  let early = 0;
  for (const skill of SKILLS) {
    const brains: Brain[] = [newBrain(1, skill, 11), newBrain(1, skill, 11)];
    const least = { easy: 26, normal: 16, hard: 10 }[skill];
    const w = newMatch({ fighters: ['adam', 'adam'], seed: 2, noClock: true });
    // Past the first second of round 1, when it only paces up and down on Easy and Normal.
    while (w.phase !== 'fight' || w.t < 90) {
      brains.forEach((b) => think(b, w));
      step(w, [emptyPad(), emptyPad()]);
    }
    for (let i = 0; i < least; i++) {
      const lie = structuredClone(w);
      Object.assign(lie.fighters[0], { state: 'attack', move: 'heavy', t: i, x: lie.fighters[1].x - 40 });
      if (JSON.stringify(think(brains[0], w)) !== JSON.stringify(think(brains[1], lie))) early++;
      step(w, [emptyPad(), emptyPad()]);
    }
  }
  check('it reacts no faster than a person', early === 0, early ? `${early} steps too early` : 'easy 26, normal 16, hard 10 steps or more');
}
{
  const w = newMatch({ fighters: ['adam', 'spider'], seed: 1 });
  const b: [Brain, Brain] = [newBrain(0, 'hard', 1), newBrain(1, 'hard', 2)];
  let spent = 0;
  let n = 0;
  while (w.phase !== 'over' && w.time < 20000) {
    const t = performance.now();
    const pads: [Pad, Pad] = [think(b[0], w), think(b[1], w)];
    spent += performance.now() - t;
    n += 2;
    step(w, pads);
  }
  check('thinking costs next to nothing', spent / n < 0.05, `${((1000 * spent) / n).toFixed(1)} µs a step`);
}

console.log(`\nWhat they do, per match\n${table.join('\n')}`);
console.log(`\n${((Date.now() - started) / 1000).toFixed(1)} s`);
if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll checks passed.\n');
