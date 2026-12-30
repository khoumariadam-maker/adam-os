// Things that leave a fighter: bolts, waves, traps, blades, rain and beams. How they move, meet each other and end.
import { clamp, foe, grid, moveOf, type Seen } from './body';
import { SHOTS, specFor } from './roster';
import { lock, TIGHT } from './struggle';
import { RULES, type Fighter, type MoveSpec, type Shot, type ShotKind, type ShotSpec, type World } from './types';

type Spawn = NonNullable<MoveSpec['spawn']>[number];

/** How far outside the stage a shot is forgotten. */
const LOST = 40;
/** Something that comes back: how much faster than it went, how sharply it turns, how near its owner has to be to catch it,
 *  and the steps it gets for the way back whatever its life was. */
const RETURN = { speed: 1.15, turn: 0.6, near: 16, high: 46, time: 110 };
/** The middle of a body, above its feet. */
const CHEST = 42;
/** Two beams this much above each other still find each other. */
const BEAM_SLACK = 5;

function add(w: World, f: Fighter, kind: ShotKind, x: number, y: number, face: 1 | -1) {
  const spec = SHOTS[kind];
  w.shots.push({
    id: w.nextId++, kind, owner: f.side, x, y, vx: face * spec.speed, vy: spec.rise ?? 0, face, t: 0,
    hitsLeft: spec.hits, rest: 0, w: spec.grow ? Math.max(1, spec.w / spec.grow) : spec.w, h: spec.h, gone: null,
  });
  w.events.push({ type: 'shoot', side: f.side, shot: kind, x, y });
}

/** `y` counts from the feet; what runs along the floor starts there, however high he is. */
export function spawn(w: World, f: Fighter, s: Spawn, o: Seen) {
  const from = s.from === 'foe' ? o : f;
  add(w, f, s.shot, from.x + f.face * s.x, (SHOTS[s.shot].ground ? 0 : from.y) + s.y, f.face);
}

/** Did this thing come out of this move, straight away or out of something that did? */
export function comesFrom(m: MoveSpec, kind: ShotKind): boolean {
  return !!m.spawn?.some((e) => {
    let k: ShotKind | undefined = e.shot;
    for (let i = 0; k && i < 4; i++, k = SHOTS[k].then) if (k === kind) return true;
    return false;
  });
}

/** Is a shot that came out of this very move still on its way? */
export const inFlight = (w: World, f: Fighter, m: MoveSpec) => w.shots.some((s) => !s.gone && s.owner === f.side && s.hitsLeft > 0 && comesFrom(m, s.kind));

/** Is this one of two beams that are locked? */
const locked = (w: World, s: Shot) => !!w.struggle && !!SHOTS[s.kind].struggle;

/** Glowing, spent, resting and locked shots don't hurt. */
export const hurts = (w: World, s: Shot) => !s.gone && s.hitsLeft > 0 && s.rest <= 0 && s.t >= (SHOTS[s.kind].delay ?? 0) && !locked(w, s);

/** It touched someone. What comes back flies on until it turns; if it also drags him along, it has what it came for and
 *  goes straight home, without a second bite. */
export function spent(s: Shot) {
  const spec = SHOTS[s.kind];
  s.hitsLeft--;
  s.rest = spec.every ?? 8;
  if (s.hitsLeft > 0) return;
  if (!spec.returns) s.gone = 'hit';
  else if (spec.hit.pull !== undefined) s.back = true;
}

export interface Rect { l: number; r: number; b: number; t: number }
export function shotRect(s: Shot): Rect {
  const l = SHOTS[s.kind].attached ? Math.min(s.x, s.x + s.face * s.w) : s.x - s.w / 2;
  return { l, r: l + s.w, b: s.y - s.h / 2, t: s.y + s.h / 2 };
}
export const meet = (a: Rect, b: Rect) => a.l < b.r && b.l < a.r && a.b < b.t && b.b < a.t;

/** Its time is over: it turns into what comes after it, or goes out. */
function over(w: World, s: Shot) {
  s.gone = 'end';
  const next = SHOTS[s.kind].then;
  if (!next) {
    w.events.push({ type: 'fizzle', shot: s.kind, x: s.x, y: Math.max(0, s.y) });
    return;
  }
  // Something that flew and lands on the floor stands on it; on the floor already, it stays where it was.
  const floor = SHOTS[s.kind].ground;
  const y = floor || (!SHOTS[next].ground && s.y > 0) ? s.y : SHOTS[next].h / 2;
  add(w, w.fighters[s.owner], next, s.x, y, s.face);
}

/** A beam hangs on its owner as long as he is in the move it came from, or straining against the other one's. */
function hang(s: Shot, owner: Fighter) {
  const m = owner.state === 'strain' ? specFor(owner.id, owner.form, 'beam') : moveOf(owner);
  const from = m?.spawn?.find((e) => e.shot === s.kind);
  if (!from) {
    s.gone = 'end';
    return;
  }
  s.x = owner.x + owner.face * from.x;
  s.y = owner.y + from.y;
  s.face = owner.face;
}

function fly(w: World, s: Shot, spec: ShotSpec, owner: Fighter) {
  if (spec.returns && !s.back && (s.t >= spec.returns || s.x <= 0 || s.x >= RULES.STAGE_W)) {
    s.back = true;
    s.hitsLeft = 1;
    s.rest = 0;
  }
  if (s.back) {
    const dx = owner.x - s.x;
    const dy = owner.y + CHEST - s.y;
    const far = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    const v = Math.max(3.5, spec.speed) * RETURN.speed;
    s.vx += clamp((dx / far) * v - s.vx, -RETURN.turn, RETURN.turn);
    s.vy += clamp((dy / far) * v - s.vy, -RETURN.turn, RETURN.turn);
    if (s.vx) s.face = s.vx > 0 ? 1 : -1;
  } else {
    if (spec.homing) {
      // Aims at the middle of the other one, and bends by at most `homing` a step.
      const him = foe(w, owner);
      const steps = Math.max(6, Math.abs(him.x - s.x) / Math.max(0.5, Math.abs(s.vx)));
      const want = (him.x - s.x) * s.face > 0 ? (him.y + 40 - s.y) / steps : 0;
      s.vy += clamp(clamp(want, -spec.speed, spec.speed) - s.vy, -spec.homing, spec.homing);
    }
    if (spec.gravity) s.vy -= spec.gravity;
  }
  s.x += grid(s.vx);
  if (!spec.ground || s.back) s.y += s.vy;
  if (s.back) {
    s.y = Math.max(s.y, s.h / 2);
    // Back in his hand: it just isn't there any more.
    if (Math.abs(owner.x - s.x) < RETURN.near && Math.abs(owner.y + CHEST - s.y) < RETURN.high) s.gone = 'end';
  } else if (!spec.ground && s.y <= 0) {
    s.y = 0;
    over(w, s);
  } else if (!spec.returns && (s.x < -LOST || s.x > RULES.STAGE_W + LOST)) s.gone = 'end';
}

export function moveShots(w: World) {
  w.shots = w.shots.filter((s) => !s.gone);
  // What comes out of these in the loop moves from the next step on.
  for (const s of w.shots.slice()) {
    const spec = SHOTS[s.kind];
    const owner = w.fighters[s.owner];
    if (locked(w, s)) {
      // Time stands still for the two; `struggle.ts` says how long they are.
      hang(s, owner);
      continue;
    }
    s.t++;
    if (s.rest > 0) s.rest--;
    if (spec.grow) s.w = spec.w * Math.min(1, (s.t + 1) / spec.grow);
    if (spec.attached) hang(s, owner);
    else fly(w, s, spec, owner);
    if (!s.gone && s.t >= spec.life + (s.back ? RETURN.time : 0)) over(w, s);
  }
  if (w.shots.length > 1) clash(w);
}

/** What happens where two shots meet: beams lock, a bolt loses against a beam, two bolts cancel each other, and one that
 *  can't be cancelled goes through and eats the other. */
function clash(w: World) {
  for (const a of w.shots) for (const b of w.shots) {
    if (a.owner !== 0 || b.owner !== 1 || a.gone || b.gone || !awake(w, a) || !awake(w, b)) continue;
    const [sa, sb] = [SHOTS[a.kind], SHOTS[b.kind]];
    const [ra, rb] = [shotRect(a), shotRect(b)];
    if (sa.struggle && sb.struggle) {
      const [f, o] = w.fighters;
      // Nose to nose the beams begin behind each other's backs, and would never meet.
      const close = (o.x - f.x) * a.face > 0 && (b.x - a.x) * a.face < TIGHT;
      const wide = { l: close ? Math.min(ra.l, rb.l) : ra.l, r: close ? Math.max(ra.r, rb.r) : ra.r, b: ra.b - BEAM_SLACK, t: ra.t + BEAM_SLACK };
      if (a.face !== b.face && w.phase === 'fight' && meet(wide, rb)) lock(w, a, b);
      continue;
    }
    if (!meet(ra, rb)) continue;
    const loseA = sa.clash && !(sa.sort === 'beam' && sb.clash);
    const loseB = sb.clash && !(sb.sort === 'beam' && sa.clash);
    if (!loseA && !loseB) continue;
    if (loseA) a.gone = 'clash';
    if (loseB) b.gone = 'clash';
    // Where the loser is; a beam is as long as the stage, so its own place says little.
    const x = loseA && loseB ? (a.x + b.x) / 2 : loseA ? a.x : b.x;
    w.events.push({ type: 'clash', x, y: loseA && loseB ? (a.y + b.y) / 2 : loseA ? a.y : b.y });
  }
}

/** Something that only glows yet, or waits for its owner to catch it, meets nobody. */
const awake = (w: World, s: Shot) => s.hitsLeft > 0 && s.t >= (SHOTS[s.kind].delay ?? 0) && !locked(w, s);
