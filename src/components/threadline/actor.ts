// The spider in the game: which strip and which frame to show, from how he is really moving.
// The strips come from scripts/mascot/flight.py and are only fetched by this game.

import { EMOTE_TIME, metres, STEP, VIEW, type GameEvent, type World } from '@/lib/games/threadline';

export type Trick = 'trick-flip' | 'trick-twist' | 'trick-dive' | 'trick-spin';
type Emote = 'air-wave' | 'air-laugh' | 'air-flex' | 'air-victory';
type Move = 'rope' | 'air' | 'fall' | 'splat' | 'rope-shoot' | 'rope-emote' | 'pull' | 'air-shoot' | 'hurt' | 'bounce' | Trick | Emote;
/** `gold-…` strips hold only his overclocked hair: they go on top of the plain ones. */
export type FlightAnim = Move | `gold-${Exclude<Move, 'fall' | 'splat'>}`;

interface Strip {
  frames: number;
  fps: number;
  w: number;
  h: number;
}
// Mirrors public/mascot/v3/anims.json.
export const STRIPS: Record<Move, Strip> = {
  rope: { frames: 69, fps: 8, w: 128, h: 112 },
  air: { frames: 8, fps: 14, w: 96, h: 96 },
  fall: { frames: 6, fps: 14, w: 96, h: 96 },
  splat: { frames: 12, fps: 14, w: 96, h: 96 },
  'trick-flip': { frames: 12, fps: 22, w: 96, h: 96 },
  'trick-twist': { frames: 12, fps: 20, w: 96, h: 96 },
  'trick-dive': { frames: 12, fps: 16, w: 96, h: 96 },
  'trick-spin': { frames: 12, fps: 20, w: 96, h: 96 },
  'rope-shoot': { frames: 48, fps: 20, w: 128, h: 112 },
  'rope-emote': { frames: 72, fps: 9, w: 128, h: 112 },
  pull: { frames: 12, fps: 14, w: 128, h: 112 },
  'air-shoot': { frames: 6, fps: 20, w: 96, h: 96 },
  hurt: { frames: 10, fps: 14, w: 96, h: 96 },
  bounce: { frames: 11, fps: 16, w: 96, h: 96 },
  'air-wave': { frames: 15, fps: 14, w: 96, h: 96 },
  'air-laugh': { frames: 15, fps: 14, w: 96, h: 96 },
  'air-flex': { frames: 15, fps: 14, w: 96, h: 96 },
  'air-victory': { frames: 15, fps: 14, w: 96, h: 96 },
};
const MOVES = Object.keys(STRIPS) as Move[];
/** What the game needs to start, and what can follow. */
export const FIRST_ANIMS: FlightAnim[] = MOVES;
export const GOLD_ANIMS = MOVES.filter((m) => m !== 'fall' && m !== 'splat').map((m) => `gold-${m}` as FlightAnim);
export const EMOTES: Emote[] = ['air-wave', 'air-laugh', 'air-flex', 'air-victory'];

/** The gripping hand in a rope frame, and his middle in the others (art pixels). */
export const GRIP = { x: 81, y: 56 };
export const MIDDLE = { x: 48, y: 50 };

export interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** How much gravity it feels. */
  g: number;
  life: number;
  fade: number;
  size: number;
  colour: string;
}

/** Everything that is only for show: it follows the world and never changes it. */
export interface Show {
  puffs: Puff[];
  /** Where he has just been, for the ribbon behind him. */
  trail: Array<{ x: number; y: number }>;
  ropeAge: number;
  /** The thread he is holding, kept so that letting go knows where it was. */
  held: null | { x: number; y: number };
  /** The thread he let go of, springing back. */
  loose: null | { x: number; y: number; tx: number; ty: number; age: number };
  trick: Trick | null;
  trickAge: number;
  hurtAge: number;
  bounceAge: number;
  pullAge: number;
  /** Rings that grow and fade where something good happened. */
  waves: Array<{ x: number; y: number; age: number; size: number; colour: string; /** Stays around him. */ his?: boolean }>;
  /** Towers falling apart: world x, y of the top, width. */
  rubble: Array<{ x: number; y: number; vx: number; vy: number; size: number; colour: string; life: number }>;
  /** The safety web that catches a fall. */
  net: null | { x: number; age: number };
  /** Seconds the picture stands still after a big hit. */
  freeze: number;
  /** From the point that swings to the middle of his picture, in art pixels. Eases, so he never jumps. */
  off: { x: number; y: number };
  /** His speed, smoothed: what the fire streams away from. */
  wind: { x: number; y: number };
  /** Seconds since he overclocked. */
  boot: number;
  /** The boss bar, sliding to its real value. */
  bossLife: number;
  tricks: number;
  deadAge: number;
  shake: number;
  /** Seconds left of the "that was close" sign. */
  close: number;
  passedBest: boolean;
}

export const newShow = (): Show => ({ puffs: [], trail: [], ropeAge: 9, held: null, loose: null, trick: null, trickAge: 0, hurtAge: 9, bounceAge: 9, pullAge: 9, waves: [], rubble: [], net: null, freeze: 0, off: { x: 0, y: 0 }, wind: { x: 0, y: 0 }, boot: 9, bossLife: 1, tricks: 0, deadAge: 0, shake: 0, close: 0, passedBest: false });

const GOLDS = ['#ffe55c', '#fff7c4', '#c9a227'];
const BLUES = ['#a3aaff', '#ffffff', '#4d58ff'];
const DUSTS = ['#c3c6ed', '#8f97ff', '#5a63d8'];
const PARTY = ['#ffe55c', '#72ffb4', '#ff3a66', '#ffffff', '#4d58ff'];

function burst(s: Show, x: number, y: number, n: number, colours: string[], speed: number, o: Partial<Puff> = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3;
    const v = speed * (0.6 + 0.4 * ((i * 7) % 5) / 4);
    s.puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, life: 1, fade: 2.4, size: 1 + (i % 2), colour: colours[i % colours.length], ...o });
  }
}

/** Which trick suits this release: long and flat, or high. They take turns so no two in a row match. */
const pickTrick = (w: World, n: number): Trick => (Math.abs(w.vx) > Math.abs(w.vy) * 1.25 ? (n % 2 ? 'trick-twist' : 'trick-dive') : n % 2 ? 'trick-spin' : 'trick-flip');

/** The big and small answers to what just happened. */
function react(s: Show, w: World, e: GameEvent, calm: boolean) {
  const wave = (size: number, colour: string, x = w.x, y = w.y, his = false) => s.waves.push({ x, y, age: 0, size, colour, his });
  const jolt = (shake: number, freeze = 0) => {
    if (calm) return;
    s.shake = Math.max(s.shake, shake);
    s.freeze = Math.max(s.freeze, freeze);
  };
  const sparks = (n: number, colours: string[], speed: number, o: Partial<Puff> = {}, x = w.x, y = w.y) => !calm && burst(s, x, y, n, colours, speed, o);
  const hit = w.shots.find((v) => v.spent > 0) ?? w;
  const b = w.boss;
  switch (e) {
    case 'perfect':
      wave(34, '#ffe55c');
      sparks(10, GOLDS, 150, { fade: 2 });
      break;
    case 'close':
      s.close = 0.6;
      sparks(8, ['#ffffff', '#ffe55c'], 120, { g: 260, fade: 2 }, w.x, w.y + 24);
      break;
    case 'bounce':
      s.bounceAge = 0;
      s.trick = null;
      wave(30, '#ffffff', w.x, w.y + 16);
      sparks(12, DUSTS, 150, { g: 300, fade: 2 }, w.x, w.y + 16);
      break;
    case 'ring':
      wave(40, '#8fd8ff');
      sparks(14, ['#8fd8ff', '#ffffff', '#ffe55c'], 190, { fade: 2 });
      break;
    case 'gift':
      wave(34, '#ffffff');
      sparks(12, PARTY, 160, { fade: 1.8 });
      break;
    case 'wrap':
    case 'bossWrap':
      sparks(8, ['#ffffff', '#c3c6ed', '#e4e6ff'], 130, { fade: 2.6 }, hit.x, hit.y);
      break;
    case 'block':
      sparks(6, ['#ffe55c', '#ffffff'], 170, { g: 400, fade: 3 }, hit.x, hit.y);
      break;
    case 'hurt':
      s.hurtAge = 0;
      s.trick = null;
      jolt(0.28, 0.09);
      sparks(14, ['#ff3a66', '#ffffff', '#ff8fb1'], 200, { g: 300, fade: 1.8 });
      break;
    case 'shield':
      jolt(0.15, 0.05);
      wave(44, '#8fd8ff');
      sparks(16, ['#8fd8ff', '#ffffff'], 210, { fade: 1.8 });
      break;
    case 'save':
      s.net = { x: w.x, age: 0 };
      s.bounceAge = 0;
      s.hurtAge = 9;
      break;
    case 'smash': {
      jolt(0.12, 0.03);
      const tower = w.spikes.find((t) => t.broken && w.x > t.x - 30 && w.x < t.x + t.w + 30);
      if (calm) break;
      // It breaks into square pixels that fly on with him.
      for (let i = 0; i < 30; i++) {
        const u = ((i * 7) % 30) / 30;
        s.rubble.push({ x: tower ? tower.x + tower.w * u : w.x + (u - 0.5) * 30, y: tower ? tower.top + ((i * 13) % 30) * 6 : w.y, vx: 60 + w.vx * (0.3 + u * 0.7), vy: -260 + ((i * 11) % 30) * 12, size: 2 + (i % 4), colour: ['#ffe55c', '#4d58ff', '#c3c6ed', '#212cf4', '#ffffff'][i % 5], life: 1 });
      }
      break;
    }
    case 'overclock':
      s.boot = 0;
      s.trick = 'trick-spin';
      s.trickAge = 0;
      jolt(0.28, 0.16);
      wave(80, '#fff6b8', w.x, w.y, true);
      wave(56, '#ffe55c', w.x, w.y, true);
      sparks(26, GOLDS, 260, { fade: 1.4, size: 2 });
      break;
    case 'cooldown':
      sparks(12, DUSTS, 70, { g: -120, fade: 1.6 });
      break;
    case 'pull':
      s.pullAge = 0;
      jolt(0.22, 0.07);
      if (b) sparks(16, ['#ffffff', '#ffe55c', '#ff3a66'], 220, { fade: 1.8 }, b.x, b.y);
      break;
    case 'round':
    case 'bossDown':
      s.pullAge = 0;
      s.trick = 'trick-flip';
      s.trickAge = 0;
      jolt(0.28, 0.14);
      if (b) {
        wave(90, '#ffffff', b.x, b.y);
        sparks(e === 'round' ? 20 : 36, PARTY, 300, { g: 200, fade: 1.1, size: 2 }, b.x, b.y);
      }
      break;
    case 'boss':
    case 'strike':
      jolt(e === 'boss' ? 0.28 : 0.1);
      break;
  }
}

/** One step of the show, after the world's own step. */
export function follow(s: Show, w: World, best: number, calm: boolean) {
  const at = { x: w.x, y: w.y };
  s.ropeAge += STEP;
  s.trickAge += STEP;
  s.hurtAge += STEP;
  s.bounceAge += STEP;
  s.pullAge += STEP;
  s.boot += STEP;
  s.waves = s.waves.filter((v) => (v.age += STEP) < 0.45);
  if (s.net && (s.net.age += STEP) > 0.7) s.net = null;
  s.close = Math.max(0, s.close - STEP);
  if (s.loose && (s.loose.age += STEP) > 0.3) s.loose = null;
  if (w.dead) s.deadAge += STEP;

  for (const e of w.events) {
    if (e === 'attach' && w.rope) {
      s.ropeAge = 0;
      s.trick = null;
      s.loose = null;
      if (!calm) burst(s, w.rope.x, w.rope.y + 2, 6, BLUES, 60, { g: 200, fade: 3 });
    } else if (e === 'release') {
      if (s.held) s.loose = { ...s.held, tx: w.x, ty: w.y - 18, age: 0 };
      if (w.vy < -60) {
        s.trick = pickTrick(w, s.tricks++);
        s.trickAge = 0;
      }
    } else if (e === 'bit') {
      if (!calm) burst(s, w.x, w.y, 8, GOLDS, 110);
    } else if (e !== 'dead') react(s, w, e, calm); else {
      s.shake = calm ? 0 : 0.28;
      if (w.dead === 'fall') {
        for (let i = 0; i < (calm ? 0 : 14); i++) s.puffs.push({ x: w.x + (i - 7) * 7, y: VIEW.h - 6, vx: (i - 7) * 9, vy: -60 - ((i * 5) % 7) * 16, g: 220, life: 1, fade: 1.3, size: 2 + (i % 2), colour: DUSTS[i % 3] });
      } else if (!calm) burst(s, w.x + 14, w.y, 14, ['#ffffff', '#ffe55c', '#ff3a66'], 190, { g: 300, fade: 1.6 });
    }
  }
  s.shake = Math.max(0, s.shake - STEP);
  const angle = (ropeAngle(w) * Math.PI) / 180;
  const to = w.rope ? { x: hangs(angle).x - Math.sin(angle) * 15 + 7 * Math.cos(angle), y: hangs(angle).y - Math.cos(angle) * 15 } : { x: 0, y: 0 };
  const k = calm ? 1 : Math.min(1, STEP * 16);
  s.off.x += (to.x - s.off.x) * k;
  s.off.y += (to.y - s.off.y) * k;
  s.wind.x += (w.vx - s.wind.x) * STEP * 9;
  s.wind.y += (w.vy - s.wind.y) * STEP * 9;
  s.held = w.rope ? { x: w.rope.x, y: w.rope.y } : null;

  if (!w.dead) {
    if (!calm && Math.round(w.time / STEP) % 3 === 0) {
      s.trail.push(at);
      if (s.trail.length > 14) s.trail.shift();
    }
    if (w.mode === 'endless' && !s.passedBest && best > 5 && metres(w) > best) {
      s.passedBest = true;
      if (!calm) burst(s, w.x, w.y - 10, 32, PARTY, 230, { g: 260, fade: 0.9, size: 2 });
    }
  } else if (s.trail.length) s.trail.shift();

  s.rubble = s.rubble.filter((p) => {
    p.vy += 700 * STEP;
    p.x += p.vx * STEP;
    p.y += p.vy * STEP;
    p.life -= STEP * 0.9;
    return p.life > 0 && p.y < VIEW.h + 20;
  });
  s.puffs = s.puffs.filter((p) => {
    p.vy += p.g * STEP;
    p.x += p.vx * STEP;
    p.y += p.vy * STEP;
    p.life -= STEP * p.fade;
    return p.life > 0;
  });
}

/** How long the ending plays before the result appears, in seconds. */
export const endingTime = (w: World) => (w.dead === 'fall' ? 0.45 : 0.85);

/** The thread's angle from straight down, in degrees: positive when he is ahead of where it holds. */
export const ropeAngle = (w: World) => (w.rope ? (Math.atan2(w.x - w.rope.x, w.y - w.rope.y) * 180) / Math.PI : 0);

/** From the hand that holds the thread to the middle of his picture, for a thread at this angle. */
export const hangs = (a: number) => ({ x: -19 * Math.cos(a) + 2 * Math.sin(a), y: 19 * Math.sin(a) + 3 * Math.cos(a) });

/** Legs trail on the way down, stretch through the bottom and kick forward on the way up. */
export const ropeFrame = (angle: number, forward: boolean) => {
  const step = Math.max(0, Math.min(22, Math.round((-angle + 88) / 8)));
  const legs = !forward ? 0 : angle < -14 ? 0 : angle < 18 ? 1 : 2;
  return step * 3 + legs;
};

export function pose(w: World, s: Show, calm: boolean): { anim: Move; frame: number } {
  const at = (anim: Move, age: number, loop: boolean) => {
    const { frames, fps } = STRIPS[anim];
    const f = Math.floor(age * fps);
    return { anim, frame: loop ? f % frames : Math.min(frames - 1, f) };
  };
  if (w.dead === 'crash') return calm ? { anim: 'splat', frame: 6 } : at('splat', s.deadAge, false);
  if (w.dead) return calm ? { anim: 'hurt', frame: 5 } : at('hurt', s.deadAge * 0.8, false);
  if (w.boss?.state === 'bound') {
    const since = s.pullAge * 14;
    if (since < 8) return { anim: 'pull', frame: calm ? 6 : 4 + Math.floor(since) };
    return { anim: 'pull', frame: calm ? 0 : Math.floor(w.time * 10) % 4 };
  }
  const shot = w.time - w.shotAt;
  if (w.rope) {
    // The free hand has its own pictures, one for every second angle.
    const coarse = Math.max(0, Math.min(11, Math.round((-ropeAngle(w) + 88) / 16)));
    if (w.emote) return { anim: 'rope-emote', frame: coarse * 6 + (w.emote.kind === 1 ? 0 : 3) + (calm ? 0 : Math.floor(w.emote.age * 9) % 3) };
    if (shot < 0.2) return { anim: 'rope-shoot', frame: coarse * 4 + (calm ? 1 : Math.floor(shot * 20)) };
    return { anim: 'rope', frame: ropeFrame(ropeAngle(w), w.vx >= 0) };
  }
  if (!calm && s.hurtAge < STRIPS.hurt.frames / STRIPS.hurt.fps) return at('hurt', s.hurtAge, false);
  if (w.emote) return calm ? { anim: EMOTES[w.emote.kind - 1], frame: 5 } : at(EMOTES[w.emote.kind - 1], (w.emote.age / EMOTE_TIME) * 1.07, false);
  if (shot < 0.28) return calm ? { anim: 'air-shoot', frame: 1 } : at('air-shoot', shot, false);
  if (!calm && s.bounceAge < STRIPS.bounce.frames / STRIPS.bounce.fps) return at('bounce', s.bounceAge, false);
  if (calm) return { anim: w.vy > 300 ? 'fall' : 'air', frame: 0 };
  if (s.trick && s.trickAge < STRIPS[s.trick].frames / STRIPS[s.trick].fps) return at(s.trick, s.trickAge, false);
  return at(w.vy > 330 ? 'fall' : 'air', w.time, true);
}
