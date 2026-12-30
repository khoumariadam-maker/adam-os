// Baud: silver bun, a headset with a microphone, half-moon glasses, and a long coat whose front is a switchboard:
// rows of brass jack sockets. A coiled phone cable with a receiver at its end lies over her arm.

import { lieOf, loops, patches, whip } from './baud-cable';
import type { Cel, Pt, Stuff } from './cel';
import { along, assemble, hand, placer, shoe, twoBones } from './limbs';
import type { Shade } from './palette';
import { solve, type Frame, type Joints, type Pose } from './pose';

const FRAME: Frame = { thigh: 14.5, shin: 14, upper: 12, fore: 11.5, back: 24, neck: 13, shoulder: 8, pelvis: 4.4, drop: 4.4, ankle: 5.4, skull: 1.08 };

const SKIN: Stuff = { mid: 'baudSkin', light: 'baudSkinLight', dark: 'baudSkinDark', line: 'baudSkinDeep' };
const HAIR: Stuff = { mid: 'textDim', light: 'white', dark: 'slate', line: 'metalDark' };
const COAT: Stuff = { mid: 'baudCoat', light: 'baudCoatLight', dark: 'baudCoatDark', line: 'baudCoatDeep' };
const COAT_FAR: Stuff = { mid: 'baudCoatDark', light: 'baudCoat', dark: 'baudCoatDeep', line: 'base' };
const HOSE: Stuff = { mid: 'pants', light: 'pantsLight', dark: 'pantsDark', line: 'base' };
const HOSE_FAR: Stuff = { mid: 'pantsDark', dark: 'panel', line: 'base' };
const SHOE: Stuff = { mid: 'hair', light: 'hairLight', dark: 'hairDeep', line: 'base' };
const SHOE_FAR: Stuff = { mid: 'hairDeep', light: 'hair', dark: 'base', line: 'base' };

/** `prop`: which way the cable lies, a number out of baud-cable.ts. `form`: the coat is open and its inside shines. */
export function drawBaud(c: Cel, p: Pose, face: 1 | -1, tick = 0, form = false): void {
  const j = solve(p, FRAME, face);
  const t = j.chest;
  const hang = hems(j, p);
  // In the form her coat is patched: eight cords, each with both ends in a socket. These three hang at her back and far side.
  if (form) patches(c, [
    { from: t(-8, 19), to: hang.go(hang.near, -15 - hang.wx, 6 + hang.wy), slack: 9, c: 'cobaltPale' },
    { from: t(-8, 9), to: hang.go(hang.near, -20 - hang.wx * 1.2, 5 + hang.wy), slack: 12, c: 'yellow' },
    { from: t(8, 17), to: mid(j.fElb, j.fHand, 0.55), slack: 19, c: 'lavender' },
  ], p, face, tick);
  assemble(c, j, p, {
    arm: (near) => {
      arm(c, j, p, near, form, tick);
      if (form && near) patches(c, [
        { from: mid(j.nSho, j.nElb, 0.3), to: mid(j.nElb, j.nHand, 0.6), slack: 9, c: 'yellow' },
        { from: mid(j.nElb, j.nHand, 0.4), to: t(-6, 1), slack: 8, c: 'cobaltPale' },
      ], p, face, tick);
    },
    leg: (near) => {
      if (!near) lining(c, j, p, form);
      leg(c, j, near);
    },
    torso: () => {
      coat(c, j, p, form);
      if (form) patches(c, [
        { from: t(-1, 13), to: t(7, 9), slack: 8, c: 'cobaltPale' },
        { from: t(3, 9), to: hang.go(hang.near, -9 - hang.wx, 7 + hang.wy), slack: 10, c: 'lavender' },
        { from: t(7, 1), to: hang.go(hang.far, 14, 7), slack: 13, c: 'yellow' },
      ], p, face, tick);
    },
    head: () => head(c, j, p, form),
  });
}

function leg(c: Cel, j: Joints, near: boolean): void {
  const [hip, knee, foot, toe] = near ? [j.nHip, j.nKnee, j.nFoot, j.nToe] : [j.fHip, j.fKnee, j.fFoot, j.fToe];
  twoBones(c, hip, knee, foot, [5.4, 4.4, 3.4], near ? HOSE : HOSE_FAR);
  c.stamp('base');
  shoe(c, foot, toe, j.face, FRAME.ankle, near ? SHOE : SHOE_FAR, near ? 'seamDark' : 'hair', 'hairDeep', 0.86);
  c.stamp('base');
}

/** A jack socket: a brass ring with a hole in it, or with a light. */
function jack(c: Cel, at: Pt, hole: Shade = 'base'): void {
  c.dot([at[0] - 1, at[1] - 1], 'warn', true, 3, 3);
  c.dot([at[0] - 1, at[1] - 1], 'yellow', true, 2, 1);
  c.dot(at, hole, true);
}

const mid = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

/** The skirt of the coat hangs from the hips and is pushed out by the knees. Where its two halves end, in the cell. */
function hems(j: Joints, p: Pose) {
  // Which way is forward and up for the whole figure, also when she lies down.
  const [o, ex, ey] = [j.body(0, 0), j.body(1, 0), j.body(0, 1)];
  const go = (at: Pt, x: number, y: number): Pt => [at[0] + (ex[0] - o[0]) * x + (ey[0] - o[0]) * y, at[1] + (ex[1] - o[1]) * x + (ey[1] - o[1]) * y];
  const [wx, wy] = [p.wind[0], p.wind[1]];
  return { go, wx, wy, near: mid(j.nKnee, j.nFoot, 0.7), far: mid(j.fKnee, j.fFoot, 0.7) };
}

/** Its inside, behind the legs. */
function lining(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const t = j.chest;
  const { go, wx, wy, near, far } = hems(j, p);
  const more = form ? 9 : 0;
  c.poly([t(-6, 3), t(7, 3), go(j.fKnee, 5 + more * 0.5, 0), go(far, 6 + more, 1 + wy * 0.4 + more * 0.6), go([(near[0] + far[0]) / 2, (near[1] + far[1]) / 2], 0, 3 + wy * 0.5), go(near, -8 - wx - more, wy + 1 + more * 0.5), go(j.nKnee, -6 - wx * 0.4 - more * 0.6, 0)], form ? 'lavender' : 'baudCoatDeep');
  if (form) {
    c.shade({ mid: 'lavender', light: 'white', dark: 'cobaltPale', line: 'base' }, 4, 2);
    // Traffic along the seams.
    for (const x of [-6, 0, 6]) c.line(t(x * 0.6, 2), go([(near[0] + far[0]) / 2, (near[1] + far[1]) / 2], x * 2, 2), 'cobaltPale');
  }
  c.stamp('base');
}

function coat(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const t = j.chest;
  const { go, wx, wy, near: nh, far: fh } = hems(j, p);
  // The far half of the skirt, then the near one over it; between them it opens for a stride. In the form both are flung wide.
  if (form) c.poly([t(4, 4), t(8.4, 4), t(11, -2), go(j.fKnee, 10, 2), go(fh, 21 - wx * 0.3, 7 - wy * 0.3), go(fh, 13, 2 - wy * 0.3), go(j.fKnee, 5, 2)], 'baudCoatDark');
  else c.poly([t(-1, 4), t(8.4, 4), t(9.6, -3), go(j.fKnee, 7.6, 1), go(fh, 10 - wx * 0.3, -wy * 0.3), go(fh, 4, -1.6 - wy * 0.3), go(fh, -4 - wx * 0.5, wy * 0.4), go(j.fKnee, -6, 1)], 'baudCoatDark');
  c.shade(COAT_FAR, 3);
  c.stamp('base');
  if (form) c.poly([t(-7.6, 4), t(1, 4), t(0, -3), go(j.nKnee, -1, 2), go(nh, -7 - wx, 1 + wy), go(nh, -13 - wx, 0.6 + wy), go(nh, -23 - wx * 1.2, 6 + wy * 1.2), go(j.nKnee, -12 - wx * 0.6, 4 + wy * 0.4), t(-10, -3)], 'baudCoat');
  else c.poly([t(-7.6, 4), t(4.6, 4), t(6, -3), go(j.nKnee, 6.8, 1), go(nh, 6, 0), go(nh, -1, -1.6 + wy * 0.3), go(nh, -11 - wx, wy), go(j.nKnee, -8.6 - wx * 0.5, 2 + wy * 0.3), t(-9.4, -3)], 'baudCoat');
  c.shade(COAT, 4);
  if (form) {
    c.line(go(nh, -25 - wx * 1.2, 9 + wy * 1.2), go(nh, -13 - wx, 3 + wy), 'white');
    c.line(go(nh, -13 - wx, 3 + wy), go(nh, -5 - wx, 4 + wy), 'white');
    // Light from inside, all along the open edge.
    c.line(t(0.4, 3), go(j.nKnee, -2, 2), 'lavender', true, 2);
    c.line(go(j.nKnee, -2, 2), go(nh, -8 - wx, 3 + wy), 'lavender', true, 2);
  } else {
    c.line(t(-3.4, 1), go(nh, -4.6 - wx * 0.5, 2), 'baudCoatDark');
    // Piping along the hem.
    c.line(go(nh, -13 - wx, 3 + wy), go(nh, 9, 3), 'warn');
  }
  // Sockets down the front edge.
  const back = form ? 5.6 : 0;
  const [a, b] = [t(1.6 - back * 0.8, -2), go(nh, 1.6 - back * 2 - wx, 6 + wy)];
  for (const u of [0.14, 0.52, 0.9]) jack(c, [Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u)], form ? 'white' : 'base');
  c.stamp('baudCoatDeep');
  // Neck, then the bodice over it, cut close.
  c.bone(t(0.5, 20), t(1.5, 27), 3.2, 3, 'baudSkinDark');
  c.stamp();
  const w = 1 + Math.abs(p.twist) * 0.05;
  c.poly([t(-8.6 * w, 20.4), t(-4.6, 24), t(5, 24.4), t(8.8 * w, 20.6), t(8.6, 13), t(7.2, 5.6), t(9, -1), t(0, -2.4), t(-8.6, -1.4), t(-7, 5.6), t(-8.6, 13)], 'baudCoat');
  c.shade(COAT, 4);
  // The board: three rows of sockets, two of them in use.
  c.poly([t(-3, 19), t(8.6, 19), t(8, 6), t(-3, 6)], 'baudCoatDeep', true);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) jack(c, t(-1 + i * 4, 17 - r * 4), form ? ((r + i) % 2 ? 'spidey' : 'white') : r === 1 && i === 1 ? 'lavender' : r === 2 && i === 2 ? 'green' : 'base');
  c.poly([t(-12, 3.6), t(12, 3.6), t(12, 1.2), t(-12, 1.2)], 'baudCoatDeep', true);
  c.poly([t(3, 4), t(6.4, 4), t(6.4, 0.8), t(3, 0.8)], 'warn', true);
  c.stamp('baudCoatDeep');
  // A cream blouse stands up at the neck.
  c.poly([t(-3.4, 22), t(-3.6, 26.6), t(5.6, 26.8), t(8.2, 22.4), t(4.6, 18.6), t(1, 21.6)], 'hood');
  c.shade({ mid: 'hood', dark: 'hoodDark', line: 'seamDark' }, 2);
  c.dot(t(3.6, 21.6), 'lavender', true, 2, 2);
  c.stamp('baudCoatDeep');
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean, form: boolean, tick: number): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const s = near ? COAT : COAT_FAR;
  const turn = along(b, d, j.face);
  const q = placer(d, turn, j.face);
  const lie = lieOf(p);
  const holds = lie?.near === near ? lie : undefined;
  twoBones(c, a, b, d, [5.2, 4.6, 4], s);
  // A turned-back cuff with a brass button.
  c.poly([q(-2, 7), q(8, 7), q(8, -7), q(-2, -7)], form ? 'lavender' : near ? 'baudCoatLight' : 'baudCoat', true);
  c.dot(q(-0.4, -1), form ? 'spidey' : 'warn', true, 2, 2);
  c.stamp(near ? 'baudCoatDeep' : 'base');
  if (holds?.path) whip(c, j, p, holds, q(5, 0), form, tick);
  hand(c, q(4.2, 0), turn, j.face, near ? p.ns : p.fs, SKIN, 0.95);
  c.stamp('base');
  if (holds?.arm) loops(c, j, b, d, holds.arm, p, form, tick);
}

function head(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const h = j.skull;
  const turn = j.skullTurn;
  if (form) {
    // Two rods pulled out of the headset, a light on each. The bun stays what it is.
    for (const [x, y] of [[-17, 23], [1, 29]]) {
      c.line(h(-5, 4), h(x, y), 'slate', false, 2);
      c.stamp('base');
      c.oval(...h(x, y), 2.4, 2.4, 'lavender');
      c.dot(h(x - 0.6, y + 0.6), 'white', true, 2, 2);
      c.stamp('base');
    }
  }
  // The bun, high at the back, with a pencil through it.
  c.bone(h(-13, 9), h(-1, 20.4), 0.9, 0.9, 'warn');
  c.stamp('base');
  c.oval(...h(-7.4, 14.6), 6.4, 5.6, 'textDim', turn);
  c.shade(HAIR, 3);
  c.line(h(-11, 15), h(-7, 17.6), 'slate');
  c.line(h(-10, 12.4), h(-4.4, 15.6), 'slate');
  c.stamp('base');
  // Hair at the back, pinned up from the nape.
  c.poly([h(-2, 12), h(-9, 11), h(-13, 6), h(-13.6, 0), h(-11.4, -5), h(-7.4, -8.4), h(-4, -6), h(0, 6)], 'textDim');
  c.shade(HAIR, 3);
  c.line(h(-12, 3), h(-6, 9), 'slate');
  c.line(h(-11, -2), h(-5, 4), 'slate');
  c.stamp('base');
  // Face: narrower than the others', with a fine chin.
  c.oval(...h(1.6, -0.6), 10.8, 10, 'baudSkin', turn);
  c.poly([h(-6.4, -4), h(-3.6, -9.8), h(4, -13.8), h(8.4, -13.6), h(11.4, -9.4), h(12.4, -2), h(4, 2)], 'baudSkin');
  c.shade(SKIN, 3, 0);
  c.stamp('baudSkinDeep');
  face(c, j, p);
  // The front of the hair: swept back in a wave.
  c.poly([h(-7.4, -4.4), h(-10.6, 0), h(-12, 6), h(-9, 11.4), h(-3, 14.4), h(4, 14.8), h(9.4, 12.4), h(12.6, 8), h(13, 3), h(10.6, 5.6), h(6, 6.6), h(0.6, 5.4), h(-3.4, 2), h(-4.6, -2)], 'textDim');
  c.shade(HAIR, 3);
  for (const [ax, ay, ex, ey] of [[-9, 3, -2, 10.6], [-5.4, 1.6, 3, 9], [1, 12.4, 9, 9.6]]) c.line(h(ax, ay), h(ex, ey), 'slate');
  c.stamp('metalDark');
  headset(c, j, form);
}

function headset(c: Cel, j: Joints, form: boolean): void {
  const h = j.skull;
  // The band over the crown, the cup on the ear, and the microphone on its arm.
  const band = form ? 'spidey' : 'baudCoatDeep';
  c.line(h(-5.6, 0), h(-4.6, 9), band, false, 2);
  c.line(h(-4.6, 9), h(-1.4, 15), band, false, 2);
  c.stamp('base');
  c.line(h(-4.4, -7), h(0.4, -12), 'base', false, 2);
  c.line(h(0.4, -12), h(8, -14.6), 'base', false, 2);
  c.stamp();
  c.oval(...h(-5.8, -3), 5, 5.6, 'jointLight', j.skullTurn);
  c.shade({ mid: 'jointLight', light: 'slate', dark: 'joint', line: 'base' }, 2);
  c.oval(...h(-5.6, -3), 2.8, 3.2, form ? 'white' : 'lavender', j.skullTurn, true);
  c.dot(h(-6.6, -1.4), 'white', true, 2, 2);
  c.stamp('base');
  c.oval(...h(10.4, -14), 2.8, 2.2, 'jointLight', j.skullTurn);
  c.dot(h(9.6, -13.4), 'slate', true, 2, 1);
  c.stamp('base');
}

function face(c: Cel, j: Joints, p: Pose): void {
  const h = j.skull;
  const near: Pt = [3.6, -2.2];
  const far: Pt = [10, -2.2];
  const k = p.look;
  const quad = (x: number, y: number, w: number, t: number, col: Parameters<Cel['poly']>[1]) => c.poly([h(x - w / 2, y + t / 2), h(x + w / 2, y + t / 2), h(x + w / 2, y - t / 2), h(x - w / 2, y - t / 2)], col);
  if (k === 'hurt' || k === 'out') {
    for (const e of [near, far]) {
      if (k === 'out') {
        c.line(h(e[0] - 2, e[1] + 2), h(e[0] + 2, e[1] - 2), 'base', false);
        c.line(h(e[0] - 2, e[1] - 2), h(e[0] + 2, e[1] + 2), 'base', false);
      } else {
        c.line(h(e[0] - 2.4, e[1] + 1.6), h(e[0] + 1.6, e[1]), 'base', false);
        c.line(h(e[0] - 2.4, e[1] - 1.6), h(e[0] + 1.6, e[1]), 'base', false);
      }
    }
  } else if (k === 'smile' || k === 'down') {
    const up = k === 'smile' ? 1 : -1;
    for (const e of [near, far]) {
      c.line(h(e[0] - 2.2, e[1] - 0.6 * up), h(e[0], e[1] + 1 * up), 'base', false);
      c.line(h(e[0], e[1] + 1 * up), h(e[0] + 2.2, e[1] - 0.6 * up), 'base', false);
    }
  } else {
    // Half-closed, unimpressed; wide only when she raises her voice.
    const tall = k === 'shout' ? 5 : k === 'calm' ? 3 : 3.6;
    for (const [e, w] of [[near, 4.4], [far, 3.4]] as const) {
      quad(e[0], e[1], w, tall, 'white');
      quad(e[0] + 0.8, e[1], 2.2, tall, 'hairDeep');
      if (k === 'calm') c.line(h(e[0] - w / 2 - 0.4, e[1] + 2), h(e[0] + w / 2, e[1] + 2), 'baudSkinDeep', false);
    }
  }
  const brow = k === 'focus' || k === 'grit' || k === 'shout' ? 1.6 : k === 'hurt' || k === 'out' ? -1.4 : k === 'smile' ? 0 : -0.4;
  c.line(h(near[0] - 3, near[1] + 4.4 + brow * 0.6), h(near[0] + 2.4, near[1] + 4.4 - brow), 'slate', false, 2);
  c.line(h(far[0] - 1.4, far[1] + 4.4 - brow), h(far[0] + 1.8, far[1] + 4.4 + brow * 0.4), 'slate', false, 2);
  // Half-moon glasses, on a thin brass frame.
  c.line(h(near[0] - 3, near[1] - 2.6), h(near[0] + 2.2, near[1] - 2.6), 'warn', false);
  c.line(h(far[0] - 1.6, far[1] - 2.6), h(far[0] + 2.2, far[1] - 2.6), 'warn', false);
  c.line(h(near[0] - 3, near[1] - 2.6), h(near[0] - 6, near[1] - 0.6), 'warn', false);
  // The lines of many night shifts, then the mouth.
  c.line(h(0.6, -7.6), h(2, -10), 'baudSkinDark', false);
  if (k === 'shout') {
    c.oval(...h(7.2, -10), 2.8, 2.4, 'mouth', j.skullTurn);
    quad(7.4, -8.6, 4, 1.2, 'tooth');
  } else if (k === 'grit' || k === 'hurt') {
    quad(7.4, -9.8, 5.2, 2.4, 'mouth');
    quad(7.4, -9.8, 4.2, 1.4, 'tooth');
  } else if (k === 'smile') {
    c.line(h(4.6, -9), h(7, -10.6), 'mouth', false);
    c.line(h(7, -10.6), h(10.6, -8.8), 'mouth', false);
  } else if (k === 'out') c.oval(...h(7.4, -10), 2, 1.6, 'mouth', j.skullTurn);
  else c.line(h(5.4, -9.8), h(9.4, -9.8), 'mouth', false);
  c.stamp();
}
