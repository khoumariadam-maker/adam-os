// The two walls of the stage: they take a body, crack, and at the third one break, and he comes back from above. That
// happens once per wall and round: after it `walls` stays at 3, and a body only sticks to what is left of it.
import { against, enter, inStage, specOf, throwOff } from './body';
import { FALLING } from './own';
import { RULES, type Fighter, type Side, type World } from './types';

/** How long he sticks to the wall. */
const SPLAT = 24;
/** Slower than this he only bumps into it. */
const SPLAT_SPEED = 3.4;
/** So often a wall catches him in one combo; after that he drops off it. */
const SPLATS = 2;
/** Behind a broken wall: steps he is out of the picture, his speed, how far out he gets, and how far from the wall he comes down. */
const OUT = { time: 18, speed: 7, far: 44, back: 46 };
const FALL_DAMAGE = 60;
/** Most a whole combo with a broken wall in it can take. */
const FALL_CAP = 0.5;

/** Who flew into a wall this step? */
export function walls(w: World) {
  const into = w.fighters.map((f): Side | null => {
    const dir = Math.sign(f.vx);
    const flies = f.state === 'launched' && f.pain.kind === 'blast' && f.safe <= 0 && !f.own.through;
    return flies && Math.abs(f.vx) > SPLAT_SPEED && against(f.x, dir) ? (dir < 0 ? 0 : 1) : null;
  });
  // Two bodies on the same step are one bump, so it doesn't matter who is looked at first.
  const taken = w.fighters.map((f, i) => (f.own.splats < SPLATS ? into[i] : null));
  const breaks = [0, 1].map((s) => taken.includes(s as Side) && w.walls[s] === RULES.WALL_LEVELS - 1);
  for (const s of [0, 1] as const) if (taken.includes(s)) w.walls[s] = Math.min(RULES.WALL_LEVELS, w.walls[s] + 1);
  w.fighters.forEach((f, i) => {
    const wall = into[i];
    if (wall === null) return;
    const dir = wall ? 1 : -1;
    if (taken[i] === null) {
      f.vx = -dir * 1.4;
      return;
    }
    // Into a wall that is broken already: a thump like at level 2, and nothing more.
    const level = breaks[wall] ? RULES.WALL_LEVELS : Math.min(w.walls[wall], RULES.WALL_LEVELS - 1);
    f.own.splats++;
    f.y = Math.max(f.y, 14);
    w.stop = Math.max(w.stop, breaks[wall] ? 14 : 8);
    w.events.push({ type: 'wall', side: f.side, wall, level, x: wall ? RULES.STAGE_W : 0, y: f.y + 40 });
    if (breaks[wall]) {
      throwOff(f, dir * OUT.speed, 0);
      f.own.through = 1;
      f.safe = 99; // until he lands: a broken wall ends the combo
      return;
    }
    enter(f, 'splat');
    f.vx = 0;
    f.vy = 0;
    f.face = -dir as 1 | -1;
  });
}

/** Stuck to the wall; then he slides off it. */
export function stuck(f: Fighter) {
  if (f.t >= SPLAT) throwOff(f, f.face * 0.9, 0);
}

/** Behind the wall and back from above. Returns true on the step he reaches the floor. */
export function beyond(f: Fighter): boolean {
  if (f.own.through < FALLING) {
    const right = f.vx > 0;
    const wall = right ? RULES.STAGE_W - RULES.WALL : RULES.WALL;
    const far = RULES.WALL + OUT.far;
    f.x = right ? Math.min(f.x + f.vx, wall + far) : Math.max(f.x + f.vx, wall - far);
    if (++f.own.through <= OUT.time) return false;
    f.own.through = FALLING;
    f.x = right ? wall - OUT.back : wall + OUT.back;
    f.y = RULES.CEILING;
    f.vx = right ? -0.5 : 0.5;
    f.vy = -3;
    return false;
  }
  f.x = inStage(f.x + f.vx);
  f.y += f.vy;
  f.vy = Math.max(f.vy - specOf(f).gravity, -9);
  if (f.y > 0) return false;
  f.y = 0;
  return true;
}

/** Back on the floor of the stage, and not gently. It counts for the combo that sent him through. */
export function crash(w: World, f: Fighter) {
  f.own.through = 0;
  if (f.hp > 0 && w.phase === 'fight') {
    const damage = Math.max(1, Math.min(FALL_DAMAGE, Math.round(FALL_CAP * specOf(f).health - f.combo.damage)));
    f.hp = Math.max(0, f.hp - damage);
    f.combo.damage += damage;
  }
  w.stop = Math.max(w.stop, 6);
  w.events.push({ type: 'bounce', side: f.side, x: f.x, y: 0, hard: true });
}
