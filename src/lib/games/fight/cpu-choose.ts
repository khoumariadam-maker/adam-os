// The next idea, when the last one is over: each one gets a weight from the situation, the fighter's style and
// the skill, and chance picks. So he is never the same twice, and still never silly.
import { saving } from './cpu-act';
import { between, plan, rnd, type Now, type PlanKind } from './cpu-brain';
import { reach } from './cpu-reach';
import { RULES } from './types';

const KINDS: PlanKind[] = ['walkIn', 'sway', 'leave', 'guard', 'string', 'dashIn', 'jumpIn', 'shot', 'charge', 'overclock', 'super', 'backdash'];
const weights: number[] = KINDS.map(() => 0);

function weigh(n: Now) {
  const { b, me, seen, gap, room, hands, style } = n;
  const jab = reach(me.id, 'light1').far;
  const near = gap <= jab + 6;
  const far = gap > 135;
  const behind = me.hp < seen.hp - 120;
  const cornered = room < 60;
  const down = seen.state === 'down' || seen.state === 'rise' || seen.state === 'launched';
  const save = saving(n);
  const hot = me.over > 0 ? 1.6 : 1;
  const push = hands.push * hot * (behind ? 1.15 : 1);
  const tired = me.guard < 40;
  const full = me.charge >= RULES.SUPER_COST;
  const late = n.w.clock < 60 * 14 && behind;
  // The wilder he is, the more it pays to wait behind the hands and answer.
  const wild = 0.4 + 2.2 * b.wild;
  const w: Partial<Record<PlanKind, number>> = {};

  w.walkIn = near ? 0 : (gap > style.room[1] ? 2.4 : 1.1) * style.walkIn * (late ? 2 : 1);
  w.sway = near ? 0 : (gap >= style.room[0] && gap <= style.room[1] + 20 ? 0.9 : 0.2) * style.sway / hands.push;
  w.leave = (near ? 0.5 : gap < style.room[0] ? 0.45 : 0) * (cornered ? 0 : 1) * (tired ? 3 : 1) * (0.5 + style.leave) / hot / (hands.push * hands.push) / wild;
  w.backdash = (near ? 0.35 : 0.05) * (full && save ? 4 : 1) * (cornered ? 0 : 1) * (tired ? 3 : 1) * (0.5 + style.leave) / wild;
  // While the other one is on the floor there is time to get away and do something from afar.
  if (down && gap < 100 && !cornered) w.backdash += 1.6 * (0.4 + style.leave) + 0.5 * style.shot;
  w.guard = gap < jab + 28 && !tired && !down ? hands.hunch * style.guard * wild * wild / hot : 0;
  w.string = near ? 3 * push * style.poke : 0;
  w.dashIn = gap > jab + 14 && gap < 190 ? 1.1 * push * style.dashIn * (down ? 0.4 : 1) : 0;
  w.jumpIn = gap > 45 && gap < 125 ? 0.7 * push * style.jumpIn * (seen.state === 'block' ? 1.8 : 1) : cornered && near ? 0.7 : 0;
  // The room he needs for slow things depends on what the other one is doing.
  const calm = gap > 105 || (down && gap > 60);
  w.shot = me.charge >= RULES.SHOT_COST && gap > 80 ? (far ? 2.1 : 1.2) * style.shot * (save ? 0.15 : 1) * (full && !me.overUsed ? 0.5 : 1) : 0;
  w.charge = calm && me.over === 0 && me.charge < 96 ? (1.5 - me.charge / 100) * style.charge * (far ? 1.5 : 0.7) * (save ? 2.2 : 1) * (down ? 1.8 : 1) * (late ? 0.3 : 1) : 0;
  w.overclock = full && !me.overUsed && (gap > 125 || (down && gap > 40)) ? hands.big * (b.vow || behind || me.hp < 450 ? 9 : 2) : 0;
  const inReach = gap < Math.min(170, reach(me.id, 'super').far * 0.8);
  w.super = full && inReach && !down && seen.state !== 'block' && !save ? hands.big * (me.overUsed ? 1.1 : 0.45) * (seen.hp < 260 ? 2.5 : 1) : 0;
  KINDS.forEach((k, i) => (weights[i] = Math.max(0, w[k] ?? 0)));
}

/** Picks what to do next. */
export function choose(n: Now) {
  const { b, me, hands, style } = n;
  const last = b.plan.kind;
  const near = n.gap <= reach(me.id, 'light1').far + 6;
  // A moment to think, longer for a beginner. Never two in a row, and not in the middle of something good.
  const busy = last === 'rest' || last === 'walkIn' || me.over > 0 || b.quiet > 50;
  const easy = b.skill === 'easy';
  if (!busy && rnd(b) < (easy ? 0.75 : 0.45)) {
    // Only a beginner stands still in reach of a fist.
    const time = between(b, hands.breath[0], hands.breath[1]) * (n.gap > 95 ? 1 : easy ? 0.4 : 0.25);
    if (time > 5) return plan(b, 'rest', time);
  }
  // Hit and run: out again after a string.
  if (last === 'string' && near && me.touched === 'hit' && n.room > 90 && rnd(b) < style.leave * (easy ? 0.6 : 0.8)) return plan(b, rnd(b) < 0.6 ? 'backdash' : 'leave', 30, '', 110);

  weigh(n);
  // He has been polite for long enough.
  if (b.quiet > 60) for (const lazy of ['sway', 'leave', 'guard'] as PlanKind[]) weights[KINDS.indexOf(lazy)] = 0;
  let total = 0;
  for (const v of weights) total += v;
  const guarded = n.seen.state === 'block' || n.seen.state === 'blockstun';
  let at = rnd(b) * total;
  let kind: PlanKind = 'walkIn';
  for (let i = 0; i < KINDS.length; i++) {
    at -= weights[i];
    if (at < 0) {
      kind = KINDS[i];
      break;
    }
  }
  switch (kind) {
    case 'walkIn':
      return plan(b, kind, between(b, 20, 55), '', reach(me.id, rnd(b) < 0.75 ? 'light1' : 'heavy').far - 2);
    case 'sway':
      return plan(b, kind, between(b, 24, 60), '', reach(me.id, 'light1').far);
    case 'leave':
      return plan(b, kind, between(b, 18, 40), '', style.room[1]);
    case 'guard':
      return plan(b, kind, between(b, 14, 34));
    case 'string':
      return plan(b, kind, 50, rnd(b) < (guarded ? 0.35 : 0.07) * style.heavy ? 'H' : '?');
    case 'dashIn':
      return plan(b, kind, 90, rnd(b) < 0.8 ? '' : '?');
    case 'charge':
      return plan(b, kind, between(b, 32, 95), '', 88);
    case 'overclock':
      return plan(b, kind, 80);
    default:
      return plan(b, kind, 60);
  }
}
