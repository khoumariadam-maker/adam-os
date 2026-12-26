// Carrying out an idea: which buttons, when. Every function here presses buttons for this step and says
// whether the idea is finished.
import { canAct, flying, pick, plan, rnd, tap, walk, type Now } from './cpu-brain';
import { reach } from './cpu-reach';
import { ROUTES } from './cpu-style';
import { ROSTER } from './roster';
import { RULES, type MoveId } from './types';

/** A combo from the ones he knows; he likes the hardest best. */
export function anyRoute(n: Now): string {
  const { b, hands, me } = n;
  const top = hands.knows;
  const level = rnd(b) < 0.6 ? top : Math.max(0, top - Math.floor(rnd(b) * 4));
  const route = pick(b, ROUTES[level]);
  if (me.charge >= RULES.SUPER_COST && b.skill !== 'easy' && rnd(b) < hands.big * 0.4 && !saving(n)) return route.startsWith('ll') ? 'llS' : 'lS';
  return route;
}

/** Behind, with the big moment still unused: the charge is for that. */
export const saving = ({ me, seen, b }: Now) => !me.overUsed && me.charge >= 45 && (b.vow || (b.skill !== 'easy' && me.hp < seen.hp - 120));

const LIGHTS: Array<MoveId | null> = ['light1', 'light2', 'light3'];

/** A blow was blocked or missed: what now? True ends the string. */
function string(n: Now): boolean {
  const { b, me, out, gap, toward } = n;
  const p = b.plan;
  if (p.route === '?') p.route = anyRoute(n);
  const attacking = me.state === 'attack' && !!me.move;
  // A new attack has begun since the last step: on to the next letter.
  if (attacking && (me.move !== b.move || me.t < b.moveT)) {
    p.i++;
    p.stage = 0;
    // Now and then the thread is lost, more often late in a combo.
    if (p.i > 1 && rnd(b) < n.hands.drop) p.route = p.route.slice(0, p.i);
  }
  const want = p.route[p.i];
  if (!want) return !attacking;

  if (attacking && me.move) {
    const m = ROSTER[me.id].moves[me.move];
    if (me.touched === 'block' && !p.stage) {
      p.stage = 1;
      // Blocked: finish the lights to wear his guard down, or stop here.
      p.route = p.route.slice(0, p.i) + (LIGHTS.includes(me.move) && me.move !== 'light3' && rnd(b) < 0.55 ? 'l' : '');
      return false;
    }
    const from = (m.cancel?.from ?? 99) - 3;
    const over = me.t > reach(me.id, me.move).last + 1;
    if (want === 'l') {
      if (m.chain && me.t >= m.chain.from - 4 && (me.touched !== 'no' || !over || rnd(b) < 0.02)) tap(b, 'light');
      return false;
    }
    if (me.touched !== 'hit') return false;
    if (me.t < from) return false;
    if (want === 'L') tap(b, 'heavy');
    else if (want === 'j') {
      out.up = true;
      walk(n, toward, true);
    } else if (want === 'a') tap(b, 'light');
    else if (want === 'A') tap(b, 'heavy');
    else if (want === 's') tap(b, 'shot');
    else if (want === 'S') tap(b, 'super');
    return false;
  }

  if (flying(me)) {
    if (want === 'j') p.i++;
    // After him, and hit when he is about level.
    walk(n, gap < 16 ? 0 : toward, true);
    const next = p.route[p.i];
    if (next !== 'a' && next !== 'A') return false;
    const r = reach(me.id, next === 'a' ? 'airLight' : 'airHeavy');
    const above = n.oy - me.y;
    if (me.state === 'air' && gap < r.far + 4 && above < r.high - 4 && above > r.low - 60) tap(b, next === 'a' ? 'light' : 'heavy');
    return false;
  }
  if (!canAct(me)) return me.state !== 'land' && me.state !== 'attack';

  // Standing: the first blow. Get close enough, then hit.
  if (p.i > 0) return true;
  const first = want === 'H' ? 'heavy' : 'light1';
  if (gap > reach(me.id, first).far - 4) {
    walk(n, toward, true);
    return p.t > 45;
  }
  tap(b, want === 'H' ? 'heavy' : 'light');
  return false;
}

function dashIn(n: Now): boolean {
  const { b, me, gap, toward, out } = n;
  const p = b.plan;
  if (p.stage === 0) {
    if (p.dir === 0) {
      p.dir = toward;
      // Some dashes are only a feint: he stops short, or goes on past.
      p.goal = p.route !== '?' && rnd(b) < n.style.trick ? -1 : reach(me.id, 'lunge').far * (0.7 + rnd(b) * 0.25);
    }
    walk(n, toward, true);
    if (me.state === 'dash') p.stage = 1;
    else if (canAct(me)) tap(b, 'dash');
    return false;
  }
  if (me.state === 'attack') {
    // The lunge is out. If it lands, a shot or the super can follow.
    const { charge } = me;
    const more = charge >= RULES.SUPER_COST && !saving(n) && rnd(b) < n.hands.big * 0.5 ? 'xS' : charge >= RULES.SHOT_COST && rnd(b) < 0.3 ? 'xs' : 'x';
    plan(b, 'string', 90, b.skill === 'easy' ? 'x' : more);
    b.plan.i = 1;
    return false;
  }
  if (me.state === 'dash') {
    if (p.goal > 0 && gap < p.goal) tap(b, rnd(b) < 0.5 ? 'heavy' : 'light');
    else if (toward > 0) out.right = true;
    else out.left = true;
    return false;
  }
  if (!canAct(me)) return true;
  // The dash ended next to him: go on with the hands.
  if (gap < reach(me.id, 'light1').far + 16 && rnd(b) < 0.75) return !plan(b, 'string', 40, '?');
  return true;
}

function jumpIn(n: Now): boolean {
  const { b, me, gap, toward, out } = n;
  const p = b.plan;
  if (p.stage === 0) {
    if (flying(me)) {
      p.stage = 1;
      p.i = rnd(b) < 0.12 + n.style.trick ? 1 : 0;
    }
    // Tapping forward twice would be a dash: if he only just let go, he waits a moment before he jumps.
    if (b.dir !== toward && b.lastDir === toward && b.since < 15) return false;
    walk(n, toward, true);
    if (canAct(me)) out.up = p.t % 8 < 5;
    return p.t > 32;
  }
  if (me.state === 'attack' && me.touched === 'hit') p.goal = 1;
  if (me.state === 'air') {
    walk(n, gap < 20 ? 0 : toward, true);
    // Some of them are too long for a plain jump: a dash up there makes up for it.
    if (p.i && gap > 70 && me.airDash && me.vy < 2.5) {
      p.i = 0;
      tap(b, 'dash');
      return false;
    }
    const heavy = p.dir === 0 ? (p.dir = rnd(b) < 0.5 ? 1 : -1) > 0 : p.dir > 0;
    const r = reach(me.id, heavy ? 'airHeavy' : 'airLight');
    const g = ROSTER[me.id].gravity;
    const down = (me.vy + Math.sqrt(me.vy * me.vy + 2 * g * me.y)) / g;
    const level = n.oy > 0 && Math.abs(n.oy - me.y) < 30 && gap < r.far;
    if (level || (me.vy < 0 && gap < r.far + 10 && down < r.first + 8 + p.stage)) tap(b, heavy ? 'heavy' : 'light');
    return false;
  }
  if (me.state === 'crouch' || me.state === 'dash') walk(n, toward, true);
  if (me.state === 'attack' || me.state === 'crouch' || me.state === 'land' || me.state === 'dash') return false;
  if (!canAct(me)) return true;
  return p.goal === 1 ? !plan(b, 'string', 30, '?') : true;
}

/** A single press that has to turn into a state: a shot, a super, a dash back. */
function once(n: Now, button: 'shot' | 'super' | 'dash'): boolean {
  const { b, me, toward } = n;
  const p = b.plan;
  const doing = button === 'dash' ? me.state === 'backdash' : me.state === 'attack' && me.move === button;
  if (doing) p.stage = 1;
  else if (p.stage) return true;
  else if (canAct(me)) {
    if (button === 'dash') walk(n, toward > 0 ? -1 : 1, true);
    else walk(n, 0, true);
    if (button !== 'dash' || p.t > 0) tap(b, button);
  }
  return p.t > 30 && !doing;
}

/** Does this step of the idea. True when he needs a new one. */
export function act(n: Now): boolean {
  const { b, me, gap, toward, out } = n;
  const p = b.plan;
  const back = toward > 0 ? -1 : 1;
  p.t++;
  const late = p.t >= p.left;
  switch (p.kind) {
    case 'rest':
      walk(n, 0);
      return late;
    case 'walkIn':
      walk(n, toward);
      return late || gap <= p.goal;
    case 'leave':
      if (n.room < 50 || (n.seen.state === 'attack' && gap < 70 && b.skill !== 'easy')) return true;
      walk(n, back);
      return late || gap >= p.goal;
    case 'sway': {
      // In and out of his reach, each way for a while.
      if (!p.dir) p.dir = rnd(b) < 0.55 ? toward : back;
      if (b.dirLeft <= 1 && b.dir === p.dir && rnd(b) < 0.5) p.dir = p.dir === toward ? back : toward;
      if (p.dir === back && n.room < 60) p.dir = toward;
      walk(n, p.dir);
      return late || gap < p.goal;
    }
    case 'guard':
      if (me.guard < 22 && p.t > 6 && gap > 60) return true;
      out.block = true;
      walk(n, 0);
      return late;
    case 'string':
      return string(n);
    case 'dashIn':
      return dashIn(n) || p.t > 90;
    case 'jumpIn':
      return jumpIn(n) || p.t > 90;
    case 'hop':
      if (!p.stage) {
        out.up = canAct(me) && p.t % 8 < 5;
        if (flying(me)) p.stage = 1;
        walk(n, p.dir, true);
        return p.t > 20;
      }
      // Coming down next to him: use it.
      if (me.state === 'air' && gap < 70 && p.dir === toward && me.vy < 1 && n.hands.punish > 0.3) {
        plan(b, 'jumpIn', 60);
        p.stage = 1;
        return false;
      }
      walk(n, p.dir, true);
      return canAct(me);
    case 'shot':
      return once(n, 'shot');
    case 'super':
      return once(n, 'super');
    case 'backdash':
      return once(n, 'dash');
    case 'charge':
    case 'overclock':
      walk(n, 0, true);
      out.charge = me.state !== 'overclock' || p.t < 4;
      // Someone is coming and there is still some way to go: another time.
      if (p.kind === 'overclock' && gap < 85 && me.overHold < 22 && b.skill !== 'easy') return true;
      if (p.kind === 'overclock') return me.state === 'overclock' || me.over > 0 || late;
      return late || gap < p.goal;
  }
}
