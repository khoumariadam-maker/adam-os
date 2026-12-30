// Off the floor: taking off, what he does up there, and going after someone he has sent flying.
import { aloft, between, can, canAct, climb, flying, plan, rnd, saving, tap, walk, type Now } from './cpu-brain';
import { reach } from './cpu-reach';
import { airEnd } from './cpu-strings';
import { SHOTS, specFor } from './roster';
import { RULES } from './types';

/** Where he wants to be up there, from the other one, for each thing he can want: d down on him, m meet him, s level with
 *  him for something from afar, o over his head to the other side. */
const SPOT: Record<string, { far: number; up: number }> = { d: { far: 74, up: 62 }, m: { far: 44, up: 4 }, s: { far: 130, up: 6 }, o: { far: -90, up: 74 } };

/** Can he throw something from here that has a chance? What flies straight needs the same height. */
function level(n: Now, what: 'shot' | 'beam' | 'special'): boolean {
  const { me, oy } = n;
  const m = specFor(me.id, me.form, what);
  const first = m.spawn?.[0];
  if (!first) return Math.abs(oy - me.y) < 30;
  const shot = SHOTS[first.shot];
  if (shot.ground) return false;
  if (first.from === 'foe' || shot.homing) return true;
  return Math.abs(me.y + first.y - (oy + 38)) < 32 + shot.h / 2;
}

/** One step of a flight: up, up again, to his place, and then what he came for. */
export function flight(n: Now): boolean {
  const { b, me, gap, toward, out, oy, seen } = n;
  const p = b.plan;
  if (p.stage === 0) {
    if (canAct(me)) {
      // Not a double tap forward by accident.
      if (p.t > 1 || b.since > 15) walk(n, p.dir || toward, true);
      out.up = p.t % 8 < 5;
      return p.t > 24;
    }
    if (me.state === 'air' && (me.vy < 3.2 || me.y > 34)) p.stage = 1;
    return !flying(me) && me.state !== 'fly';
  }
  if (p.stage === 1) {
    if (me.state === 'fly') {
      p.stage = 2;
      p.t = 0;
    } else out.up = p.t % 5 < 2;
    return me.state !== 'air' && me.state !== 'fly' ? true : p.t > 70 || me.wings <= 0;
  }
  if (!aloft(me)) return me.state !== 'dash';
  const spot = SPOT[p.route] ?? SPOT.m;
  if (p.route === 'o' && !p.dir) p.dir = toward;
  // On the way over he keeps going one way; everything else is measured from the other one.
  const goal = p.route === 'o' ? n.ox + p.dir * 90 : n.ox - toward * Math.min(spot.far, n.ox > 280 === toward > 0 ? 200 : 110);
  const dx = goal - me.x;
  const dy = Math.min(RULES.CEILING - 6, oy + spot.up) - me.y;
  walk(n, Math.abs(dx) < 14 ? 0 : dx > 0 ? 1 : -1);
  climb(n, Math.abs(dy) < 12 ? 0 : dy > 0 ? 1 : -1);
  if (p.t < 8) return false;
  const jab = reach(me.id, 'airLight', me.form);
  const lies = seen.state === 'down' || seen.state === 'rise';
  if (!lies && gap < jab.far && oy - me.y < jab.high - 6 && oy - me.y > jab.low - 58) return !plan(b, 'string', 60, airEnd(n), 1);
  switch (p.route) {
    case 'd':
      // Straight down at him, fists first.
      if (gap < 120 && me.y > oy + 34 && !lies && rnd(b) < 0.14) return dive(n);
      break;
    case 'm':
      if (gap < 150 && gap > 50 && !lies && rnd(b) < 0.1) return dive(n);
      break;
    case 's':
      if (gap > 76 && Math.abs(dy) < 22) {
        const spare = !saving(n);
        if (spare && can(me, 'beam') && level(n, 'beam') && rnd(b) < 0.05 * n.style.beam) return !plan(b, 'string', 60, 'b');
        if (spare && can(me, 'shot') && level(n, 'shot') && rnd(b) < 0.07 * n.style.shot) return !plan(b, 'string', 60, 's');
      }
      break;
    case 'o':
      if ((n.ox - me.x) * p.dir < -40) return true;
  }
  // Long enough: down again, or he falls anyway.
  return p.t > p.left || me.wings < 14;
}

/** A dash without a direction goes straight at him. */
function dive(n: Now): boolean {
  const { b, out } = n;
  walk(n, 0, true);
  if (b.dir) return false;
  b.rise = 0;
  out.up = false;
  out.charge = false;
  tap(b, 'dash');
  plan(b, 'string', 60, `${rnd(b) < 0.3 ? 'h' : 'l'}${airEnd(n).slice(1)}`, 1);
  return false;
}

/** Up there with nothing in mind: hit him, get away, or come down. */
export function chooseAir(n: Now) {
  const { b, me, gap, oy, hands, style, seen } = n;
  const lies = seen.state === 'down' || seen.state === 'rise';
  const jab = reach(me.id, 'airLight', me.form);
  const inReach = gap < jab.far + 8 && Math.abs(oy - me.y) < 44;
  if (inReach && !lies && rnd(b) < 0.75) return plan(b, 'string', 40, airEnd(n), 1);
  if (me.wings > 50 && rnd(b) < 0.5 * hands.fly * style.fly) {
    plan(b, 'fly', between(b, 40, 90), rnd(b) < 0.55 ? (oy > 30 ? 'm' : 'd') : 's');
    b.plan.stage = me.state === 'fly' ? 2 : 1;
    return true;
  }
  plan(b, 'hop', 60);
  b.plan.stage = 1;
  b.plan.dir = gap > 60 && rnd(b) < 0.6 ? n.toward : 0;
  return true;
}

/** Someone he has sent flying: after him? He makes up his mind once per blow, and it takes him a moment. */
export function hunt(n: Now) {
  const { b, me, hands, style, seen } = n;
  if (me.chaseLeft <= 0) {
    b.hunt = 0;
    return;
  }
  const p = b.plan;
  const next = p.kind === 'string' ? p.route[p.i] : undefined;
  if (!b.hunt) {
    // He is on his way after him already, on foot.
    const busy = next === 'j' || next === 'c';
    const may = me.chases < RULES.CHASES[me.form ? 1 : 0] && seen.hp > 0;
    b.hunt = !busy && may && rnd(b) < hands.chase * style.chase ? 1 : -1;
    b.huntIn = Math.round(between(b, 3, 6 + hands.late[0] * 0.4));
  }
  if (b.hunt < 0 || --b.huntIn > 0) return;
  b.hunt = -1;
  plan(b, 'string', 60, `c${airEnd(n)}`, 1);
}
