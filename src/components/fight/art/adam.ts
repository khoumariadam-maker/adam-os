// Adam: brown hair, goggles pushed up, a cobalt jacket with traces on it, and the ESP32 glove. What his form changes
// (the rig, the second gauntlet, the coils) is drawn in adam-root.ts.

import { coils, gauntlet, lenses, rig } from './adam-root';
import type { Cel, Pt, Stuff } from './cel';
import { along, assemble, hand, placer, shoe, twoBones } from './limbs';
import { solve, type Frame, type Joints, type Pose } from './pose';

const FRAME: Frame = { thigh: 14, shin: 13.5, upper: 11.5, fore: 11, back: 23, neck: 13.5, shoulder: 9, pelvis: 5, drop: 4.5, ankle: 5.5, skull: 1.1 };

const SKIN: Stuff = { mid: 'skin', light: 'skinLight', dark: 'skinDark', line: 'skinDeep' };
const HAIR: Stuff = { mid: 'hair', light: 'hairLight', dark: 'hairDeep', line: 'base' };
const JACKET: Stuff = { mid: 'jacket', light: 'jacketLight', dark: 'jacketDark', line: 'jacketDeep' };
const JACKET_FAR: Stuff = { mid: 'jacketDark', light: 'jacket', dark: 'jacketDeep', line: 'base' };
const JEAN: Stuff = { mid: 'jean', light: 'jeanLight', dark: 'jeanDark', line: 'base' };
const JEAN_FAR: Stuff = { mid: 'jeanDark', dark: 'panel', line: 'base' };
const BOOT: Stuff = { mid: 'boot', light: 'bootLight', dark: 'bootDark', line: 'base' };
const BOOT_FAR: Stuff = { mid: 'bootDark', light: 'boot', dark: 'hairDeep', line: 'base' };
const GLOVE: Stuff = { mid: 'glove', light: 'gloveLight', dark: 'gloveDark', line: 'base' };

/** `prop`: 0 iron on the belt, 1 iron in the far hand, 2 iron in the near hand, 3 an arc out of the glove, 4 a mug of
 * coffee and 5 a bottle of flux in the far hand. */
export function drawAdam(c: Cel, p: Pose, face: 1 | -1, tick = 0, form = false): void {
  const j = solve(p, FRAME, face);
  if (form) coils(c, j, p, tick);
  assemble(c, j, p, {
    arm: (near) => (near ? nearArm(c, j, p, form, tick) : farArm(c, j, p, form, tick)),
    leg: (near) => leg(c, j, near, form),
    torso: () => torso(c, j, p, form),
    head: () => head(c, j, p, form),
  });
  if (p.prop === 3) c.smear('over', () => bolt(c, j, p, tick));
}

/** Current that jumps out of the glove, straight on along the arm, to the edge of what a drawing can hold. */
function bolt(c: Cel, j: Joints, p: Pose, tick: number): void {
  const at = p.nh;
  const jag = (seed: number, spread: number, far: number, w: number, col: Parameters<Cel['line']>[2]) => {
    let prev = j.body(at[0] + 11, at[1]);
    for (let x = at[0] + 17, i = 0; x < far; x += 7, i++) {
      const next = j.body(x, at[1] + (((i * 5 + seed * 4 + tick * 3) % 7) - 3) * spread);
      c.line(prev, next, col, false, w);
      prev = next;
    }
  };
  jag(1, 3.4, 78, 2, 'greenDark');
  jag(3, 2.6, 85, 3, 'green');
  jag(5, 2.2, 82, 2, 'green');
  jag(4, 1.5, 85, 2, 'white');
}

function leg(c: Cel, j: Joints, near: boolean, form: boolean): void {
  const [hip, knee, foot, toe] = near ? [j.nHip, j.nKnee, j.nFoot, j.nToe] : [j.fHip, j.fKnee, j.fFoot, j.fToe];
  twoBones(c, hip, knee, foot, [6.4, 5.2, 4], near ? JEAN : JEAN_FAR);
  if (form && near) {
    // The current has found its way down to the boots.
    const q = placer(knee, along(knee, foot, j.face), j.face);
    c.line(hip, q(0, 1.4), 'green');
    c.line(q(0, 1.4), q(7, -1), 'green');
    c.line(q(7, -1), q(13, -1), 'adamPale');
    c.dot(q(-1, 2), 'adamPale', true, 3, 3);
  }
  c.stamp('base');
  shoe(c, foot, toe, j.face, FRAME.ankle, near ? BOOT : BOOT_FAR, form ? 'green' : near ? 'hoodDark' : 'seamDark', form ? 'greenDark' : near ? 'seamDark' : 'hairDeep');
  c.stamp('base');
}

function sleeve(c: Cel, a: Pt, b: Pt, d: Pt, face: 1 | -1, s: Stuff, near: boolean): void {
  twoBones(c, a, b, d, [5.6, 5, 4.6], s);
  // The cuff, and a trace that runs down the arm.
  const q = placer(d, along(b, d, face), face);
  c.poly([q(0.6, 7), q(8, 7), q(8, -7), q(0.6, -7)], near ? 'jacketLight' : 'jacket', true);
  if (near) {
    const e = placer(b, along(b, d, face), face);
    c.line(a, b, 'trace');
    c.line(b, e(5, 0), 'trace');
    c.dot(e(5, 1), 'trace', true, 2, 2);
  }
}

function farArm(c: Cel, j: Joints, p: Pose, form: boolean, tick: number): void {
  sleeve(c, j.fSho, j.fElb, j.fHand, j.face, JACKET_FAR, false);
  c.stamp('base');
  const turn = along(j.fElb, j.fHand, j.face);
  const q = placer(j.fHand, turn, j.face);
  if (p.prop === 1) iron(c, q(4, 0), turn, j.face);
  if (p.prop === 4) mug(c, q(9, 2.4), j.face);
  if (p.prop === 5) flux(c, q(6, 0), turn, j.face);
  if (form) return gauntlet(c, j.fElb, j.fHand, j.face, p.fs, false, tick);
  hand(c, q(4, 0), turn, j.face, p.fs, SKIN);
  c.stamp('base');
}

function nearArm(c: Cel, j: Joints, p: Pose, form: boolean, tick: number): void {
  sleeve(c, j.nSho, j.nElb, j.nHand, j.face, JACKET, true);
  c.stamp('jacketDeep');
  if (form) return gauntlet(c, j.nElb, j.nHand, j.face, p.ns, true, tick);
  const turn = along(j.nElb, j.nHand, j.face);
  const q = placer(j.nHand, turn, j.face);
  // The glove: a hard cuff, then a hand half as big again, with the chip on its back.
  c.poly([q(-4.5, 5.6), q(1, 6), q(1, -6), q(-4.5, -5.6)], 'gloveLight');
  c.shade({ mid: 'gloveLight', light: 'slate', dark: 'glove', line: 'base' }, 2);
  c.stamp('base');
  if (p.prop === 2) iron(c, q(5, 0), turn, j.face);
  hand(c, q(5, 0), turn, j.face, p.ns, GLOVE, 1.3);
  const h = placer(q(4.4, 0.4), turn, j.face);
  c.poly([h(-3.4, 3.4), h(2.6, 3.4), h(2.6, -2.6), h(-3.4, -2.6)], 'chipDark', true);
  c.poly([h(-2.5, 2.5), h(1.7, 2.5), h(1.7, -1.7), h(-2.5, -1.7)], 'chip', true);
  c.dot(h(-1.6, 1.6), 'white', true);
  c.stamp('base');
}

function iron(c: Cel, at: Pt, turn: number, face: 1 | -1): void {
  const q = placer(at, turn - 0.35, face);
  c.poly([q(-7, 1.8), q(5, 2), q(5, -2), q(-7, -1.8)], 'warn');
  c.shade({ mid: 'warn', light: 'yellow', dark: 'warnDark', line: 'base' }, 1);
  c.poly([q(5, 1.4), q(12, 1), q(12, -1), q(5, -1.4)], 'slate');
  c.poly([q(12, 1.4), q(16.5, 0.4), q(16.5, -0.4), q(12, -1.4)], 'hot');
  c.stamp('base');
}

/** Always upright, whatever the hand does: he has practice. */
function mug(c: Cel, at: Pt, face: 1 | -1): void {
  const q = placer(at, 0, face);
  c.oval(...q(5, 1), 3.4, 3.2, 'textDim');
  c.oval(...q(5, 1), 1.6, 1.6, 'panel', 0, true);
  c.poly([q(-4, 5.4), q(4.4, 5.4), q(3.8, -4.6), q(-3.4, -4.6)], 'white');
  c.shade({ mid: 'white', dark: 'slate', line: 'base' }, 2);
  c.line(q(-3, 5), q(4, 5), 'hairDeep');
  c.poly([q(-1.4, 2), q(1.8, 2), q(1.8, -1), q(-1.4, -1)], 'green', true);
  c.stamp('base');
}

function flux(c: Cel, at: Pt, turn: number, face: 1 | -1): void {
  const q = placer(at, turn, face);
  c.poly([q(-4, 3.4), q(4, 3.4), q(6.4, 1.4), q(10, 1.4), q(10, -1.4), q(6.4, -1.4), q(4, -3.4), q(-4, -3.4)], 'warn');
  c.shade({ mid: 'warn', light: 'yellow', dark: 'warnDark', line: 'base' }, 2);
  c.poly([q(-1.6, 4), q(2.4, 4), q(2.4, -4), q(-1.6, -4)], 'white', true);
  c.poly([q(8.4, 2), q(12, 2), q(12, -2), q(8.4, -2)], 'red', true);
  c.stamp('base');
}

function torso(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const t = j.chest;
  // Neck first, then the jacket over it; the hem swings behind.
  c.bone(t(0.5, 20), t(1.5, 27), 3.6, 3.4, 'skinDark');
  c.stamp();
  if (form) return rig(c, j, p);
  const [wx, wy] = [p.wind[0] * 0.6, p.wind[1] * 0.5];
  const w = 1 + Math.abs(p.twist) * 0.05;
  c.poly([t(-9.4 * w, 20.5), t(-5.5, 23.4), t(5.5, 23.6), t(9.6 * w, 20.5), t(9.6, 13), t(8.4, 5), t(8.8, -1.6), t(0, -2.8), t(-8.6 - wx, -2 + wy), t(-8.2, 5), t(-9.8, 13)], 'jacket');
  c.shade(JACKET, 4);
  // Open front: dark shirt, collar, zip.
  c.poly([t(3.2, 24), t(8.2, 24), t(9.6, 10), t(6.8, 4)], 'shirt', true);
  c.line(t(3, 22.5), t(6.6, 4), 'jacketDeep');
  c.line(t(6.4, 4), t(6.8, -2), 'jacketDeep');
  // The traces: from a chip on the chest down to the hem, with a corner in them, as on a board.
  c.line(t(-4.5, 17), t(-4.5, 11), 'trace');
  c.line(t(-4.5, 11), t(-1.5, 8), 'trace');
  c.line(t(-1.5, 8), t(-1.5, 2), 'trace');
  c.dot(t(-2, 2.5), 'trace', true, 2, 2);
  c.line(t(1, 17), t(1, 12.5), 'traceDim');
  c.line(t(1, 12.5), t(3, 10), 'traceDim');
  // Belt.
  c.poly([t(-12, 0.4), t(12, 0.4), t(12, -2.2), t(-12, -2.2)], 'hairDeep', true);
  c.stamp('base');
  // The collar stands up behind the neck.
  c.poly([t(-6.4, 21), t(-6.8, 26.4), t(-3.6, 27), t(0.6, 23), t(0, 20.4)], 'jacketLight');
  c.shade({ mid: 'jacketLight', dark: 'jacket', line: 'jacketDeep' }, 2);
  c.stamp('jacketDeep');
  if (p.prop === 0 || p.prop > 2) {
    // The iron in its holster.
    c.poly([t(-7, 1), t(-3.4, 1), t(-3.8, -6), t(-6.4, -6)], 'strap');
    c.poly([t(-6.6, 5), t(-4, 5), t(-4, 1), t(-6.6, 1)], 'warn');
    c.stamp('base');
  }
}

function head(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const h = j.skull;
  const turn = j.skullTurn;
  const [bx, by] = [p.wind[0], p.wind[1]];
  // Hair behind: down to the nape, in tufts.
  c.poly([h(-4, 12), h(-12, 9), h(-15.4 - bx * 0.4, 2 + by * 0.4), h(-13.4, 0), h(-15 - bx, -4.6 + by), h(-12, -4.4), h(-12.6 - bx, -9.4 + by), h(-8.6, -7.6), h(-5, -9.6), h(0, 6)], 'hair');
  c.shade(HAIR, 3);
  c.stamp('base');
  // Face: skull, cheek, chin.
  c.oval(...h(1.6, -1), 11, 10.4, 'skin', turn);
  c.poly([h(-7, -4), h(-4.4, -10.4), h(3, -13.8), h(8.4, -13.4), h(11.8, -9), h(12.7, -2), h(4, 2)], 'skin');
  c.shade(SKIN, 3, 0);
  // Ear.
  c.stamp('skinDeep');
  c.oval(...h(-6.6, -3.6), 2.7, 3.6, 'skin', turn);
  c.shade(SKIN, 1);
  c.dot(h(-6.4, -3.4), 'skinDark', true, 1, 2);
  c.stamp('skinDeep');
  face(c, j, p, form);
  if (form) lenses(c, j, p);
  // The mop: a big round mass of locks that fall forward over the strap, never sleek.
  c.poly([
    h(-9.6, -3), h(-12, 1.4), h(-14.6 - bx * 0.2, 4.6), h(-13.4, 8.4), h(-15.4 - bx * 0.5, 11 + by * 0.4), h(-10.8, 13.4), h(-9 - bx * 0.4, 16.2 + by * 0.4), h(-4.4, 17.2), h(-0.6, 18.8 + by * 0.4),
    h(3.4, 17.8), h(7.4, 17.8 + by * 0.3), h(10.4, 15.6), h(13.6, 14.8), h(13.4, 11.6), h(16.4, 8 + by * 0.2),
    h(13.4, 8.2), h(14.6, 3.2 + by * 0.2), h(11.4, 6), h(10.4, 1.8), h(7.6, 6), h(5.4, 1.6), h(2.6, 5.8), h(-0.8, 1.4), h(-2, 5.4), h(-5.6, 1), h(-6, 4), h(-8, 0),
  ], 'hair');
  c.shade(HAIR, 3, 0);
  // Strands catch the light.
  for (const [ax, ay, ex, ey] of [[-9.4, 9.4, -5.4, 13.6], [-8, 9, -4.6, 12], [-2.6, 15, 3, 15.4], [-1, 13.6, 3, 14], [6.6, 14, 10.4, 11.6]]) c.line(h(ax, ay), h(ex, ey), 'hairLight', true, 1);
  for (const [ax, ay, ex, ey] of [[-10.4, 6, -8.4, 1.4], [-4.4, 9, -3, 4], [2.6, 10, 3.6, 5], [8.6, 10, 8.8, 5.4], [12, 9, 12.4, 6]]) c.line(h(ax, ay), h(ex, ey), 'hairDeep', true, 1);
  c.stamp('hairDeep');
  if (!form) goggles(c, j);
}

function goggles(c: Cel, j: Joints): void {
  const h = j.skull;
  c.line(h(-14, 6.4), h(-6, 9.4), 'strap', false, 2);
  c.line(h(-6, 9.4), h(1, 10.4), 'strap', false, 2);
  c.stamp('hairDeep');
  for (const [x, y, rx] of [[11.6, 11, 2.9], [5, 11.4, 4]]) {
    c.oval(...h(x, y), rx + 0.8, 4.1, 'gloveLight', j.skullTurn);
    c.shade({ mid: 'gloveLight', light: 'slate', dark: 'glove', line: 'base' }, 1);
    c.oval(...h(x, y), rx - 0.6, 2.7, 'lens', j.skullTurn);
    c.line(h(x + 0.6, y - 2), h(x + rx - 1.6, y - 0.4), 'lensDark');
    c.dot(h(x - 1.4, y + 1.6), 'white', true, 2, 1);
    c.stamp('base');
  }
}

/** `masked`: the goggles are over his eyes, so only the mouth is left to show. */
function face(c: Cel, j: Joints, p: Pose, masked: boolean): void {
  const h = j.skull;
  const near: Pt = [4, -3.4];
  const far: Pt = [10.4, -3.4];
  const k = p.look;
  // The features are laid on the figure as a part of their own, with no line round them.
  const quad = (x: number, y: number, w: number, t: number, col: Parameters<Cel['poly']>[1]) => c.poly([h(x - w / 2, y + t / 2), h(x + w / 2, y + t / 2), h(x + w / 2, y - t / 2), h(x - w / 2, y - t / 2)], col);
  if (masked) {
    // Nothing: lenses() is next.
  } else if (k === 'hurt' || k === 'out') {
    for (const [e, s] of [[near, 1], [far, 1]] as const) {
      if (k === 'out') {
        c.line(h(e[0] - 2, e[1] + 2), h(e[0] + 2, e[1] - 2), 'base', false);
        c.line(h(e[0] - 2, e[1] - 2), h(e[0] + 2, e[1] + 2), 'base', false);
      } else {
        c.line(h(e[0] - 2.4 * s, e[1] + 1.6), h(e[0] + 1.6, e[1]), 'base', false);
        c.line(h(e[0] - 2.4 * s, e[1] - 1.6), h(e[0] + 1.6, e[1]), 'base', false);
      }
    }
  } else if (k === 'smile') {
    for (const e of [near, far]) {
      c.line(h(e[0] - 2.2, e[1] - 0.6), h(e[0], e[1] + 1.4), 'base', false);
      c.line(h(e[0], e[1] + 1.4), h(e[0] + 2.2, e[1] - 0.6), 'base', false);
    }
  } else {
    const tall = k === 'shout' ? 5.6 : k === 'focus' || k === 'grit' ? 4 : k === 'down' ? 3 : 5;
    for (const [e, w] of [[near, 4.4], [far, 3.4]] as const) {
      quad(e[0], e[1], w, tall, 'white');
      quad(e[0] + 0.7, e[1] - (k === 'down' ? 0.6 : 0), 2.2, tall, 'hairDeep');
      c.dot(h(e[0] + 0.2, e[1] + tall / 2 - 0.6), 'white', false);
    }
  }
  if (!masked) {
    // Brows say most of it.
    const brow = k === 'focus' || k === 'grit' || k === 'shout' ? 1.8 : k === 'hurt' || k === 'out' ? -1.4 : 0.3;
    c.line(h(near[0] - 3, near[1] + 4.2 + brow * 0.6), h(near[0] + 2.6, near[1] + 4 - brow), 'hairDeep', false, 2);
    c.line(h(far[0] - 1.6, far[1] + 4 - brow), h(far[0] + 2, far[1] + 4.2 + brow * 0.4), 'hairDeep', false, 2);
  }
  // Nose, then the mouth.
  c.line(h(8, -5.4), h(8.2, -6.6), 'skinDark', false);
  if (k === 'shout') {
    c.oval(...h(7.4, -10), 3, 2.6, 'mouth', j.skullTurn);
    quad(7.6, -8.4, 4.4, 1.3, 'tooth');
  } else if (k === 'grit' || k === 'hurt') {
    quad(7.4, -9.6, 5.6, 2.6, 'mouth');
    quad(7.4, -9.6, 4.6, 1.5, 'tooth');
  } else if (k === 'smile') {
    c.poly([h(4.4, -8.4), h(10.6, -8.4), h(8.6, -11), h(6, -11)], 'mouth');
    quad(7.4, -8.8, 4.6, 1.2, 'tooth');
  } else if (k === 'out') c.oval(...h(7.4, -10), 2, 1.6, 'mouth', j.skullTurn);
  else c.line(h(5.6, -9.8), h(9.4, -9.4), 'skinDeep', false);
  c.stamp();
}
