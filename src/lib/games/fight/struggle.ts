// Two beams that meet lock. Whoever presses more pushes the meeting point back to the other one, until one gets both in the face.
import { enter, foe, grid, release, throwOff } from './body';
import { hurt } from './hurt';
import { LONG } from './input';
import { SHOTS } from './roster';
import { RULES, type Button, type Fighter, type Shot, type Side, type World } from './types';

/** What one press is worth: about 11 more than the other one end it early. */
const PUSH = 0.09;
const FORM = 1.15;
/** With the time up and less than this between them, nobody has won. */
const EVEN = 0.04;
/** Holding counts again this long after the last press. */
const TIRED = 15;
const DAMAGE = 150;
/** With less room than this between the two muzzles, the beams push both of them back, this fast. */
export const TIGHT = 72;
const SHOVED = 2;
const ATTACKS: Button[] = ['light', 'heavy', 'shot', 'super'];

const beamOf = (w: World, side: Side) => w.shots.find((s) => s.owner === side && !s.gone && SHOTS[s.kind].struggle);

/** `a` is side 0's beam, `b` side 1's. */
export function lock(w: World, a: Shot, b: Shot) {
  for (const f of w.fighters) {
    enter(f, 'strain');
    f.vx = 0;
    f.vy = 0;
  }
  w.struggle = { t: 0, at: (a.x + b.x) / 2, y: (a.y + b.y) / 2, lead: 0 };
  w.stop = Math.max(w.stop, 8);
  meetAt(w, a, b);
  w.events.push({ type: 'struggle', x: w.struggle.at, y: w.struggle.y });
}

/** Both beams end where they meet. */
function meetAt(w: World, a: Shot, b: Shot) {
  const s = w.struggle!;
  s.at = (a.x + b.x) / 2 + grid((s.lead * (b.x - a.x)) / 2);
  a.w = Math.max(4, Math.abs(s.at - a.x));
  b.w = Math.max(4, Math.abs(s.at - b.x));
}

/** One step of it. Whatever else happens to one of them (hit by a third thing, a KO, the clock) lets go of both. */
export function struggle(w: World) {
  const s = w.struggle;
  if (!s) return;
  const beams = [beamOf(w, 0), beamOf(w, 1)];
  const strains = w.fighters.map((f) => f.state === 'strain');
  if (w.phase !== 'fight' || !strains[0] || !strains[1] || !beams[0] || !beams[1]) {
    return finish(w, w.phase === 'fight' && strains[0] !== strains[1] ? (strains[0] ? 0 : 1) : null, false);
  }
  s.t++;
  const [a, b] = w.fighters.map((f) => effort(w, f));
  s.lead = Math.max(-1, Math.min(1, s.lead + PUSH * (a - b)));
  s.y = (beams[0].y + beams[1].y) / 2;
  meetAt(w, beams[0], beams[1]);
  const tight = (beams[1].x - beams[0].x) * beams[0].face < TIGHT;
  for (const f of w.fighters) f.vx = tight ? -f.face * SHOVED : 0;
  if (Math.abs(s.lead) < 1 && s.t < RULES.STRUGGLE_TIME) return;
  finish(w, Math.abs(s.lead) < EVEN ? null : s.lead > 0 ? 0 : 1, true);
}

/** A fresh press counts one; a button that is only held, as much as so many presses a second. */
function effort(w: World, f: Fighter): number {
  const fresh = ATTACKS.some((b) => f.pressed[b] === 0);
  if (fresh) w.events.push({ type: 'mash', side: f.side });
  const holds = ATTACKS.some((b) => f.pad[b]) && ATTACKS.every((b) => f.pressed[b] > TIRED);
  return (fresh ? 1 : holds ? RULES.STRUGGLE_HOLD / 60 : 0) * (f.form ? FORM : 1);
}

/** `whole`: it ran its course, and the loser pays for it. Otherwise it just stops. */
function finish(w: World, winner: Side | null, whole: boolean) {
  const { at, y } = w.struggle!;
  w.struggle = null;
  for (const s of w.shots) if (SHOTS[s.kind].struggle && !s.gone) s.gone = 'clash';
  w.events.push({ type: 'struggleEnd', winner, x: at, y });
  for (const f of w.fighters) {
    // The hammering is over; none of it is meant for what comes next.
    for (const b of ATTACKS) f.pressed[b] = LONG;
    f.own.typed = [];
    if (f.state === 'strain') release(f);
  }
  if (!whole) return;
  w.stop = Math.max(w.stop, 14);
  if (winner === null) for (const f of w.fighters) {
    f.pain = { kind: 'beam', low: false };
    throwOff(f, -f.face * 4.6, 3.4);
    f.safe = 99; // until he lands
  } else {
    const by = w.fighters[winner];
    const to = foe(w, by);
    hurt(w, {
      by, to, dir: by.face, x: to.x, y: to.y + 42, shot: null, big: false, flat: DAMAGE,
      hit: { kind: 'blast', damage: DAMAGE, stun: 44, blockStun: 0, push: 9, lift: 3, guard: 0, stop: 14 },
    });
    if (to.hp > 0) by.chaseLeft = RULES.CHASE_WINDOW;
  }
}
