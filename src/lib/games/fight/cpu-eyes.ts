// What the CPU sees. It never looks at the live fight: every step is written down, and it reads the page from
// some steps ago, the way a person reacts late. Buttons are not on the page, only what is on the screen.
import { ROSTER, SHOTS } from './roster';
import { RULES, type FighterId, type MoveId, type ShotKind, type Side, type State, type World } from './types';

export interface SeenShot { id: number; kind: ShotKind; x: number; y: number; vx: number; vy: number; t: number; w: number; h: number }
export interface Seen {
  /** Steps in which the fight really moved, up to this page (it stands still in hitstop and flashes). */
  tick: number;
  id: FighterId;
  state: State;
  move: MoveId | null;
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  charge: number;
  guard: number;
  form: boolean;
  flash: 'super' | 'final' | 'overclock' | null;
  shots: SeenShot[];
}
export interface Eyes { pages: Seen[]; at: number; count: number; tick: number }

const PAGES = 40;
const blank = (): Seen => ({ tick: 0, id: 'adam', state: 'idle', move: null, t: 0, x: 0, y: 0, vx: 0, vy: 0, hp: 0, charge: 0, guard: 0, form: false, flash: null, shots: [] });
export const newEyes = (): Eyes => ({ pages: Array.from({ length: PAGES }, blank), at: 0, count: 0, tick: 0 });

/** Writes down this step. The pages are used again and again, so a long match makes next to no garbage. */
export function look(eyes: Eyes, w: World, side: Side) {
  if (!w.stop && !w.flash) eyes.tick++;
  eyes.at = (eyes.at + 1) % PAGES;
  eyes.count = Math.min(eyes.count + 1, PAGES);
  const p = eyes.pages[eyes.at];
  const o = w.fighters[side ? 0 : 1];
  p.tick = eyes.tick;
  p.id = o.id;
  p.state = o.state;
  p.move = o.move;
  p.t = o.t;
  p.x = o.x;
  p.y = o.y;
  p.vx = o.vx;
  p.vy = o.vy;
  p.hp = o.hp;
  p.charge = o.charge;
  p.guard = o.guard;
  p.form = o.form;
  p.flash = w.flash && w.flash.side === o.side ? w.flash.kind : null;
  let n = 0;
  for (const s of w.shots) {
    if (s.owner !== o.side || s.gone) continue;
    const to = (p.shots[n] ??= { id: 0, kind: 'adam:solder', x: 0, y: 0, vx: 0, vy: 0, t: 0, w: 0, h: 0 });
    to.id = s.id;
    to.kind = s.kind;
    to.x = s.x;
    to.y = s.y;
    to.vx = s.vx;
    to.vy = s.vy;
    to.t = s.t;
    to.w = s.w;
    to.h = s.h;
    n++;
  }
  p.shots.length = n;
}

/** The page from `late` steps ago (or the oldest one there is). */
export const recall = (eyes: Eyes, late: number): Seen => eyes.pages[(eyes.at - Math.min(late, eyes.count - 1) + PAGES) % PAGES];

const clampX = (x: number) => Math.max(RULES.WALL, Math.min(RULES.STAGE_W - RULES.WALL, x));

/** Where he should be `steps` steps after the page was written: a person leads a moving target too. */
export function guessX(p: Seen, steps: number): number {
  const s = ROSTER[p.id];
  if (p.state === 'dash' || p.state === 'backdash') {
    const time = p.state === 'dash' ? s.dash.time : s.dash.backTime;
    return clampX(p.x + p.vx * Math.max(0, Math.min(steps, time - p.t)));
  }
  if (p.state === 'fly') return clampX(p.x + p.vx * Math.min(steps, 14));
  if (p.y > 0 || p.state === 'launched') return clampX(p.x + p.vx * Math.min(steps, airLeft(p)));
  if (p.state === 'walk' || p.state === 'back') return clampX(p.x + p.vx * Math.min(steps, 24));
  // A shove or the step of an attack runs out quickly.
  return clampX(p.x + p.vx * Math.min(steps, 5));
}
/** The same for his height, while he is flying. */
export function guessY(p: Seen, steps: number): number {
  if (p.y <= 0) return 0;
  // On his wings he goes on as he went, and a dash or a move up there hangs in the air.
  if (p.state === 'fly' || p.state === 'dash' || p.state === 'backdash') return Math.max(0, Math.min(RULES.CEILING, p.y + p.vy * Math.min(steps, 14)));
  if (p.state === 'attack' || p.state === 'strain' || p.state === 'chase' || p.state === 'splat' || p.state === 'block' || p.state === 'blockstun') return p.y;
  return Math.max(0, p.y + p.vy * steps - (ROSTER[p.id].gravity * steps * steps) / 2);
}
/** Steps until he lands, counted from the page. */
export function airLeft(p: Seen): number {
  if (p.y <= 0 && p.vy <= 0) return 0;
  const g = ROSTER[p.id].gravity;
  return (p.vy + Math.sqrt(p.vy * p.vy + 2 * g * Math.max(0, p.y))) / g;
}

/** Steps (from the page) until a shot is at `x`, or null when it isn't coming this way. */
export function shotEta(s: SeenShot, x: number): number | null {
  const spec = SHOTS[s.kind];
  const wait = Math.max(0, (spec.delay ?? 0) - s.t);
  if (spec.attached) return Math.sign(x - s.x) === Math.sign(s.vx || x - s.x) ? wait : null;
  const gap = Math.abs(x - s.x) - s.w / 2 - 12;
  if (gap <= 0) return wait;
  if (!s.vx || Math.sign(s.vx) !== Math.sign(x - s.x)) return null;
  return wait + gap / Math.abs(s.vx);
}
