// Who hits whom, and what comes of it. Every blow of a step is found first and applied after, so two fighters who hit
// each other on the same step both feel it, whichever side they are on.
import { against, AIR_STRING, clamp, enter, foe, look, moveOf, specOf, throwOff } from './body';
import { addCharge, gain, hurt, skin, strength, type Blow } from './hurt';
import { startMove } from './moves';
import { costOf, inSuper } from './own';
import { SHOTS } from './roster';
import { comesFrom, hurts, meet, shotRect, spent, type Rect } from './shots';
import { RULES, type ActiveHit, type Box, type Fighter, type Shot, type World } from './types';

const CHIP = 0.12;
const SUPER_CHIP = 0.25;
const PERFECT_CHARGE = 12;
const PERFECT_STOP = 12;
/** How long the attacker stands open after a perfect block, and after a blow that was caught. */
const PERFECT_STUN = 26;
/** Steps after a perfect block in which a dash is a free vanish. */
const RIPOSTE = 22;
/** Armour lets this share of the damage through. */
const SOAK = 0.5;
/** A blocked blow never pushes harder than this, or nobody could answer the end of a string. */
const BLOCK_PUSH = 3;
/** Nor does a wall push the attacker back harder than this. */
const SHOVE = 5;

const rect = (x: number, y: number, face: number, b: Box): Rect => {
  const l = face > 0 ? x + b.x : x - b.x - b.w;
  return { l, r: l + b.w, b: y + b.y, t: y + b.y + b.h };
};

const hurtRect = (f: Fighter) => rect(f.x, f.y, f.face, f.y > 0 || f.state === 'launched' ? specOf(f).hurtAir : specOf(f).hurt);

/** Can anything touch him right now? Lying down, getting up, gone or in the power-up scene: no. */
export function open(f: Fighter, toShot: boolean): boolean {
  if (f.hp <= 0 || f.safe > 0 || (toShot && f.shotSafe > 0)) return false;
  if (f.state === 'down' || f.state === 'rise' || f.state === 'overclock' || f.state === 'chase' || f.state === 'win' || f.state === 'lose') return false;
  const safe = moveOf(f)?.safe;
  return !safe || f.t < safe.from || f.t > safe.to;
}

const middle = (a: Rect, b: Rect) => ({ x: (Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2, y: (Math.max(a.b, b.b) + Math.min(a.t, b.t)) / 2 });

/** His own beam is on its way: the other one's can't stop him any more, so they will meet and lock. That gives him about a third
 *  of a second to answer a beam he sees coming, by holding `shot`. */
function answers(f: Fighter, s: Shot): boolean {
  const m = moveOf(f);
  if (!m || f.face === s.face) return false;
  if (m.id === 'beam') return f.t <= (m.spawn?.[0].at ?? 0);
  return m.id === 'shot' && m.hold?.into === 'beam' && f.pad.shot && f.t <= m.hold.at && f.charge + costOf(f, 'shot') >= costOf(f, 'beam');
}

function find(w: World, blows: Blow[]) {
  for (const by of w.fighters) {
    const to = foe(w, by);
    const m = moveOf(by);
    const body = hurtRect(to);
    const dir = (Math.sign(to.x - by.x) || by.face) as 1 | -1;
    if (m && open(to, false)) m.hits.forEach((h: ActiveHit, i) => {
      if (by.t < h.from || by.t > h.to || by.landed & (1 << i)) return;
      if (m.follow && h.from >= m.follow.from && by.touched !== 'hit') return;
      const box = h.at === 'target' ? rect(to.x, to.y, by.face, h.box) : rect(by.x, by.y, by.face, h.box);
      if (!meet(box, body)) return;
      by.landed |= 1 << i;
      blows.push({ by, to, hit: h, dir, ...middle(box, body), shot: null, big: h.kind === 'super' || inSuper(by) });
    });
    if (open(to, true)) for (const s of w.shots) {
      if (s.owner !== by.side || !hurts(w, s) || (SHOTS[s.kind].struggle && answers(to, s))) continue;
      const box = shotRect(s);
      if (!meet(box, body)) continue;
      const spec = SHOTS[s.kind];
      spent(s);
      const big = spec.hit.kind === 'super' || (inSuper(by) && !!m && comesFrom(m, s.kind));
      blows.push({ by, to, hit: spec.hit, dir: spec.attached || !s.vx ? dir : s.face, ...middle(box, body), shot: s, big });
    }
  }
}

type Result = 'hit' | 'block' | 'perfect' | 'armour' | 'catch';

export function resolve(w: World) {
  const blows: Blow[] = [];
  find(w, blows);
  if (!blows.length) return;
  const struck = [false, false];
  const done = blows.map((b): [Result, number] => {
    const f = b.to;
    if (!struck[f.side]) {
      if (f.state === 'block' && f.blockAge <= RULES.PERFECT_WINDOW) return perfect(w, b);
      if (f.state === 'block' || f.state === 'blockstun') return block(w, b);
      // A super goes through armour, and nobody catches one.
      const m = b.big ? null : moveOf(f);
      if (m?.catch && f.t >= m.catch.from && f.t <= m.catch.to) return caught(w, b);
      if (m?.armour && f.t >= m.armour.from && f.t <= m.armour.to && f.soaked < m.armour.hits) {
        const damage = soak(w, b);
        if (damage) return ['armour', damage];
      }
    }
    struck[f.side] = true;
    return ['hit', hurt(w, b)];
  });
  // What a blow does to the one who gave it comes last, and only if he wasn't hit himself.
  blows.forEach((b, i) => reward(w, b, done[i][0], done[i][1], struck[b.by.side]));
}

function perfect(w: World, b: Blow): [Result, number] {
  const f = b.to;
  f.face = -b.dir as 1 | -1;
  f.blockAge = RULES.PERFECT_WINDOW + 1 + 99; // this press is spent, but the next one may be perfect again
  f.own.riposte = RIPOSTE;
  addCharge(w, f, PERFECT_CHARGE);
  w.stop = Math.max(w.stop, PERFECT_STOP);
  w.events.push({ type: 'perfect', side: f.side, x: b.x, y: b.y });
  return ['perfect', 0];
}

function block(w: World, b: Blow): [Result, number] {
  const f = b.to;
  const chip = b.hit.damage * (b.big ? SUPER_CHIP : CHIP) * skin(f) * strength(b.by);
  // Chip hurts but never ends a round: blocking is never wrong at 1 health.
  const damage = f.hp - Math.max(Math.min(f.hp, 1), f.hp - Math.round(chip));
  f.hp -= damage;
  f.guard = Math.max(0, f.guard - b.hit.guard);
  f.face = -b.dir as 1 | -1;
  addCharge(w, f, gain(f, b.hit.damage * 0.02));
  w.stop = Math.max(w.stop, b.hit.stop);
  w.events.push({ type: 'block', side: f.side, x: b.x, y: b.y, kind: b.hit.kind });
  const push = b.dir * Math.min(BLOCK_PUSH, b.hit.push * 0.8);
  if (f.guard <= 0) {
    w.stop = Math.max(w.stop, 12);
    w.events.push({ type: 'guardbreak', side: f.side, x: f.x, y: f.y + 40 });
    enter(f, 'broken');
    f.stun = RULES.BROKEN_TIME;
    // Up there he has nothing to stagger on: he falls, and comes to himself on the floor.
    if (f.y > 0) {
      f.pain = { kind: 'trip', low: false };
      throwOff(f, push, 2);
      return ['block', damage];
    }
  } else {
    enter(f, 'blockstun');
    f.stun = b.hit.blockStun;
  }
  f.vx = push;
  return ['block', damage];
}

/** Takes it and goes on. 0: it would have been his end, so it is a blow like any other. */
function soak(w: World, b: Blow): number {
  const f = b.to;
  const damage = Math.max(1, Math.round(b.hit.damage * skin(f) * strength(b.by) * SOAK));
  if (damage >= f.hp) return 0;
  f.hp -= damage;
  f.soaked++;
  addCharge(w, f, gain(f, damage * 0.05));
  w.stop = Math.max(w.stop, b.hit.stop);
  w.events.push({ type: 'armour', side: f.side, x: b.x, y: b.y });
  return damage;
}

/** Nothing happens to him, and he answers. */
function caught(w: World, b: Blow): [Result, number] {
  const f = b.to;
  const into = moveOf(f)!.catch!.into;
  w.stop = Math.max(w.stop, PERFECT_STOP);
  w.events.push({ type: 'catch', side: f.side, x: b.x, y: b.y });
  startMove(w, f, into, look(w, b.by), true);
  f.safe = Math.max(f.safe, 6);
  return ['catch', 0];
}

function reward(w: World, b: Blow, result: Result, damage: number, wasHit: boolean) {
  const f = b.by;
  const m = moveOf(f);
  const stopped = result === 'perfect' || result === 'catch';
  const landed = result === 'hit' || result === 'armour';
  if (landed && f.form && f.hp > 0 && !w.sudden) f.hp = Math.min(specOf(f).health, f.hp + Math.round(damage * specOf(f).form.heal));
  if (!b.big && !stopped) addCharge(w, f, gain(f, b.hit.damage * (landed ? 0.07 : 0.03)));
  if (wasHit) return;
  if (result === 'hit' && (b.hit.kind === 'launch' || b.hit.kind === 'blast') && b.to.hp > 0 && b.to.safe <= 0) f.chaseLeft = RULES.CHASE_WINDOW;
  if (!m) return;
  // Armour is no hit for a string: he isn't shaken by it.
  if (!stopped && (!b.shot || comesFrom(m, b.shot.kind))) f.touched = result === 'hit' || f.touched === 'hit' ? 'hit' : 'block';
  if (b.shot) return;
  if (stopped && !b.big) {
    // Stopped dead: he stands open, or drops out of the air.
    if (f.y > 0) {
      f.pain = { kind: 'light', low: false };
      throwOff(f, -b.dir * 1.6, 2.4);
    } else {
      enter(f, 'hurt');
      f.stun = PERFECT_STUN;
      f.vx = -b.dir * 1.6;
    }
    return;
  }
  // The wall can't give way, so he does.
  if (!b.big && b.to.y <= 0 && b.hit.pull === undefined && against(b.to.x, b.dir)) f.shove = -b.dir * Math.min(b.hit.push, SHOVE);
  // Up there the two stay together, so a string in the air holds.
  if (f.move && AIR_STRING.has(f.move) && result === 'hit' && f.y > 0 && b.to.state === 'launched') {
    f.vy = clamp(b.to.vy + (b.to.y - 8 - f.y) / 12, 0.5, 6);
    f.vx = b.to.vx;
  }
}
