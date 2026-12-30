// The fight, one step at a time. Pure: the same pads and seed always give the same fight, and a mirrored fight stays
// mirrored to the last bit, so neither side has an advantage.
import { keepApart, keepLow, look, moveBody, specOf } from './body';
import { vanish } from './chase';
import { resolve } from './combat';
import { decide, touchDown } from './decide';
import { readPad } from './input';
import { flashes, runFlash } from './overclock';
import { afterRound, fresh, judge } from './rounds';
import { moveShots } from './shots';
import { struggle } from './struggle';
import { FIGHTER_IDS, RULES, type Fighter, type FighterId, type MatchOptions, type Pad, type State, type World } from './types';
import { walls } from './walls';

/** A new match, at the start of round 1. */
export function newMatch(opts: MatchOptions): World {
  const ids = opts.fighters.map((f) => (FIGHTER_IDS.includes(f) ? f : 'adam')) as [FighterId, FighterId];
  return {
    fighters: [fresh(ids[0], 0, undefined, false, opts.charge?.[0]), fresh(ids[1], 1, undefined, false, opts.charge?.[1])], shots: [], phase: 'intro', t: 0, time: 0, clock: RULES.ROUND_TIME, round: 1, sudden: false,
    stop: 0, flash: null, struggle: null, walls: [0, 0], slow: 0, winner: null, events: [], seed: opts.seed, rng: opts.seed | 0, nextId: 1, opts: { ...opts, fighters: ids },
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

/** One step of the fight itself: both decide from the same picture, both move, then every blow lands at once. */
function play(w: World) {
  const [a, b] = w.fighters;
  const seen = [look(w, b), look(w, a)];
  const before = [a.x, b.x] as const;
  const high = [a.y, b.y] as const;
  for (const f of w.fighters) tick(w, f);
  w.fighters.forEach((f, i) => decide(w, f, seen[i]));
  vanish(w);
  if (w.phase === 'fight') flashes(w);
  for (const f of w.fighters) if (moveBody(w, f)) touchDown(w, f);
  walls(w);
  keepApart(w, before);
  keepLow(w, high);
  moveShots(w);
  struggle(w);
  if (w.phase !== 'fight') return;
  resolve(w);
  judge(w);
}

const GUARD_REST = 45;
/** Holding charge in the form slows its clock to this. */
const SAVING = 1 / 3;
/** He changes back when he is through with these. */
const BUSY = new Set<State>(['attack', 'strain', 'chase']);

/** Everything that counts down or fills up by itself. */
function tick(w: World, f: Fighter) {
  f.t++;
  if (f.stun > 0) f.stun--;
  if (f.safe > 0) f.safe--;
  if (f.combo.hits) f.own.age++;
  if (f.shotSafe > 0) f.shotSafe--;
  if (f.slow.left > 0 && --f.slow.left === 0) f.slow = { to: 1, left: 0 };
  // The wings run down with everything he does up there, and are whole again on the floor.
  if (f.own.aloft) f.wings = Math.max(0, f.wings - 1);
  else if (f.y <= 0) f.wings = RULES.FLY_TIME;
  if (w.phase === 'fight') {
    if (f.rest > 0) f.rest--;
    if (f.escapeWait > 0) f.escapeWait--;
    if (f.chaseLeft > 0) f.chaseLeft--;
    if (f.own.riposte > 0) f.own.riposte--;
    if (f.form) f.charge = Math.max(0, f.charge - (RULES.CHARGE_MAX / RULES.FORM_TIME) * (f.state === 'charge' ? SAVING : 1));
    if (f.form && f.charge <= 0 && !BUSY.has(f.state)) {
      f.form = false;
      f.rest = RULES.FORM_REST;
      w.events.push({ type: 'cooldown', side: f.side });
    }
    // The guard comes back once he has left the button alone for a moment, so someone who only blocks is broken in the end.
    if (f.state !== 'block' && f.state !== 'blockstun' && f.state !== 'broken' && f.blockAge > GUARD_REST) f.guard = Math.min(RULES.GUARD_MAX, f.guard + specOf(f).guardRate);
  }
  if (f.hpGhost < f.hp) f.hpGhost = f.hp;
  else if (f.hpGhost > f.hp && !f.combo.hits) f.hpGhost = Math.max(f.hp, f.hpGhost - specOf(f).health / 90);
}
