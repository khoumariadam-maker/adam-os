// Proves the games can be won: reference gains finish every track, every Router board has a legal
// solution, and a simple bot swings a long way in Threadline. Run: npm run test:games
import { DT, runLap, starsFor as lapStars, TRACKS } from '../../src/lib/games/linebot';
import { copper, dailyBoard, emptyTraces, extend, grab, isSolved, levelBoard, LEVELS, starsFor, type Board } from '../../src/lib/games/router';
import { aim, metres, newWorld, step, VIEW } from '../../src/lib/games/threadline';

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
const swingBot = (seed: number, delay: number) => {
  const w = newWorld(seed);
  const queue: boolean[] = [];
  while (!w.dead && w.time < 120) {
    const a = w.rope ? null : aim(w);
    const want = w.rope ? !(Math.atan2(w.x - w.rope.x, w.y - w.rope.y) > 0.5 && w.vy < 0) : !!a && !a.hot && (w.vy > 30 || w.y > 200);
    queue.push(want);
    step(w, queue.length > delay ? queue.shift()! : want);
  }
  return metres(w);
};
const dist = Array.from({ length: 40 }, (_, i) => swingBot(i + 1, 14)).sort((a, b) => a - b);
check('a slow-handed bot gets well past the trophy', dist[20] >= 200, `median ${dist[20]} m, worst ${dist[0]} m, best ${dist[39]} m`);
check('every level is playable from the start', dist[0] >= 60);
check('doing nothing ends the run quickly', (() => {
  const w = newWorld(3);
  while (!w.dead && w.time < 30) step(w, false);
  return !!w.dead && w.time < 4 && w.y > VIEW.h - 60;
})());

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll game checks passed.');
