// Free to do what he likes: buttons first, then what is held. On the floor, and what the air and the dashes share with it.
import { clamp, enter, faceFoe, pace, specOf, type Seen } from './body';
import { canChase, riposte, startChase } from './chase';
import { takeOff } from './fly';
import { addCharge } from './hurt';
import { dashDir, heldDir, low, remembered, used } from './input';
import { startMove } from './moves';
import { costOf } from './own';
import { specFor } from './roster';
import { RULES, type Fighter, type MoveId, type World } from './types';

/** Down has to be held this long before he charges, so down and a button is never a charge first. */
const CHARGE_AFTER = 6;
/** The first steps of charging can't be taken back except by a blow: doing it in someone's face has to cost something. */
const CHARGE_WINDUP = 6;
/** A dash in flight takes this many steps off his wings. */
const DASH_WINGS = 14;

export function startDash(w: World, f: Fighter, o: Seen) {
  const spec = specOf(f).dash;
  const air = f.y > 0;
  const aloft = air && f.own.aloft;
  if (!air || aloft) faceFoe(f, o);
  let dx: number = dashDir(f);
  let dy = 0;
  if (aloft) {
    // Where the stick points, or straight at the other one.
    const tapped = f.tap.age < 0;
    dy = tapped ? 0 : (f.pad.up ? 1 : 0) - (f.pad.charge ? 1 : 0);
    if (dy) dx = heldDir(f);
    else if (!tapped && !heldDir(f)) {
      dx = o.x - f.x;
      dy = o.y - f.y;
    }
    const far = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    dx /= far;
    dy /= far;
    f.wings = Math.max(0, f.wings - DASH_WINGS);
  }
  used(f, 'dash');
  const ahead = dx * f.face >= 0;
  enter(f, ahead ? 'dash' : 'backdash');
  const speed = (ahead ? spec.speed : spec.back) * pace(f) * (air && !aloft ? 0.85 : 1);
  f.vx = dx * speed;
  if (air) {
    f.vy = dy * speed;
    if (!aloft) f.airDash = false;
  }
  w.events.push({ type: air ? 'airdash' : ahead ? 'dash' : 'backdash', side: f.side, x: f.x, y: f.y });
}

export function startJump(f: Fighter, o: Seen) {
  used(f, 'up');
  if (f.state !== 'dash' && f.state !== 'backdash') faceFoe(f, o);
  if (f.state === 'attack') f.vx = 0;
  enter(f, 'crouch');
}

export function leaveFloor(w: World, f: Fighter, o: Seen) {
  const spec = specOf(f);
  const dir = heldDir(f);
  const drift = spec.airDrift * pace(f);
  // Out of a dash he keeps some of its speed.
  const carried = Math.sign(f.vx) * Math.min(Math.abs(f.vx), drift * 1.7);
  enter(f, 'air');
  f.vx = dir && dir !== Math.sign(carried) ? dir * drift : Math.abs(carried) > drift ? carried : dir * drift;
  // After someone he just launched: straight to him, so the air part of a combo is about timing and not aiming.
  if (o.state === 'launched' && o.combo > 0) f.vx = clamp((o.x - f.x) / 14, -drift * 1.6, drift * 1.6);
  f.vy = spec.jump;
  f.y = 0.01;
  f.airDash = true;
  w.events.push({ type: 'jump', side: f.side, x: f.x, y: 0 });
}

export interface Can { attack?: boolean; dash?: boolean; /** Out of a dash: other attacks. */ rush?: boolean; jump?: boolean }

/** Which move this button is now. */
function moveFor(f: Fighter, b: 'light' | 'heavy', rush: boolean): MoveId {
  const light = b === 'light';
  if (f.y > 0) return light ? 'airLight' : 'airHeavy';
  if (low(f, b)) return light ? 'sweep' : 'launch';
  if (rush) return light ? 'lunge' : 'ram';
  return light ? 'light1' : 'heavy';
}

/** Tries the remembered presses. True: he started something. */
export function listen(w: World, f: Fighter, o: Seen, can: Can = {}): boolean {
  const air = f.y > 0;
  for (const b of remembered(f)) {
    if (b === 'super' || b === 'shot') {
      const id = b === 'super' ? (f.form ? 'final' : 'super') : low(f, 'shot') ? 'special' : 'shot';
      if (f.charge < costOf(f, id)) {
        used(f, b);
        w.events.push({ type: 'empty', side: f.side });
        continue;
      }
      if (b === 'super' && air && !specFor(f.id, f.form, id).float) {
        // It needs the floor: he remembers it until he lands, and lets himself fall for it.
        f.pressed.super = 0;
        if (f.own.aloft) {
          enter(f, 'air');
          f.vy = -5;
          return true;
        }
        continue;
      }
      startMove(w, f, id, o);
      return true;
    }
    if (b === 'dash') {
      if (f.own.riposte > 0) {
        riposte(w, f, o);
        return true;
      }
      if (canChase(f, o)) {
        startChase(f);
        return true;
      }
      if (can.dash === false || (air && !f.airDash && !f.own.aloft)) continue;
      startDash(w, f, o);
      return true;
    }
    if (b === 'up' && can.jump !== false) {
      if (!air) startJump(f, o);
      else if (!f.own.aloft && f.wings > 0) takeOff(w, f);
      else continue;
      return true;
    }
    if ((b === 'heavy' || b === 'light') && can.attack !== false) {
      startMove(w, f, moveFor(f, b, !!can.rush), o);
      return true;
    }
  }
  return false;
}

/** Free on the ground. */
export function stand(w: World, f: Fighter, o: Seen) {
  faceFoe(f, o);
  if (w.phase !== 'fight') return settle(w, f);
  if (listen(w, f, o)) return;
  if (f.pad.block) {
    if (f.state !== 'block') enter(f, 'block');
    f.vx = 0;
    return;
  }
  // Holding up keeps hopping, which is what a thumb on a stick does.
  if (f.pad.up && f.state !== 'charge') return startJump(f, o);
  if (f.pad.charge && (f.state === 'charge' || f.pressed.charge >= CHARGE_AFTER)) {
    if (f.state !== 'charge') {
      enter(f, 'charge');
      f.vx = 0;
      w.events.push({ type: 'charge', side: f.side });
    }
    return;
  }
  const dir = heldDir(f);
  if (!dir) {
    // The landing pose stays for a few steps if nothing else is wanted.
    if (f.state !== 'idle' && !(f.state === 'land' && f.t < 5)) enter(f, 'idle');
    return;
  }
  const ahead = dir === f.face;
  if (f.state !== (ahead ? 'walk' : 'back')) enter(f, ahead ? 'walk' : 'back');
  f.vx = dir * (ahead ? specOf(f).walk : specOf(f).back) * pace(f);
}

/** Between rounds the buttons do nothing: the winner enjoys it, the loser doesn't. */
function settle(w: World, f: Fighter) {
  const pose = w.phase === 'intro' || f.hp <= 0 ? 'idle' : w.winner === f.side ? 'win' : 'lose';
  if (f.state !== pose) enter(f, pose);
}

/** Holding down. In the form there is nothing to gain, but the clock runs slower meanwhile (see `tick`). */
export function charging(w: World, f: Fighter, o: Seen) {
  if (w.phase === 'fight' && f.t < CHARGE_WINDUP) {
    listen(w, f, o, { dash: false, jump: false });
    return;
  }
  if (!f.form && f.charge >= RULES.CHARGE_MAX) f.overHold++;
  else {
    f.overHold = 0;
    addCharge(w, f, specOf(f).chargeRate);
  }
  stand(w, f, o);
}
