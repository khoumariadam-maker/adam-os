// Answers to what he sees coming. Each thing is judged once: a person decides, right or wrong, and doesn't throw the
// dice again sixty times a second.
import { airLeft, shotEta, type SeenShot } from './cpu-eyes';
import { aloft, between, can, canAct, plan, rnd, saving, type Answer, type Now } from './cpu-brain';
import { reach } from './cpu-reach';
import { SHOTS, specFor } from './roster';

interface Threat { id: number; eta: number; kind: 'blow' | 'dash' | 'air' | 'shot' | 'super' | 'beam' | 'windup' | 'trap'; tall?: boolean; clash?: boolean; x?: number }

const big = (move: string | null) => move === 'super' || move === 'final';

/** Is this one at his height, wherever it is going? */
const atHeight = (n: Now, s: SeenShot) => Math.abs(n.me.y + 38 - s.y) < 40 + s.h / 2;

/** Something that lies or glows where he stands, or is about to. */
function trapped(n: Now): Threat | null {
  const { seen, lag, me } = n;
  if (me.y > 0) return null;
  for (const s of seen.shots) {
    const spec = SHOTS[s.kind];
    if (s.vx || spec.attached || spec.hit.kind === 'super' || spec.sort === 'rain') continue;
    const next = spec.then ? SHOTS[spec.then] : spec;
    const wide = Math.max(s.w, next.w) / 2 + 14;
    const left = Math.max(0, Math.min(spec.delay ?? 0, spec.life) - s.t - lag);
    if (Math.abs(me.x - s.x) < wide && left < 46) return { id: 3e7 + s.id, eta: left, kind: 'trap', x: s.x };
  }
  return null;
}

/** The most pressing thing on the page he reads that is still ahead of him. */
function threat(n: Now): Threat | null {
  const { seen, lag, gap, me } = n;
  const start = seen.tick - seen.t;
  if (seen.flash === 'super' || seen.flash === 'final') return { id: 5e6 + start, eta: 24, kind: 'super' };
  if (seen.state === 'attack' && seen.move) {
    const m = specFor(seen.id, seen.form, seen.move);
    const now = seen.t + lag;
    const far = reach(seen.id, seen.move, seen.form).far;
    if (big(seen.move) && now < m.total * 0.6) return { id: 4e6 + start, eta: Math.max(4, reach(seen.id, seen.move, seen.form).first - now), kind: 'super' };
    if (m.hits.length && gap <= far + 12 && Math.abs(n.oy - me.y) < 90) {
      const next = m.hits.find((h) => h.to >= now - 1);
      if (next) return { id: start, eta: Math.max(0, next.from - now), kind: seen.y > 0 && !m.motion?.some((go) => go.warp) ? 'air' : 'blow' };
      // It is over by now, but a string has a next one.
      if (m.next && now < m.next[0].from + 10) return { id: start + 0.5, eta: 4, kind: 'blow' };
    }
    if (seen.move === 'beam' && now < (m.spawn?.[0].at ?? 0) + 8) return { id: 6e6 + start, eta: Math.max(0, m.spawn![0].at + Math.min(9, gap / 28) - now), kind: 'beam' };
    if (seen.move === 'shot' && gap > 100 && seen.t < 4) return { id: 7e6 + start, eta: 14, kind: 'windup' };
  }
  for (const s of seen.shots) {
    const spec = SHOTS[s.kind];
    if (spec.attached) {
      if (atHeight(n, s) && shotEta(s, me.x) !== null) return { id: 1e7 + s.id, eta: Math.max(0, (gap / spec.w) * (spec.grow ?? 1) - s.t - lag), kind: spec.struggle ? 'beam' : 'super', tall: true };
      continue;
    }
    if (!s.vx || !(atHeight(n, s) || spec.homing || spec.gravity)) continue;
    const eta = shotEta(s, me.x);
    if (eta !== null && eta - lag > -4 && eta - lag < 46) return { id: 1e7 + s.id, eta: eta - lag, kind: spec.clash ? 'shot' : 'super', tall: spec.h > 30, clash: spec.clash };
  }
  // A dash up there comes down with fists.
  if (seen.state === 'dash' && gap < 150) return { id: 2e6 + start, eta: 8, kind: seen.y > 16 ? 'air' : 'dash' };
  if (seen.y > 0 && seen.state === 'air' && gap < 100 && me.y <= 0) {
    const eta = airLeft(seen) - lag;
    if (eta > 0 && eta < 34 && seen.vx * n.toward <= 0.5) return { id: 3e6 + start, eta, kind: 'air' };
  }
  return trapped(n);
}

function judge(n: Now, t: Threat): Answer {
  const { b, me, hands, style, gap } = n;
  // Someone who just blocked goes on blocking; someone who didn't see it coming doesn't suddenly wake up.
  if (t.kind === 'blow' && b.answerAge < 26 && b.answer !== 'none' && rnd(b) < 0.85) return 'guard';
  if (t.kind === 'beam') b.beams++;
  // A beam is big and slow: hardly anyone misses it.
  const plain = t.kind === 'beam' || t.kind === 'windup' ? 1.6 : t.kind === 'shot' || t.kind === 'super' ? 1.15 : 1;
  if (rnd(b) > hands.answer * plain) return 'none';
  const r = rnd(b);
  const tired = me.guard < 35;
  const ground = me.y <= 0;
  const beam = can(me, 'beam') && Math.abs(n.oy - me.y) < 24;
  switch (t.kind) {
    case 'windup':
      // Something is about to leave him. A beam eats a shot, and meets a beam.
      return beam && r < (b.skill === 'easy' ? 0.3 : 0.66) * style.beam * (saving(n) ? 0.8 : 1) ? 'beam' : 'none';
    case 'beam':
      // Once his own is on its way the other one can't stop it any more: the two will meet.
      if (beam && t.eta > 2 && r < 0.75 * Math.min(1.2, 0.5 + style.beam * 0.5)) return 'beam';
      return ground && t.eta > 10 && r < 0.5 * hands.fly ? 'rise' : 'guard';
    case 'trap':
      return 'step';
    case 'shot':
      if (!ground) return 'guard';
      if (!t.tall && t.eta > 11 && t.eta < 27 && r < 0.6) return 'jump';
      if (t.tall && t.eta > 15 && t.eta < 24 && r < 0.45) return 'jump';
      if (t.eta > 26 && can(me, 'shot') && !saving(n) && r < 0.3 * style.shot) return 'shoot';
      if (t.eta < 9 && r > 0.7) return 'away';
      return 'guard';
    case 'super':
      return 'guard';
    case 'dash':
      if (style.stop && can(me, 'special') && !saving(n) && r < style.stop) return 'catch';
      return r < 0.45 ? 'hit' : tired ? 'away' : 'guard';
    case 'air':
      return r < 0.34 && gap < 62 ? 'hit' : r > 0.86 || tired ? 'away' : 'guard';
    default:
      if (style.stop && t.eta > 3 && can(me, 'special') && !saving(n) && r < style.stop) return 'catch';
      return tired && n.room > 80 && t.eta > 5 ? 'away' : 'guard';
  }
}

/** Off the place where it is about to go off: on past it if that is shorter, or over it. */
function stepOut(n: Now, x: number): true {
  const { b, me } = n;
  const away = me.x >= x ? 1 : -1;
  plan(b, 'hop', 40);
  b.plan.dir = (away < 0 ? me.x : 560 - me.x) < 60 ? (-away as 1 | -1) : away;
  return true;
}

/** Looks for something to answer. True when it changed his mind. */
export function react(n: Now): boolean {
  const { b, me, hands } = n;
  const t = threat(n);
  if (!t) return false;
  const p = b.plan;
  const free = canAct(me) || aloft(me);
  if (t.id !== b.threat) {
    b.threat = t.id;
    b.answer = judge(n, t);
    b.answerAge = 0;
    if (!free) return false;
    switch (b.answer) {
      case 'guard':
        return plan(b, 'guard', t.eta + between(b, 10, 24));
      case 'jump':
        plan(b, 'hop', 40);
        b.plan.dir = rnd(b) < 0.75 ? n.toward : 0;
        return true;
      case 'rise':
        return plan(b, 'fly', 50, 'd');
      case 'away':
        return me.y > 0 ? plan(b, 'guard', 14) : plan(b, 'backdash', 26);
      case 'hit':
        return plan(b, 'string', 40, t.kind === 'air' ? (b.skill === 'easy' ? 'll' : n.oy > 24 || rnd(b) < 0.5 ? (hands.knows > 3 ? 'djllh' : 'djl') : 'll') : 'll');
      case 'shoot':
        return plan(b, 'string', 50, 's', 1);
      case 'beam':
        return plan(b, 'string', 50, 'b', 1);
      case 'catch':
        return plan(b, 'string', 40, 'p', 1);
      case 'step':
        return stepOut(n, t.x!);
    }
    return false;
  }
  if (b.answer !== 'none') b.answerAge = 0;
  // Still coming: keep the hands up.
  if (b.answer === 'guard' && free) {
    if (p.kind !== 'guard') plan(b, 'guard', 12);
    p.left = Math.max(p.left, p.t + (t.kind === 'super' || t.kind === 'beam' ? 20 : 8));
  }
  return b.answer === 'guard';
}
