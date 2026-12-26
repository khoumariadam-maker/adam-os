// Who hits whom, and what it does. Every blow of a step is found first and applied after, so two fighters who hit
// each other on the same step both feel it, whichever side they are on.
import { against, clamp, enter, foe, moveOf, specOf } from './body';
import { SHOTS } from './roster';
import { hurts, meet, shotRect, type Rect } from './shots';
import { RULES, type ActiveHit, type Box, type Fighter, type Hit, type MoveSpec, type Shot, type World } from './types';

const CHIP = 0.12;
const SUPER_CHIP = 0.25;
/** Most of a health bar one combo can take without a super. */
const COMBO_CAP = 0.45;
/** After this many hits the next one that is no super throws him clear, whatever it was. No combo goes on for ever. */
const COMBO_HITS = 13;
/** So many hits on someone in the air; the next one throws him clear too. */
const JUGGLES = 7;
/** From this hit on, each one stuns a step less. */
const STUN_FADES = 6;
const PERFECT_CHARGE = 12;
const PERFECT_STOP = 12;
/** How long the attacker stands open after a perfect block. */
const PERFECT_STUN = 26;
/** Share of the damage that comes back as health during Overclock. */
const OVER_HEAL = 0.15;

interface Blow { by: Fighter; to: Fighter; hit: Hit; dir: 1 | -1; x: number; y: number; shot: Shot | null }

export function addCharge(w: World, f: Fighter, by: number) {
  if (f.charge >= RULES.CHARGE_MAX) return;
  f.charge = Math.min(RULES.CHARGE_MAX, f.charge + by);
  if (f.charge >= RULES.CHARGE_MAX) w.events.push({ type: 'full', side: f.side });
}

const rect = (x: number, y: number, face: number, b: Box): Rect => {
  const l = face > 0 ? x + b.x : x - b.x - b.w;
  return { l, r: l + b.w, b: y + b.y, t: y + b.y + b.h };
};

const hurtRect = (f: Fighter) => rect(f.x, f.y, f.face, f.y > 0 || f.state === 'launched' ? specOf(f).hurtAir : specOf(f).hurt);

/** Can anything touch him right now? Lying down, getting up or in the burst: no. */
export function open(f: Fighter, toShot: boolean): boolean {
  if (f.hp <= 0 || f.safe > 0 || (toShot && f.shotSafe > 0)) return false;
  if (f.state === 'down' || f.state === 'rise' || f.state === 'overclock' || f.state === 'win' || f.state === 'lose') return false;
  const safe = moveOf(f)?.safe;
  return !safe || f.t < safe.from || f.t > safe.to;
}

const targets = (m: MoveSpec, landed: number) => m.hits.some((h, i) => h.at === 'target' && !(landed & (1 << i)));

/** A super that caught him and still has blows to come holds him until they are through. */
export function held(w: World, f: Fighter): boolean {
  const o = foe(w, f);
  const m = moveOf(o);
  return w.phase === 'fight' && o.move === 'super' && !!m && o.touched === 'hit' && f.combo.hits > 0 && targets(m, o.landed);
}

const middle = (a: Rect, b: Rect) => ({ x: (Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2, y: (Math.max(a.b, b.b) + Math.min(a.t, b.t)) / 2 });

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
      blows.push({ by, to, hit: h, dir, ...middle(box, body), shot: null });
    });
    if (open(to, true)) for (const s of w.shots) {
      if (s.owner !== by.side || !hurts(s)) continue;
      const box = shotRect(s);
      if (!meet(box, body)) continue;
      const spec = SHOTS[s.kind];
      s.hitsLeft--;
      s.rest = spec.every ?? 8;
      if (s.hitsLeft <= 0) s.gone = 'hit';
      blows.push({ by, to, hit: spec.hit, dir: spec.attached || !s.vx ? dir : s.face, ...middle(box, body), shot: s });
    }
  }
}

type Result = 'hit' | 'block' | 'perfect';

export function resolve(w: World) {
  const blows: Blow[] = [];
  find(w, blows);
  if (!blows.length) return;
  const struck = [false, false];
  const results = blows.map((b): Result => {
    const guarding = b.to.state === 'block' || b.to.state === 'blockstun';
    if (guarding && !struck[b.to.side]) {
      if (b.to.state === 'block' && b.to.blockAge <= RULES.PERFECT_WINDOW) return perfect(w, b);
      return block(w, b);
    }
    struck[b.to.side] = true;
    hurt(w, b);
    return 'hit';
  });
  // What a blow does to the one who gave it comes last, and only if he wasn't hit himself.
  blows.forEach((b, i) => reward(w, b, results[i], struck[b.by.side]));
}

function perfect(w: World, b: Blow): Result {
  const f = b.to;
  f.face = -b.dir as 1 | -1;
  f.blockAge = RULES.PERFECT_WINDOW + 1 + 99; // this press is spent, but the next one may be perfect again
  addCharge(w, f, PERFECT_CHARGE);
  w.stop = Math.max(w.stop, PERFECT_STOP);
  w.events.push({ type: 'perfect', side: f.side, x: b.x, y: b.y });
  return 'perfect';
}

function block(w: World, b: Blow): Result {
  const f = b.to;
  const chip = b.hit.damage * (b.hit.kind === 'super' ? SUPER_CHIP : CHIP) * specOf(f).armour * strength(b.by);
  // Chip hurts but never ends a round: blocking is never wrong at 1 health.
  f.hp = Math.max(Math.min(f.hp, 1), f.hp - Math.round(chip));
  f.guard = Math.max(0, f.guard - b.hit.guard);
  f.face = -b.dir as 1 | -1;
  addCharge(w, f, gain(f, b.hit.damage * 0.02));
  w.stop = Math.max(w.stop, b.hit.stop);
  w.events.push({ type: 'block', side: f.side, x: b.x, y: b.y, kind: b.hit.kind });
  if (f.guard <= 0) {
    enter(f, 'broken');
    f.stun = RULES.BROKEN_TIME;
    w.stop = Math.max(w.stop, 12);
    w.events.push({ type: 'guardbreak', side: f.side, x: f.x, y: f.y + 40 });
  } else {
    enter(f, 'blockstun');
    f.stun = b.hit.blockStun;
  }
  f.vx = b.dir * b.hit.push * 0.8;
  return 'block';
}

const strength = (f: Fighter) => (f.over > 0 ? 1.2 : 1);
/** `chargeRate` is also how quickly blows fill the meter; 0.6 is the usual. */
const gain = (f: Fighter, base: number) => (base * specOf(f).chargeRate) / 0.6;

function hurt(w: World, b: Blow) {
  const { to: f, hit, dir } = b;
  const isSuper = hit.kind === 'super';
  const flying = f.y > 0 || f.state === 'launched';
  let damage = hit.damage * specOf(f).armour * strength(b.by) * Math.max(0.3, 1 - 0.1 * f.combo.hits);
  if (!isSuper) damage = Math.min(damage, COMBO_CAP * specOf(f).health - f.combo.damage);
  damage = Math.max(1, Math.round(damage));
  f.hp = Math.max(0, f.hp - damage);
  f.combo.hits++;
  f.combo.damage += damage;
  addCharge(w, f, gain(f, damage * 0.05));
  if (hit.slow) f.slow = { to: hit.slow.to, left: hit.slow.for };
  w.stop = Math.max(w.stop, hit.stop);
  w.events.push({ type: 'hit', side: b.by.side, kind: hit.kind, x: b.x, y: b.y, damage, combo: f.combo.hits, stop: hit.stop, shot: b.shot?.kind ?? null });

  f.face = -dir as 1 | -1;
  const dead = f.hp <= 0;
  // One spike with a bounce per combo. A second spike, or any blow after the bounce, puts him down for good.
  const again = f.combo.spike === 'bounce' || (hit.lift < 0 && !!f.combo.spike);
  const thrown = !isSuper && (again || f.combo.hits > COMBO_HITS || f.combo.juggle >= JUGGLES);
  if (hit.lift < 0) f.combo.spike ??= flying ? 'bounce' : 'hit';
  const fade = Math.max(0.2, 1 - 0.16 * f.combo.juggle);
  const vy = f.vy;
  f.spiked = false;
  if (flying) f.combo.juggle++;
  if (dead || thrown || flying || hit.lift > 0) {
    enter(f, 'launched');
    f.vx = dir * hit.push;
    if (dead) {
      f.vx = dir * Math.max(2.6, hit.push);
      f.vy = Math.max(3.6, hit.lift * fade);
    } else if (thrown) {
      f.vx = dir * 3.4;
      f.vy = hit.lift < 0 && flying ? hit.lift : 3;
      f.safe = 99; // until he lands
    } else if (hit.lift < 0) {
      f.vy = hit.lift;
      f.spiked = true;
    } else if (hit.lift > 0) f.vy = hit.lift * fade;
    // A blow without lift still keeps someone in the air for a moment.
    else f.vy = Math.max(vy * 0.5, (isSuper ? 1.6 : 2.4) * fade);
    if (f.y <= 0) f.y = 0.01;
    return;
  }
  enter(f, 'hurt');
  f.stun = isSuper ? hit.stun : Math.max(8, hit.stun - Math.max(0, f.combo.hits - STUN_FADES));
  f.vx = dir * hit.push;
}

function reward(w: World, b: Blow, result: Result, wasHit: boolean) {
  const f = b.by;
  const m = moveOf(f);
  if (result === 'hit' && f.over > 0 && f.hp > 0 && !w.sudden) f.hp = Math.min(specOf(f).health, f.hp + Math.round(b.hit.damage * OVER_HEAL));
  if (b.hit.kind !== 'super' && result !== 'perfect') addCharge(w, f, gain(f, b.hit.damage * (result === 'hit' ? 0.07 : 0.03)));
  if (wasHit || !m) return;
  const own = !b.shot || m.spawn?.some((s) => s.shot === b.shot!.kind);
  if (own && result !== 'perfect') f.touched = result === 'hit' || f.touched === 'hit' ? 'hit' : 'block';
  if (b.shot) return;
  if (result === 'perfect' && f.move !== 'super') {
    // Stopped dead: he stands open, or drops out of the air.
    const flying = f.y > 0;
    enter(f, flying ? 'launched' : 'hurt');
    f.stun = flying ? 0 : PERFECT_STUN;
    f.vx = -b.dir * 1.6;
    if (flying) f.vy = 2.4;
    return;
  }
  // The wall can't give way, so he does.
  if (b.hit.kind !== 'super' && b.to.y <= 0 && against(b.to.x, b.dir)) f.shove = -b.dir * b.hit.push;
  // Up there the two stay together, so a string in the air holds.
  if (f.move === 'airLight' && result === 'hit' && f.y > 0 && b.to.state === 'launched') {
    f.vy = clamp(b.to.vy + (b.to.y - 8 - f.y) / 12, 0.5, 6);
    f.vx = b.to.vx;
  }
}

/** He can act again, or lies on the floor: whatever combo he was in is over. */
export function endCombo(w: World, f: Fighter) {
  if (f.combo.hits >= 2) w.events.push({ type: 'combo', side: foe(w, f).side, hits: f.combo.hits, damage: f.combo.damage });
  if (f.combo.hits) f.combo = { hits: 0, damage: 0, juggle: 0 };
}
