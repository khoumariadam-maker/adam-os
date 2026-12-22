// The bosses. Each flies ahead of him while he keeps swinging: it attacks (always with a warning), then
// drops its guard, and webs wrap it up. Once wrapped, he pulls it down on the beat: three times, three rounds.

import { charge, flair, hurt } from './powers';
import { BODY, SKILLS, VIEW, type Input, type World } from './world';

export type BossKind = 'kraken';
/** In the order of the journey. The story is as long as this list. */
export const BOSSES: BossKind[] = ['kraken'];

/** An arm that shoots out along one height. `t` runs from -warn through the strike. */
export interface Jab {
  y: number;
  t: number;
  hit: boolean;
}
/** Something thrown. A web can catch it. */
export interface Thrown {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  wrapped: number;
  gone: boolean;
}
type Attack = 'jab' | 'jabs' | 'throw';
export interface Boss {
  kind: BossKind;
  /** enter → dodge ⇄ open → bound (pull!) → stun → dodge … → down */
  state: 'enter' | 'dodge' | 'open' | 'bound' | 'stun' | 'down';
  /** Seconds in this state. */
  t: number;
  x: number;
  y: number;
  round: number;
  plan: Attack[];
  /** Seconds until the next attack of the plan. */
  wait: number;
  /** Attack being wound up: seconds left before a throw. */
  windup: number;
  jabs: Jab[];
  thrown: Thrown[];
  wrap: number;
  need: number;
  /** Seconds since a web last hit it. */
  struck: number;
  /** The closing ring: `t` runs up to the beat. Paused while negative. */
  ring: { t: number; pulls: number; missed: number };
}

export const AHEAD = 235;
export const JAB = { out: 0.14, stay: 0.32, back: 0.26, reach: 620 };
export const OPEN_TIME = 5.5;
export const PULLS = 3;
const ROUNDS: Attack[][] = [
  ['jab', 'jab', 'throw'],
  ['throw', 'jab', 'jabs', 'jab'],
  ['jabs', 'throw', 'jab', 'jabs', 'throw'],
];

export const newBoss = (w: World, kind: BossKind): Boss => ({
  kind, state: 'enter', t: 0, x: w.x + 520, y: 120, round: 0, plan: [...ROUNDS[0]], wait: 0.6, windup: 0, jabs: [], thrown: [],
  wrap: 0, need: SKILLS[w.skill].wrap, struck: 9, ring: { t: 0, pulls: 0, missed: 9 },
});

/** How far out an arm is, 0 to 1. */
export const jabOut = (j: Jab) =>
  j.t < 0 ? 0 : j.t < JAB.out ? j.t / JAB.out : j.t < JAB.out + JAB.stay ? 1 : Math.max(0, 1 - (j.t - JAB.out - JAB.stay) / JAB.back);
/** How wrapped up it is, 0 to 1. */
export const wrapped = (b: Boss) => Math.min(1, b.wrap / b.need);
/** Everything it takes to win, for the bar: 1 at the start, 0 when it is beaten. */
export const bossLife = (b: Boss) => {
  const rounds = b.round + (b.state === 'stun' || b.state === 'down' ? 0 : wrapped(b) * 0.55 + (b.state === 'bound' ? (b.ring.pulls / PULLS) * 0.45 : 0));
  return Math.max(0, 1 - rounds / ROUNDS.length);
};
/** Webs stick now. */
export const isOpen = (w: World, b: Boss) => b.state === 'open' || (b.state === 'dodge' && w.over > 0);

function go(b: Boss, state: Boss['state']) {
  b.state = state;
  b.t = 0;
}

const lane = (y: number) => Math.max(95, Math.min(VIEW.h - 60, y));

function attack(w: World, b: Boss, what: Attack) {
  const warn = SKILLS[w.skill].warn;
  if (what === 'throw') b.windup = warn;
  else {
    // Aimed at where he will be, so standing still in the air is never safe but a change of height is.
    const y = lane(w.y + w.vy * 0.12);
    b.jabs.push({ y, t: -warn, hit: false });
    if (what === 'jabs') b.jabs.push({ y: lane(y > 200 ? y - 105 : y + 105), t: -warn - 0.3, hit: false });
  }
  w.events.push('warn');
}

function fling(w: World, b: Boss) {
  const n = b.round + 2;
  for (let i = 0; i < n; i++) {
    // Lobbed to come down around him, spread out in time.
    const time = 0.85 + i * 0.28;
    const tx = w.x + w.vx * time * 0.7 + 30 + i * 26;
    const ty = w.y - 10 + i * 18;
    b.thrown.push({ x: b.x - 40, y: b.y - 10, vx: (tx - b.x + 40) / time, vy: (ty - b.y + 10) / time - 0.5 * 420 * time, spin: i * 2, wrapped: 0, gone: false });
  }
  w.events.push('strike');
}

/** The beat of the quick time event. A press near the end of the ring pulls; anything else slips. */
function pull(w: World, b: Boss, input: Input, dt: number) {
  const { ring, window } = SKILLS[w.skill];
  const r = b.ring;
  r.missed += dt;
  r.t += dt;
  const slip = () => {
    r.t = -0.45;
    r.missed = 0;
    w.events.push('slip');
  };
  if ((input.press || input.shoot) && r.t > 0.12) {
    if (Math.abs(r.t - ring) > window) slip();
    else {
      r.pulls++;
      r.t = -0.4;
      b.struck = 0;
      flair(w, 4, 0.05);
      w.events.push('pull');
      if (r.pulls >= PULLS) {
        b.round++;
        b.wrap = 0;
        b.jabs = [];
        // He lets go and flies on.
        w.vx = 280;
        w.vy = -260;
        w.safe = Math.max(w.safe, 1.2);
        const down = b.round >= ROUNDS.length;
        go(b, down ? 'down' : 'stun');
        w.events.push(down ? 'bossDown' : 'round');
      }
    }
  } else if (r.t > ring + window) slip();
}

/** A web that reached the boss or something it threw. True if the web is used up. */
export function bossCatches(w: World, b: Boss, x: number, y: number): boolean {
  for (const p of b.thrown)
    if (!p.gone && !p.wrapped && Math.hypot(p.x - x, p.y - y) < 24) {
      p.wrapped = 0.001;
      w.style += 2;
      charge(w, 0.04);
      w.events.push('wrap');
      return true;
    }
  if (b.state === 'enter' || b.state === 'down' || b.state === 'bound' || Math.hypot(b.x - x, b.y - y) > 48) return false;
  if (!isOpen(w, b)) {
    w.events.push('block');
    return true;
  }
  b.wrap++;
  b.struck = 0;
  charge(w, 0.02);
  w.events.push('bossWrap');
  if (b.wrap >= b.need) {
    go(b, 'bound');
    b.ring = { t: -0.7, pulls: 0, missed: 9 };
    b.jabs = [];
    b.thrown = b.thrown.filter((p) => p.wrapped);
    w.rope = null;
    w.events.push('bound');
  }
  return true;
}

export function stepBoss(w: World, b: Boss, input: Input, dt: number) {
  b.t += dt;
  b.struck += dt;
  // It keeps ahead of him, bobbing.
  if (b.state !== 'down') {
    const ty = b.state === 'bound' ? 150 : 128 + Math.sin(w.time * 1.3) * 34;
    const tx = w.x + AHEAD + (b.state === 'bound' ? -34 * b.ring.pulls : 0);
    b.x += (tx - b.x) * Math.min(1, dt * (b.state === 'enter' ? 3.2 : 9));
    b.y += (ty - b.y) * Math.min(1, dt * 4);
  } else {
    b.x += w.vx * 0.72 * dt;
    b.y += (170 - b.y) * Math.min(1, dt * 1.5);
  }

  if (b.state === 'enter' && b.t > 1.7) go(b, 'dodge');
  else if (b.state === 'dodge') {
    if (b.windup > 0) {
      b.windup -= dt;
      if (b.windup <= 0) fling(w, b);
    } else if (!b.jabs.length) {
      b.wait -= dt;
      if (b.wait <= 0) {
        const next = b.plan.shift();
        if (next) {
          attack(w, b, next);
          b.wait = SKILLS[w.skill].rest;
        } else {
          go(b, 'open');
          w.events.push('open');
        }
      }
    }
  } else if (b.state === 'open' && b.t > OPEN_TIME) {
    // Not wrapped in time: it shakes itself awake, but keeps the webs it already has.
    b.plan = ROUNDS[b.round].slice(-2);
    b.wait = 0.5;
    go(b, 'dodge');
  } else if (b.state === 'bound') pull(w, b, input, dt);
  else if (b.state === 'stun' && b.t > 1.5) {
    b.plan = [...ROUNDS[b.round]];
    b.wait = 0.5;
    go(b, 'dodge');
  }

  for (const j of b.jabs) {
    const before = j.t;
    j.t += dt;
    if (before < 0 && j.t >= 0) w.events.push('strike');
    const out = jabOut(j);
    if (!j.hit && out > 0.45 && Math.abs(j.y - w.y) < BODY + 8) j.hit = hurt(w, 'boss');
  }
  b.jabs = b.jabs.filter((j) => j.t < JAB.out + JAB.stay + JAB.back);

  for (const p of b.thrown) {
    p.vy += (p.wrapped ? 700 : 420) * dt;
    p.x += (p.wrapped ? p.vx * 0.3 : p.vx) * dt;
    p.y += p.vy * dt;
    p.spin += dt * 9;
    if (p.wrapped) p.wrapped += dt;
    else if (Math.hypot(p.x - w.x, p.y - w.y) < BODY + 9) {
      hurt(w, 'boss');
      p.gone = true;
    }
    if (p.y > VIEW.h + 30) p.gone = true;
  }
  b.thrown = b.thrown.filter((p) => !p.gone);
}
