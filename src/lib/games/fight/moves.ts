// A move from its first step to its last: what it costs, what it does to his own body, and where it can go on.
import { clamp, enter, faceFoe, inStage, moveOf, release, specOf, type Seen } from './body';
import { canChase, startChase } from './chase';
import { stand, startDash, startJump } from './free';
import { takeOff } from './fly';
import { low, remembered, stillHeld, used } from './input';
import { costOf, isPaid } from './own';
import { specFor } from './roster';
import { inFlight, spawn } from './shots';
import { RULES, type Button, type Fighter, type MoveId, type World } from './types';

/** The button that begins a move, or the last one of its string. */
const BUTTON: Record<MoveId, Button> = {
  light1: 'light', light2: 'light', light3: 'light', light4: 'light', mixC: 'light', mixD: 'light', sweep: 'light', lunge: 'light', airLight: 'light', airLight2: 'light', airLight3: 'light',
  heavy: 'heavy', heavy2: 'heavy', heavy3: 'heavy', smash: 'heavy', launch: 'heavy', mixA: 'heavy', mixB: 'heavy', ram: 'heavy', airHeavy: 'heavy', airMix: 'heavy',
  shot: 'shot', special: 'shot', beam: 'shot', super: 'super', final: 'super',
};
/** Moves that keep the speed of the dash they come out of. */
const RUSHES = new Set<MoveId>(['lunge', 'ram']);

/** Starts a move. The caller has checked that he may. A super sends both 'super' (or 'final') and 'swing'.
 *  `free`: it costs nothing (an answer to a blow he caught). */
export function startMove(w: World, f: Fighter, move: MoveId, o: { x: number } & Partial<Seen>, free = false) {
  const air = f.y > 0;
  enter(f, 'attack');
  f.move = move;
  f.landed = 0;
  f.touched = 'no';
  f.soaked = 0;
  faceFoe(f, o);
  used(f, BUTTON[move]);
  if (air && isPaid(move)) {
    // He stops in the air for it.
    f.vx *= 0.4;
    f.vy = clamp(f.vy * 0.3, -0.5, 1);
  } else if (!air && !RUSHES.has(move)) f.vx *= 0.5;
  if (isPaid(move) && !free) f.charge = Math.max(0, f.charge - costOf(f, move));
  if (move === 'super' || move === 'final') {
    f.safe = Math.max(f.safe, 2);
    w.events.push({ type: move, side: f.side, x: f.x, y: f.y });
  }
  w.events.push({ type: 'swing', side: f.side, move, x: f.x, y: f.y });
  perform(w, f, o as Seen);
}

/** The motions and shots of the current step of his move. */
function perform(w: World, f: Fighter, o: Seen) {
  const m = moveOf(f);
  if (!m || w.phase !== 'fight') return;
  if (m.follow && f.t >= m.follow.from && f.touched !== 'hit') {
    if (f.t === m.follow.from) f.vx = 0;
    return;
  }
  for (const go of m.motion ?? []) if (go.at === f.t) {
    if (go.warp) warp(w, f, o, go.warp);
    if (go.vx !== undefined) f.vx = go.vx * f.face;
    if (go.vy !== undefined) f.vy = go.vy;
  }
  for (const s of m.spawn ?? []) if (s.at === f.t) spawn(w, f, s, o);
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
  f.y = Math.min(to.y ?? 0, o.y + RULES.MAX_RISE);
  f.vx = 0;
  f.vy = 0;
  faceFoe(f, o);
  w.events.push({ type: 'warp', side: f.side, fromX, fromY, x: f.x, y: f.y });
}

/** His step in the middle of a move. */
export function attack(w: World, f: Fighter, o: Seen) {
  const m = moveOf(f)!;
  const live = w.phase === 'fight';
  if (live && m.hold && f.t === m.hold.at && stillHeld(f, BUTTON[m.id])) {
    // What he paid for the first one counts towards the second. Not enough: it stays what it is.
    const back = isPaid(m.id) ? costOf(f, m.id) : 0;
    const price = isPaid(m.hold.into) ? costOf(f, m.hold.into) : 0;
    if (f.charge + back >= price) {
      f.charge = Math.min(RULES.CHARGE_MAX, f.charge + back);
      return startMove(w, f, m.hold.into, o);
    }
  }
  // A super that needs its shot to land waits for the shot.
  if (live && m.follow && f.touched === 'no' && f.t === m.follow.from && inFlight(w, f, m)) f.t--;
  else perform(w, f, o);
  const whiffed = m.follow && f.touched !== 'hit' && f.t >= m.follow.from;
  // After the KO nobody finishes a long super on someone who is lying down.
  const cut = !live && w.t > RULES.KO_FREEZE + RULES.KO_SLOW;
  if (f.t >= (whiffed ? m.follow!.whiffTotal : m.total) || cut) {
    release(f);
    if (f.y <= 0) stand(w, f, o);
    return;
  }
  if (live) goOn(w, f, o);
}

/** Strings and cancels: what may come out of the middle of a move. */
function goOn(w: World, f: Fighter, o: Seen) {
  const m = moveOf(f)!;
  const into = m.cancel && f.touched !== 'no' && f.t >= m.cancel.from ? m.cancel.into : [];
  const air = f.y > 0;
  if (into.includes('jump') && f.touched === 'hit' && f.move === 'launch' && f.pad.up && !air) return startJump(f, o);
  const pays = (id: MoveId) => !isPaid(id) || f.charge >= costOf(f, id);
  for (const b of remembered(f, f.t)) {
    if (b === 'dash') {
      if (canChase(f, o)) return startChase(f);
      if (into.includes('dash') && (!air || f.airDash || f.own.aloft)) return startDash(w, f, o);
    } else if (b === 'up') {
      if (!into.includes('jump')) continue;
      if (!air) return startJump(f, o);
      if (!f.own.aloft && f.wings > 0) return takeOff(w, f);
    } else if (b === 'super') {
      const id = f.form ? 'final' : 'super';
      const may = into.includes(id) || (f.form && into.includes('super'));
      if (may && pays(id) && (!air || specFor(f.id, f.form, id).float)) return startMove(w, f, id, o);
    } else if (b === 'shot') {
      const id = low(f, 'shot') && into.includes('special') ? 'special' : into.includes('shot') ? 'shot' : into.includes('beam') ? 'beam' : null;
      if (id && pays(id)) return startMove(w, f, id, o);
    } else {
      const link = m.next?.find((l) => l.press === b && f.t >= l.from && (l.need === 'none' || f.touched === 'hit' || (l.need === 'touch' && f.touched === 'block')));
      if (link) return startMove(w, f, link.to, o);
    }
  }
}
