// In the air: a jump that can turn into flight, eight directions while the wings last, and blocking up there.
import { clamp, enter, faceFoe, pace, release, specOf, type Seen } from './body';
import { listen } from './free';
import { heldDir, used } from './input';
import type { Fighter, World } from './types';

/** Flying is this much faster than drifting in a jump, and this is how quickly he gets there or stops. */
const SPEED = 1.3;
const PUSH = 0.34;
const DIAGONAL = 0.7071;

export function takeOff(w: World, f: Fighter) {
  used(f, 'up');
  enter(f, 'fly');
  f.own.aloft = true;
  // Off the floor at least a little, so it is seen at once.
  f.vy = clamp(f.vy, 1.4, 3.4);
  w.events.push({ type: 'fly', side: f.side, x: f.x, y: f.y });
}

/** Free in the air without wings: he can only drift. */
export function drift(w: World, f: Fighter, o: Seen) {
  if (w.phase !== 'fight') return;
  faceFoe(f, o);
  if (listen(w, f, o)) return;
  const dir = heldDir(f);
  const top = specOf(f).airDrift * pace(f);
  if (!dir) f.vx *= 0.97;
  else if (f.vx * dir < top) f.vx += dir * Math.min(0.22, top - f.vx * dir);
  else f.vx -= dir * Math.min(0.06, f.vx * dir - top);
}

/** Free on his wings: flying, or blocking up there. */
export function flying(w: World, f: Fighter, o: Seen) {
  if (w.phase !== 'fight' || f.wings <= 0) return enter(f, 'air');
  faceFoe(f, o);
  if (listen(w, f, o)) return;
  if (f.pad.block) {
    if (f.state !== 'block') enter(f, 'block');
    return;
  }
  if (f.state !== 'fly') release(f);
  const x = heldDir(f);
  const y = (f.pad.up ? 1 : 0) - (f.pad.charge ? 1 : 0);
  const top = specOf(f).airDrift * SPEED * pace(f) * (x && y ? DIAGONAL : 1);
  f.vx += clamp(x * top - f.vx, -PUSH, PUSH);
  f.vy += clamp(y * top - f.vy, -PUSH, PUSH);
}
