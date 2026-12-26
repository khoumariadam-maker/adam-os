// The two moments that stop the picture: the flash of a super and the burst of Overclock.
import { clamp, enter, foe, specOf } from './body';
import { endCombo } from './combat';
import { coin } from './rounds';
import { RULES, type Fighter, type World } from './types';

/** How far the burst reaches, centre to centre. */
const BURST_REACH = 150;

/** Looks at who asked for a flash this step. Only one can be on screen; the fight treats both the same. */
export function flashes(w: World) {
  const supers = w.fighters.filter((f) => f.state === 'attack' && f.move === 'super' && f.t === 0 && w.events.some((e) => e.type === 'super' && e.side === f.side));
  if (supers.length) {
    w.flash = { side: headliner(w, supers).side, kind: 'super', left: RULES.SUPER_FREEZE };
    return;
  }
  const ready = w.fighters.filter((f) => f.state === 'charge' && !f.overUsed && f.overHold >= RULES.OVERCLOCK_HOLD);
  if (!ready.length) return;
  for (const f of ready) {
    enter(f, 'overclock');
    f.charge -= RULES.OVERCLOCK_COST;
    f.overUsed = true;
    f.vx = 0;
    w.events.push({ type: 'overclock', side: f.side, x: f.x, y: f.y });
  }
  w.flash = { side: headliner(w, ready).side, kind: 'overclock', left: RULES.OVERCLOCK_BURST };
}

/** Both on the same step: the one who is behind gets the picture. */
function headliner(w: World, list: Fighter[]): Fighter {
  if (list.length === 1) return list[0];
  const [a, b] = list;
  const by = b.hp / specOf(b).health - a.hp / specOf(a).health;
  return by > 0 ? a : by < 0 ? b : list[coin(w)];
}

/** One step of a flash. Everything stands still, except that whoever overclocks keeps moving. */
export function runFlash(w: World) {
  const flash = w.flash!;
  flash.left--;
  if (flash.kind === 'overclock') for (const f of w.fighters) if (f.state === 'overclock') f.t++;
  if (flash.left > 0) return;
  w.flash = null;
  const [a, b] = w.fighters;
  if (a.state === 'overclock' && b.state === 'overclock') {
    a.vx = -a.face * 6;
    b.vx = -b.face * 6;
  } else for (const f of w.fighters) if (f.state === 'overclock') burst(w, f);
  for (const f of w.fighters) if (f.state === 'overclock') {
    enter(f, 'idle');
    f.over = RULES.OVERCLOCK_TIME;
    f.safe = Math.max(f.safe, 10);
  }
}

/** Throws the other one back without hurting him, and wipes out what he had in the air. */
function burst(w: World, f: Fighter) {
  const o = foe(w, f);
  for (const s of w.shots) if (s.owner === o.side && !s.gone) {
    s.gone = 'end';
    w.events.push({ type: 'fizzle', shot: s.kind, x: s.x, y: s.y });
  }
  const far = Math.abs(o.x - f.x);
  if (far > BURST_REACH || o.state === 'down' || o.state === 'rise' || o.safe > 0) return;
  const dir = (Math.sign(o.x - f.x) || f.face) as 1 | -1;
  endCombo(w, o);
  enter(o, 'launched');
  o.spiked = false;
  o.face = -dir as 1 | -1;
  o.vx = dir * clamp(6 - far / 50, 3.4, 6);
  o.vy = 3.6;
  o.y = Math.max(o.y, 0.01);
  o.safe = 99; // until he lands: a gift of room, not a free combo
}
