// Watchdog: a guard robot made of plates. A small square head with one bar of light, shoulders like
// doors, fists like bricks, and the countdown in its chest. Off the leash: watchdog-form.ts.

import type { Cel, Stuff } from './cel';
import { glyphs } from './glyphs';
import { along, assemble, placer } from './limbs';
import type { Shade } from './palette';
import { solve, type Joints, type Pose } from './pose';
import { drawWild } from './watchdog-form';
import { DARK, eyeOf, FRAME, gear, handOf, HAZARD, HAZARD_FAR, HULL, jet, jets, legOf, PLATE, PLATE_FAR, rod, STROKE, type Gear } from './watchdog-parts';

/** `prop`: the number on the display, plus what is switched on (watchdog-parts.ts). */
export function drawWatchdog(c: Cel, p: Pose, face: 1 | -1, tick = 0, form = false): void {
  if (form) return drawWild(c, p, face, tick);
  const j = solve(p, FRAME, face);
  const on = gear(p.prop);
  if (on.jets) {
    jets(c, j, tick);
    jet(c, j.chest(-15, 20), j.chestTurn * j.face + Math.PI, j.face, 15, tick + 1);
  }
  assemble(c, j, p, {
    arm: (near) => arm(c, j, p, near, near ? on.near : on.far), leg: (near) => legOf(c, j, near, near ? PLATE : PLATE_FAR, near && on.leg, false),
    torso: () => (neck(c, j), torso(c, j, on)), head: () => head(c, j, p, on.jaw),
  });
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean, out: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const turn = along(b, d, j.face);
  const s = near ? PLATE : PLATE_FAR;
  c.bone(a, b, 5.6, 5, 'joint');
  c.bone(b, d, 5, 5, 'joint');
  c.shade(DARK, 2);
  c.stamp('base');
  // Forearm: a housing that gets wider towards the hand, with a yellow band.
  const q = placer(b, turn, j.face);
  c.poly([q(1, 6), q(5, 7.4), q(13.4, 8), q(13.4, -8), q(5, -7.4), q(1, -5.4)], s.mid);
  c.shade(s, 3);
  c.stamp('base');
  const w = placer(d, turn, j.face);
  if (out) rod(c, w, -2, STROKE + 2, false);
  handOf(c, out ? w(STROKE, 0) : d, turn, j.face, near ? p.ns : p.fs, s, near ? HAZARD : HAZARD_FAR, false);
  c.poly([w(-2.6, 8.6), w(1, 8.6), w(1, -8.6), w(-2.6, -8.6)], near ? 'warn' : 'warnDark');
  c.shade(near ? HAZARD : HAZARD_FAR, 2);
  c.stamp('base');
  // Shoulder plate, over everything.
  const up = placer(a, j.chestTurn * j.face * 0.6, j.face);
  c.poly([up(-9.4, -4), up(-9.8, 4.4), up(-6, 8.6), up(5.6, 8.6), up(9.8, 4.4), up(9.4, -5), up(5, -7), up(-5, -7)], s.mid);
  c.shade(s, 3);
  if (near) {
    c.poly([up(-11, -2.4), up(11, -2.4), up(11, -5.4), up(-11, -5.4)], 'warn', true);
    for (const x of [-7, -1.6, 3.8]) c.poly([up(x, -2.4), up(x + 2.6, -2.4), up(x + 0.8, -5.4), up(x - 1.8, -5.4)], 'joint', true);
    c.dot(up(-5.4, 5), 'metalLight', true, 2, 2);
  }
  c.stamp('base');
}

function torso(c: Cel, j: Joints, on: Gear): void {
  const t = j.chest;
  // Waist, hips, then the big box.
  c.poly([t(-7, 10), t(7, 10), t(7, -2), t(-7, -2)], 'joint');
  c.shade(DARK, 2);
  c.stamp('base');
  c.poly([t(-11, 3), t(11, 3), t(10, -4), t(4, -6), t(-4, -6), t(-10, -4)], 'metal');
  c.shade(PLATE, 3);
  c.stamp('base');
  c.poly([t(-17, 28), t(-13, 31), t(14, 31), t(17.4, 28), t(17, 15), t(12, 6.4), t(-12, 6.4), t(-17, 15)], 'hull');
  c.shade(HULL, 4);
  // The side that is turned away from us, and the seams between plates.
  c.poly([t(-19, 32), t(-9.4, 32), t(-10.4, 5), t(-19, 5)], 'metalDeep', true);
  c.line(t(-9.6, 31), t(-10.4, 6), 'base');
  c.line(t(-9, 12), t(14, 12), 'metalDeep');
  c.line(t(-8, 29.4), t(14, 29.4), 'metal');
  // Vents under the display.
  for (const x of [-6, -2, 2, 6, 10]) c.line(t(x, 10.4), t(x, 8.4), 'metalDeep');
  c.stamp('base');
  if (on.open) {
    // Two doors to the sides, and what they were hiding.
    for (const [a, b] of [[-9.4, -4.4], [16.6, 21]]) {
      c.poly([t(a, 29), t(b, 30.4), t(b, 11.6), t(a, 13)], 'metalFar');
      c.shade(PLATE_FAR, 2);
      c.stamp('base');
    }
    c.poly([t(-4, 28), t(16.4, 28), t(16.4, 13.4), t(-4, 13.4)], 'warnDark');
    c.poly([t(-2.4, 26.4), t(14.8, 26.4), t(14.8, 15), t(-2.4, 15)], 'yellow', true);
    c.poly([t(0.6, 24.4), t(12, 24.4), t(12, 16.6), t(0.6, 16.6)], 'white', true);
    c.stamp('base');
    return;
  }
  c.poly([t(-3.4, 28), t(16.4, 28), t(16.4, 13.6), t(-3.4, 13.6)], 'metalDeep');
  c.poly([t(-2.4, 27), t(15.4, 27), t(15.4, 14.6), t(-2.4, 14.6)], 'base', true);
  const lit: Shade = on.n <= 1 ? 'red' : 'yellow';
  glyphs(String(on.n).padStart(2, '0'), (x, y) => {
    // Numbers are never mirrored, whichever way he looks.
    const [u, v] = [-0.6 + (j.face > 0 ? x : 6 - x) * 2.15, 25.8 - y * 2];
    c.poly([t(u, v), t(u + 2.15, v), t(u + 2.15, v - 2), t(u, v - 2)], lit, true);
  });
  c.stamp('base');
}

function neck(c: Cel, j: Joints): void {
  c.bone(j.chest(0, 26), j.skull(0, 0), 5, 5, 'joint');
  c.stamp('base');
}

function head(c: Cel, j: Joints, p: Pose, bark: boolean): void {
  const h = j.skull;
  // Two ears that stand up and fold over at the tip: he is a watchdog, after all.
  const ear = (x: number, s: Stuff) => {
    c.poly([h(x - 3.4, 11), h(x - 4.4, 18), h(x - 3, 23), h(x + 1.6, 21), h(x + 6.4, 16.4), h(x + 2.4, 16.6), h(x + 3, 11)], s.mid);
    c.shade(s, 2);
    c.line(h(x - 0.6, 20), h(x + 1.8, 17), s.line);
    c.stamp('base');
  };
  ear(7.4, PLATE_FAR);
  c.poly([h(-10, 2), h(-9, 12), h(-6, 14.4), h(8, 14.4), h(12.4, 11), h(13.6, 3), h(12, -1), h(-8, -1)], 'metal');
  c.shade(PLATE, 3);
  c.poly([h(-12, 16), h(-5.4, 16), h(-6, -2), h(-12, -2)], 'metalDark', true);
  c.line(h(-3, 2), h(12, 2), 'metalDark');
  c.stamp('base');
  ear(-4.6, PLATE);
  if (bark) {
    // The grille splits: a loudspeaker behind it, and the lower half drops.
    c.poly([h(3, 1), h(13.6, -1), h(14.4, -7), h(4, -6)], 'yellow');
    c.poly([h(5, -0.6), h(12, -1.6), h(12.4, -6), h(6, -5)], 'white', true);
    c.stamp('base');
    c.poly([h(1, -4), h(4, -6), h(14.4, -8), h(15.4, -11.4), h(4, -11), h(0, -7)], 'metal');
    c.shade(PLATE, 2);
    c.stamp('base');
    c.poly([h(4, 5.6), h(16, 5), h(18, 2.4), h(17, -1.4), h(4, 0)], 'metal');
    c.shade(PLATE, 2);
    c.dot(h(15.4, 4), 'base', true, 2, 1);
    c.stamp('base');
  } else {
    // The muzzle: a grille that sticks out under the light.
    c.poly([h(5, 5), h(16, 4.4), h(17.4, 2), h(16.6, -2.6), h(5, -3)], 'metal');
    c.shade(PLATE, 2);
    for (const x of [8.6, 11.4, 14.2]) c.line(h(x, 1.6), h(x, -2), 'joint');
    c.dot(h(15, 4), 'base', true, 2, 1);
    c.stamp('base');
  }
  // One bar of light across the front.
  const k = p.look;
  c.poly([h(-3.6, 11), h(14.6, 11), h(14.6, 5), h(-3.6, 5)], 'base');
  const [y0, y1] = k === 'hurt' ? [8.8, 7.2] : k === 'out' ? [8.4, 7.4] : k === 'shout' || k === 'grit' ? [10, 6] : k === 'smile' ? [9.6, 6.4] : [9.4, 6.6];
  c.poly([h(-2.4, y0), h(13, y0), h(13, y1), h(-2.4, y1)], eyeOf(k), true);
  if (k !== 'out' && k !== 'hurt') c.poly([h(7.4, y0), h(11, y0), h(11, y1), h(7.4, y1)], 'white', true);
  c.stamp('base');
}
