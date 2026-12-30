// The next idea, when the last one is over: each one gets a weight from the situation, the fighter's style and
// the skill, and chance picks. So he is never the same twice, and still never silly.
import { chooseAir } from './cpu-air';
import { between, can, plan, rnd, saving, type Now } from './cpu-brain';
import { bigOne } from './cpu-opening';
import { reach } from './cpu-reach';
import { RULES } from './types';

const IDEAS = ['walkIn', 'sway', 'leave', 'guard', 'string', 'dashIn', 'jumpIn', 'shot', 'beam', 'special', 'charge', 'big', 'backdash', 'fly', 'sweep', 'smash', 'up'] as const;
type Idea = (typeof IDEAS)[number];
const weights = Object.fromEntries(IDEAS.map((k) => [k, 0])) as Record<Idea, number>;

function weigh(n: Now) {
  const { b, me, seen, gap, room, hands, style, oy } = n;
  const w = weights;
  const jab = reach(me.id, 'light1', me.form).far;
  const high = oy > 34;
  const near = gap <= jab + 6 && !high;
  const far = gap > 135;
  const behind = me.hp < seen.hp - 120;
  const cornered = room < 60;
  const down = seen.state === 'down' || seen.state === 'rise' || seen.state === 'launched';
  const save = saving(n);
  const push = hands.push * (me.form ? 1.6 : 1) * (behind ? 1.15 : 1);
  const tired = me.guard < 40;
  const full = me.charge >= RULES.CHARGE_MAX;
  const late = n.w.clock < 60 * 14 && behind;
  // The wilder he is, the more it pays to wait behind the hands and answer.
  const wild = 0.4 + 2.2 * b.wild;
  const spare = !save && b.skill !== 'easy' ? 1 : save ? 0.06 : 0.5;

  w.walkIn = near ? 0 : (gap > style.room[1] ? 2.2 : 1) * style.walkIn * (late ? 2 : 1) * (high ? 0.5 : 1);
  w.sway = near ? 0 : (gap >= style.room[0] && gap <= style.room[1] + 20 ? 0.8 : 0.2) * style.sway / hands.push;
  w.leave = (near ? 0.5 : gap < style.room[0] ? 0.45 : 0) * (cornered ? 0 : 1) * (tired ? 3 : 1) * (0.5 + style.leave) / (push * hands.push) / wild;
  w.backdash = (near ? 0.35 : 0.05) * (full && save ? 4 : 1) * (cornered ? 0 : 1) * (tired ? 3 : 1) * (0.5 + style.leave) / wild;
  // While the other one is on the floor there is time to get away and do something from afar.
  if (down && gap < 100 && !cornered) w.backdash += 1 * (0.4 + style.leave) + 0.4 * style.shot + (save ? 0.6 : 0);
  w.guard = gap < jab + 28 && !tired && !down && !high ? hands.hunch * style.guard * wild * wild / (me.form ? 1.6 : 1) : 0;
  w.string = near && !down ? 3 * push * style.poke : 0;
  w.sweep = gap < reach(me.id, 'sweep', me.form).far && !down && !high ? 0.45 * push * style.sweep * (seen.state === 'block' ? 1.8 : 1) : 0;
  w.smash = gap < 92 && !down && !high && b.wild < 0.5 ? 0.4 * push * style.heavy * (seen.state === 'block' || seen.state === 'blockstun' ? 2.4 : 1) : 0;
  w.up = high && gap < reach(me.id, 'launch', me.form).far + 6 && oy < 70 ? 2 * push : 0;
  w.dashIn = gap > jab + 14 && gap < 190 && !high ? 1.1 * push * style.dashIn * (down ? 0.3 : 1) : 0;
  w.jumpIn = gap > 45 && gap < 125 ? 0.6 * push * style.jumpIn * (seen.state === 'block' ? 1.8 : 1) * (high ? 1.6 : 1) : cornered && near ? 0.5 : 0;
  // The room he needs for slow things depends on what the other one is doing.
  const calm = gap > 105 || (down && gap > 50);
  const level = oy < 30;
  w.shot = can(me, 'shot') && gap > 80 && level ? (far ? 1.7 : 1) * style.shot * spare * (full ? 0.5 : 1) : 0;
  // Beams meet when both have the room and the charge for one: that is when he likes it best.
  const duel = seen.charge >= RULES.COST.beam[seen.form ? 1 : 0] && !down && gap > 130 ? 1.7 + Math.min(1, b.beams * 0.4) : 1;
  w.beam = can(me, 'beam') && gap > 95 && gap < 215 && level ? 0.8 * style.beam * hands.push * duel * spare * (full && !me.form ? 0.6 : 1) : 0;
  const { special } = style;
  w.special = can(me, 'special') && gap >= special.near && gap <= special.far && (level || special.high) ? 1.3 * special.like * hands.push * spare * (down ? special.down : 1) : 0;
  w.charge = calm && !me.form && !full ? (1.4 - me.charge / 100) * style.charge * (far ? 1.4 : 0.7) * (save ? 2.6 : 1) * (down ? 1.8 : 1) * (late ? 0.3 : 1) : 0;
  // Against someone in his form: hands up, away from him, and a form of his own as soon as he can.
  if (seen.form && !me.form && b.skill !== 'easy') {
    w.guard *= 1.5;
    w.leave *= 1.6;
    w.backdash *= 1.5;
    w.charge *= 1.4;
  }
  // Full, and he wants to change: this is what he has been waiting for.
  if (full && save) w.charge = calm || (down && gap > 40) ? 14 : 0;
  w.big = bigOne(n) && !down && seen.state !== 'block' && seen.state !== 'blockstun' ? hands.big * (me.form ? (me.charge < 60 ? 5 : 0.5) : 0.45) * (seen.hp < 300 ? 2.5 : 1) : 0;
  w.fly = (cornered ? 0.8 : 0.3) * style.fly * hands.fly * (high ? 3 : 1) * (near && !cornered ? 0.4 : 1) * (down ? 0.4 : 1);
}

/** What he wants up there. */
function flight(n: Now): string {
  const { b, me, oy, room } = n;
  if (room < 60 && rnd(b) < 0.7) return 'o';
  if (oy > 34) return rnd(b) < 0.75 ? 'm' : 's';
  const r = rnd(b);
  return r < 0.6 ? 'd' : r < 0.8 && can(me, 'shot') ? 's' : 'o';
}

/** Picks what to do next. */
export function choose(n: Now): boolean {
  const { b, me, hands, style, seen } = n;
  if (me.y > 0) return chooseAir(n);
  const last = b.plan.kind;
  const jab = reach(me.id, 'light1', me.form).far;
  const near = n.gap <= jab + 6;
  // A moment to think, longer for a beginner. Never two in a row, and not in the middle of something good.
  const busy = last === 'rest' || last === 'walkIn' || me.form || b.quiet > 50;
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
  if (b.quiet > 60) weights.sway = weights.leave = weights.guard = 0;
  let total = 0;
  for (const k of IDEAS) total += weights[k] = Math.max(0, weights[k]);
  let at = rnd(b) * total;
  const idea = IDEAS.find((k) => (at -= weights[k]) < 0) ?? 'walkIn';
  const guarded = seen.state === 'block' || seen.state === 'blockstun';
  switch (idea) {
    case 'walkIn':
      return plan(b, idea, between(b, 20, 55), '', reach(me.id, rnd(b) < 0.75 ? 'light1' : 'heavy', me.form).far - 2);
    case 'sway':
      return plan(b, idea, between(b, 24, 60), '', jab);
    case 'leave':
      return plan(b, idea, between(b, 18, 40), '', style.room[1]);
    case 'guard':
      return plan(b, idea, between(b, 14, 34));
    case 'string':
      return plan(b, idea, 50, rnd(b) < (guarded ? 0.35 : 0.07) * style.heavy ? (hands.knows > 1 ? 'hhh' : 'h') : '?');
    case 'dashIn':
      return plan(b, idea, 90, rnd(b) < 0.3 * style.heavy && n.gap > 70 ? 'h' : rnd(b) < 0.75 ? '' : '?');
    case 'charge':
      return plan(b, idea, between(b, 40, 110), '', 88);
    case 'fly':
      return plan(b, idea, between(b, 45, 110), flight(n));
    case 'shot':
      return plan(b, 'string', 60, 's');
    case 'beam':
      return plan(b, 'string', 60, 'b');
    case 'special':
      return plan(b, 'string', 60, 'p', 1);
    case 'big':
      return plan(b, 'string', 60, 'S', 1);
    case 'sweep':
      return plan(b, 'string', 50, hands.knows > 2 && can(me, 'special') && !saving(n) && rnd(b) < 0.3 ? 'wp' : 'w');
    case 'smash':
      return plan(b, 'string', 60, 'M');
    case 'up':
      return plan(b, 'string', 40, hands.knows > 1 ? 'djll' : 'd');
    default:
      return plan(b, idea, 60);
  }
}
