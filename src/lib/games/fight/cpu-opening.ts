// Chances he sees: the other one missed, staggers, stands there charging, or lies in the way of something big.
import { between, can, plan, rnd, saving, type Now } from './cpu-brain';
import { reach } from './cpu-reach';
import { specFor } from './roster';
import { RULES } from './types';

const HELPLESS = new Set(['broken', 'splat']);

/** Super or final, whichever he has now: would it get there? The other one has to be on the floor for most of them. */
export function bigOne(n: Now): boolean {
  const { me, gap, oy } = n;
  const id = me.form ? 'final' : 'super';
  if (!can(me, id) || me.y > 0 || saving(n)) return false;
  return oy < 20 && gap < Math.min(170, reach(me.id, id, me.form).far * 0.8);
}

/** A chance to hit him for free. True when he takes it. */
export function opening(n: Now): boolean {
  const { b, me, seen, lag, gap, hands, style } = n;
  let id = 0;
  let free = 0;
  let wide = false;
  const start = seen.tick - seen.t;
  if (HELPLESS.has(seen.state)) {
    id = 1e6 + start;
    free = (seen.state === 'broken' ? RULES.BROKEN_TIME : 24) - seen.t - lag;
    wide = seen.state === 'broken';
  } else if (seen.state === 'attack' && seen.move) {
    const m = specFor(seen.id, seen.form, seen.move);
    const r = reach(seen.id, seen.move, seen.form);
    const now = seen.t + lag;
    // Only slow things leave a gap that a person could use.
    if (now > r.last + 1 && !(m.next && now < m.next[0].from + 6) && !seen.shots.some((s) => s.t < 60 && Math.abs(s.x - n.ox) < 60 && s.w > 100)) {
      id = 2e6 + start;
      free = (m.follow ? m.follow.whiffTotal : m.total) - now;
      wide = free > 26;
    }
  } else if (seen.state === 'charge' && seen.y <= 0) {
    // In the form he only holds his clock.
    id = 3e6 + start;
    free = 22;
  } else if (seen.state === 'land' && seen.y <= 0) {
    id = 4e6 + start;
    free = 5;
  }
  if (!free || id === b.opening) return false;
  const jab = reach(me.id, 'light1', me.form);
  const near = gap <= jab.far + 4;
  const lunge = reach(me.id, 'lunge', me.form);
  const charging = seen.state === 'charge';
  if (!near && !(free > lunge.first + 4 && gap < lunge.far + 40) && !charging && !(wide && free > 34)) return false;
  if (near && free < jab.first + 1) return false;
  b.opening = id;
  if (rnd(b) > hands.punish) return false;
  const lead = reach(me.id, me.form ? 'final' : 'super', me.form).first;
  if (wide && bigOne(n) && free > Math.min(lead, 30) - 4 && rnd(b) < hands.big * 0.6) return plan(b, 'string', 40, 'S', 1);
  // Someone staggering gives time for the biggest swing there is.
  if (seen.state === 'broken' && near && free > 46 && rnd(b) < 0.45 * style.heavy) return plan(b, 'string', 60, 'M', 1);
  if (near) return plan(b, 'string', 40, free > reach(me.id, 'heavy', me.form).first + 5 && rnd(b) < 0.35 * style.heavy ? (hands.knows > 2 ? 'hhh' : 'h') : '?', 1);
  if (charging && gap > 110 && !saving(n)) {
    if (can(me, 'beam') && rnd(b) < 0.4 * style.beam) return plan(b, 'string', 50, 'b', 1);
    if (can(me, 'shot') && rnd(b) < 0.45 * style.shot) return plan(b, 'string', 50, 's', 1);
  }
  return plan(b, 'dashIn', 60, '?');
}

/** While two beams are locked: hammer. Not like a clock, and with two fingers in turn. */
export function hammer(n: Now) {
  const { b, w, hands, out } = n;
  if (--b.mashIn <= 0) {
    // Far ahead he lets go a little, unless he plays to win at any price.
    const mine = (w.struggle?.lead ?? 0) * (b.side ? -1 : 1);
    const rate = hands.mash * (mine > 0.45 && b.skill !== 'hard' ? 0.75 : 1);
    b.mashIn = Math.max(4, Math.round((60 / rate) * between(b, 0.7, 1.3)));
    b.mashDown = 3;
    b.mashKey = b.mashKey ? 0 : 1;
  }
  if (b.mashDown <= 0) return;
  b.mashDown--;
  out[b.mashKey ? 'light' : 'heavy'] = true;
}
