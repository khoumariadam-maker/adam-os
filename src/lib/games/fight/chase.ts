// The two ways of vanishing: after someone he sent flying, and out of someone's combo.
import { clamp, enter, faceFoe, foe, inStage, type Seen } from './body';
import { endCombo } from './hurt';
import { used } from './input';
import { inSuper } from './own';
import { RULES, type Fighter, type World } from './types';

/** Steps of a chase: when he is there again (unseen), and when he can act. */
const ARRIVE = 5;
const OUT = 10;
/** Where he comes out, from the other one. */
const GAP = 36;
/** Untouchable after he got away. */
const ESCAPE_SAFE = 14;

export const canChase = (f: Fighter, o: Seen) =>
  f.chaseLeft > 0 && f.chases < RULES.CHASES[f.form ? 1 : 0] && !o.safe && o.combo > 0 && (o.state === 'launched' || o.state === 'splat');

export function startChase(f: Fighter) {
  used(f, 'dash');
  f.chases++;
  f.chaseLeft = 0;
  enter(f, 'chase');
  f.vx = 0;
  f.vy = 0;
}

/** After both have decided: chases go on, and whoever is being hit may leave. Both are looked at before either moves. */
export function vanish(w: World) {
  const away = w.fighters.filter((f) => escapes(w, f));
  const spots = away.map((f) => behind(f, foe(w, f)));
  away.forEach((f, i) => escape(w, f, spots[i]));
  for (const f of w.fighters) if (f.state === 'chase') chase(w, f);
}

/** Next to him: in front of someone who is blown away, so he flies into the fist; beside someone who was sent up. */
function chase(w: World, f: Fighter) {
  if (f.t < ARRIVE) return;
  const o = foe(w, f);
  const flies = o.state === 'launched' || o.state === 'splat';
  if (f.t === ARRIVE) {
    const [fromX, fromY] = [f.x, f.y];
    const mine = Math.sign(f.x - o.x) || -f.face;
    f.own.side = (o.pain.kind === 'blast' && o.state === 'launched' ? Math.sign(o.vx) || mine : mine) as 1 | -1;
    follow(f, o);
    w.events.push({ type: 'chase', side: f.side, fromX, fromY, x: f.x, y: f.y });
  } else if (flies) follow(f, o);
  if (f.t < OUT) return;
  enter(f, 'air');
  f.airDash = true;
  f.vx = 0;
  f.vy = 2;
  if (!flies) return;
  // For a moment the other one hangs there, or nobody could hit someone who flies past like that.
  if (o.state === 'launched' && !o.own.through) {
    o.vx *= 0.3;
    o.vy = Math.max(o.vy, 2.2);
    f.vx = o.vx;
    f.vy = o.vy;
  }
}

function follow(f: Fighter, o: Fighter) {
  const at = (side: number) => inStage(inStage(o.x) + side * GAP);
  f.x = at(f.own.side);
  // No room between him and the wall: the other side.
  if (Math.abs(f.x - o.x) < GAP - 4) f.x = at((f.own.side = -f.own.side as 1 | -1));
  f.y = clamp(o.y, 10, RULES.CEILING);
  faceFoe(f, o);
}

function escapes(w: World, f: Fighter): boolean {
  if (w.phase !== 'fight' || f.hp <= 0 || !f.combo.hits || f.safe > 0 || f.escapeWait > 0) return false;
  if (f.state !== 'hurt' && f.state !== 'launched' && f.state !== 'splat') return false;
  // Pressed after the blow, not before it by accident; and never out of a super.
  if (f.pressed.dash > Math.min(RULES.BUFFER, f.t) || f.own.big || inSuper(foe(w, f))) return false;
  return f.charge >= RULES.ESCAPE_COST[f.form ? 1 : 0];
}

/** Behind the other one's back, or in front of him if there is no room. */
export function behind(f: Fighter, o: { x: number; y: number }): { x: number; y: number } {
  const mine = Math.sign(f.x - o.x) || -f.face;
  let x = inStage(o.x - mine * GAP);
  if (Math.abs(x - o.x) < GAP - 4) x = inStage(o.x + mine * GAP);
  return { x, y: o.y };
}

function escape(w: World, f: Fighter, to: { x: number; y: number }) {
  used(f, 'dash');
  f.charge = Math.max(0, f.charge - RULES.ESCAPE_COST[f.form ? 1 : 0]);
  f.escapeWait = RULES.ESCAPE_WAIT;
  endCombo(w, f);
  w.stop = Math.max(w.stop, 6);
  appear(w, f, foe(w, f), to);
}

/** The free one, right after a perfect block. */
export function riposte(w: World, f: Fighter, o: Seen) {
  used(f, 'dash');
  appear(w, f, o, behind(f, o));
}

function appear(w: World, f: Fighter, o: { x: number }, to: { x: number; y: number }) {
  const [fromX, fromY] = [f.x, f.y];
  f.x = to.x;
  f.y = to.y;
  f.vx = 0;
  f.vy = to.y > 0 ? 1.5 : 0;
  f.spiked = false;
  f.airDash = true;
  f.shove = 0;
  enter(f, to.y > 0 ? 'air' : 'idle');
  f.own.riposte = 0;
  f.safe = Math.max(f.safe, ESCAPE_SAFE);
  faceFoe(f, o);
  w.events.push({ type: 'escape', side: f.side, fromX, fromY, x: f.x, y: f.y });
}
