// What a fighter does with his step: free, he listens to the buttons; busy, he carries on with what he does.
import { enter, faceFoe, inStage, moveOf, pace, specOf, type Seen } from './body';
import { addCharge, endCombo, held } from './combat';
import { dashDir, heldDir, remembered, used } from './input';
import { inFlight, spawn } from './shots';
import { RULES, type Button, type Fighter, type MoveId, type World } from './types';

const CROUCH = 3;
const DASH_CANCEL = 4;
const BACKDASH_CANCEL = 9;
const CHARGE_WINDUP = 6;
const DOWN_TIME = 32;
/** Pressing anything gets him up sooner. */
const DOWN_MIN = 15;
const RISE_TIME = 16;
/** A moment after getting up in which nothing touches him, so nobody is hit before he can block. */
const RISE_SAFE = 8;

const BUTTON: Record<MoveId, Button> = {
  light1: 'light', light2: 'light', light3: 'light', airLight: 'light', heavy: 'heavy', launch: 'heavy', lunge: 'heavy', airHeavy: 'heavy', shot: 'shot', super: 'super',
};

/** Starts a move. The caller has checked that he may. A super sends both 'super' and 'swing'. */
export function startMove(w: World, f: Fighter, move: MoveId, o: Seen) {
  enter(f, 'attack');
  f.move = move;
  f.landed = 0;
  f.touched = 'no';
  faceFoe(f, o);
  used(f, BUTTON[move]);
  if (move === 'lunge') used(f, 'light');
  else if (f.y <= 0) f.vx *= 0.5;
  if (move === 'shot') {
    f.charge -= RULES.SHOT_COST;
    // In the air the throw holds him up for a moment.
    if (f.y > 0) f.vy = Math.max(f.vy * 0.3, -0.5);
  }
  if (move === 'super') {
    f.charge -= RULES.SUPER_COST;
    f.safe = Math.max(f.safe, 2);
    w.events.push({ type: 'super', side: f.side, x: f.x, y: f.y });
  }
  w.events.push({ type: 'swing', side: f.side, move, x: f.x, y: f.y });
  perform(w, f, o);
}

/** The motions and shots of the current step of his move. */
function perform(w: World, f: Fighter, o: Seen) {
  const m = moveOf(f);
  if (!m || w.phase !== 'fight') return;
  const whiffed = m.follow && f.t >= m.follow.from && f.touched !== 'hit';
  if (whiffed) {
    if (f.t === m.follow!.from) f.vx = 0;
    return;
  }
  for (const go of m.motion ?? []) if (go.at === f.t) {
    if (go.warp) warp(w, f, o, go.warp);
    if (go.vx !== undefined) f.vx = go.vx * f.face;
    if (go.vy !== undefined) f.vy = go.vy;
  }
  for (const s of m.spawn ?? []) if (s.at === f.t) spawn(w, f, s);
}

/** 'behind' is the far side of the opponent, 'front' the side he comes from. */
function warp(w: World, f: Fighter, o: Seen, to: { to: 'behind' | 'front'; gap: number; y?: number }) {
  const mine = Math.sign(f.x - o.x) || -f.face;
  const side = to.to === 'behind' ? -mine : mine;
  const fromX = f.x;
  const fromY = f.y;
  f.x = inStage(o.x + side * to.gap);
  // No room behind someone in a corner: he comes out on the open side instead.
  if (Math.abs(f.x - o.x) < Math.min(to.gap, o.body + specOf(f).body)) f.x = inStage(o.x - side * to.gap);
  f.y = to.y ?? 0;
  f.vx = 0;
  f.vy = 0;
  faceFoe(f, o);
  w.events.push({ type: 'warp', side: f.side, fromX, fromY, x: f.x, y: f.y });
}

function startDash(w: World, f: Fighter, o: Seen) {
  const dir = dashDir(f);
  used(f, 'dash');
  const spec = specOf(f).dash;
  const air = f.y > 0;
  if (!air) faceFoe(f, o);
  const ahead = dir === f.face;
  enter(f, ahead ? 'dash' : 'backdash');
  f.vx = dir * (ahead ? spec.speed : spec.back) * pace(f) * (air ? 0.85 : 1);
  if (air) {
    f.airDash = false;
    f.vy = 0;
  }
  w.events.push({ type: air ? 'airdash' : ahead ? 'dash' : 'backdash', side: f.side, x: f.x, y: f.y });
}

function startJump(f: Fighter, o: Seen) {
  used(f, 'up');
  if (f.state !== 'dash' && f.state !== 'backdash') faceFoe(f, o);
  if (f.state === 'attack') f.vx = 0;
  enter(f, 'crouch');
}

function leaveFloor(w: World, f: Fighter, o: Seen) {
  const spec = specOf(f);
  const dir = heldDir(f);
  const drift = spec.airDrift * pace(f);
  // Out of a dash he keeps some of its speed.
  const carried = Math.sign(f.vx) * Math.min(Math.abs(f.vx), drift * 1.7);
  enter(f, 'air');
  f.vx = dir && dir !== Math.sign(carried) ? dir * drift : Math.abs(carried) > drift ? carried : dir * drift;
  // After someone he just launched: straight to him, so the air part of a combo is about timing and not aiming.
  if (o.state === 'launched' && o.combo > 0) f.vx = Math.sign(o.x - f.x) * Math.min(Math.abs(o.x - f.x) / 14, drift * 1.6);
  f.vy = spec.jump;
  f.y = 0.01;
  f.airDash = true;
  w.events.push({ type: 'jump', side: f.side, x: f.x, y: 0 });
}

/** Tries the remembered presses with him free to do anything the state allows. True: he started something. */
function listen(w: World, f: Fighter, o: Seen, can: { attack?: boolean; dash?: boolean; lunge?: boolean } = {}): boolean {
  const air = f.y > 0;
  const spec = specOf(f);
  for (const b of remembered(f)) {
    if (b === 'super' || b === 'shot') {
      if (f.charge < (b === 'super' ? RULES.SUPER_COST : RULES.SHOT_COST)) {
        used(f, b);
        w.events.push({ type: 'empty', side: f.side });
        continue;
      }
      if (b === 'super' && air && !spec.moves.super.float) {
        // Not in the air: he remembers it until he lands.
        f.pressed.super = 0;
        continue;
      }
      startMove(w, f, b, o);
      return true;
    }
    if (b === 'dash' && can.dash !== false && (!air || f.airDash)) {
      startDash(w, f, o);
      return true;
    }
    if (b === 'up' && !air) {
      startJump(f, o);
      return true;
    }
    if ((b === 'heavy' || b === 'light') && can.attack !== false) {
      startMove(w, f, can.lunge && !air ? 'lunge' : air ? (b === 'heavy' ? 'airHeavy' : 'airLight') : b === 'heavy' ? 'heavy' : 'light1', o);
      return true;
    }
  }
  return false;
}

/** Free on the ground: buttons first, then what is held. */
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
  if (f.pad.charge) {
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

function attack(w: World, f: Fighter, o: Seen) {
  const m = moveOf(f)!;
  // A super that needs its shot to land waits for the shot.
  if (m.follow && f.touched === 'no' && f.t === m.follow.from && inFlight(w, f, m)) f.t--;
  else perform(w, f, o);
  const whiffed = m.follow && f.touched !== 'hit' && f.t >= m.follow.from;
  // After the KO nobody finishes a long super on someone who is lying down.
  const cut = w.phase !== 'fight' && w.t > RULES.KO_FREEZE + RULES.KO_SLOW;
  if (f.t >= (whiffed ? m.follow!.whiffTotal : m.total) || cut) {
    if (f.y > 0) enter(f, 'air');
    else {
      enter(f, 'idle');
      stand(w, f, o);
    }
    return;
  }
  if (w.phase === 'fight') follow(w, f, o);
}

/** Chains and cancels: what may come out of the middle of a move. */
function follow(w: World, f: Fighter, o: Seen) {
  const m = moveOf(f)!;
  const into = m.cancel && f.touched !== 'no' && f.t >= m.cancel.from ? m.cancel.into : [];
  const air = f.y > 0;
  if (into.includes('jump') && f.touched === 'hit' && f.move === 'launch' && f.pad.up) return startJump(f, o);
  for (const b of remembered(f)) {
    if (b === 'dash' && into.includes('dash') && (!air || f.airDash)) return startDash(w, f, o);
    if (b === 'up' && into.includes('jump') && !air) return startJump(f, o);
    // The launcher needs a hit that landed. Listed next to 'heavy', it goes first.
    const next = (['launch', 'super', 'shot', 'heavy', 'airHeavy', 'light1', 'light2', 'light3', 'airLight'] as const).find((id) => BUTTON[id] === b && into.includes(id)
      && (id !== 'launch' || f.touched === 'hit') && (id !== 'shot' || f.charge >= RULES.SHOT_COST) && (id !== 'super' || (f.charge >= RULES.SUPER_COST && (!air || specOf(f).moves.super.float))));
    if (next) return startMove(w, f, next, o);
    if (m.chain && f.t >= m.chain.from && BUTTON[m.chain.next] === b) return startMove(w, f, m.chain.next, o);
  }
}

function charging(w: World, f: Fighter, o: Seen) {
  // The first steps can't be taken back: charging in someone's face has to cost something.
  if (f.t < CHARGE_WINDUP) return;
  if (f.charge >= RULES.CHARGE_MAX) f.overHold = f.overUsed ? 0 : f.overHold + 1;
  else addCharge(w, f, specOf(f).chargeRate);
  stand(w, f, o);
}

function airborne(f: Fighter) {
  const dir = heldDir(f);
  const top = specOf(f).airDrift * pace(f);
  if (!dir) f.vx *= 0.97;
  else if (f.vx * dir < top) f.vx += dir * Math.min(0.22, top - f.vx * dir);
  else f.vx -= dir * Math.min(0.06, f.vx * dir - top);
}

const wantsUp = (f: Fighter) => f.pad.up || f.pad.block || f.pad.left || f.pad.right || remembered(f).length > 0;

/** One step of one fighter, before anybody moves. */
export function decide(w: World, f: Fighter, o: Seen) {
  const live = w.phase === 'fight';
  switch (f.state) {
    case 'idle': case 'walk': case 'back': case 'block':
      return stand(w, f, o);
    case 'land': case 'hurt': case 'blockstun': case 'broken':
      if (f.stun > 0 || held(w, f)) return;
      endCombo(w, f);
      if (f.state !== 'land') enter(f, 'idle');
      return stand(w, f, o);
    case 'charge':
      return charging(w, f, o);
    case 'crouch':
      return f.t >= CROUCH ? leaveFloor(w, f, o) : undefined;
    case 'air':
      if (!live) return;
      faceFoe(f, o);
      if (!listen(w, f, o)) airborne(f);
      return;
    case 'dash': case 'backdash': {
      const spec = specOf(f).dash;
      const ahead = f.state === 'dash';
      const air = f.y > 0;
      if (f.t === 2) {
        f.shotSafe = 8;
        if (spec.ghost) f.safe = 8;
      }
      if (f.t >= (ahead ? spec.time : spec.backTime) * (air ? 0.75 : 1)) {
        f.vx *= air ? 0.45 : 0.3;
        enter(f, air ? 'air' : 'idle');
        if (!air) stand(w, f, o);
        return;
      }
      if (!live || f.t < (ahead ? DASH_CANCEL : BACKDASH_CANCEL)) return;
      if (listen(w, f, o, { dash: false, lunge: ahead })) return;
      if (f.pad.block && !air) {
        enter(f, 'block');
        faceFoe(f, o);
        f.vx = 0;
      }
      return;
    }
    case 'attack':
      return attack(w, f, o);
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

/** He just reached the floor. */
export function touchDown(w: World, f: Fighter) {
  if (f.state === 'launched') {
    if (f.spiked) {
      f.spiked = false;
      f.vy = 3.1;
      f.vx *= 0.6;
      f.y = 0.01;
      w.events.push({ type: 'bounce', side: f.side, x: f.x, y: 0 });
      return;
    }
    if (held(w, f)) {
      // A super has him: he stays on his feet until it is done.
      enter(f, 'hurt');
      f.stun = 2;
      return;
    }
    w.events.push({ type: 'bounce', side: f.side, x: f.x, y: 0 });
    endCombo(w, f);
    enter(f, 'down');
    f.safe = 0;
    f.vx *= 0.5;
    f.vy = 0;
    return;
  }
  f.vy = 0;
  const m = moveOf(f);
  if (m && f.move !== 'airLight' && f.move !== 'airHeavy') return; // a move of the ground goes on
  // Swinging on the way down costs a little on landing; a plain jump nothing.
  const lag = m ? (f.move === 'airHeavy' ? 7 : 4) : 0;
  enter(f, 'land');
  f.stun = lag;
  f.vx *= 0.4;
  f.airDash = true;
  w.events.push({ type: 'land', side: f.side, x: f.x, y: 0 });
}
