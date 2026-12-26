// Answers to what he sees coming, and openings he sees. Each thing is judged once: a person decides, right or
// wrong, and doesn't throw the dice again sixty times a second.
import { airLeft, shotEta } from './cpu-eyes';
import { between, canAct, plan, rnd, type Answer, type Now } from './cpu-brain';
import { reach } from './cpu-reach';
import { ROSTER, SHOTS } from './roster';
import { RULES } from './types';

interface Threat { id: number; eta: number; kind: 'blow' | 'dash' | 'air' | 'shot' | 'super'; tall?: boolean; clash?: boolean }

/** The most pressing thing on the page he reads that is still ahead of him. */
function threat(n: Now): Threat | null {
  const { seen, lag, gap, me } = n;
  const start = seen.tick - seen.t;
  if (seen.flash === 'super') return { id: 5e6 + seen.shots.length, eta: 24, kind: 'super' };
  if (seen.state === 'attack' && seen.move) {
    const m = ROSTER[seen.id].moves[seen.move];
    const now = seen.t + lag;
    if (seen.move === 'super' && now < m.total * 0.7) return { id: 4e6 + start, eta: Math.max(4, reach(seen.id, 'super').first - now), kind: 'super' };
    if (m.hits.length && gap <= reach(seen.id, seen.move).far + 12) {
      const next = m.hits.find((h) => h.to >= now - 1);
      if (next) return { id: start, eta: Math.max(0, next.from - now), kind: seen.y > 0 ? 'air' : 'blow' };
      // It is over by now, but a chain has a next one.
      if (m.chain && now < m.chain.from + 10) return { id: start + 0.5, eta: 4, kind: 'blow' };
    }
  }
  for (const s of seen.shots) {
    const eta = shotEta(s, me.x);
    if (eta === null) continue;
    const spec = SHOTS[s.kind];
    if (spec.attached) return { id: 1e7 + s.id, eta: Math.max(0, eta - lag), kind: 'super', tall: true };
    if (eta - lag > -4 && eta - lag < 46) return { id: 1e7 + s.id, eta: eta - lag, kind: spec.clash ? 'shot' : 'super', tall: spec.h > 30, clash: spec.clash };
  }
  if (seen.state === 'dash' && gap < 150) return { id: 2e6 + start, eta: 8, kind: 'dash' };
  if (seen.y > 0 && seen.state === 'air' && gap < 90) {
    const eta = airLeft(seen) - lag;
    if (eta > 0 && eta < 26 && seen.vx * n.toward <= 0.5) return { id: 3e6 + start, eta, kind: 'air' };
  }
  return null;
}

function judge(n: Now, t: Threat): Answer {
  const { b, me, hands, style, gap } = n;
  // Someone who just blocked goes on blocking; someone who didn't see it coming doesn't suddenly wake up.
  if (t.kind === 'blow' && b.answerAge < 26 && b.answer !== 'none' && rnd(b) < 0.85) return 'guard';
  if (rnd(b) > hands.answer * (t.kind === 'shot' || t.kind === 'super' ? 1.15 : 1)) return 'none';
  const r = rnd(b);
  const tired = me.guard < 35;
  switch (t.kind) {
    case 'shot':
      if (!t.tall && t.eta > 11 && t.eta < 27 && r < 0.6) return 'jump';
      if (t.tall && t.eta > 15 && t.eta < 24 && r < 0.45) return 'jump';
      if (t.eta > 26 && me.charge >= RULES.SHOT_COST && r < 0.3 * style.shot) return 'shoot';
      if (t.eta < 9 && r > 0.7) return 'away';
      return 'guard';
    case 'super':
      return 'guard';
    case 'dash':
      return r < 0.45 ? 'hit' : tired ? 'away' : 'guard';
    case 'air':
      return r < 0.5 && gap < 60 ? 'hit' : r > 0.8 || tired ? 'away' : 'guard';
    default:
      return tired && n.room > 80 && t.eta > 5 ? 'away' : 'guard';
  }
}

/** Looks for something to answer. True when it changed his mind. */
export function react(n: Now): boolean {
  const { b, me } = n;
  const t = threat(n);
  if (!t) return false;
  const p = b.plan;
  if (t.id !== b.threat) {
    b.threat = t.id;
    b.answer = judge(n, t);
    b.answerAge = 0;
    if (!canAct(me)) return false;
    switch (b.answer) {
      case 'guard':
        return plan(b, 'guard', t.eta + between(b, 10, 24));
      case 'jump':
        p.dir = 0;
        plan(b, 'hop', 40);
        p.dir = rnd(b) < 0.75 ? n.toward : 0;
        return true;
      case 'away':
        return plan(b, 'backdash', 26);
      case 'hit':
        return plan(b, 'string', 40, t.kind === 'air' && rnd(b) < 0.3 ? 'H' : 'll');
      case 'shoot':
        return plan(b, 'shot', 50);
    }
    return false;
  }
  if (b.answer !== 'none') b.answerAge = 0;
  // Still coming: keep the hands up.
  if (b.answer === 'guard' && canAct(me)) {
    if (p.kind !== 'guard') plan(b, 'guard', 12);
    p.left = Math.max(p.left, p.t + (t.kind === 'super' ? 20 : 8));
  }
  return b.answer === 'guard';
}

/** A chance to hit him for free: he missed, he is staggering, or he stands there charging. */
export function opening(n: Now): boolean {
  const { b, me, seen, lag, gap, hands } = n;
  let id = 0;
  let free = 0;
  let big = false;
  if (seen.state === 'broken') {
    id = 1e6 + seen.tick - seen.t;
    free = RULES.BROKEN_TIME - seen.t - lag;
    big = true;
  } else if (seen.state === 'attack' && seen.move) {
    const m = ROSTER[seen.id].moves[seen.move];
    const r = reach(seen.id, seen.move);
    const now = seen.t + lag;
    // Only slow things leave a gap that a person could use.
    if (now > r.last + 1 && !(m.chain && now < m.chain.from + 6)) {
      id = 2e6 + seen.tick - seen.t;
      free = (seen.move === 'super' && m.follow ? m.follow.whiffTotal : m.total) - now;
      big = seen.move === 'super' || seen.move === 'heavy';
    }
  } else if (seen.state === 'charge') {
    id = 3e6 + seen.tick - seen.t;
    free = 22;
  } else if (seen.state === 'land' && seen.y <= 0) {
    id = 4e6 + seen.tick - seen.t;
    free = 5;
  }
  if (!free || id === b.opening) return false;
  const jab = reach(me.id, 'light1');
  const near = gap <= jab.far + 4;
  const lunge = reach(me.id, 'lunge');
  const charging = seen.state === 'charge';
  if (!near && !(free > lunge.first + 4 && gap < lunge.far + 40) && !charging && !(big && free > 34)) return false;
  if (near && free < jab.first + 1) return false;
  b.opening = id;
  if (rnd(b) > hands.punish) return false;
  if (big && me.charge >= RULES.SUPER_COST && free > 24 && rnd(b) < hands.big * 0.6) return plan(b, 'super', 40);
  if (near) return plan(b, 'string', 40, free > reach(me.id, 'heavy').first + 5 && rnd(b) < 0.25 * n.style.heavy ? 'H' : '?', 1);
  if (charging && gap > 120 && me.charge >= RULES.SHOT_COST && rnd(b) < 0.35 * n.style.shot) return plan(b, 'shot', 50);
  return plan(b, 'dashIn', 60, '?');
}
