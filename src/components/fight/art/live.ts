// What goes on without an event: after-images, stones and dust round someone who charges, air behind someone fast, footprints of light.

import { ROSTER, RULES, SHOTS, type Fighter, type World } from '@/lib/games/fight';
import { beamEnd } from './beams';
import { crackle } from './bolts';
import { glowOf, isTwin } from './cast';
import { outside } from './camera';
import { puff, rubble, scatter } from './hits';
import type { Shade } from './palette';
import { dust } from './pics';
import { bit, bolt, burst, ghost, lift, pulse, rnd, streak, type Show } from './show';
import { spriteOf } from './sprites';
import { crumbs } from './stage';

const DASHES = new Set(['lunge', 'ram']);
const isFast = (f: Fighter) =>
  f.state === 'dash' || f.state === 'backdash' || (f.state === 'attack' && !!f.move && (DASHES.has(f.move) || Math.abs(f.vx) > 5));

export function live(s: Show, w: World, f: Fighter, calm: boolean): void {
  const glow = glowOf(w, f.side);
  const still = w.stop > 0 || !!w.flash;
  // Null is not there at all while he dashes: blocks say it, not after-images.
  const vanishes = ROSTER[f.id].dash.ghost || (f.form && ROSTER[f.id].form.ghost);
  const speed = Math.hypot(f.vx, f.vy);
  const trail = !calm && !still && !vanishes;
  if (f.state !== 'chase') {
    const sprite = spriteOf(f, -1, isTwin(w, f.side));
    if (trail && isFast(f) && f.t % 4 === 1) ghost(s, sprite, f.x, f.y, f.form ? glow[0] : glow[2], 13);
    else if (trail && f.form && speed > 1.5 && s.t % 5 === 0) ghost(s, sprite, f.x, f.y, glow[2], 12);
    s.last[f.side] = sprite;
  }
  if (vanishes && f.state === 'dash' && f.t < 11 && f.t % 2 === 0) scatter(s, f.x, f.y, 'cloth', 'clothDark', 3);
  letDown(s, f);
  if (outside(f) && !still) hole(s, w, f, calm);
  if (calm) return;
  if (!still && !outside(f)) moving(s, f, speed, glow[0]);
  if (f.state === 'charge') charging(s, f, glow[0]);
  else if (f.form && f.state !== 'overclock') {
    if (s.t % 5 === 0) bit(s, f.x + rnd(16, -16), f.y + rnd(20, 0), rnd(0.4, -0.4), rnd(2.4, 1.2), 20, 2, 'white', glow[0], -0.02);
    if ((s.t + f.side * 19) % 38 === 0 && f.state !== 'down') crackle(s, f.x, f.y, glow[0], glow[1]);
    // Where he walks right after he came down, the floor still glows.
    if (f.y <= 0 && s.t - s.landed[f.side] < 44 && (s.t - s.landed[f.side]) % 9 === 1 && f.state !== 'down') {
      s.prints.push({ x: f.x + ((s.t / 9) & 1 ? 9 : -9), t: 0, c: glow[0] });
      if (s.prints.length > 12) s.prints.shift();
    }
  }
  if (f.state === 'win' && s.t % 4 === 0) {
    const c: Shade = (['green', 'yellow', 'red', 'cobaltPale', 'white'] as const)[Math.floor(rnd(5))];
    bit(s, f.x + rnd(80, -80), 176, rnd(0.6, -0.6), -rnd(0.9, 0.4), 130, 2, c, c, 0.004, true, rnd(1) > 0.4 ? (rnd(1) > 0.5 ? 1 : 0) : -1);
  }
}

/** He is behind the wall, and nobody sees him: what still comes out of the hole. */
function hole(s: Show, w: World, f: Fighter, calm: boolean): void {
  const right = f.x > RULES.STAGE_W / 2;
  const [x, inward] = right ? [RULES.STAGE_W - 14, -1] : [14, 1];
  const y = f.y + rnd(66, 6);
  bit(s, x, y, inward * rnd(3.4, 0.6), rnd(1.6, -0.4), 24 + rnd(16), 2 + Math.floor(rnd(3)), ...crumbs(w.opts.stage ?? 'board'), 0.14, true);
  if (s.t % 5 === 0) puff(s, x, inward, y);
  if (s.t % 6 === 0) rubble(s, x, y, 2, inward, 3, 2.4, false);
  if (!calm && s.t % 4 === 0) bolt(s, x, y, x + inward * rnd(34, 12), y + rnd(30, -30), glowOf(w, (1 - f.side) as 0 | 1)[0], 'white', 6, 1, 8);
}

/** Air and dust behind a body that flies: thrown, or on his own power. */
function moving(s: Show, f: Fighter, speed: number, c: Shade): void {
  const flung = f.state === 'launched' && speed > 4;
  const dashes = f.y > 0 && (f.state === 'dash' || f.state === 'backdash' || f.state === 'attack') && speed > 4;
  if (flung || dashes) {
    if (s.t % 2 === 0) streak(s, f.x - (f.vx / speed) * 14, f.y + rnd(72, 8), f.vx, f.vy, 26 + speed * 6 + rnd(20), rnd(1) > 0.6 ? c : s.t % 4 ? 'slate' : 'white', 9, 1);
  } else if (f.state === 'fly' && speed > 1.6 && s.t % 5 === 0) streak(s, f.x - (f.vx / speed) * 16, f.y + rnd(66, 10), f.vx, f.vy, 14 + speed * 5, f.form ? c : 'slate', 8, 1);
  // Low over the floor he drags the dust along.
  if ((flung || (f.state === 'fly' && speed > 2)) && f.y > 0 && f.y < 34 && Math.abs(f.vx) > 1.8 && s.t % 3 === 0) {
    burst(s, dust('slate', 'silk'), f.x - Math.sign(f.vx) * 8, 8, 3, f.vx > 0);
    if (flung) bit(s, f.x, 2, -Math.sign(f.vx) * rnd(1.6), rnd(2.4, 1), 18, 2, 'slate', 'silk', 0.14, true);
  }
}

/** Stones come loose and hang round him, more and higher with every third of the meter; bits run up along him. */
function charging(s: Show, f: Fighter, c: Shade): void {
  const level = f.charge >= RULES.CHARGE_MAX ? 3 : f.charge > 50 ? 2 : 1;
  if (s.t % 2 === 0) {
    const side = rnd(1) > 0.5 ? 1 : -1;
    bit(s, f.x + side * rnd(44, 26), f.y + rnd(20, 0), -side * rnd(1.7, 0.9), rnd(2.6, 1.2), 22, rnd(1) > 0.7 ? 3 : 2, 'white', c, -0.03);
  }
  if (f.t > 12 && f.t % (12 - level * 2) === 0) {
    const mine = s.stones.reduce((n, p) => n + (p.of === f.side ? 1 : 0), 0);
    if (mine < 2 + level * 3) lift(s, f.side, f.x + (mine % 2 ? 1 : -1) * rnd(34 + level * 11, 20), rnd(12 + level * 15, 8), (mine % 4 === 3 && level > 1 ? 2 : mine % 2) as 0 | 1 | 2);
  }
  if (f.t % 26 === 14 - level * 2) puff(s, f.x + (f.t % 52 < 26 ? 14 : -14), f.t % 52 < 26 ? 1 : -1);
  if (level === 3 && f.t % 16 === 0) crackle(s, f.x, f.y, c);
  if (level > 1 && f.t % 32 === 0) pulse(s, f.x, c, 40 + level * 30);
}

/** Whoever stops charging lets go of his stones. */
function letDown(s: Show, f: Fighter): void {
  if (f.state === 'charge' || f.state === 'overclock') return;
  for (const p of s.stones) if (p.of === f.side) {
    p.of = null;
    p.vy = 0.6;
    p.t = p.rest = 0;
  }
}

/** Shots and beams in the air: what falls off them, and the last light of a beam that is over. */
export function liveShots(s: Show, w: World, calm: boolean): void {
  for (const shot of w.shots) {
    const spec = SHOTS[shot.kind];
    if (spec.attached && shot.gone && shot.t > 4 && !s.fades.some((f) => f.shot.id === shot.id)) s.fades.push({ shot: { ...shot, gone: null }, t: 0 });
    if (calm || shot.gone) continue;
    const glow = glowOf(w, shot.owner);
    const back = -shot.face;
    if (shot.kind === 'adam:solder' && s.t % 2 === 0) bit(s, shot.x + back * 5, shot.y + rnd(3, -3), back * rnd(0.8), rnd(0.8, -0.2), 18, 2, 'yellow', 'hot', 0.12, true);
    else if (spec.attached && shot.t > 4) {
      const { n, on } = beamEnd(w, shot);
      bit(s, shot.x + shot.face * rnd(n), shot.y + rnd(shot.h * 0.6, -shot.h * 0.6), shot.face * rnd(3, 1), rnd(1.4, -0.8), 14, 2, 'white', glow[0], 0.04);
      if (on === 'body') for (let i = 0; i < 2; i++) bit(s, shot.x + shot.face * n, shot.y + rnd(8, -8), -shot.face * rnd(3.4, -1.4), rnd(4, -2.4), 16 + rnd(8), i ? 3 : 2, 'white', glow[0], 0.12, true);
    } else if (shot.kind === 'adam:eruption' && s.t % 2 === 0) bit(s, shot.x + rnd(16, -16), rnd(50, 6), rnd(1.4, -1.4), rnd(3.4, 1.4), 20, 2 + Math.floor(rnd(2)), 'white', 'green', 0.12, true);
  }
}
