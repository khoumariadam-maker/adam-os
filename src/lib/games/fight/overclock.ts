// The moments that stop the picture: the flash of a super or a final, and the power-up scene of the Overclock.
import { clamp, enter, foe, keepApart, keepLow, moveBody, release, specOf, throwOff } from './body';
import { touchDown } from './decide';
import { endCombo } from './hurt';
import { inSuper } from './own';
import { coin } from './rounds';
import { RULES, type Fighter, type World } from './types';

/** How far the burst reaches, centre to centre. */
const BURST_REACH = 160;

/** Looks at who asked for a flash this step. Only one can be on screen; the fight treats both the same. */
export function flashes(w: World) {
  const supers = w.fighters.filter((f) => inSuper(f) && f.t === 0 && w.events.some((e) => (e.type === 'super' || e.type === 'final') && e.side === f.side));
  if (supers.length) {
    const f = headliner(w, supers);
    const kind = f.move === 'final' ? 'final' : 'super';
    w.flash = { side: f.side, kind, left: kind === 'final' ? RULES.FINAL_FREEZE : RULES.SUPER_FREEZE };
    return;
  }
  const ready = w.fighters.filter((f) => f.state === 'charge' && !f.form && f.overHold >= RULES.OVERCLOCK_HOLD);
  if (!ready.length) return;
  for (const f of ready) {
    enter(f, 'overclock');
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

/** One step of a flash. Everything stands still, except whoever overclocks, and from the moment he comes out of the
 *  light the one he throws back: he flies while the wave is still crossing the stage, and lies there when it is over. */
export function runFlash(w: World) {
  const flash = w.flash!;
  flash.left--;
  if (flash.kind === 'overclock') {
    const changing = w.fighters.filter((f) => f.state === 'overclock');
    for (const f of changing) f.t++;
    for (const o of w.fighters) if (o.state !== 'overclock' && changing[0].t > RULES.FORM_AT && o.state === 'launched' && o.safe > 0) {
      const before = [w.fighters[0].x, w.fighters[1].x] as const;
      const high = [w.fighters[0].y, w.fighters[1].y] as const;
      o.t++;
      if (moveBody(w, o)) touchDown(w, o);
      keepApart(w, before);
      keepLow(w, high);
    }
    if (changing[0].t === RULES.FORM_AT) for (const f of changing) {
      f.form = true;
      f.charge = RULES.CHARGE_MAX;
      w.events.push({ type: 'form', side: f.side, x: f.x, y: f.y });
      if (changing.length === 1) burst(w, f);
    }
  }
  if (flash.left > 0) return;
  w.flash = null;
  const both = w.fighters.every((f) => f.state === 'overclock');
  for (const f of w.fighters) if (f.state === 'overclock') {
    release(f);
    f.safe = Math.max(f.safe, 10);
    if (both) f.vx = -f.face * 6;
  }
}

/** Throws the other one back without hurting him, and wipes out what he had in the air. */
function burst(w: World, f: Fighter) {
  const o = foe(w, f);
  for (const s of w.shots) if (s.owner === o.side && !s.gone) {
    s.gone = 'end';
    w.events.push({ type: 'fizzle', shot: s.kind, x: s.x, y: Math.max(0, s.y) });
  }
  const far = Math.abs(o.x - f.x);
  if (far > BURST_REACH || o.state === 'down' || o.state === 'rise' || o.safe > 0) return;
  const dir = (Math.sign(o.x - f.x) || f.face) as 1 | -1;
  endCombo(w, o);
  o.face = -dir as 1 | -1;
  o.pain = { kind: 'launch', low: false };
  throwOff(o, dir * clamp(6.4 - far / 50, 3.4, 6), 4);
  o.safe = 99; // until he lands: a gift of room, not a free combo
}
