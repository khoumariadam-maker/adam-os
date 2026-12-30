// What a blow does to the one it lands on: damage, how he flies, and the limits that keep every combo finite.
import { enter, foe, SLIDES_FOR, specOf, throwOff } from './body';
import { RULES, type Fighter, type Hit, type Shot, type World } from './types';

export interface Blow {
  by: Fighter;
  to: Fighter;
  hit: Hit;
  dir: 1 | -1;
  x: number;
  y: number;
  shot: Shot | null;
  /** Part of a super or a final, whatever kind of hit it is. */
  big: boolean;
  /** Exactly this much damage, whatever anyone's numbers say (a lost struggle). */
  flat?: number;
}

/** Most of a health bar one combo can take without a super. */
const COMBO_CAP = 0.45;
/** After this many blows the next one that is no super throws him clear, whatever it was. No combo goes on for ever. */
const COMBO_BLOWS = 15;
/** So many blows on someone in the air; the next one throws him clear too. A hard bounce counts as two. */
const JUGGLES = 8;
/** A combo this many steps old ends with the next blow, however few there were. */
const COMBO_TIME = 220;
/** From this blow on, each one stuns a step less. */
const STUN_FADES = 6;
/** A body pulled through the air needs about this long. */
const PULL_AIR = 16;

/** Hitting, being hit and charging fill the meter: not in the form, where it is the clock, and at half the speed after one. */
export function addCharge(w: World, f: Fighter, by: number) {
  if (f.form || f.charge >= RULES.CHARGE_MAX) return;
  f.charge = Math.min(RULES.CHARGE_MAX, f.charge + by * (f.rest > 0 ? 0.5 : 1));
  if (f.charge >= RULES.CHARGE_MAX) w.events.push({ type: 'full', side: f.side });
}
export const strength = (f: Fighter) => (f.form ? specOf(f).form.power : 1);
/** What he is made of: the share of the damage that gets through. */
export const skin = (f: Fighter) => specOf(f).armour * (f.form ? specOf(f).form.armour : 1);
/** `chargeRate` is also how quickly blows fill the meter; 0.6 is the usual. */
export const gain = (f: Fighter, base: number) => (base * specOf(f).chargeRate) / 0.6;

/** One blow that nothing stopped. Returns the damage. */
export function hurt(w: World, b: Blow): number {
  const { to: f, hit, dir, big } = b;
  const own = f.own;
  const flying = f.y > 0 || f.state === 'launched';
  let damage = b.flat ?? hit.damage * skin(f) * strength(b.by) * Math.max(0.3, 1 - 0.1 * f.combo.hits);
  if (!big && b.flat === undefined) damage = Math.min(damage, COMBO_CAP * specOf(f).health - f.combo.damage);
  damage = Math.max(1, Math.round(damage));
  f.hp = Math.max(0, f.hp - damage);
  f.combo.hits++;
  f.combo.damage += damage;
  // A beam or a wave that hits several times is one blow for the limits.
  const again = !!b.shot && own.lastShot === b.shot.id;
  own.lastShot = b.shot?.id ?? 0;
  if (!again) own.blows++;
  own.big = big;
  addCharge(w, f, gain(f, damage * 0.05));
  if (hit.slow) f.slow = { to: hit.slow.to, left: hit.slow.for };
  w.stop = Math.max(w.stop, hit.stop);
  w.events.push({ type: 'hit', side: b.by.side, kind: hit.kind, x: b.x, y: b.y, damage, combo: f.combo.hits, stop: hit.stop, shot: b.shot?.kind ?? null });

  f.face = -dir as 1 | -1;
  f.pain = { kind: hit.kind, low: b.y - f.y < 34 };
  // One spike with a bounce per combo: a second one puts him down for good.
  const clear = !big && ((hit.lift < 0 && !!f.combo.spike) || own.blows > COMBO_BLOWS || own.age > COMBO_TIME || f.combo.juggle >= JUGGLES);
  if (hit.lift < 0) f.combo.spike ??= flying ? 'bounce' : 'hit';
  if (f.hp <= 0) fall(f, hit, dir, flying);
  else if (clear) {
    throwOff(f, dir * (hit.kind === 'blast' ? hit.push * 0.7 : 3.4), hit.lift < 0 && flying ? hit.lift : 3);
    f.safe = 99; // until he lands
  } else if (flying || hit.lift !== 0) fly(f, b, dir, flying, again);
  else {
    enter(f, 'hurt');
    f.stun = big ? hit.stun : Math.max(8, hit.stun - Math.max(0, own.blows - STUN_FADES));
    f.vx = hit.pull === undefined ? dir * hit.push : -dir * apart(b, hit.pull) * SLIDES_FOR;
  }
  return damage;
}

/** How far he has to come to stand where a pull wants him. */
const apart = (b: Blow, pull: number) => Math.max(0, Math.abs(b.to.x - b.by.x) - pull);

/** The last blow. On his feet and not lifted he goes down by himself (see `decide`), everything else throws him. */
function fall(f: Fighter, hit: Hit, dir: number, flying: boolean) {
  if (!flying && hit.lift === 0) {
    enter(f, 'hurt');
    f.vx = dir * Math.min(hit.push, 3);
  } else throwOff(f, dir * Math.max(2.6, hit.push), hit.kind === 'blast' ? 3.2 : Math.max(3.6, hit.lift));
}

function fly(f: Fighter, b: Blow, dir: number, flying: boolean, again: boolean) {
  const { hit, big } = b;
  const { combo } = f;
  const fade = Math.max(0.2, 1 - 0.13 * combo.juggle);
  if (flying && !again) combo.juggle++;
  const blast = hit.kind === 'blast';
  const vx = hit.pull === undefined ? dir * hit.push : (-dir * apart(b, hit.pull)) / PULL_AIR;
  // A blow without lift still keeps someone in the air for a moment.
  const vy = hit.lift > 0 ? hit.lift * (blast ? Math.max(0.6, fade) : fade) : hit.lift < 0 ? hit.lift : Math.max(f.vy * 0.5, (big ? 1.6 : 2.4) * fade);
  throwOff(f, vx, vy);
  if (hit.lift < 0) f.spiked = true;
}

/** He bounced off the floor, hard: the next blows keep him up less. */
export const bounced = (f: Fighter) => { f.combo.juggle += 2; };

/** He can act again, or lies on the floor: whatever combo he was in is over, and so are the chances to go after him. */
export function endCombo(w: World, f: Fighter) {
  const by = foe(w, f);
  if (f.combo.hits >= 2) w.events.push({ type: 'combo', side: by.side, hits: f.combo.hits, damage: f.combo.damage });
  if (f.combo.hits) f.combo = { hits: 0, damage: 0, juggle: 0 };
  Object.assign(f.own, { age: 0, blows: 0, lastShot: 0, splats: 0, big: false });
  by.chases = 0;
  by.chaseLeft = 0;
}
