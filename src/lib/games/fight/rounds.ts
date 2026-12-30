// Rounds: how they start, when they end, and who has won.
import { release } from './body';
import { endCombo } from './hurt';
import { LONG } from './input';
import { newOwn } from './own';
import { ROSTER } from './roster';
import { BUTTONS, emptyPad, RULES, type Button, type Fighter, type FighterId, type Side, type World } from './types';

/** Enough for two shots, so the first press of the button does something. */
const START_CHARGE = 40;
const START_GAP = 150;
/** Sudden death that keeps ending in draws is decided by the seed after this many rounds. */
const LAST_ROUND = 7;
const SUDDEN_TIME = 30 * 60;

const noPresses = () => Object.fromEntries(BUTTONS.map((b) => [b, LONG])) as Record<Button, number>;

/** A fighter as he stands at the start of a round. From the last one he keeps his pips and his charge, not his form.
 *  `charge`: what the match gives him to start with, if not the usual. */
export function fresh(id: FighterId, side: Side, keep?: Fighter, sudden = false, charge = 0): Fighter {
  const hp = sudden ? 1 : ROSTER[id].health;
  return {
    side, id, state: 'idle', t: 0, move: null, x: RULES.STAGE_W / 2 + (side ? 1 : -1) * (START_GAP / 2), y: 0, vx: 0, vy: 0, face: side ? -1 : 1,
    hp, hpGhost: hp, charge: Math.min(RULES.CHARGE_MAX, Math.max(START_CHARGE, keep?.charge ?? charge)), guard: RULES.GUARD_MAX, form: false, rest: 0, overHold: 0,
    wings: RULES.FLY_TIME, chases: 0, chaseLeft: 0, escapeWait: 0, pain: { kind: 'light', low: false }, soaked: 0, stun: 0,
    safe: 0, shotSafe: 0, slow: { to: 1, left: 0 }, airDash: true, landed: 0, touched: 'no', combo: { hits: 0, damage: 0, juggle: 0 },
    blockAge: LONG, pad: keep?.pad ?? emptyPad(), pressed: noPresses(), tap: { dir: 0, age: LONG }, wins: keep?.wins ?? 0,
    own: newOwn(),
  };
}

/** A coin from the seed. */
export function coin(w: World): Side {
  w.rng = (Math.imul(w.rng, 1664525) + 1013904223) | 0;
  return (w.rng >>> 30) & 1 ? 1 : 0;
}

export function startRound(w: World, round: number, sudden: boolean) {
  const [a, b] = w.fighters;
  Object.assign(w, {
    fighters: [fresh(a.id, 0, a, sudden), fresh(b.id, 1, b, sudden)], shots: [], phase: 'intro', t: 0, clock: sudden ? SUDDEN_TIME : RULES.ROUND_TIME,
    round, sudden, stop: 0, flash: null, struggle: null, walls: [0, 0], slow: 0, winner: null,
  });
}

/** Share of the health bar, which is what people see. */
const left = (f: Fighter) => f.hp / ROSTER[f.id].health;

/** After everything else of a step: did somebody fall, or did the clock run out? */
export function judge(w: World) {
  const [a, b] = w.fighters;
  const fallen = w.fighters.filter((f) => f.hp <= 0);
  if (fallen.length) {
    w.winner = fallen.length === 2 ? null : a.hp > 0 ? 0 : 1;
    for (const f of fallen) {
      endCombo(w, f);
      w.events.push({ type: 'ko', side: f.side, x: f.x, y: f.y + 40 });
    }
    w.stop = RULES.KO_FREEZE;
    w.slow = RULES.KO_SLOW;
    end(w, 'ko');
  } else if (!w.opts.noClock && --w.clock <= 0) {
    const by = left(a) - left(b) || (w.sudden ? a.charge - b.charge : 0);
    w.winner = by > 0 ? 0 : by < 0 ? 1 : w.sudden ? coin(w) : null;
    w.events.push({ type: 'timeup' });
    end(w, 'timeup');
  }
}

function end(w: World, phase: 'ko' | 'timeup') {
  w.phase = phase;
  w.t = 0;
  for (const f of w.fighters) {
    f.overHold = 0;
    if (f.state === 'block' || f.state === 'blockstun') release(f);
  }
}

/** Steps after the end at which the round is counted and its winner named. */
export const COUNTED = RULES.KO_FREEZE + RULES.KO_SLOW;

/** Between the end of a round and what comes after it. */
export function afterRound(w: World) {
  const [a, b] = w.fighters;
  if (w.t === COUNTED) {
    // Sudden death changes no pips: both already have what they need, and `matchEnd` names the winner.
    if (!w.sudden) for (const f of w.fighters) if (w.winner === null || w.winner === f.side) f.wins++;
    w.events.push({ type: 'roundEnd', winner: w.winner });
  }
  if (w.t < RULES.ROUND_END) return;
  if (w.sudden) {
    if (w.winner === null && w.round >= LAST_ROUND) w.winner = coin(w);
    return w.winner === null ? startRound(w, w.round + 1, true) : finish(w, w.winner);
  }
  const done = [a.wins >= RULES.WINS, b.wins >= RULES.WINS];
  if (done[0] && done[1]) startRound(w, w.round + 1, true);
  else if (done[0] || done[1]) finish(w, done[0] ? 0 : 1);
  else startRound(w, w.round + 1, false);
}

function finish(w: World, winner: Side) {
  w.phase = 'over';
  w.t = 0;
  w.winner = winner;
  w.events.push({ type: 'matchEnd', winner });
}
