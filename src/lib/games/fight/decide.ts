// What a fighter does with his step, before anybody moves, and what happens when he reaches the floor.
import { AIR_STRING, enter, faceFoe, ghostly, held, moveOf, release, specOf, type Seen } from './body';
import { drift, flying } from './fly';
import { charging, leaveFloor, listen, stand } from './free';
import { bounced, endCombo } from './hurt';
import { remembered } from './input';
import { attack } from './moves';
import { AIR_MOVES, type Fighter, type World } from './types';
import { crash, stuck } from './walls';

const CROUCH = 3;
const DASH_CANCEL = 4;
const BACKDASH_CANCEL = 9;
const DOWN_TIME = 32;
/** Pressing anything gets him up sooner. */
const DOWN_MIN = 15;
const RISE_TIME = 16;
/** A moment after getting up in which nothing touches him, so nobody is hit before he can block. */
const RISE_SAFE = 8;
/** Beaten on his feet, he stands there this long before he goes down. */
const CRUMPLE = 44;
/** Up again after he was driven into the floor. */
const BOUNCE = 3.1;

const wantsUp = (f: Fighter) => f.pad.up || f.pad.block || f.pad.left || f.pad.right || remembered(f).length > 0;

/** One step of one fighter. `o` is the other one as he was before either of them did anything. */
export function decide(w: World, f: Fighter, o: Seen) {
  const live = w.phase === 'fight';
  switch (f.state) {
    case 'idle': case 'walk': case 'back':
      return stand(w, f, o);
    case 'block':
      return f.y > 0 ? flying(w, f, o) : stand(w, f, o);
    case 'land': case 'hurt': case 'blockstun': case 'broken':
      if (f.hp <= 0 && f.state === 'hurt') {
        if (f.t < CRUMPLE) return;
        endCombo(w, f);
        return enter(f, 'down');
      }
      if (f.stun > 0 || o.holds) return;
      endCombo(w, f);
      if (f.y > 0) {
        release(f);
        return f.own.aloft ? flying(w, f, o) : drift(w, f, o);
      }
      if (f.state !== 'land') enter(f, 'idle');
      return stand(w, f, o);
    case 'charge':
      return charging(w, f, o);
    case 'crouch':
      return f.t >= CROUCH ? leaveFloor(w, f, o) : undefined;
    case 'air':
      return drift(w, f, o);
    case 'fly':
      return flying(w, f, o);
    case 'dash': case 'backdash':
      return dashing(w, f, o);
    case 'attack':
      return attack(w, f, o);
    case 'splat':
      return stuck(f);
    case 'down':
      if (f.hp > 0 && (f.t >= DOWN_TIME || (live && f.t >= DOWN_MIN && wantsUp(f)))) enter(f, 'rise');
      return;
    case 'rise':
      if (f.t < RISE_TIME) return;
      f.safe = RISE_SAFE;
      enter(f, 'idle');
      return stand(w, f, o);
    default:
      return;
  }
}

function dashing(w: World, f: Fighter, o: Seen) {
  const spec = specOf(f).dash;
  const ahead = f.state === 'dash';
  const air = f.y > 0;
  if (f.t === 2) {
    f.shotSafe = 8;
    if (ghostly(f)) f.safe = 8;
  }
  if (f.t >= (ahead ? spec.time : spec.backTime) * (air ? 0.75 : 1)) {
    f.vx *= air ? 0.45 : 0.3;
    f.vy *= 0.45;
    release(f);
    if (!air) stand(w, f, o);
    return;
  }
  if (w.phase !== 'fight' || f.t < (ahead ? DASH_CANCEL : BACKDASH_CANCEL)) return;
  if (listen(w, f, o, { dash: false, rush: ahead })) return;
  if (f.pad.block && (!air || f.own.aloft)) {
    enter(f, 'block');
    faceFoe(f, o);
    if (!air) f.vx = 0;
  }
}

/** He just reached the floor. */
export function touchDown(w: World, f: Fighter) {
  if (f.state === 'launched') {
    const fell = f.own.through > 0;
    if (fell) crash(w, f);
    else if (f.spiked) {
      bounced(f);
      w.events.push({ type: 'bounce', side: f.side, x: f.x, y: 0, hard: true });
    }
    if (fell || f.spiked) {
      f.spiked = false;
      f.vy = BOUNCE;
      f.vx *= 0.6;
      f.y = 0.01;
      return;
    }
    if (held(w, f)) {
      // A super has him: he stays on his feet until it is done.
      enter(f, 'hurt');
      f.stun = 2;
      return;
    }
    w.events.push({ type: 'bounce', side: f.side, x: f.x, y: 0, hard: false });
    endCombo(w, f);
    enter(f, 'down');
    f.safe = 0;
    f.vx *= 0.5;
    f.vy = 0;
    return;
  }
  f.vy = 0;
  const m = moveOf(f);
  if (m && !AIR_MOVES.includes(m.id)) {
    f.own.aloft = false;
    return; // a move of the ground goes on
  }
  // Swinging on the way down costs a little on landing; a plain jump nothing.
  const lag = m ? (AIR_STRING.has(m.id) ? 4 : 7) : 0;
  enter(f, 'land');
  f.stun = lag;
  f.vx *= 0.4;
  f.airDash = true;
  w.events.push({ type: 'land', side: f.side, x: f.x, y: 0 });
}
