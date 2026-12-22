// What the bosses do to him. Every attack is announced, and every one has a way out: another height, or a
// web to clear the path. What flies at him keeps its speed relative to him, so a warning is always as long.

import type { Boss } from './bosses';
import { hurt } from './powers';
import { BODY, FLOOR, SKILLS, VIEW, type World } from './world';

export type Attack =
  | 'jab' | 'jabs' // along one height, or two
  | 'throw' // lobbed at him
  | 'dive' // the boss itself, along one height
  | 'rain' // a stream of drops from above
  | 'gust' // wind against him, and something in it
  | 'wall' // a row from top to bottom with a gap
  | 'bolts' // several heights at once, one of them safe
  | 'sparks' // bouncing off the floor and the ceiling
  | 'swarm'; // small ones that weave

/** A strike along one height. `t` runs from -warn through the strike. */
export interface Jab {
  y: number;
  t: number;
  hit: boolean;
  /** Seconds at full reach. */
  stay: number;
}
export type ThrownKind = 'plug' | 'solder' | 'ice' | 'spark' | 'bug';
/** Something in the air. A web can catch it. */
export interface Thrown {
  kind: ThrownKind;
  x: number;
  y: number;
  /** With `rides`, relative to him. */
  vx: number;
  vy: number;
  g: number;
  rides: boolean;
  /** Up and down around its path, in pixels. */
  weave: number;
  age: number;
  spin: number;
  /** Webs it still takes. Ice cracks first. */
  hp: number;
  wrapped: number;
  gone: boolean;
}

export const JAB = { out: 0.14, back: 0.26 };
export const DIVE = { time: 0.62, back: 0.45, from: 275, to: -480 };
const ROOF = 62;

/** How far out a strike is, 0 to 1. */
export const jabOut = (j: Jab) =>
  j.t < 0 ? 0 : j.t < JAB.out ? j.t / JAB.out : j.t < JAB.out + j.stay ? 1 : Math.max(0, 1 - (j.t - JAB.out - j.stay) / JAB.back);

const lane = (y: number) => Math.max(95, Math.min(VIEW.h - 60, y));
/** Aimed at where he will be, so standing still in the air is never safe but a change of height is. */
const ahead = (w: World, seconds: number) => lane(w.y + w.vy * seconds);
/** A height he can reach from here. */
const wayOut = (w: World) => lane(w.y + (w.y > 190 ? -1 : 1) * (30 + w.rnd() * 60));

/** Seconds between the sign and the strike. */
export const warning = (w: World, b: Boss) => Math.max(0.6, SKILLS[w.skill].warn * (b.kind === 'bug' ? 0.88 : 1));

/** Announces an attack. */
export function announce(w: World, b: Boss, what: Attack) {
  const warn = warning(w, b);
  const jab = (y: number, late = 0, stay = 0.32) => b.jabs.push({ y, t: -warn - late, hit: false, stay });
  if (what === 'jab' || what === 'jabs') {
    const y = ahead(w, 0.12);
    jab(y);
    if (what === 'jabs') jab(lane(y > 200 ? y - 105 : y + 105), 0.3);
  } else if (what === 'bolts') {
    const safe = wayOut(w);
    for (let y = 72; y < VIEW.h - 30; y += 52) if (Math.abs(y - safe) > 60) jab(y, 0.12, 0.16);
  } else if (what === 'dive') b.dive = { y: ahead(w, 0.12), t: -warn, hit: false };
  else {
    b.next = what;
    b.windup = warn;
    if (what === 'gust') b.wind = warn * 0.4 + 1.9;
  }
  w.events.push(what === 'gust' ? 'gust' : 'warn');
}

const SALVO: Partial<Record<Attack, { n: (b: Boss) => number; every: number }>> = {
  throw: { n: (b) => b.round + 2, every: 0 },
  rain: { n: (b) => b.round + 3, every: 0.5 },
  gust: { n: (b) => b.round + 4, every: 0.4 },
  wall: { n: () => 6, every: 0 },
  sparks: { n: (b) => b.round + 2, every: 0.7 },
  swarm: { n: (b) => b.round * 2 + 3, every: 0.36 },
};
const AMMO = { kraken: 'plug', wasp: 'solder', turbine: 'ice', surge: 'spark', bug: 'bug' } as const;

/** The wind-up is over: it lets go. */
export function release(w: World, b: Boss) {
  const s = b.next && SALVO[b.next];
  if (!b.next || !s) return;
  b.salvo = { what: b.next, n: s.n(b), done: 0, t: 0, every: s.every, gap: wayOut(w) };
  b.next = null;
  w.events.push('strike');
}

function launch(w: World, b: Boss) {
  const s = b.salvo!;
  const i = s.done;
  const kind: ThrownKind = s.what === 'sparks' ? 'spark' : AMMO[b.kind];
  const put = (o: Partial<Thrown>) => b.thrown.push({ kind, x: b.x - 34, y: b.y, vx: -200, vy: 0, g: 0, rides: true, weave: 0, age: 0, spin: i * 2, hp: kind === 'ice' ? 2 : 1, wrapped: 0, gone: false, ...o });
  switch (s.what) {
    case 'throw': {
      // Lobbed to come down around him, spread out in time.
      const time = 0.85 + i * 0.28;
      const tx = w.x + w.vx * time * 0.7 + 30 + i * 26;
      const ty = w.y - 10 + i * 18;
      put({ x: b.x - 40, y: b.y - 10, vx: (tx - b.x + 40) / time, vy: (ty - b.y + 10) / time - 0.5 * 420 * time, g: 420, rides: false });
      break;
    }
    case 'rain':
      put({ x: b.x - 6, y: b.y + 34, vx: -150 - w.rnd() * 50, vy: w.rnd() * 110, g: 260 });
      break;
    case 'gust':
      put({ y: ahead(w, 0.25), vx: -265 });
      break;
    case 'wall': {
      const y = 66 + i * 47;
      if (Math.abs(y - s.gap) > 52) put({ y, vx: -215 });
      break;
    }
    case 'sparks': {
      const up = i % 2;
      put({ vx: -210, vy: -200 + w.rnd() * 400, g: up ? -900 : 900 });
      break;
    }
    case 'swarm':
      put({ y: i % 2 ? ahead(w, 0.3) : 110 + ((i * 97 + 40) % 170), vx: -205, weave: 26 + w.rnd() * 14 });
      break;
  }
}

export function stepSalvo(w: World, b: Boss, dt: number) {
  const s = b.salvo;
  if (!s) return;
  s.t -= dt;
  while (s.t <= 0 && s.done < s.n) {
    launch(w, b);
    s.done++;
    s.t += s.every;
  }
  if (s.done >= s.n) b.salvo = null;
}

export function stepJabs(w: World, b: Boss, dt: number) {
  for (const j of b.jabs) {
    const before = j.t;
    j.t += dt;
    if (before < 0 && j.t >= 0) w.events.push('strike');
    if (!j.hit && jabOut(j) > 0.45 && Math.abs(j.y - w.y) < BODY + 8) j.hit = hurt(w, 'boss');
  }
  b.jabs = b.jabs.filter((j) => j.t < JAB.out + j.stay + JAB.back);
}

/** Where a dive has it now, from him; null while it only threatens. */
export const diveX = (t: number) => (t < 0 ? null : DIVE.from + (DIVE.to - DIVE.from) * Math.min(1, t / DIVE.time) ** 1.35);

export function stepDive(w: World, b: Boss, dt: number) {
  const d = b.dive;
  if (!d) return;
  if (d.t < 0 && d.t + dt >= 0) w.events.push('strike');
  d.t += dt;
  const x = diveX(d.t);
  if (x !== null && !d.hit && Math.abs(x) < 38 && Math.abs(b.y - w.y) < BODY + 20) d.hit = hurt(w, 'boss');
  if (d.t > DIVE.time) {
    // Out on the left, and back in from the right.
    b.dive = null;
    b.x = w.x + 560;
    b.away = DIVE.back;
  }
}

export function stepThrown(w: World, b: Boss, dt: number) {
  for (const p of b.thrown) {
    p.age += dt;
    p.spin += dt * 9;
    if (p.wrapped) {
      p.wrapped += dt;
      p.vy += 700 * dt;
      p.x += p.vx * 0.3 * dt;
      p.y += p.vy * dt;
    } else {
      p.vy += p.g * dt;
      p.x += (p.rides ? w.vx + p.vx : p.vx) * dt;
      p.y += p.vy * dt + p.weave * 4.4 * Math.cos(p.age * 4.4) * dt;
      if (p.kind === 'spark') {
        if (p.g > 0 && p.y > FLOOR - 8 && p.vy > 0) p.vy = -500;
        if (p.g < 0 && p.y < ROOF && p.vy < 0) p.vy = 500;
      }
      if (Math.hypot(p.x - w.x, p.y - w.y) < BODY + 9) {
        hurt(w, 'boss');
        p.gone = true;
      }
    }
    if (p.y > VIEW.h + 30 || p.x < w.x - 420) p.gone = true;
  }
  b.thrown = b.thrown.filter((p) => !p.gone);
}
