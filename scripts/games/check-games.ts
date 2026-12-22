// Proves the games can be won: reference gains finish every track, every Router board has a legal
// solution, and a simple bot swings a long way in Threadline. Run: npm run test:games
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BOSS_H, BOSS_STRIPS, BOSS_W } from '../../src/components/threadline/boss';
import { flee, wantsThread } from './bot';
import { DT, runLap, starsFor as lapStars, TRACKS } from '../../src/lib/games/linebot';
import { copper, dailyBoard, emptyTraces, extend, grab, isSolved, levelBoard, LEVELS, starsFor, type Board } from '../../src/lib/games/router';
import { beatTime, BOSSES, bossLife, idleInput, legAt, metres, newWorld, step, type Skill, type World } from '../../src/lib/games/threadline';
import { seeded } from '../../src/lib/games/random';

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failed++;
};

/** `npm run test:games -- wasp surge` plays only those bosses. */
const only = process.argv.slice(2);

function smallGames() {
  console.log('LineBot');
  for (const t of TRACKS) {
    const pd = runLap(t, { kp: 5, ki: 0, kd: 6, speed: 300 });
    check(`${t.id}: PD at 300 mm/s finishes`, pd.state === 'finished', `${pd.time.toFixed(2)} s, ${lapStars(t, pd.time)} stars`);
    const p = runLap(t, { kp: 4, ki: 0, kd: 0, speed: 500 });
    check(`${t.id}: P only at 500 mm/s loses the line`, p.state === 'lost');
    const again = runLap(t, { kp: 5, ki: 0, kd: 6, speed: 300 });
    check(`${t.id}: a lap is repeatable`, Math.abs(again.time - pd.time) < DT / 2);
    let best = Infinity;
    for (let kp = 0.5; kp <= 6; kp += 0.5) for (const kd of [4, 6, 8, 10]) for (const ki of [0, 1]) for (let speed = 500; speed <= 820; speed += 80) {
      const b = runLap(t, { kp, ki, kd, speed });
      if (b.state === 'finished') best = Math.min(best, b.time);
    }
    check(`${t.id}: three stars are reachable`, best <= t.stars[2], `best found ${best.toFixed(2)} s, need ${t.stars[2]} s`);
  }

  console.log('Router');
  const playSolution = (b: Board) => {
    let t = emptyTraces(b);
    b.solution.forEach((path, i) => {
      t = grab(b, t, path[0]).traces;
      path.slice(1).forEach((c) => (t = extend(b, t, i, c)));
    });
    return t;
  };
  const boards = Array.from({ length: LEVELS }, (_, i) => levelBoard(i + 1));
  const t0 = Date.now();
  for (let d = 0; d < 60; d++) boards.push(dailyBoard(new Date(2026, 11, 1 + d)));
  const perDaily = (Date.now() - t0) / 60;
  const bad = boards.filter((b) => {
    const t = playSolution(b);
    const cells = b.solution.flat();
    return !isSolved(b, t) || copper(t) !== b.par || starsFor(b, copper(t)) !== 3 || new Set(cells).size !== cells.length || cells.some((c) => b.blocked[c]);
  });
  check(`${boards.length} boards solve legally with their reference layout`, bad.length === 0, bad.map((b) => b.id).join(' '));
  check('a daily board is quick to build', perDaily < 120, `${perDaily.toFixed(1)} ms each`);
  check('same day, same board', JSON.stringify(dailyBoard(new Date(2027, 0, 5))) === JSON.stringify(dailyBoard(new Date(2027, 0, 5))));
  {
    const b = boards[5];
    let t = playSolution(b);
    const other = b.solution[1];
    t = grab(b, t, b.nets[0].a).traces;
    check('restarting a net clears it', t[0].length === 1 && t[1].length === other.length);
    const blockedAt = b.blocked.findIndex(Boolean);
    check('nothing routes through a chip', blockedAt < 0 || !b.solution.flat().includes(blockedAt));
  }
}

const swingBot = (seed: number, delay: number) => {
  const w = newWorld(seed);
  const input = idleInput();
  const queue: boolean[] = [];
  while (!w.dead && w.time < 240) {
    const want = wantsThread(w);
    queue.push(want);
    input.hold = queue.length > delay ? queue.shift()! : want;
    step(w, input);
  }
  return metres(w);
};
/** The game's table of boss pictures, against the pictures. */
function bossPictures() {
  const wrong: string[] = [];
  let bytes = 0;
  for (const [boss, moves] of Object.entries(BOSS_STRIPS))
    for (const [move, { frames }] of Object.entries(moves)) {
      const png = readFileSync(join(__dirname, `../../public/mascot/bosses/${boss}-${move}.png`));
      bytes += png.length;
      if (png.readUInt32BE(16) !== frames * BOSS_W || png.readUInt32BE(20) !== BOSS_H) wrong.push(`${boss}-${move}`);
    }
  check('every boss picture has the frames the game expects', !wrong.length, wrong.join(' ') || `${Math.round(bytes / 1024)} KB`);
}

function endless() {
  console.log('Threadline');
  const dist = Array.from({ length: 40 }, (_, i) => swingBot(i + 1, 14)).sort((a, b) => a - b);
  check('a slow-handed bot gets well past the trophy', dist[20] >= 280, `median ${dist[20]} m, worst ${dist[0]} m, best ${dist[39]} m`);
  check('every run is playable from the start', dist[0] >= 60);
  check('he waits for the first press, and then doing nothing ends the run', (() => {
    const w = newWorld(3);
    const input = idleInput();
    while (w.time < 10) step(w, input);
    const waited = !w.dead && w.idle;
    input.hold = true;
    step(w, input);
    input.hold = false;
    while (!w.dead && w.time < 40) step(w, input);
    return waited && !!w.dead && w.time < 35;
  })());
}

// Plays a story level: swings, shoots what is open, climbs or drops out of the way of an arm, and pulls on
// the beat with the timing of a person (reactions 0.2 to 0.35 s late, the beat missed by up to 0.1 s or more).
interface Fight { won: boolean; time: number; fight: number; world: World; stuck: boolean }
const storyBot = (seed: number, skill: Skill, level: number, how: { shoots: boolean; dodges: boolean }, atBoss = false): Fight => {
  const w = newWorld(seed, 'story', skill, level, atBoss);
  const rnd = seeded(seed * 77 + 5);
  const input = idleInput();
  const late = Math.round(120 * (0.12 + rnd() * 0.08));
  const queue: boolean[] = [];
  let shootAt = 0;
  let aimFor = 0;
  let from = 0;
  while (!w.dead && !w.won && legAt(w, w.x) === level && w.time < 240) {
    const b = w.boss;
    if (b && !from) from = w.time;
    let want = wantsThread(w);
    const way = how.dodges && b ? flee(w, b) : 0;
    if (way) want = way > 0 ? false : w.rope ? true : w.y > 110;
    queue.push(want);
    input.hold = queue.length > late ? queue.shift()! : want;
    if (how.shoots && w.time > shootAt) {
      input.shoot = b?.state === 'open' ? b.t > 0.35 : true;
      shootAt = w.time + 0.26 + rnd() * 0.12;
    }
    if (how.shoots && w.meter >= 1 && b) input.power = true;
    if (b?.state === 'bound') {
      input.shoot = false;
      if (b.ring.t < 0) aimFor = beatTime(w, b) + (rnd() + rnd() - 1) * 0.2;
      else input.press = b.ring.t >= aimFor;
    }
    step(w, input);
  }
  return { won: !w.dead && w.time < 240, time: w.time, fight: w.time - from, world: w, stuck: !w.dead && w.time >= 240 && !!w.boss && how.shoots };
};
const N = 40;
const LEAST = { easy: 0.7, normal: 0.45, hard: 0.1 };
function fights(names: string[]) {
  BOSSES.forEach((boss, level) => {
    if (names.length && !names.includes(boss)) return;
    for (const skill of ['easy', 'normal', 'hard'] as const) {
      // Whoever loses starts again at the boss, so that is what later levels are measured on.
      const runs = Array.from({ length: N }, (_, i) => storyBot(i + 1, skill, level, { shoots: true, dodges: true }, level > 0));
      const wins = runs.filter((r) => r.won);
      const fights = wins.map((r) => r.fight).sort((a, b) => a - b);
      const lost = runs.filter((r) => !r.won);
      check(`${boss} on ${skill}: a person's reactions win`, wins.length >= LEAST[skill] * N, `${wins.length} of ${N}, fight ${fights[Math.floor(fights.length / 2)]?.toFixed(0)} s (${fights[0]?.toFixed(0)} to ${fights[fights.length - 1]?.toFixed(0)}), lost to ${Array.from(new Set(lost.map((r) => r.world.dead ?? 'time'))).join(', ')} in round ${[0, 1, 2].map((k) => lost.filter((r) => r.world.boss?.round === k).length).join('/')}`);
      check(`${boss} on ${skill}: nobody gets stuck`, !runs.some((r) => r.stuck));
    }
    const through = Array.from({ length: 20 }, (_, i) => storyBot(i + 50, 'normal', level, { shoots: true, dodges: true }));
    check(`level ${level + 1}: the way to the ${boss} can be survived`, through.filter((r) => r.world.boss || r.won).length >= 12, `${through.filter((r) => r.world.boss || r.won).length} of 20 reach it`);
    // A web that never comes means a boss that never falls; and dodging has to matter.
    const still = Array.from({ length: 20 }, (_, i) => storyBot(i + 1, 'normal', level, { shoots: true, dodges: false }, true));
    console.log(`       without dodging: ${still.filter((r) => r.won).length} of 20`);
  });
  if (!names.length || names.includes('bug')) {
    // On the last heart, hands off from the moment it is caught.
    const w = newWorld(3, 'story', 'hard', BOSSES.length - 1, true);
    const input = idleInput();
    for (let i = 0; i < 40 * 120 && !w.won && !w.dead; i++) {
      input.hold = !w.boss && wantsThread(w);
      if (w.boss && w.boss.state !== 'down') Object.assign(w.boss, { state: 'down', t: 0, round: 3 });
      step(w, input);
    }
    check('once the Bug is caught, nothing takes the win back', w.won && w.hearts === 1, `${w.hearts} heart left`);
  }
  const pacifist = Array.from({ length: 10 }, (_, i) => storyBot(i + 1, 'easy', 0, { shoots: false, dodges: true }));
  check('without a single web the boss stands', pacifist.every((r) => !r.won && (!r.world.boss || bossLife(r.world.boss) === 1)));
}

/** The full check plays 700 runs, so each part gets a process of its own. */
async function everything(parts: string[]) {
  const done = await Promise.all(
    parts.map(
      (part) =>
        new Promise<boolean>((resolve) =>
          execFile(process.execPath, [...process.execArgv, __filename, ...part.split(' ')], (error, out, err) => {
            process.stdout.write(out);
            process.stderr.write(err);
            resolve(!error);
          })
        )
    )
  );
  if (done.includes(false)) process.exit(1);
}

if (!only.length) void everything(['games', 'kraken wasp', 'turbine surge', 'bug']);
else if (only[0] === 'games') {
  smallGames();
  bossPictures();
  endless();
} else fights(only);

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
if (only.length) console.log(`\nAll checks passed: ${only.join(', ')}.\n`);
