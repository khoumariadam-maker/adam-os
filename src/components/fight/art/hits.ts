// What a blow looks like, by its kind and its weight: sparks that fly the way it went, rings, stones, the frame in two tones.

import { SHOTS, type FightEvent, type HitKind, type World } from '@/lib/games/fight';
import { glowOf } from './cast';
import type { Shade } from './palette';
import { dust, ripple, star } from './pics';
import { bit, bolt, burst, pulse, rnd, rock, slam, stone, streak, wire, type Show } from './show';
import { flatRing, hoop, spray, type Way } from './sparks';
import { crumbs } from './stage';

const SHAKE: Record<HitKind, number> = { light: 1, heavy: 3.4, launch: 4, spike: 5, blast: 5, trip: 2, shot: 2, beam: 3, super: 3 };
const SPARKS: Record<HitKind, number> = { light: 6, heavy: 14, launch: 12, spike: 14, blast: 18, trip: 7, shot: 8, beam: 6, super: 9 };
const WAY: Record<HitKind, Way> = { light: 'flat', heavy: 'flat', launch: 'up', spike: 'down', blast: 'rise', trip: 'flat', shot: 'flat', beam: 'rise', super: 'flat' };
/** From this much hitstop on, a blast or a spike is one of the biggest. */
const HUGE = 11;
/** Such a one gets its frame in two tones only once in so many steps, or it would wear out. */
const OFTEN = 150;
/** Blows that get the frame in two tones whatever they are. */
const FINISHERS = new Set(['smash', 'heavy3', 'mixB', 'mixD', 'ram', 'airMix', 'airHeavy']);

export function sparks(s: Show, x: number, y: number, n: number, speed: number, dir: number, a: Shade, b: Shade, rise = 0.6): void {
  for (let i = 0; i < n; i++) {
    const v = rnd(speed, speed * 0.35);
    const up = rnd(1.2, -0.6);
    bit(s, x, y, dir * v * rnd(1.1, 0.1) + rnd(1, -1), v * up * 0.7 + rise, 14 + rnd(16), rnd(1) > 0.6 ? 3 : 2, a, b, 0.17, true);
  }
}
export function puff(s: Show, x: number, dir: number, y = 0): void {
  burst(s, dust('slate', 'silk'), x + dir * 12, 8 + y, 3, dir < 0);
}
/** A cloud of blocks where somebody vanishes or appears. */
export function scatter(s: Show, x: number, y: number, a: Shade, b: Shade, n: number): void {
  for (let i = 0; i < n; i++) bit(s, x + rnd(13, -13), y + rnd(72, 4), rnd(1.6, -1.6), rnd(1, -0.4), 10 + rnd(14), 2 + Math.floor(rnd(4)), a, b, 0);
}
/** Pieces of the floor or the wall, thrown up and to one side (0: both). */
export function rubble(s: Show, x: number, y: number, n: number, dir: number, speed: number, up: number, big = true): void {
  for (let i = 0; i < n; i++) stone(s, x + rnd(8, -8), y + rnd(6, -4), (dir || (i % 2 ? 1 : -1)) * rnd(speed, speed * 0.25), rnd(up, up * 0.35), (big && i % 5 === 0 ? 2 : i % 2) as 0 | 1 | 2);
}

export function hit(s: Show, w: World, e: Extract<FightEvent, { type: 'hit' }>, calm: boolean): void {
  const by = w.fighters[e.side];
  const foe = w.fighters[1 - e.side];
  const glow = glowOf(w, e.side);
  const dir = (Math.sign(foe.x - by.x) || by.face) as 1 | -1;
  const thrown = e.kind === 'spike' || e.kind === 'blast';
  const big = thrown || e.kind === 'heavy' || e.kind === 'launch';
  const over = by.form;
  const main: Shade = e.shot === 'adam:solder' || (by.id === 'adam' && e.kind === 'launch') ? 'hot' : glow[0];
  const bright: Shade = glow[1] === 'white' ? 'yellow' : glow[1];
  // A string grows: the later blows of it throw bigger stars.
  const grown = !big && e.combo > 3;
  const sort = e.shot ? SHOTS[e.shot].sort : null;

  burst(s, star(big ? 31 : e.kind === 'super' || grown ? 25 : 18, big ? 9 : 7, main, bright, 1 + (e.combo % 3)), e.x, e.y, big ? 3 : 2);
  if (!calm && sort !== 'beam') burst(s, spray(WAY[e.kind], big, main, bright), e.x, e.y, big ? 3 : 2, dir < 0);
  if (sort === 'blade' && !calm) wire(s, e.x - 30 * dir, e.y + 22, e.x + 34 * dir, e.y - 20, main, 9);
  if (e.kind === 'heavy') burst(s, ripple(main, 'white'), e.x, e.y, 2, false, true);
  sparks(s, e.x, e.y, SPARKS[e.kind] + (over ? 5 : 0), big ? 4.8 : 3, dir, 'white', main, e.kind === 'launch' ? 2.6 : e.kind === 'spike' ? -1.4 : 0.6);
  if (big) sparks(s, e.x, e.y, 5, 3, dir, 'yellow', 'hotDark');
  if (over && big && !calm) for (const d of [1, -1]) bolt(s, e.x, e.y, e.x + dir * rnd(52, 26), e.y + d * rnd(40, 14), glow[0], 'white', 7, 1, 7);
  rock(s, SHAKE[e.kind] + (over ? 1 : 0), calm);
  if (e.kind !== 'light') pulse(s, foe.x, over ? glow[0] : 'trackLit', big ? 150 : 80);

  if (e.kind === 'blast') {
    burst(s, hoop(main, 'white'), e.x + dir * 6, e.y, 3, false, true);
    if (!calm) {
      s.rush = { dir, left: 20, c: main };
      for (let i = 0; i < 5; i++) streak(s, e.x + dir * rnd(46, 10), foe.y + rnd(74, 12), dir, 0, 50 + rnd(60), i % 2 ? main : 'white', 12, 2);
    }
  }
  if ((e.kind === 'launch' || e.kind === 'spike') && foe.y < 60) burst(s, flatRing(main, 'white'), foe.x, e.kind === 'launch' ? foe.y : 0, 3, false, true);
  if (e.kind === 'spike' && !calm) for (let i = 0; i < 5; i++) streak(s, foe.x + rnd(16, -16), foe.y + rnd(60, 20), dir * 0.3, -1, 40 + rnd(30), i % 2 ? main : 'white', 10, 1);
  if (e.kind === 'launch' && foe.y < 8) {
    puff(s, foe.x, 1);
    puff(s, foe.x, -1);
    if (!calm) for (let i = 0; i < 4; i++) streak(s, foe.x + rnd(16, -16), foe.y + rnd(80, 30), dir * 0.15, 1, 36 + rnd(30), i % 2 ? main : 'white', 10, 1);
  }
  if ((e.kind === 'heavy' || e.kind === 'trip') && foe.y < 4) puff(s, foe.x, dir);
  if (thrown && ((by.move && FINISHERS.has(by.move)) || (e.stop >= HUGE && s.t - s.lastSlam > OFTEN))) slam(s, e.x, e.y, e.side, main, calm);

  // He turns pale for a moment, but never in quick flickers.
  if ((big || e.kind === 'super') && !calm && s.t - s.lastStruck >= 24) {
    s.struck[foe.side] = s.t + 4;
    s.lastStruck = s.t;
  }
}

/** A body into the wall: cracks, blocks, and the third time all of it. */
export function wallHit(s: Show, w: World, e: Extract<FightEvent, { type: 'wall' }>, calm: boolean): void {
  const inward = e.wall === 0 ? 1 : -1;
  const x = e.x - inward * 12;
  const { y } = e;
  const glow = glowOf(w, (1 - e.side) as 0 | 1);
  const broken = e.level >= 3;
  const loose = crumbs(w.opts.stage ?? 'board');
  burst(s, star(broken ? 64 : 31, broken ? 12 : 9, broken ? glow[0] : 'slate', 'white', broken ? 4 : 2), x, y, broken ? 3 : 2);
  burst(s, ripple(broken ? glow[0] : 'slate', 'white'), x, y, 2, false, true);
  rubble(s, x, y, broken ? 20 : 4 + e.level * 4, inward, broken ? 6.5 : 3.4, broken ? 6.5 : 4);
  sparks(s, x, y, broken ? 20 : 10, broken ? 5 : 3.4, inward, 'white', 'slate');
  // The dust comes down along the whole wall.
  for (let i = 0; i < (broken ? 14 : 6); i++) bit(s, x + inward * rnd(10, -6), rnd(150, 20), inward * rnd(1.2), -rnd(1.4, 0.2), 26 + rnd(26), 2 + Math.floor(rnd(3)), ...loose, 0.05, true);
  for (const d of [0, 20, 44]) puff(s, x + inward * 6, inward, d);
  rock(s, broken ? 6 : 3 + e.level, calm);
  pulse(s, x, broken ? glow[0] : 'trackLit', broken ? 320 : 160);
  if (calm) return;
  for (let i = 0; i < 3 + e.level; i++) bolt(s, x, y, x + inward * rnd(30, 4), y + rnd(64, -40), 'slate', 'white', 8, 1, 9);
  if (broken) slam(s, x, y, (1 - e.side) as 0 | 1, glow[0], calm);
}
