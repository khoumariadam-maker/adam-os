// Off the Leash: the same machine with its safeties undone. Every plate has jumped off its bolts and stands a little away
// from the next, there is fire between them, the pistons are out, two stacks blow steam, and the snapped chain trails behind.

import { FOOT_Y, type Cel, type Pt } from './cel';
import { along, assemble, placer } from './limbs';
import { solve, type Joints, type Pose } from './pose';
import { DARK, eyeOf, gear, handOf, HAZARD, HAZARD_FAR, HOT, jet, jets, legOf, rod, SEARED, SEARED_FAR, STROKE, WILD, type Gear } from './watchdog-parts';

/** The corners of the display in the chest, and where on it the digits begin. fx-watchdog.ts writes the seconds there. */
export const SCREEN = { left: -4, right: 18, top: 29.4, low: 14.6, digit: { u: -2.1, v: 27.5, w: 2.6, h: 2.2 } } as const;
export const wildJoints = (p: Pose, face: 1 | -1): Joints => solve(p, WILD, face);

/** Its fists are bigger now: on the floor they rest a little higher. */
const HAND = 14;
const rests = (h: Pose['nh']): Pose['nh'] => [h[0], Math.max(HAND, h[1])];

export function drawWild(c: Cel, asked: Pose, face: 1 | -1, tick: number): void {
  const p = Math.abs(asked.rot) > 20 ? asked : { ...asked, nh: rests(asked.nh), fh: rests(asked.fh) };
  const j = wildJoints(p, face);
  const on = gear(p.prop);
  if (on.jets) {
    jets(c, j, tick);
    jet(c, j.chest(-18, 18), j.chestTurn * j.face + Math.PI, j.face, 20, tick + 1);
  }
  behind(c, j, p, tick);
  assemble(c, j, p, {
    arm: (near) => arm(c, j, p, near, near ? on.near : on.far), leg: (near) => legOf(c, j, near, near ? SEARED : SEARED_FAR, near && on.leg, true),
    torso: () => torso(c, j, on), head: () => head(c, j, p, on.jaw),
  });
}

/** The two stacks on its back and the end of the chain. */
function behind(c: Cel, j: Joints, p: Pose, tick: number): void {
  const t = j.chest;
  // Links, alternately seen from the front and from the side, swinging a little.
  let [u, v] = [-15, 24];
  for (let i = 0; i < 7; i++) {
    const swing = Math.sin((tick + i * 2) * 0.785) * 0.22;
    const a = Math.PI + 0.95 - i * 0.1 + swing - Math.min(1, Math.abs(p.wind[0]) * 0.08);
    [u, v] = [u + Math.cos(a) * 5, v + Math.sin(a) * 5];
    const [x, y] = t(u, v);
    // What would hang through the floor lies on it, out of sight.
    if (y > FOOT_Y + 3) break;
    if (i % 2) c.oval(x, y, 1.6, 3, 'metalLight', -a * j.face);
    else {
      c.oval(x, y, 3.2, 2.6, 'metal');
      c.oval(x, y, 1.2, 0.9, 'base');
    }
    c.stamp('base');
  }
  // On its back the stacks are pushed in, or it would lie on them.
  const k = Math.abs(p.rot) > 120 ? 0.12 : Math.abs(p.rot) > 30 ? 0.42 : 1;
  for (const [x, far] of [[-11, true], [-20, false]] as const) {
    const q = placer(t(x, 24), j.chestTurn * j.face - 0.42, j.face);
    c.poly([q(-3.4, 0), q(-3, 25 * k), q(-4.6, 25.6 * k), q(-4.6, 31 * k), q(4.6, 31 * k), q(4.6, 25.6 * k), q(3, 25 * k), q(3.4, 0)], far ? 'metalFar' : 'metal');
    c.shade(far ? SEARED_FAR : SEARED, 2);
    c.poly([q(-3.4, 31.4 * k), q(3.4, 31.4 * k), q(3.4, 29 * k), q(-3.4, 29 * k)], 'yellow', true);
    c.line(q(-3, 18 * k), q(3, 18 * k), 'hot');
    c.stamp('base');
  }
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean, out: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const turn = along(b, d, j.face);
  const s = near ? SEARED : SEARED_FAR;
  c.bone(a, b, 5, 4.4, 'joint');
  c.shade(DARK, 2);
  c.stamp('base');
  // Under the housing the rod is always bare, and hot.
  c.bone(b, d, 4.4, 4.4, 'hot');
  c.shade(HOT, 2);
  c.stamp('base');
  const q = placer(b, turn, j.face);
  const long = Math.hypot(d[0] - b[0], d[1] - b[1]);
  c.poly([q(-1, 7.4), q(4, 9.4), q(7, 9.6), q(7, -9.6), q(4, -9), q(-1, -6.4)], s.mid);
  c.shade(s, 2);
  c.stamp('base');
  c.poly([q(9.4, 9.6), q(long - 1.4, 9.8), q(long - 1.4, -9.8), q(9.4, -9.6)], s.mid);
  c.shade(s, 2);
  c.stamp('base');
  const w = placer(d, turn, j.face);
  if (out) rod(c, w, -2, STROKE + 4, true);
  const fist = out ? w(STROKE + 2, 0) : w(2, 0);
  handOf(c, fist, turn, j.face, near ? p.ns : p.fs, s, near ? HAZARD : HAZARD_FAR, true);
  // What is left of the band that held it: two halves standing off.
  for (const [y0, y1] of [[7, 11.4], [-11.4, -7]]) c.poly([w(-3, y1), w(1.6, y1), w(1.6, y0), w(-3, y0)], near ? 'warn' : 'warnDark');
  c.stamp('base');
  // The shoulder: a door blown open, in two leaves, with light between them.
  const up = placer(a, j.chestTurn * j.face * 0.6 - 0.12, j.face);
  c.poly([up(-9, -3), up(-9, 7), up(9, 7), up(9, -3)], 'hot');
  c.poly([up(-9, 1), up(-9, 5), up(9, 5), up(9, 1)], 'yellow', true);
  c.stamp('base');
  c.poly([up(-11, 1), up(-12, -4), up(-6.4, -9), up(6, -9), up(11, -5), up(10.4, 1)], s.mid);
  c.shade(s, 2);
  if (near) for (const x of [-9, -3, 3]) c.poly([up(x, 0), up(x + 3, 0), up(x + 1, -4), up(x - 2, -4)], 'warn', true);
  c.stamp('base');
  c.poly([up(-13.4, 5), up(-13, 10), up(-7, 14.6), up(6, 14.6), up(12.4, 10), up(12.6, 5), up(6, 7), up(-6, 7)], s.mid);
  c.shade(s, 2);
  c.stamp('base');
}

function torso(c: Cel, j: Joints, on: Gear): void {
  const t = j.chest;
  const quad = (u0: number, v0: number, u1: number, v1: number): Pt[] => [t(u0, v1), t(u1, v1), t(u1, v0), t(u0, v0)];
  // Hips, and a spine of three hot rods.
  c.poly([t(-12, 3), t(12, 3), t(11, -4), t(4, -7), t(-4, -7), t(-11, -4)], 'metal');
  c.shade(SEARED, 3);
  c.stamp('base');
  for (const u of [-6.6, -0.6, 5.4]) c.poly(quad(u - 1.8, 2, u + 1.8, 12), 'hot');
  c.shade(HOT, 1);
  c.stamp('base');
  // The fire itself.
  c.poly([t(-15, 31), t(16, 31), t(16, 9), t(8, 6), t(-10, 6), t(-15, 10)], 'watchdogEmber');
  c.poly([t(-13, 29), t(15, 29), t(14, 11), t(7, 8), t(-9, 8), t(-13, 12)], 'hot', true);
  c.poly([t(-9, 26), t(12, 26), t(11, 13), t(-7, 12)], 'yellow', true);
  c.stamp('base');
  // The neck comes out of it.
  c.bone(t(0, 27), j.skull(0, 0), 4.6, 4.4, 'joint');
  c.stamp('base');
  // Four plates round it, each on its own.
  c.poly([t(-25, 29), t(-17, 33), t(-12.4, 31), t(-13, 9), t(-18, 6.6), t(-24, 11)], 'hull');
  c.shade({ mid: 'hull', light: 'metalLight', dark: 'watchdogScorch', line: 'base' }, 3);
  c.stamp('base');
  c.poly([t(-9, 11), t(17, 11), t(13, 4.4), t(-6, 4.4)], 'metal');
  c.shade(SEARED, 2);
  c.stamp('base');
  c.poly([t(-10, 38), t(-6, 40), t(14, 39), t(20, 35), t(19, 32.6), t(-9, 33.4)], 'metal');
  c.shade(SEARED, 2);
  c.stamp('base');
  if (on.open) {
    c.poly(quad(-7, 11, 20, 32), 'yellow');
    c.poly(quad(-4.6, 13, 17.6, 30), 'watchdogCore', true);
    c.poly(quad(-1, 15.6, 14, 27.4), 'white', true);
    c.stamp('base');
    return;
  }
  c.poly(quad(SCREEN.left - 2, SCREEN.low - 2, SCREEN.right + 2, SCREEN.top + 2), 'metalDark');
  c.shade({ mid: 'metalDark', light: 'metalLight', dark: 'hot', line: 'base' }, 1);
  c.poly(quad(SCREEN.left, SCREEN.low, SCREEN.right, SCREEN.top), 'watchdogScreen', true);
  c.stamp('base');
}

function head(c: Cel, j: Joints, p: Pose, wide: boolean): void {
  const h = j.skull;
  // The ears lie back flat, split down the middle.
  for (const [x, y, s] of [[6, 0, SEARED_FAR], [-5, 0, SEARED]] as const) {
    c.poly([h(x + 4, 11 + y), h(x - 3, 12), h(x - 17, 19), h(x - 19, 23), h(x - 5, 20), h(x + 3, 15)], s.mid);
    c.shade(s, 2);
    c.line(h(x + 1, 13.4), h(x - 15, 20.4), 'hot');
    c.stamp('base');
  }
  // The lower jaw always hangs open now, with the glow of the furnace in it.
  const drop = wide ? 6 : 0;
  c.poly([h(0, 2), h(14, 2), h(14.6, -5 - drop), h(2, -5 - drop * 0.6)], 'hot');
  c.poly([h(4, 1), h(12, 1), h(12.4, -3.4 - drop), h(5, -3 - drop * 0.6)], wide ? 'white' : 'yellow', true);
  c.stamp('base');
  c.poly([h(-6, -1), h(0, -4 - drop * 0.4), h(14, -6 - drop), h(17.6, -4 - drop), h(17, -9 - drop), h(12, -11 - drop), h(0, -9 - drop * 0.6), h(-7, -5)], 'metal');
  c.shade(SEARED, 2);
  c.stamp('base');
  for (const x of [6, 10.6, 15]) c.poly([h(x - 1.6, -4.4 - drop), h(x + 1.6, -4.8 - drop), h(x + 0.4, -1.4 - drop)], 'white');
  c.stamp('base');
  c.poly([h(-10, 2), h(-9, 12), h(-6, 14.4), h(8, 14.4), h(12.4, 11), h(14, 6), h(12, 1), h(-8, -1)], 'metal');
  c.shade(SEARED, 2);
  c.poly([h(-12, 16), h(-5.4, 16), h(-6, -2), h(-12, -2)], 'metalDark', true);
  c.stamp('base');
  c.poly([h(4, 7), h(17, 6.4), h(19, 3.4), h(18, 0.4), h(4, 1.4)], 'metal');
  c.shade(SEARED, 2);
  for (const x of [8.4, 12.8, 16.6]) c.poly([h(x - 1.6, 1.4), h(x + 1.6, 1.4), h(x, -2)], 'white');
  c.dot(h(16, 5), 'base', true, 2, 1);
  c.stamp('base');
  // The light: slanted forward, burning over the edge of its slit.
  const k = p.look;
  c.poly([h(-4, 13), h(15.4, 10.4), h(15.4, 5), h(-4, 7.4)], 'base');
  const [r0, r1] = k === 'hurt' || k === 'out' ? [0.9, -0.7] : [2.1, -1.9];
  c.poly([h(-3, 10.4 + r0), h(14.4, 7.8 + r0), h(14.4, 7.8 + r1), h(-3, 10.4 + r1)], eyeOf(k) === 'yellow' ? 'red' : eyeOf(k), true);
  if (k !== 'out') c.poly([h(5, 9.6 + r0 * 0.5), h(12.4, 8.4 + r0 * 0.5), h(12.4, 8.4 + r1 * 0.5), h(5, 9.6 + r1 * 0.5)], k === 'smile' ? 'white' : 'yellow', true);
  c.stamp('base');
}
