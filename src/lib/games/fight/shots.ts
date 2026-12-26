// Things that leave a fighter: beads, packets, rings, waves and beams.
import { clamp, foe, moveOf } from './body';
import { SHOTS } from './roster';
import { RULES, type Fighter, type MoveSpec, type Shot, type World } from './types';

type Spawn = NonNullable<MoveSpec['spawn']>[number];

export function spawn(w: World, f: Fighter, s: Spawn) {
  const spec = SHOTS[s.shot];
  const x = f.x + f.face * s.x;
  const y = f.y + s.y;
  w.shots.push({
    id: w.nextId++, kind: s.shot, owner: f.side, x, y, vx: f.face * spec.speed, vy: spec.rise ?? 0, face: f.face, t: 0,
    hitsLeft: spec.hits, rest: 0, w: spec.grow ? 1 : spec.w, h: spec.h, gone: null,
  });
  w.events.push({ type: 'shoot', side: f.side, shot: s.shot, x, y });
}

/** Is a shot that came out of this very move still on its way? */
export const inFlight = (w: World, f: Fighter, m: MoveSpec) =>
  !!m.spawn && w.shots.some((s) => !s.gone && s.owner === f.side && m.spawn!.some((e) => e.shot === s.kind));

/** Glowing, spent or resting shots don't hurt. */
export const hurts = (s: Shot) => !s.gone && s.rest <= 0 && s.t >= (SHOTS[s.kind].delay ?? 0);

export interface Rect { l: number; r: number; b: number; t: number }
export function shotRect(s: Shot): Rect {
  const attached = SHOTS[s.kind].attached;
  const l = attached ? Math.min(s.x, s.x + s.face * s.w) : s.x - s.w / 2;
  return { l, r: l + s.w, b: s.y - s.h / 2, t: s.y + s.h / 2 };
}
export const meet = (a: Rect, b: Rect) => a.l < b.r && b.l < a.r && a.b < b.t && b.b < a.t;

function fizzle(w: World, s: Shot) {
  s.gone = 'end';
  w.events.push({ type: 'fizzle', shot: s.kind, x: s.x, y: Math.max(0, s.y) });
}

export function moveShots(w: World) {
  w.shots = w.shots.filter((s) => !s.gone);
  for (const s of w.shots) {
    const spec = SHOTS[s.kind];
    const owner = w.fighters[s.owner];
    s.t++;
    if (s.rest > 0) s.rest--;
    if (spec.grow) s.w = spec.w * Math.min(1, (s.t + 1) / spec.grow);
    if (spec.attached) {
      const from = moveOf(owner)?.spawn?.find((e) => e.shot === s.kind);
      if (!from) s.gone = 'end';
      else {
        s.x = owner.x + owner.face * from.x;
        s.y = owner.y + from.y;
        s.face = owner.face;
      }
    } else {
      if (spec.homing) {
        // Aims at the middle of the other one, and bends by at most `homing` a step.
        const him = foe(w, owner);
        const steps = Math.max(6, Math.abs(him.x - s.x) / Math.max(0.5, Math.abs(s.vx)));
        const want = (him.x - s.x) * s.face > 0 ? (him.y + 40 - s.y) / steps : 0;
        s.vy += clamp(clamp(want, -spec.speed, spec.speed) - s.vy, -spec.homing, spec.homing);
      }
      if (spec.gravity) s.vy -= spec.gravity;
      s.x += s.vx;
      if (!spec.ground) s.y += s.vy;
      if (!spec.ground && s.y <= 0) fizzle(w, s);
      if (s.x < -40 || s.x > RULES.STAGE_W + 40) s.gone = 'end';
    }
    if (!s.gone && s.t >= spec.life) fizzle(w, s);
  }
  clash(w);
}

/** Two shots that meet cancel each other. One that can't be cancelled goes through and eats the other. */
function clash(w: World) {
  for (const a of w.shots) for (const b of w.shots) {
    if (a.owner !== 0 || b.owner !== 1 || a.gone || b.gone) continue;
    const ca = SHOTS[a.kind].clash;
    const cb = SHOTS[b.kind].clash;
    if ((!ca && !cb) || !meet(shotRect(a), shotRect(b))) continue;
    if (ca) a.gone = 'clash';
    if (cb) b.gone = 'clash';
    w.events.push({ type: 'clash', x: ca && cb ? (a.x + b.x) / 2 : ca ? a.x : b.x, y: ca && cb ? (a.y + b.y) / 2 : ca ? a.y : b.y });
  }
}
