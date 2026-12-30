// The computer player. Once per step it writes down what is on the screen, reads a page from a while ago
// (cpu-eyes), answers what is coming (cpu-react), takes a chance (cpu-opening), carries on with its idea (cpu-act,
// cpu-strings, cpu-air) or gets a new one (cpu-choose), and holds buttons like a hand would. How good it is stands in
// cpu-hands, who it plays like in cpu-style.
import { act } from './cpu-act';
import { hunt } from './cpu-air';
import { aloft, between, canAct, letGo, plan, rnd, sense, tap, TAPS, type Brain, type Now } from './cpu-brain';
import { choose } from './cpu-choose';
import { look } from './cpu-eyes';
import { WISE } from './cpu-hands';
import { hammer, opening } from './cpu-opening';
import { reach } from './cpu-reach';
import { react } from './cpu-react';
import { anyString } from './cpu-strings';
import { specFor } from './roster';
import { emptyPad, RULES, type MoveId, type Pad, type Skill, type World } from './types';

export { newBrain, type Brain } from './cpu-brain';

/** Steps it only paces up and down when the first round starts, so a visitor can find the keys. It still blocks. */
const GRACE: Record<Skill, number> = { easy: 70, normal: 45, hard: 0 };

/** In the middle of someone's combo: is this the time to vanish out of it? He decides once, and it takes him a moment. */
function getOut(n: Now) {
  const { b, me, hands } = n;
  if (!me.combo.hits || (me.state !== 'hurt' && me.state !== 'launched' && me.state !== 'splat')) {
    b.leaveIn = 0;
    return;
  }
  if (b.leaveIn === 0) {
    const pays = me.charge >= RULES.ESCAPE_COST[me.form ? 1 : 0] && !me.escapeWait;
    // Nearly full he would rather take it, and have his moment afterwards. Nearly beaten he takes any way out.
    const dear = me.hp < 260 ? 1.3 : b.vow && !me.form && !me.rest && me.charge > 70 ? 0.3 : 1;
    b.leaveIn = pays && rnd(b) < hands.escape * dear ? Math.round(b.late + between(b, 4, 26)) : -1;
  }
  if (b.leaveIn > 1) b.leaveIn--;
  // Not for a single blow, and not while the picture stands still.
  else if (b.leaveIn === 1 && me.combo.hits > 1 && !n.w.stop && !n.w.flash) {
    tap(b, 'dash');
    if (me.escapeWait) b.leaveIn = -1;
  }
}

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
  getOut(n);
  // Getting up or out of a hit behind his hands.
  if (b.wake === 'guard' && b.skill !== 'easy' && (me.state === 'rise' || (me.stun < 6 && me.state === 'hurt'))) n.out.block = true;
}

/** Back on his feet. */
function getUp(n: Now) {
  const { b } = n;
  const wake = b.wake;
  b.wake = null;
  if (wake === 'guard') plan(b, 'guard', between(b, 10, 26));
  else if (wake === 'light' && n.gap < 60) plan(b, 'string', 30, 'll');
  else if (wake === 'jump') {
    if (rnd(b) < 0.5 * n.hands.fly * n.style.fly) plan(b, 'fly', between(b, 40, 80), n.room < 90 ? 'o' : 'd');
    else {
      plan(b, 'hop', 40);
      b.plan.dir = n.room < 70 ? n.toward : n.toward > 0 ? -1 : 1;
    }
  } else if (wake === 'away' && n.room > 60) plan(b, 'backdash', 26);
}

/** There is another blow in what the other one was doing when he last looked. */
function more({ seen, lag, gap }: Now): boolean {
  if (seen.state !== 'attack' || !seen.move || gap > 100) return false;
  const m = specFor(seen.id, seen.form, seen.move);
  const now = seen.t + lag;
  return m.hits.some((h) => h.to >= now) || (seen.move !== 'light1' && !!m.next && now < m.next[0].from + 12);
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
      b.waits = rnd(b) < hands.answer * 1.1;
    }
    return false;
  }
  if (!b.turn || !(canAct(me) || aloft(me))) return false;
  if (b.waits && more(n)) {
    n.out.block = true;
    return true;
  }
  if (b.turnLate-- > 0) {
    n.out.block = b.skill !== 'easy';
    return false;
  }
  const turn = b.turn;
  b.turn = null;
  if (turn === 'stay') return false;
  if (turn === 'away') return me.y > 0 ? false : plan(b, 'backdash', 26);
  if (me.y > 0) return plan(b, 'string', 30, '?', 1);
  // Whatever is quick and gets there: the last blow of a string pushes him back a little.
  const near = (move: MoveId) => n.gap < reach(me.id, move, me.form).far - 2;
  if (near('light1')) return plan(b, 'string', 30, turn === 'heavy' ? 'h' : quick(n), 1);
  if (near('sweep')) return plan(b, 'string', 30, 'w', 1);
  if (near('heavy') && b.wild < 0.4) return plan(b, 'string', 30, 'h', 1);
  return n.gap > 80 && n.gap < 130 && plan(b, 'dashIn', 60, '?');
}

/** A string that starts with something quick. */
function quick(n: Now): string {
  for (let i = 0; i < 4; i++) {
    const s = anyString(n);
    if (s[0] === 'l') return s;
  }
  return 'll';
}

/** A perfect block, and he knows it: the free way behind his back. */
function answerPerfect(n: Now): boolean {
  const { b, w, hands } = n;
  if (!w.events.some((e) => e.type === 'perfect' && e.side === b.side) || rnd(b) > hands.punish) return false;
  tap(b, 'dash');
  return plan(b, 'string', 40, '?', 1);
}

/** Someone who swings all the time is best met behind the hands; that takes a few seconds to notice. */
function learn(n: Now) {
  const { b, me, gap } = n;
  const his = n.seen.state;
  if (gap < 85 && his !== 'hurt' && his !== 'launched' && his !== 'down' && his !== 'rise') b.wild += ((his === 'attack' ? 1 : 0) - b.wild) / 200;
  b.quiet = me.state === 'attack' || me.state === 'dash' || me.state === 'charge' || me.state === 'overclock' || me.state === 'fly' || me.stun > 0 ? 0 : b.quiet + 1;
}

const LOCKED = new Set(['hurt', 'launched', 'down', 'rise', 'broken', 'splat']);
/** Ideas nobody drops for a chance that comes by. */
const SET_ON = new Set(['string', 'dashIn', 'fly']);

function mind(n: Now) {
  const { b, me, out } = n;
  if (me.stun > 0 && me.state !== 'blockstun') b.turn = null;
  if (LOCKED.has(me.state)) return helpless(n);
  b.leaveIn = 0;
  const ready = canAct(me) || aloft(me);
  if (b.wake && ready) getUp(n);
  hunt(n);
  const mine = answerPerfect(n) || takeTurn(n) || (b.plan.kind === 'string' && b.plan.goal === 1 && b.plan.i === 0 && b.plan.t < 14);
  const answered = (ready || me.state === 'blockstun') && !mine && react(n);
  const over = b.vow && !me.form && me.charge > 85 && b.plan.kind === 'charge';
  const quick = canAct(me) && !answered && !mine && !SET_ON.has(b.plan.kind) && !over && opening(n);
  if (me.state === 'blockstun') out.block = true;
  if (act(n) && !quick && (ready || me.state === 'air')) choose(n);
}

/** What the CPU holds this step. Call it once per step, before `step`. */
export function think(b: Brain, w: World): Pad {
  const out = emptyPad();
  look(b.eyes, w, b.side);
  b.hands = b.wild > WISE.from ? b.wise : b.own;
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
    if (w.phase === 'intro') b.vow = rnd(b) < hands.over;
    return out;
  }
  if (w.round === 1 && w.t === 0 && GRACE[b.skill]) plan(b, 'sway', GRACE[b.skill]);
  const n = sense(b, w, out);
  b.dirLeft--;
  b.riseLeft--;
  b.since++;
  b.answerAge++;
  learn(n);
  if (me.state === 'strain') hammer(n);
  else mind(n);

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
