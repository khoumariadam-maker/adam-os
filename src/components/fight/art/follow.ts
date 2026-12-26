// Turns what happens in the fight into what is seen: every event gets its sparks, dust, light and shake.

import { ROSTER, RULES, type FightEvent, type Fighter, type HitKind, type Side, type World } from '@/lib/games/fight';
import { BURST_AT } from './book';
import { glowOf, isTwin } from './cast';
import type { Shade } from './palette';
import { dust, ripple, shield, star } from './pics';
import { advance, bit, burst, flash, ghost, panel, pulse, rnd, rock, wire, type Show } from './show';
import { spriteOf } from './sprites';

const SHAKE: Record<HitKind, number> = { light: 1, heavy: 4, launch: 4, spike: 5, shot: 2, super: 3 };
const SPARKS: Record<HitKind, number> = { light: 6, heavy: 14, launch: 12, spike: 14, shot: 8, super: 9 };

/** What Null's panels say. All of it is made up. */
const PANIC: ReadonlyArray<readonly [string, string]> = [
  ['KERNEL PANIC', 'NOTHING TO RETURN TO'], ['NULL AT 0X00000000', 'WHO PUT THIS HERE?'], ['STACK: GONE', 'HEAP: ALSO GONE'],
  ['CORE 0 HALTED', 'CORE 1 LEFT EARLY'], ['PID 1 HAS EXITED', 'SO SHOULD YOU'], ['READ PAST THE END', 'IT WAS NOT A HAPPY END'],
  ['OUT OF MEMORY', 'WHAT WAS I SAYING?'], ['DOUBLE FREE', 'TRIPLE REGRET'], ['TASK HUNG: 99 S', 'IT IS THINKING'], ['LOST INTERRUPT', 'PLEASE HOLD'],
];

/** The middle of the picture: between the two, never past the ends, and nobody out of sight. */
export function camera(show: Show, w: World, viewW: number, snap = false): void {
  const [a, b] = w.fighters;
  const half = viewW / 2;
  const [lo, hi] = [half, RULES.STAGE_W - half];
  const want = Math.max(lo, Math.min(hi, (a.x + b.x) / 2));
  let x = snap ? want : show.camX + (want - show.camX) * 0.13;
  const room = half - 30;
  const [l, r] = [Math.min(a.x, b.x), Math.max(a.x, b.x)];
  if (r - l < room * 2) x = Math.max(r - room, Math.min(l + room, x));
  show.camX = Math.max(lo, Math.min(hi, x));
}

function sparks(s: Show, x: number, y: number, n: number, speed: number, dir: number, a: Shade, b: Shade): void {
  for (let i = 0; i < n; i++) {
    const v = rnd(speed, speed * 0.35);
    const up = rnd(1.2, -0.6);
    bit(s, x, y, dir * v * rnd(1.1, 0.1) + rnd(1, -1), v * up * 0.7 + 0.6, 14 + rnd(16), rnd(1) > 0.6 ? 3 : 2, a, b, 0.17, true);
  }
}
function puff(s: Show, x: number, dir: number): void {
  burst(s, dust('slate', 'silk'), x + dir * 12, 8, 3, dir < 0);
}
/** A cloud of blocks where somebody vanishes or appears. */
function scatter(s: Show, x: number, y: number, a: Shade, b: Shade, n: number): void {
  for (let i = 0; i < n; i++) bit(s, x + rnd(13, -13), y + rnd(72, 4), rnd(1.6, -1.6), rnd(1, -0.4), 10 + rnd(14), 2 + Math.floor(rnd(4)), a, b, 0);
}

function react(s: Show, w: World, e: FightEvent, calm: boolean, viewW: number): void {
  const of = (side: Side) => ({ glow: glowOf(w, side) });
  switch (e.type) {
    case 'round':
      Object.assign(s, { bits: [], nextBit: 0, bursts: [], ghosts: [], panels: [], wires: [], pulses: [], waves: [], band: null, ko: null, struck: [0, 0], tuck: [0, 0], shake: 0, shakeX: 0, shakeY: 0 });
      break;
    case 'hit': return hit(s, w, e, calm, viewW);
    case 'block': {
      const f = w.fighters[e.side];
      const heavy = e.kind === 'heavy' || e.kind === 'spike' || e.kind === 'super' || e.kind === 'launch';
      burst(s, shield('slate', 'silk', heavy), f.x + f.face * 19, Math.max(f.y + 40, 36), 3);
      sparks(s, e.x, e.y, heavy ? 7 : 4, 2.4, f.face, 'white', 'slate');
      if (heavy) rock(s, 2, calm);
      break;
    }
    case 'perfect': {
      const f = w.fighters[e.side];
      burst(s, shield('yellow', 'warn', true), f.x + f.face * 19, f.y + 40, 4);
      burst(s, ripple('yellow', 'white'), f.x + f.face * 16, f.y + 42, 3);
      sparks(s, e.x, e.y, 14, 4, f.face, 'white', 'yellow');
      flash(s, 'yellow', 2, calm);
      break;
    }
    case 'guardbreak': {
      const f = w.fighters[e.side];
      burst(s, star(30, 7, 'red', 'yellow', 5), e.x, e.y, 3);
      for (let i = 0; i < 16; i++) bit(s, f.x + f.face * 16, f.y + 20 + i * 3, f.face * rnd(1.6, -2.8), rnd(3.4, 0.4), 30 + rnd(14), 2 + (i % 4), i % 3 ? 'slate' : 'white', 'silk', 0.2, true);
      rock(s, 4, calm);
      break;
    }
    case 'jump': case 'land':
      puff(s, e.x, 1);
      puff(s, e.x, -1);
      break;
    case 'dash': case 'backdash': {
      const f = w.fighters[e.side];
      puff(s, e.x, -Math.sign(f.vx || f.face));
      break;
    }
    case 'airdash':
      burst(s, ripple(of(e.side).glow[0], of(e.side).glow[2]), e.x, e.y + 34, 2, false, true);
      break;
    case 'bounce':
      puff(s, e.x, 1);
      puff(s, e.x, -1);
      sparks(s, e.x, 2, 6, 2.4, 0, 'boardEdge', 'boardLight');
      pulse(s, e.x, 'trackLit', 70);
      rock(s, 2.4, calm);
      break;
    case 'shoot': {
      const { glow } = of(e.side);
      if (e.shot === 'eruption') pulse(s, e.x, 'green', 150);
      else if (e.shot !== 'beam') burst(s, star(13, 6, e.shot === 'solder' ? 'hot' : glow[0], 'yellow', 2), e.x, e.y, 2);
      if (e.shot === 'beam') rock(s, 5, calm);
      break;
    }
    case 'clash':
      burst(s, star(20, 8, 'lavender', 'white', 3), e.x, e.y, 2);
      sparks(s, e.x, e.y, 12, 3.4, 0, 'white', 'lavender');
      break;
    case 'fizzle':
      if (e.shot !== 'beam' && e.shot !== 'eruption') sparks(s, e.x, e.y, 5, 1.6, 0, 'slate', 'silk');
      break;
    case 'warp': {
      const id = w.fighters[e.side].id;
      const { glow } = of(e.side);
      if (id === 'spider') {
        // He goes where the thread pulls him.
        wire(s, e.fromX, e.fromY + 36, e.x, e.y + 36, 'lavender', 26);
        break;
      }
      scatter(s, e.fromX, e.fromY, 'cloth', glow[0], 16);
      scatter(s, e.x, e.y, glow[0], 'cloth', 16);
      break;
    }
    case 'charge':
      puff(s, w.fighters[e.side].x, 1);
      puff(s, w.fighters[e.side].x, -1);
      break;
    case 'full': {
      const f = w.fighters[e.side];
      burst(s, ripple(of(e.side).glow[0], 'white'), f.x, f.y + 38, 3);
      break;
    }
    case 'empty': {
      const f = w.fighters[e.side];
      for (let i = 0; i < 4; i++) bit(s, f.x + f.face * 18 + rnd(6, -6), f.y + 44, rnd(0.6, -0.6), 0.9 + rnd(0.6), 18, 2, 'slate', 'silk', 0.05);
      break;
    }
    case 'cooldown': {
      const f = w.fighters[e.side];
      scatter(s, f.x, f.y, of(e.side).glow[2], 'silk', 12);
      break;
    }
    case 'super':
      s.band = { side: w.flash?.side ?? e.side, id: w.fighters[w.flash?.side ?? e.side].id, t: 0 };
      s.wires.length = 0;
      flash(s, 'lavender', 2, calm);
      break;
    case 'ko':
      s.ko = { x: e.x, y: Math.max(16, e.y), t: 0, side: e.side };
      s.lastStruck = s.t;
      flash(s, 'lavender', 3, calm);
      rock(s, 6, calm);
      burst(s, star(44, 11, 'red', 'yellow', 9), e.x, Math.max(16, e.y), 5);
      sparks(s, e.x, Math.max(16, e.y), 26, 5.4, 0, 'white', 'red');
      break;
  }
}

function hit(s: Show, w: World, e: Extract<FightEvent, { type: 'hit' }>, calm: boolean, viewW: number): void {
  const by = w.fighters[e.side];
  const foe = w.fighters[1 - e.side];
  const glow = glowOf(w, e.side);
  const big = e.kind === 'heavy' || e.kind === 'launch' || e.kind === 'spike';
  const over = by.over > 0;
  const main: Shade = e.shot === 'solder' || (by.id === 'adam' && e.kind === 'launch') ? 'hot' : glow[0];
  burst(s, star(big ? 31 : e.kind === 'super' ? 25 : 18, big ? 9 : 7, main, glow[1] === 'white' ? 'yellow' : glow[1], 1 + (e.combo % 3)), e.x, e.y, big ? 3 : 2);
  if (big) burst(s, ripple(main, 'white'), e.x, e.y, 2, false, true);
  sparks(s, e.x, e.y, SPARKS[e.kind] + (over ? 5 : 0), big ? 4.6 : 3, by.face, 'white', main);
  if (big) sparks(s, e.x, e.y, 5, 3, by.face, 'yellow', 'hotDark');
  rock(s, SHAKE[e.kind] + (over ? 1 : 0), calm);
  if (e.kind !== 'light') pulse(s, foe.x, over ? glow[0] : 'trackLit', big ? 150 : 80);
  // He turns pale for a moment, but never in quick flickers.
  if ((big || e.kind === 'super') && !calm && s.t - s.lastStruck >= 24) {
    s.struck[foe.side] = s.t + 4;
    s.lastStruck = s.t;
  }
  if (e.kind === 'super' && by.id === 'null') {
    // Two at a time, all over the picture, always whole.
    for (let i = 0; i < 2; i++) {
      const text = PANIC[s.said++ % PANIC.length];
      const wide = Math.max(text[0].length, text[1].length) * 4 + 13;
      panel(s, text, s.camX - viewW / 2 + 4 + rnd(viewW - wide - 8), 34 + rnd(94), 74);
    }
    const a = rnd(1, -1);
    wire(s, foe.x - 46, foe.y + 40 + a * 44, foe.x + 46, foe.y + 40 - a * 44, 'red', 12);
  }
}

/** What goes on without an event: after-images, auras, charging, the winner's confetti. */
function live(s: Show, w: World, f: Fighter, calm: boolean): void {
  const glow = glowOf(w, f.side);
  const sprite = spriteOf(f, -1, isTwin(w, f.side));
  const fast = f.state === 'dash' || f.state === 'backdash' || (f.state === 'attack' && (f.move === 'lunge' || (f.move === 'super' && Math.abs(f.vx) > 5)));
  // Null is not there at all while he dashes: blocks say it, not after-images.
  const vanishes = ROSTER[f.id].dash.ghost;
  if (!calm && fast && w.stop === 0 && !w.flash && f.t % 4 === 1 && !vanishes) ghost(s, sprite, f.x, f.y, glow[2], 13);
  else if (!calm && f.over > 0 && Math.abs(f.vx) > 1.5 && s.t % 6 === 0 && w.stop === 0 && !vanishes) ghost(s, sprite, f.x, f.y, glow[2], 12);
  s.last[f.side] = sprite;
  const ghosting = vanishes && f.state === 'dash' && f.t < 11;
  if (ghosting && f.t % 2 === 0) scatter(s, f.x, f.y, 'cloth', 'clothDark', 3);
  if (calm) return;
  if (f.state === 'charge') {
    // Square electrons come in from the sides and go up along him.
    if (s.t % 2 === 0) {
      const side = rnd(1) > 0.5 ? 1 : -1;
      bit(s, f.x + side * rnd(44, 26), f.y + rnd(20, 0), -side * rnd(1.7, 0.9), rnd(2.6, 1.2), 22, rnd(1) > 0.7 ? 3 : 2, 'white', glow[0], -0.03);
    }
  } else if (f.over > 0 && s.t % 5 === 0) bit(s, f.x + rnd(16, -16), f.y + rnd(20, 0), rnd(0.4, -0.4), rnd(2.4, 1.2), 20, 2, 'white', glow[0], -0.02);
  if (f.state === 'overclock') {
    if (f.t < BURST_AT) {
      for (let i = 0; i < 2; i++) {
        const a = rnd(6.28);
        const r = rnd(92, 60);
        bit(s, f.x + Math.cos(a) * r, 40 + Math.sin(a) * r * 0.8, (-Math.cos(a) * r) / 17, (-Math.sin(a) * r * 0.8) / 17, 13, 3, glow[0], 'white', 0);
      }
    }
  }
  if (f.state === 'win' && s.t % 4 === 0) {
    const c: Shade = (['green', 'yellow', 'red', 'cobaltPale', 'white'] as const)[Math.floor(rnd(5))];
    bit(s, f.x + rnd(80, -80), 176, rnd(0.6, -0.6), -rnd(0.9, 0.4), 130, 2, c, c, 0.004, true, rnd(1) > 0.4 ? (rnd(1) > 0.5 ? 1 : 0) : -1);
  }
}

/** Half of a body that lies or flies: this much room it needs to the edge of the stage. */
const LYING = 47;
function tuckIn(s: Show, f: Fighter): void {
  const flat = f.state === 'launched' || f.state === 'down';
  const want = flat ? Math.max(LYING, Math.min(RULES.STAGE_W - LYING, f.x)) - f.x : 0;
  s.tuck[f.side] += Math.max(-2, Math.min(2, want - s.tuck[f.side]));
}

/** The moment the burst lets go. */
function letGo(s: Show, w: World, f: Fighter, calm: boolean): void {
  const glow = glowOf(w, f.side);
  flash(s, glow[0], 3, calm);
  rock(s, 6, calm);
  burst(s, star(64, 12, glow[0], 'white', 4), f.x, f.y + 42, 4, false, true);
  if (!calm) s.struck[f.side] = s.t + 6;
  burst(s, ripple(glow[0], 'white'), f.x, f.y + 40, 4);
  s.waves.push({ x: f.x, t: 0, c: glow[0] });
  pulse(s, f.x, glow[0], 420);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    bit(s, f.x, f.y + 40, Math.cos(a) * rnd(6, 2.4), Math.sin(a) * rnd(5, 2) + 1, 24 + rnd(18), 2 + (i % 3), 'white', glow[0], 0.1, true);
  }
}

export function follow(s: Show, w: World, calm: boolean, viewW: number): void {
  advance(s);
  for (const e of w.events) react(s, w, e, calm, viewW);
  for (const f of w.fighters) {
    live(s, w, f, calm);
    tuckIn(s, f);
    if (f.state === 'overclock' && f.t === BURST_AT) letGo(s, w, f, calm);
  }
  if (s.band) {
    s.band.t++;
    if (!w.flash || w.flash.kind !== 'super') s.band = null;
  }
  for (const shot of w.shots) if (!calm && !shot.gone) {
    const back = -shot.face;
    if (shot.kind === 'solder' && s.t % 2 === 0) bit(s, shot.x + back * 5, shot.y + rnd(3, -3), back * rnd(0.8), rnd(0.8, -0.2), 18, 2, 'yellow', 'hot', 0.12, true);
    else if (shot.kind === 'beam' && shot.t > 4) {
      const glow = glowOf(w, shot.owner);
      bit(s, shot.x + shot.face * rnd(shot.w), shot.y + rnd(20, -20), shot.face * rnd(3, 1), rnd(1.4, -0.8), 14, 2, 'white', glow[0], 0.04);
    } else if (shot.kind === 'eruption' && s.t % 2 === 0) bit(s, shot.x + rnd(16, -16), rnd(50, 6), rnd(1.4, -1.4), rnd(3.4, 1.4), 20, 2 + Math.floor(rnd(2)), 'white', 'green', 0.12, true);
  }
  camera(s, w, viewW, w.phase === 'intro' && w.t < 2);
}
