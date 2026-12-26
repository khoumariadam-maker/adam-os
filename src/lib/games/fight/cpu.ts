// The computer player. Once per step it writes down what is on the screen, reads a page from a while ago
// (cpu-eyes), answers what is coming (cpu-react), carries on with its idea (cpu-act) or gets a new one
// (cpu-choose), and holds buttons like a hand would. How good it is and who it plays like is in cpu-style.
import { act } from './cpu-act';
import { between, canAct, letGo, plan, rnd, sense, TAPS, type Brain, type Now } from './cpu-brain';
import { choose } from './cpu-choose';
import { look } from './cpu-eyes';
import { opening, react } from './cpu-react';
import { emptyPad, type Pad, type Skill, type World } from './types';

export { newBrain, type Brain } from './cpu-brain';

/** Steps it only paces up and down when the first round starts, so a visitor can find the keys. It still blocks. */
const GRACE: Record<Skill, number> = { easy: 70, normal: 45, hard: 0 };

/** Hit, thrown or on the floor: nothing to do but think of what comes after. */
function helpless(n: Now) {
  const { b, me, hands } = n;
  if (!b.wake) {
    const r = rnd(b);
    const calm = me.guard > 35;
    b.wake = r < 0.35 + 0.15 * hands.hunch && calm ? 'guard' : r < 0.74 ? 'light' : r < 0.87 ? 'jump' : 'away';
    // Turning his back on someone who never stops swinging doesn't work twice.
    if ((b.wake === 'jump' || b.wake === 'away') && calm && b.skill !== 'easy' && n.gap < 70 && rnd(b) < b.wild * 1.3) b.wake = 'guard';
    // Fists against fists right after a hit is a race he starts late.
    if (b.wake === 'light' && me.state === 'hurt' && calm && b.skill !== 'easy' && rnd(b) < b.wild * hands.turn * 0.8) b.wake = 'guard';
    plan(b, 'rest', 1);
  }
  // Getting up or out of a hit behind his hands.
  if (b.wake === 'guard' && b.skill !== 'easy' && (me.state === 'rise' || me.stun < 6)) n.out.block = true;
}

/** Back on his feet. */
function getUp(n: Now) {
  const { b } = n;
  const wake = b.wake;
  b.wake = null;
  if (wake === 'guard') plan(b, 'guard', between(b, 10, 26));
  else if (wake === 'light' && n.gap < 60) plan(b, 'string', 30, 'll');
  else if (wake === 'jump') {
    plan(b, 'hop', 40);
    b.plan.dir = n.room < 70 ? n.toward : n.toward > 0 ? -1 : 1;
  } else if (wake === 'away' && n.room > 60) plan(b, 'backdash', 26);
}

/** Held by a block: make up his mind about the moment it lets go. True when he carries it out in this step. */
function takeTurn(n: Now): boolean {
  const { b, me, hands, style } = n;
  if (me.state === 'blockstun') {
    if (b.was !== 'blockstun' || me.t < b.wasT) {
      // The longer he has been behind his hands, the more he wants out.
      const fed = b.blocking > 70 || me.guard < 35 ? 0.35 : 0;
      const r = rnd(b);
      b.turn = r < hands.turn + fed ? (rnd(b) < 0.05 * style.heavy ? 'heavy' : 'hit') : rnd(b) < 0.35 * style.leave + fed && n.room > 60 ? 'away' : 'stay';
      b.turnLate = Math.floor(rnd(b) * (hands.turnLate + 1));
    }
    return false;
  }
  if (!b.turn || !canAct(me)) return false;
  if (b.turnLate-- > 0) {
    n.out.block = b.skill !== 'easy';
    return false;
  }
  const turn = b.turn;
  b.turn = null;
  if (turn === 'stay') return false;
  if (turn === 'away') return plan(b, 'backdash', 26);
  return plan(b, 'string', 30, turn === 'heavy' ? 'H' : '?', 1);
}

/** What the CPU holds this step. Call it once per step, before `step`. */
export function think(b: Brain, w: World): Pad {
  const out = emptyPad();
  look(b.eyes, w, b.side);
  const { hands } = b;
  // Nobody is equally awake all the time.
  if (--b.lateLeft <= 0) {
    b.late = Math.round(between(b, hands.late[0], hands.late[1]));
    b.lateLeft = between(b, 50, 160);
  }
  const me = w.fighters[b.side];
  if (w.phase !== 'fight') {
    if (b.plan.kind !== 'rest' || b.plan.t) plan(b, 'rest', between(b, 4, 24));
    b.quiet = 0;
    b.wake = null;
    b.turn = null;
    if (w.phase === 'intro') b.vow = rnd(b) < 0.38;
    return out;
  }
  if (w.round === 1 && w.t === 0 && GRACE[b.skill]) plan(b, 'sway', GRACE[b.skill]);
  const n = sense(b, w, out);
  b.dirLeft--;
  b.since++;
  b.answerAge++;
  // Someone who swings all the time is best met behind the hands; that takes a few seconds to notice.
  const his = n.seen.state;
  if (n.gap < 85 && his !== 'hurt' && his !== 'launched' && his !== 'down' && his !== 'rise') b.wild += ((his === 'attack' ? 1 : 0) - b.wild) / 200;
  b.quiet = me.state === 'attack' || me.state === 'dash' || me.state === 'charge' || me.state === 'overclock' || me.stun > 0 ? 0 : b.quiet + 1;

  if (me.stun > 0 && me.state !== 'blockstun') b.turn = null;
  if (me.state === 'hurt' || me.state === 'launched' || me.state === 'down' || me.state === 'rise' || me.state === 'broken') helpless(n);
  else {
    if (b.wake && canAct(me)) getUp(n);
    const free = canAct(me) || me.state === 'blockstun';
    const mine = takeTurn(n) || (b.plan.kind === 'string' && b.plan.goal === 1 && b.plan.i === 0 && b.plan.t < 14);
    const answered = free && !mine && react(n);
    const quick = canAct(me) && !answered && !mine && b.plan.kind !== 'string' && b.plan.kind !== 'super' && b.plan.kind !== 'dashIn' && b.plan.kind !== 'overclock' && opening(n);
    if (me.state === 'blockstun') out.block = true;
    if (act(n) && !quick && canAct(me)) choose(n);
  }

  letGo(n);
  // He goes for the block with a nervous double press most of the time, and that is never a perfect one.
  if (!out.block) b.double = -1;
  else if (!me.pad.block && b.double < 0) b.double = rnd(b) < hands.perfect ? 9 : 0;
  else if (b.double === 0) {
    b.double = 1;
    out.block = false;
  }
  b.blocking = me.state === 'block' || me.state === 'blockstun' ? b.blocking + 1 : 0;
  b.was = me.state;
  b.wasT = me.t;
  b.move = me.state === 'attack' ? me.move : null;
  b.moveT = me.state === 'attack' ? me.t : 0;
  for (const k of TAPS) {
    if (b.finger[k] > 0) {
      out[k] = true;
      if (--b.finger[k] === 0) b.finger[k] = -3;
    } else if (b.finger[k] < 0) b.finger[k]++;
  }
  return out;
}
