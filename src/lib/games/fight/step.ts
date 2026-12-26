// The fight, one step at a time. Pure: the same pads and seed always give the same fight, and a mirrored fight stays
// mirrored to the last bit, so neither side has an advantage.
import { keepApart, moveBody, specOf, type Seen } from './body';
import { resolve } from './combat';
import { readPad } from './input';
import { decide, touchDown } from './moves';
import { flashes, runFlash } from './overclock';
import { afterRound, fresh, judge } from './rounds';
import { moveShots } from './shots';
import { FIGHTER_IDS, RULES, type Fighter, type FighterId, type MatchOptions, type Pad, type World } from './types';

/** A new match, at the start of round 1. */
export function newMatch(opts: MatchOptions): World {
  const ids = opts.fighters.map((f) => (FIGHTER_IDS.includes(f) ? f : 'adam')) as [FighterId, FighterId];
  return {
    fighters: [fresh(ids[0], 0), fresh(ids[1], 1)], shots: [], phase: 'intro', t: 0, time: 0, clock: RULES.ROUND_TIME, round: 1, sudden: false,
    stop: 0, flash: null, slow: 0, winner: null, events: [], seed: opts.seed, rng: opts.seed | 0, nextId: 1, opts: { ...opts, fighters: ids },
  };
}

/** One step of 1/60 s. Changes `w` in place. */
export function step(w: World, pads: readonly [Pad, Pad]): void {
  w.events = [];
  w.time++;
  w.t++;
  const frozen = w.stop > 0 || !!w.flash;
  w.fighters.forEach((f, i) => readPad(f, pads[i], frozen));

  if (w.phase === 'intro') {
    if (w.t === 1) w.events.push({ type: 'round', round: w.round, sudden: w.sudden });
    if (w.t >= RULES.INTRO) {
      w.phase = 'fight';
      w.t = 0;
      w.events.push({ type: 'fight' });
    }
  } else if (w.phase === 'ko' || w.phase === 'timeup') {
    afterRound(w);
    if (w.phase !== 'ko' && w.phase !== 'timeup') return;
  }

  if (w.stop > 0) {
    w.stop--;
    return;
  }
  if (w.flash) return runFlash(w);
  // After a KO everything runs at a third of the speed for a while.
  if (w.slow > 0 && w.slow-- % 3 !== 0) return;
  play(w);
}

function look(f: Fighter): Seen {
  return { x: f.x, y: f.y, state: f.state, combo: f.combo.hits, body: specOf(f).body };
}

/** One step of the fight itself: both decide from the same picture, both move, then every blow lands at once. */
function play(w: World) {
  const [a, b] = w.fighters;
  const seen = [look(b), look(a)];
  const before = [a.x, b.x] as const;
  for (const f of w.fighters) tick(w, f);
  w.fighters.forEach((f, i) => decide(w, f, seen[i]));
  if (w.phase === 'fight') flashes(w);
  for (const f of w.fighters) if (moveBody(w, f)) touchDown(w, f);
  keepApart(w, before);
  moveShots(w);
  if (w.phase !== 'fight') return;
  resolve(w);
  judge(w);
}

const GUARD_REST = 45;

/** Everything that counts down or fills up by itself. */
function tick(w: World, f: Fighter) {
  f.t++;
  if (f.stun > 0) f.stun--;
  if (f.safe > 0) f.safe--;
  if (f.shotSafe > 0) f.shotSafe--;
  if (f.slow.left > 0 && --f.slow.left === 0) f.slow = { to: 1, left: 0 };
  if (w.phase === 'fight') {
    if (f.over > 0 && --f.over === 0) w.events.push({ type: 'cooldown', side: f.side });
    // The guard comes back once he has left the button alone for a moment, so someone who only blocks is broken in the end.
    if (f.state !== 'block' && f.state !== 'blockstun' && f.state !== 'broken' && f.blockAge > GUARD_REST) f.guard = Math.min(RULES.GUARD_MAX, f.guard + specOf(f).guardRate);
  }
  if (f.hpGhost < f.hp) f.hpGhost = f.hp;
  else if (f.hpGhost > f.hp && !f.combo.hits) f.hpGhost = Math.max(f.hp, f.hpGhost - specOf(f).health / 90);
}
