// Carrying out an idea on the floor: which buttons, when. Every function here presses buttons for this step and says
// whether the idea is finished. Strings are in cpu-strings, flights in cpu-air.
import { flight } from './cpu-air';
import { can, canAct, flying, plan, rnd, saving, tap, walk, type Now } from './cpu-brain';
import { reach } from './cpu-reach';
import { airEnd, string } from './cpu-strings';
import { ROSTER } from './roster';
import { RULES } from './types';

function dashIn(n: Now): boolean {
  const { b, me, gap, toward, out } = n;
  const p = b.plan;
  if (p.stage === 0) {
    if (p.dir === 0) {
      p.dir = toward;
      // Some dashes are only a feint: he stops short, or goes on past. The ram needs more room than the lunge.
      const heavy = p.route === 'h';
      p.goal = !p.route && rnd(b) < n.style.trick ? -1 : reach(me.id, heavy ? 'ram' : 'lunge', me.form).far * (0.7 + rnd(b) * 0.25);
    }
    walk(n, toward, true);
    if (me.state === 'dash') p.stage = 1;
    else if (canAct(me)) tap(b, 'dash');
    return false;
  }
  if (me.state === 'attack') {
    // It is out. If it lands, something can follow.
    const spare = !saving(n) && b.skill !== 'easy';
    const more = spare && can(me, 'special') && rnd(b) < 0.25 * n.style.special.like ? 'p' : spare && can(me, 'shot') && rnd(b) < 0.25 ? 's' : '';
    plan(b, 'string', 90, `l${more}`);
    b.plan.i = 1;
    return false;
  }
  if (me.state === 'dash') {
    if (p.goal > 0 && gap < p.goal) tap(b, p.route === 'h' || rnd(b) < 0.16 * n.style.heavy ? 'heavy' : 'light');
    else if (toward > 0) out.right = true;
    else out.left = true;
    return false;
  }
  if (!canAct(me)) return true;
  // The dash ended next to him: go on with the hands.
  if (gap < reach(me.id, 'light1', me.form).far + 16 && rnd(b) < 0.75) return !plan(b, 'string', 40, '?');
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
  if (me.state === 'attack' && me.touched === 'hit') {
    // It landed: on with it, up there or after the landing.
    if (me.move === 'airLight' && n.hands.knows > 1) {
      plan(b, 'string', 60, n.oy > 0 || rnd(b) < 0.5 ? airEnd(n) : 'l', 1);
      b.plan.i = 1;
      return false;
    }
    p.goal = 1;
  }
  if (me.state === 'air') {
    walk(n, gap < 20 ? 0 : toward, true);
    // Some of them are too long for a plain jump: a dash up there makes up for it.
    if (p.i && gap > 70 && me.airDash && me.vy < 2.5) {
      p.i = 0;
      tap(b, 'dash');
      return false;
    }
    const heavy = p.dir === 0 ? (p.dir = rnd(b) < 0.5 ? 1 : -1) > 0 : p.dir > 0;
    const r = reach(me.id, heavy ? 'airHeavy' : 'airLight', me.form);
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

function backdash(n: Now): boolean {
  const { b, me, toward } = n;
  const p = b.plan;
  if (me.state === 'backdash') p.stage = 1;
  else if (p.stage) return true;
  else if (canAct(me)) {
    walk(n, toward > 0 ? -1 : 1, true);
    if (p.t > 0) tap(b, 'dash');
  }
  return p.t > 30 && me.state !== 'backdash';
}

/** Holding down. With a full meter, and his mind set on it, he holds on until he is changed. */
function charge(n: Now): boolean {
  const { b, me, gap, out, seen } = n;
  const p = b.plan;
  walk(n, 0, true);
  if (me.state === 'overclock' || me.form) return true;
  const over = b.vow && !me.rest;
  const full = me.charge >= RULES.CHARGE_MAX;
  if (full && !over) return true;
  // Someone is coming. Nearly there he goes through with it, else another time.
  const lies = seen.state === 'down' || seen.state === 'rise' || seen.state === 'launched';
  const near = gap < (lies ? 46 : p.goal + (seen.state === 'dash' ? 60 : 0));
  if (near && !(full && me.overHold > 17) && p.t > 8) return true;
  out.charge = true;
  return !full && !(over && me.charge > 80) && p.t >= p.left;
}

function hop(n: Now): boolean {
  const { b, me, gap, toward, out } = n;
  const p = b.plan;
  if (!p.stage) {
    out.up = canAct(me) && p.t % 8 < 5;
    if (flying(me)) p.stage = 1;
    walk(n, p.dir, true);
    return p.t > 20;
  }
  // Coming down next to him: use it.
  if (me.state === 'air' && gap < 70 && p.dir === toward && me.vy < 1 && n.hands.punish > 0.3) {
    plan(b, 'jumpIn', 60);
    b.plan.stage = 1;
    return false;
  }
  walk(n, p.dir, true);
  return canAct(me);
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
      return hop(n);
    case 'backdash':
      return backdash(n);
    case 'charge':
      return charge(n);
    case 'fly':
      return flight(n);
  }
}
