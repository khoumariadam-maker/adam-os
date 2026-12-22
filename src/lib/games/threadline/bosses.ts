// The bosses. Each flies ahead of him while he keeps swinging: it attacks (always with a warning), then
// drops its guard, and webs wrap it up. Once wrapped, he pulls it down on the beat: three times, three rounds.

import { announce, diveX, release, stepDive, stepJabs, stepSalvo, stepThrown, type Attack, type Jab, type Thrown } from './attacks';
import { charge, flair } from './powers';
import { SKILLS, type Input, type World } from './world';

export type BossKind = 'kraken' | 'wasp' | 'turbine' | 'surge' | 'bug';
/** In the order of the journey. The story is as long as this list. */
export const BOSSES: BossKind[] = ['kraken', 'wasp', 'turbine', 'surge', 'bug'];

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
  /** Attack being wound up, and seconds left before it lets go. */
  next: Attack | null;
  windup: number;
  salvo: null | { what: Attack; n: number; done: number; t: number; every: number; gap: number };
  jabs: Jab[];
  thrown: Thrown[];
  dive: null | { y: number; t: number; hit: boolean };
  /** Seconds it is still on its way back after a dive. */
  away: number;
  /** Seconds of wind left. */
  wind: number;
  wrap: number;
  need: number;
  /** Seconds since a web last hit it. */
  struck: number;
  /** The closing ring: `t` runs up to the beat. Paused while negative. */
  ring: { t: number; pulls: number; missed: number };
}

export const AHEAD = 235;
export const OPEN_TIME = 5.5;
export const ROUNDS = 3;

interface Rules {
  /** What it does in each round before it drops its guard. */
  rounds: [Attack[], Attack[], Attack[]];
  pulls: [number, number, number];
  /** The beat: smaller is faster. */
  tempo: number;
  /** How many webs it takes, next to the first boss. */
  tough: number;
}
const RULES: Record<BossKind, Rules> = {
  kraken: { rounds: [['jab', 'jab', 'throw'], ['throw', 'jab', 'jabs', 'jab'], ['jabs', 'throw', 'jab', 'jabs', 'throw']], pulls: [3, 3, 3], tempo: 1, tough: 1 },
  wasp: { rounds: [['throw', 'dive'], ['rain', 'dive', 'dive'], ['dive', 'rain', 'dive', 'throw', 'dive']], pulls: [3, 3, 3], tempo: 1, tough: 1 },
  turbine: { rounds: [['gust', 'wall'], ['wall', 'gust', 'wall'], ['gust', 'wall', 'wall', 'gust']], pulls: [3, 3, 3], tempo: 1.05, tough: 1.15 },
  surge: { rounds: [['bolts', 'sparks'], ['sparks', 'bolts', 'bolts'], ['bolts', 'sparks', 'bolts', 'bolts']], pulls: [3, 3, 4], tempo: 0.92, tough: 1 },
  bug: { rounds: [['swarm', 'dive', 'jab'], ['bolts', 'swarm', 'dive', 'jabs'], ['dive', 'swarm', 'bolts', 'gust', 'dive']], pulls: [3, 3, 5], tempo: 0.95, tough: 1.3 },
};

export const newBoss = (w: World, kind: BossKind): Boss => ({
  kind, state: 'enter', t: 0, x: w.x + 520, y: 120, round: 0, plan: [...RULES[kind].rounds[0]], wait: 0.6, next: null, windup: 0, salvo: null, jabs: [], thrown: [],
  dive: null, away: 0, wind: 0, wrap: 0, need: Math.round(SKILLS[w.skill].wrap * RULES[kind].tough), struck: 9, ring: { t: 0, pulls: 0, missed: 9 },
});

export const pullsNeeded = (b: Boss) => RULES[b.kind].pulls[Math.min(ROUNDS - 1, b.round)];
/** Seconds the ring takes to close. In a long finish it gets faster with every pull. */
export const beatTime = (w: World, b: Boss) => SKILLS[w.skill].ring * RULES[b.kind].tempo * (1 - 0.06 * Math.max(0, pullsNeeded(b) - 3) * Math.min(1, b.ring.pulls));
/** Seconds it takes to go down. The last one is carried off, and that is worth watching. */
export const downTime = (b: Boss) => (b.kind === 'bug' ? 5 : 2.6);
/** How wrapped up it is, 0 to 1. */
export const wrapped = (b: Boss) => Math.min(1, b.wrap / b.need);
/** Everything it takes to win, for the bar: 1 at the start, 0 when it is beaten. */
export const bossLife = (b: Boss) => {
  const rounds = b.round + (b.state === 'stun' || b.state === 'down' ? 0 : wrapped(b) * 0.55 + (b.state === 'bound' ? (b.ring.pulls / pullsNeeded(b)) * 0.45 : 0));
  return Math.max(0, 1 - rounds / ROUNDS);
};
/** Webs stick now. */
export const isOpen = (w: World, b: Boss) => b.state === 'open' || (b.state === 'dodge' && w.over > 0);

function go(b: Boss, state: Boss['state']) {
  b.state = state;
  b.t = 0;
}

/** Drops whatever it was doing. */
function calm(b: Boss) {
  b.jabs = [];
  b.salvo = b.dive = b.next = null;
  b.windup = b.wind = b.away = 0;
}

/** The beat of the quick time event. A press near the end of the ring pulls; anything else slips. */
function pull(w: World, b: Boss, input: Input, dt: number) {
  const { window } = SKILLS[w.skill];
  const ring = beatTime(w, b);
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
      if (r.pulls >= pullsNeeded(b)) {
        b.round++;
        b.wrap = 0;
        calm(b);
        // He lets go and flies on.
        w.vx = 280;
        w.vy = -260;
        w.safe = Math.max(w.safe, 1.2);
        const down = b.round >= ROUNDS;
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
      if (--p.hp > 0) {
        w.events.push('block');
        return true;
      }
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
    calm(b);
    b.thrown = b.thrown.filter((p) => p.wrapped);
    w.rope = null;
    w.events.push('bound');
  }
  return true;
}

/** Where each one likes to be, from him, and how it moves about there. */
function home(w: World, b: Boss): [number, number] {
  const t = w.time;
  if (b.state === 'bound') return [AHEAD - (100 / pullsNeeded(b)) * b.ring.pulls, 150];
  // Up high while it rains.
  if (b.next === 'rain' || b.salvo?.what === 'rain') return [165, 62];
  const slow = b.state === 'open' ? 0.4 : 1;
  switch (b.kind) {
    case 'wasp': return [AHEAD + Math.sin(t * 1.7) * 18 * slow, 126 + Math.sin(t * 2.6) * 34 * slow];
    case 'turbine': return [AHEAD, 146 + Math.sin(t * 0.9) * 22];
    // Jumps from place to place.
    case 'surge': return [AHEAD + (Math.floor(t / 0.9) % 2 ? 12 : -10) * slow, 146 + [-46, 20, -14, 44][Math.floor(t / 0.9) % 4] * slow];
    case 'bug': return [AHEAD + Math.sin(t * 0.8) * 10, 142 + Math.sin(t * 1.5) * 26 * slow];
    default: return [AHEAD, 128 + Math.sin(t * 1.3) * 34];
  }
}

function fly(w: World, b: Boss, dt: number) {
  if (b.state === 'down') {
    if (b.kind === 'bug') {
      // Wrapped up for good, it is dragged along behind him on a thread.
      const k = Math.min(1, dt * (b.t < 1.4 ? 1.2 : 4.5));
      b.x += w.vx * dt + (w.x - (b.t < 1.4 ? -150 : 84) - b.x) * k;
      b.y += ((b.t < 1.4 ? 150 : Math.min(250, w.y + 46)) - b.y) * k;
    } else {
      b.x += w.vx * 0.72 * dt;
      b.y += (170 - b.y) * Math.min(1, dt * 1.5);
    }
    return;
  }
  const at = b.dive && diveX(b.dive.t);
  if (b.dive && typeof at === 'number') {
    b.x = w.x + at;
    b.y += (b.dive.y - b.y) * Math.min(1, dt * 14);
    return;
  }
  let [dx, ty] = home(w, b);
  // Draws back before it charges.
  if (b.dive) [dx, ty] = [AHEAD + 40, b.dive.y];
  b.away = Math.max(0, b.away - dt);
  b.x += (w.x + dx - b.x) * Math.min(1, dt * (b.state === 'enter' ? 3.2 : b.away ? 4.5 : 9));
  b.y += (ty - b.y) * Math.min(1, dt * (b.kind === 'surge' ? 9 : b.dive ? 7 : 4));
}

export function stepBoss(w: World, b: Boss, input: Input, dt: number) {
  b.t += dt;
  b.struck += dt;
  fly(w, b, dt);

  if (b.state === 'enter' && b.t > 1.7) go(b, 'dodge');
  else if (b.state === 'dodge') {
    if (b.windup > 0) {
      b.windup -= dt;
      if (b.windup <= 0) release(w, b);
    } else if (!b.jabs.length && !b.salvo && !b.dive && !b.away) {
      b.wait -= dt;
      if (b.wait <= 0) {
        const next = b.plan.shift();
        if (next) {
          announce(w, b, next);
          b.wait = SKILLS[w.skill].rest;
        } else if (!b.thrown.some((p) => p.rides && !p.wrapped && p.x > w.x)) {
          go(b, 'open');
          w.events.push('open');
        }
      }
    }
  } else if (b.state === 'open' && b.t > OPEN_TIME) {
    // Not wrapped in time: it shakes itself awake, but keeps the webs it already has.
    b.plan = RULES[b.kind].rounds[b.round].slice(-2);
    b.wait = 0.5;
    go(b, 'dodge');
  } else if (b.state === 'bound') pull(w, b, input, dt);
  else if (b.state === 'stun' && b.t > 1.5) {
    b.plan = [...RULES[b.kind].rounds[b.round]];
    b.wait = 0.5;
    go(b, 'dodge');
  }

  if (b.wind > 0) {
    b.wind -= dt;
    if (w.vx > 130 && !w.over) w.vx -= 230 * dt;
  }
  stepSalvo(w, b, dt);
  stepDive(w, b, dt);
  stepJabs(w, b, dt);
  stepThrown(w, b, dt);
}
