// Proves the games can be won: reference gains finish every track, every Router board has a legal
// solution, and a simple bot swings a long way in Threadline. Run: npm run test:games
import { DT, runLap, starsFor as lapStars, TRACKS } from '../../src/lib/games/linebot';
import { copper, dailyBoard, emptyTraces, extend, grab, isSolved, levelBoard, LEVELS, starsFor, type Board } from '../../src/lib/games/router';
import { aim, bossLife, idleInput, jabOut, legAt, metres, newWorld, SKILLS, step, swingAngle, VIEW, type Skill, type World } from '../../src/lib/games/threadline';
import { seeded } from '../../src/lib/games/random';

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failed++;
};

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

console.log('Threadline');
// Reacts about 0.1 s late, like a person: hold when dropping, let go once past the anchor and rising.
const wantsThread = (w: World) => {
  const a = w.rope ? null : aim(w);
  return w.rope ? !(swingAngle(w) > 0.5 && w.vy < 0) : !!a && !a.hot && (w.vy > 30 || w.y > 200);
};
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

// Plays a story level: swings, shoots what is open, climbs or drops out of the way of an arm, and pulls on
// the beat with the timing of a person (reactions 0.2 to 0.35 s late, the beat missed by up to 0.1 s or more).
interface Fight { won: boolean; time: number; fight: number; world: World; stuck: boolean }
const storyBot = (seed: number, skill: Skill, level: number, how: { shoots: boolean; dodges: boolean }): Fight => {
  const w = newWorld(seed, 'story', skill, level);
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
    const arm = how.dodges && b?.jabs.find((j) => j.t > -SKILLS[skill].warn + 0.25 && jabOut(j) < 1 && Math.abs(j.y - w.y) < 60);
    if (arm) want = arm.y < w.y ? false : w.rope ? true : w.y > 110;
    queue.push(want);
    input.hold = queue.length > late ? queue.shift()! : want;
    if (how.shoots && w.time > shootAt) {
      input.shoot = b?.state === 'open' ? b.t > 0.35 : true;
      shootAt = w.time + 0.26 + rnd() * 0.12;
    }
    if (how.shoots && w.meter >= 1 && b) input.power = true;
    if (b?.state === 'bound') {
      input.shoot = false;
      if (b.ring.t < 0) aimFor = SKILLS[skill].ring + (rnd() + rnd() - 1) * 0.2;
      else input.press = b.ring.t >= aimFor;
    }
    step(w, input);
  }
  return { won: !w.dead && w.time < 240, time: w.time, fight: w.time - from, world: w, stuck: !w.dead && w.time >= 240 && !!w.boss && how.shoots };
};
const N = 40;
for (const [skill, least] of [['easy', 0.75], ['normal', 0.5], ['hard', 0.1]] as const) {
  const runs = Array.from({ length: N }, (_, i) => storyBot(i + 1, skill, 0, { shoots: true, dodges: true }));
  const wins = runs.filter((r) => r.won);
  const fights = wins.map((r) => r.fight).sort((a, b) => a - b);
  check(`level 1 on ${skill}: a person's reactions win`, wins.length >= least * N, `${wins.length} of ${N}, fight ${fights[Math.floor(fights.length / 2)]?.toFixed(0)} s (${fights[0]?.toFixed(0)} to ${fights[fights.length - 1]?.toFixed(0)}), lost to ${[...Array.from(new Set(runs.filter((r) => !r.won).map((r) => r.world.dead ?? 'time')))].join(', ')}`);
  check(`level 1 on ${skill}: nobody gets stuck`, !runs.some((r) => r.stuck));
}
const pacifist = Array.from({ length: 10 }, (_, i) => storyBot(i + 1, 'easy', 0, { shoots: false, dodges: true }));
check('without a single web the boss stands', pacifist.every((r) => !r.won && (!r.world.boss || bossLife(r.world.boss) === 1)));

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll game checks passed.');
