// Ping: small, a visor cap over two auburn puffs, a short teal jacket, a yellow parcel bag across it, rocket skates,
// and a satellite dish as big as she is wide.

import type { Cel, Pt, Stuff } from './cel';
import { along, assemble, hand, placer, twoBones } from './limbs';
import type { Shade } from './palette';
import { dish, holdOf, panels, place } from './ping-dish';
import { solve, type Frame, type Joints, type Pose } from './pose';

const FRAME: Frame = { thigh: 12.6, shin: 12, upper: 10.4, fore: 10, back: 19, neck: 12.4, shoulder: 7, pelvis: 4, drop: 4, ankle: 8.6, skull: 1.08 };

const SKIN: Stuff = { mid: 'pingSkin', light: 'pingSkinLight', dark: 'pingSkinDark', line: 'pingSkinDeep' };
const HAIR: Stuff = { mid: 'pingHair', light: 'pingHairLight', dark: 'pingHairDark', line: 'base' };
const TEAL: Stuff = { mid: 'pingTeal', light: 'pingTealLight', dark: 'pingTealDark', line: 'pingTealDeep' };
const TEAL_FAR: Stuff = { mid: 'pingTealDark', light: 'pingTeal', dark: 'pingTealDeep', line: 'base' };
const LEG: Stuff = { mid: 'pantsLight', light: 'jeanLight', dark: 'pants', line: 'base' };
const LEG_FAR: Stuff = { mid: 'pants', light: 'pantsLight', dark: 'pantsDark', line: 'base' };
const CREAM: Stuff = { mid: 'hood', light: 'white', dark: 'hoodDark', line: 'seamDark' };
const BAG: Stuff = { mid: 'warn', light: 'yellow', dark: 'warnDark', line: 'base' };

/** `prop`: where the dish is, a number out of ping-dish.ts. `form`: the panels are out and everything that was lamp is light. */
export function drawPing(c: Cel, p: Pose, face: 1 | -1, _tick = 0, form = false): void {
  const j = solve(p, FRAME, face);
  const h = holdOf(p);
  const at = h.on === 'away' ? null : place(j, h);
  if (form) panels(c, j, p);
  if (at && (h.on === 'back' || (h.on === 'free' && !h.front))) dish(c, j, at, h, form);
  assemble(c, j, p, {
    arm: (near) => {
      const mine = at && h.on === (near ? 'near' : 'far');
      // Seen from behind she holds the grip: the hand is in front. Seen from its face it hides her hand.
      if (mine && h.rear) dish(c, j, at, h, form);
      arm(c, j, p, near, form);
      if (mine && !h.rear) dish(c, j, at, h, form);
    },
    leg: (near) => leg(c, j, near, form),
    torso: () => torso(c, j, p, form),
    head: () => head(c, j, p, form),
  });
  if (at && h.on === 'free' && h.front) dish(c, j, at, h, form);
}

function leg(c: Cel, j: Joints, near: boolean, form: boolean): void {
  const [hip, knee, foot, toe] = near ? [j.nHip, j.nKnee, j.nFoot, j.nToe] : [j.fHip, j.fKnee, j.fFoot, j.fToe];
  twoBones(c, hip, knee, foot, [4.8, 4, 3.2], near ? LEG : LEG_FAR);
  c.stamp('base');
  // A knee pad.
  c.oval(knee[0] + j.face * 1.6, knee[1], 3, 3.4, near ? 'hood' : 'hoodDark');
  c.shade(near ? CREAM : { mid: 'hoodDark', dark: 'seamDark', line: 'base' }, 1);
  c.stamp('base');
  skate(c, foot, toe, j.face, near, form);
}

/** A high boot on two fat wheels, with a nozzle at the heel. Drawn round the ankle. */
function skate(c: Cel, ankle: Pt, turn: number, face: 1 | -1, near: boolean, form: boolean): void {
  const q = placer(ankle, turn, face);
  // The nozzle.
  c.poly([q(-4, 0.6), q(-7.4, 1.8), q(-10.6, 2.8), q(-10.6, -4.4), q(-7.4, -3.2), q(-4, -2.4)], near ? 'metal' : 'metalDark');
  c.shade({ mid: near ? 'metal' : 'metalDark', light: 'metalLight', dark: 'metalDeep', line: 'base' }, 2);
  c.line(q(-10.4, 2.4), q(-10.4, -4), form ? 'white' : 'warn', true, 2);
  c.stamp('base');
  for (const x of [-3.4, 6.4]) {
    const w = q(x, -6.2);
    c.oval(w[0], w[1], 3.1, 3.1, form ? 'pingGlow' : near ? 'warn' : 'warnDark');
    c.dot([w[0] - 1, w[1] - 1], form ? 'white' : 'yellow', true, 2, 2);
    c.stamp('base');
  }
  c.poly([q(-4.6, 5.4), q(3.6, 5.6), q(4.4, 1.6), q(9, 0.6), q(10.6, -2), q(10.4, -3.6), q(-5.4, -3.6), q(-5.4, 0)], near ? 'hood' : 'hoodDark');
  c.shade(near ? CREAM : { mid: 'hoodDark', light: 'hood', dark: 'seamDark', line: 'base' }, 2);
  c.poly([q(-5, 5.6), q(4, 5.8), q(4, 3.4), q(-5, 3.2)], near ? 'pingTeal' : 'pingTealDark', true);
  c.poly([q(-7, -2.4), q(12, -2.4), q(12, -4.4), q(-7, -4.4)], near ? 'metalDark' : 'metalDeep', true);
  c.line(q(-1.4, 0.4), q(6, -0.6), form ? 'pingGlow' : near ? 'pingTeal' : 'pingTealDark');
  c.stamp('base');
}

function torso(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const t = j.chest;
  // Shorts, then a strip of shirt under the short jacket.
  c.poly([t(-6, 4.4), t(6, 4.4), t(7, -1), t(4, -4.4), t(-5, -4.4), t(-7, -1)], 'pants');
  c.shade({ mid: 'pants', light: 'pantsLight', dark: 'pantsDark', line: 'base' }, 3);
  c.stamp('base');
  c.bone(t(0.4, 15), t(1.2, 21), 3, 2.8, 'pingSkinDark');
  c.poly([t(-5.4, 9), t(6, 9), t(6, 3.4), t(-5.6, 3.4)], 'hood');
  c.shade(CREAM, 2);
  c.stamp('base');
  // The jacket ends above the waist and stands open a little.
  const w = 1 + Math.abs(p.twist) * 0.05;
  const [bx, by] = [p.wind[0] * 0.35, p.wind[1] * 0.35];
  c.poly([t(-7.4 * w, 15.6), t(-4, 19.4), t(4.4, 19.6), t(7.6 * w, 16), t(8, 10.6), t(7.4, 5.8 + by * 0.4), t(-7.8 - bx, 5 + by), t(-7.6, 10)], 'pingTeal');
  c.shade(TEAL, 3);
  // A reflecting band round it, as couriers wear at night.
  c.poly([t(-12, 9.6), t(12, 10), t(12, 8), t(-12, 7.6)], form ? 'white' : 'textDim', true);
  if (form) c.poly([t(-12, 7.6), t(12, 8), t(12, 7), t(-12, 6.6)], 'pingGlow', true);
  c.line(t(4.6, 19), t(4.2, 5), form ? 'white' : 'pingTealDeep');
  c.stamp('pingTealDeep');
  // The strap, and the bag that hangs from it at her hip.
  c.line(t(4.6, 18.4), t(-5.4, 3.4), 'warnDark', false, 2);
  c.stamp('base');
  const b = (x: number, y: number) => t(x - 7 - bx * 1.2, y - 1 + by * 0.8);
  c.poly([b(-5.4, 5), b(4.6, 5), b(5, -4.4), b(-5.4, -4.4)], 'warn');
  c.shade(BAG, 2);
  c.line(b(-5, 1), b(4.6, 1), 'warnDark');
  c.dot(b(-1, 1.8), form ? 'white' : 'pingTealDeep', true, 2, 3);
  c.stamp('base');
  // A high collar.
  c.poly([t(-4.4, 17), t(-4.8, 21.4), t(5.4, 21.8), t(6.4, 17.2), t(1, 16)], 'pingTealLight');
  c.shade({ mid: 'pingTealLight', dark: 'pingTeal', line: 'pingTealDeep' }, 2);
  c.stamp('pingTealDeep');
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean, form: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const turn = along(b, d, j.face);
  const q = placer(d, turn, j.face);
  twoBones(c, a, b, d, [4.6, 4.2, 3.6], near ? TEAL : TEAL_FAR);
  // The same band on the sleeve, and a knitted cuff.
  c.poly([q(-5.4, 7), q(-3.4, 7), q(-3.4, -7), q(-5.4, -7)], form ? 'white' : near ? 'textDim' : 'slate', true);
  c.poly([q(-0.6, 7), q(6, 7), q(6, -7), q(-0.6, -7)], near ? 'pingTealDeep' : 'pingTealDeep', true);
  c.stamp(near ? 'pingTealDeep' : 'base');
  hand(c, q(4, 0), turn, j.face, near ? p.ns : p.fs, SKIN, 0.95);
  c.stamp('base');
}

function puff(c: Cel, at: Pt, r: number, wind: readonly [number, number]): void {
  // A ball of curls: bumps round its edge, a few light ones on top.
  c.oval(at[0], at[1], r, r, 'pingHair');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + 0.3;
    c.oval(at[0] + Math.cos(a) * r * 0.78 - wind[0], at[1] + Math.sin(a) * r * 0.78 - wind[1], r * 0.44, r * 0.44, 'pingHair');
  }
  c.shade(HAIR, 3);
  for (const [x, y] of [[-0.5, -0.4], [0.1, -0.6], [-0.2, 0.1], [0.45, 0], [0.1, 0.5]]) c.dot([at[0] + x * r, at[1] + y * r], y < -0.2 ? 'pingHairLight' : 'pingHairDark', true, 2, 1);
  c.stamp('base');
}

function head(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const h = j.skull;
  const turn = j.skullTurn;
  const [bx, by] = [p.wind[0], p.wind[1]];
  const blown = (x: number, y: number): Pt => h(x - bx * 0.45, y + by * 0.45);
  const drift: readonly [number, number] = [j.face * bx * 0.12, -by * 0.12];
  puff(c, blown(-8.6, 7.4), 5.6, drift);
  // Hair at the back of the head, gathered.
  c.poly([h(-1, 10), h(-8, 9), h(-11.6, 4), h(-12, -1), h(-9.4, -6), h(-5, -7), h(0, 4)], 'pingHair');
  c.shade(HAIR, 3);
  c.line(h(-10, 2), h(-6, 6), 'pingHairDark');
  c.line(h(-10, -2), h(-5, 2), 'pingHairDark');
  c.stamp('base');
  // A round face with a small chin.
  c.oval(...h(1.6, -1.2), 10.8, 10, 'pingSkin', turn);
  c.poly([h(-6.4, -4.6), h(-3.4, -10.2), h(3.4, -13), h(8, -12.8), h(11.4, -9.4), h(12.4, -2), h(4, 2)], 'pingSkin');
  c.shade(SKIN, 3, 0);
  c.stamp('pingSkinDeep');
  c.oval(...h(-6, -3.4), 2.5, 3.3, 'pingSkin', turn);
  c.shade(SKIN, 1);
  c.stamp('pingSkinDeep');
  face(c, j, p);
  puff(c, blown(-12.4, -3), 6.4, drift);
  cap(c, j, form);
}

/** A courier's cap: cream front, teal crown, and a long stiff visor. */
function cap(c: Cel, j: Joints, form: boolean): void {
  const h = j.skull;
  c.poly([h(-11.6, 3), h(-12, 8), h(-8.6, 13.4), h(-2, 16.4), h(5, 16.2), h(10.4, 13), h(13, 7.6), h(13.2, 2.8), h(4, 1.6)], 'pingTeal');
  c.shade(TEAL, 4);
  c.poly([h(2.4, 17), h(9, 15), h(14, 9), h(14, 1), h(3.6, 1), h(0.6, 9)], 'hood', true);
  c.line(h(0.4, 16), h(3.4, 2), 'pingTealDeep');
  c.line(h(-7, 13.6), h(-5.4, 3), 'pingTealDark');
  c.oval(...h(-1.4, 16.4), 1.8, 1.2, 'hood', j.skullTurn, true);
  // Its badge: a dot and the arc round it, a signal.
  const on: Shade = form ? 'spidey' : 'pingTealDeep';
  c.dot(h(5, 6.4), on, true, 2, 2);
  c.line(h(6, 11.4), h(9, 10), on);
  c.line(h(9, 10), h(10.4, 6), on);
  c.stamp('base');
  // The visor, tipped up at its end.
  c.poly([h(2.4, 4.4), h(12.6, 5), h(20.6, 3.4), h(23.4, 1.6), h(22.4, 0.2), h(13, 1), h(3, 0.6)], form ? 'pingGlow' : 'pingTealDark');
  c.shade(form ? { mid: 'pingGlow', light: 'white', dark: 'pingTeal', line: 'base' } : { mid: 'pingTealDark', light: 'pingTealLight', dark: 'pingTealDeep', line: 'base' }, 1);
  c.stamp('base');
}

function face(c: Cel, j: Joints, p: Pose): void {
  const h = j.skull;
  const near: Pt = [3.8, -3.6];
  const far: Pt = [10.2, -3.6];
  const k = p.look;
  const quad = (x: number, y: number, w: number, t: number, col: Shade) => c.poly([h(x - w / 2, y + t / 2), h(x + w / 2, y + t / 2), h(x + w / 2, y - t / 2), h(x - w / 2, y - t / 2)], col);
  if (k === 'out') for (const e of [near, far]) {
    c.line(h(e[0] - 2, e[1] + 2), h(e[0] + 2, e[1] - 2), 'base', false);
    c.line(h(e[0] - 2, e[1] - 2), h(e[0] + 2, e[1] + 2), 'base', false);
  } else if (k === 'hurt') for (const e of [near, far]) {
    c.line(h(e[0] - 2.4, e[1] + 1.8), h(e[0] + 1.6, e[1]), 'base', false);
    c.line(h(e[0] - 2.4, e[1] - 1.8), h(e[0] + 1.6, e[1]), 'base', false);
  } else if (k === 'smile') for (const e of [near, far]) {
    c.line(h(e[0] - 2.4, e[1] - 1), h(e[0], e[1] + 1.6), 'base', false, 2);
    c.line(h(e[0], e[1] + 1.6), h(e[0] + 2.4, e[1] - 1), 'base', false, 2);
  } else {
    // Big eyes, wide awake.
    const tall = k === 'shout' ? 6.2 : k === 'grit' ? 4 : k === 'focus' ? 4.8 : k === 'down' ? 3 : 5.8;
    for (const [e, w] of [[near, 4.6], [far, 3.6]] as const) {
      quad(e[0], e[1], w, tall, 'white');
      quad(e[0] + 0.7, e[1] - (k === 'down' ? 0.6 : 0), 2.6, tall, 'pingTealDeep');
      c.dot(h(e[0] + 0.2, e[1] + tall / 2 - 0.8), 'white', false, 1, 2);
      c.line(h(e[0] - w / 2 - 0.6, e[1] + tall / 2 + 0.6), h(e[0] + w / 2, e[1] + tall / 2 + 0.6), 'pingHairDark', false);
    }
  }
  // Freckles, a stub of a nose, then the mouth.
  c.dot(h(1.6, -7.8), 'pingSkinDark', false);
  c.dot(h(3.6, -8.4), 'pingSkinDark', false);
  c.dot(h(8, -6.4), 'pingSkinDark', false);
  if (k === 'shout') {
    c.poly([h(4.2, -8), h(10.8, -8), h(9.6, -11.6), h(7.4, -12.4), h(5.2, -11.4)], 'mouth');
    quad(7.6, -8.6, 5, 1.3, 'tooth');
  } else if (k === 'grit' || k === 'hurt') {
    quad(7.4, -9.8, 5.6, 2.6, 'mouth');
    quad(7.4, -9.8, 4.6, 1.5, 'tooth');
  } else if (k === 'smile') {
    c.poly([h(3.8, -8), h(11, -8), h(9, -11.4), h(5.8, -11.4)], 'mouth');
    quad(7.4, -8.5, 5.4, 1.4, 'tooth');
  } else if (k === 'out') c.oval(...h(7.4, -10), 2, 1.6, 'mouth', j.skullTurn);
  else if (k === 'down') c.line(h(5.4, -10), h(9.4, -9.6), 'mouth', false);
  else {
    // At rest one corner is already up.
    c.line(h(4.8, -9.8), h(8, -10.2), 'mouth', false);
    c.line(h(8, -10.2), h(10.4, -8.8), 'mouth', false);
  }
  c.stamp();
}
