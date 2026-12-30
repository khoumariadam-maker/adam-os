// Pixel Spider, as he lives on the desktop: cream jacket, brown hair, a dark mask with cobalt lines and
// big white eyes. Longer legs than there, because here he fights.

import type { Cel, Pt, Stuff } from './cel';
import { along, assemble, hand, placer, shoe, twoBones } from './limbs';
import { cape, seams, sleeve } from './spider-form';
import { props, propsBehind } from './spider-props';
import { solve, type Frame, type Joints, type Pose } from './pose';

const FRAME: Frame = { thigh: 13.5, shin: 13, upper: 11, fore: 10.5, back: 20, neck: 14, shoulder: 8.6, pelvis: 4.6, drop: 4, ankle: 5, skull: 1.16 };

const SKIN: Stuff = { mid: 'skin', light: 'skinLight', dark: 'skinDark', line: 'skinDeep' };
const HAIR: Stuff = { mid: 'hair', light: 'hairLight', dark: 'hairDeep', line: 'base' };
const HOOD: Stuff = { mid: 'hood', dark: 'hoodDark', line: 'seamDark' };
const HOOD_FAR: Stuff = { mid: 'hoodDark', light: 'hoodMid', dark: 'seamDark', line: 'base' };
const PANTS: Stuff = { mid: 'trouser', light: 'trouserLight', dark: 'pantsDark', line: 'base' };
const PANTS_FAR: Stuff = { mid: 'pants', dark: 'pantsDark', line: 'base' };
const SHOE: Stuff = { mid: 'shoe', dark: 'shoeDark', line: 'base' };
const SHOE_FAR: Stuff = { mid: 'shoeDark', light: 'shoe', dark: 'seamDark', line: 'base' };

/** What `prop` means: see PROP in spider-props.ts. `form`: Webmaster. */
export function drawSpider(c: Cel, p: Pose, face: 1 | -1, tick = 0, form = false): void {
  const j = solve(p, FRAME, face);
  if (form) cape(c, j, p, tick);
  propsBehind(c, j, p);
  assemble(c, j, p, {
    arm: (near) => (form ? sleeve(c, j, p, near) : arm(c, j, p, near)),
    leg: (near) => leg(c, j, near, form),
    torso: () => torso(c, j, p, form),
    head: () => head(c, j, p, form),
  });
  props(c, j, p, tick);
}

function leg(c: Cel, j: Joints, near: boolean, form: boolean): void {
  const [hip, knee, foot, toe] = near ? [j.nHip, j.nKnee, j.nFoot, j.nToe] : [j.fHip, j.fKnee, j.fFoot, j.fToe];
  twoBones(c, hip, knee, foot, [6.2, 5, 3.8], near ? PANTS : PANTS_FAR);
  if (form) {
    c.line(hip, knee, near ? 'lavender' : 'cobaltPale');
    c.line(knee, foot, near ? 'lavender' : 'cobaltPale');
  }
  c.stamp('base');
  shoe(c, foot, toe, j.face, FRAME.ankle, near ? SHOE : SHOE_FAR, near ? 'shoeDark' : 'seamDark', form ? (near ? 'spiderGlow' : 'cobaltPale') : near ? 'accDark' : 'pantsDark');
  c.stamp('base');
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const turn = along(b, d, j.face);
  twoBones(c, a, b, d, [5.8, 5.4, 4.8], near ? HOOD : HOOD_FAR);
  const q = placer(d, turn, j.face);
  // A fold at the elbow, a ribbed cuff.
  c.line(b, placer(b, turn, j.face)(2.4, 2.6), near ? 'hoodMid' : 'seamDark');
  c.poly([q(-0.6, 7), q(8, 7), q(8, -7), q(-0.6, -7)], near ? 'seam' : 'seamDark', true);
  c.stamp(near ? 'seamDark' : 'base');
  hand(c, q(4.2, 0), turn, j.face, near ? p.ns : p.fs, SKIN, 1.08);
  c.stamp('base');
}

function torso(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const t = j.chest;
  const [wx, wy] = [p.wind[0] * 0.7, p.wind[1] * 0.6];
  c.bone(t(0.5, 17), t(1.4, 23), 3.6, 3.4, 'maskNavy');
  c.stamp();
  c.poly([t(-9.4, 17.4), t(-5.5, 20.6), t(5.5, 20.8), t(9.4, 17.4), t(10, 10), t(9.6, 3), t(9, -2.6), t(0, -3.4), t(-9 - wx, -2.8 + wy), t(-10 - wx * 0.4, 3), t(-10, 10)], 'hood');
  c.shade(HOOD, 4);
  // Dark shirt in the opening, then the front seam and a pocket.
  c.poly([t(2.4, 21), t(8.6, 21), t(6.2, 13.4)], 'shirt', true);
  c.line(t(6.2, 13.4), t(6.4, -4), 'seam');
  c.line(t(-3.4, 8), t(-6, 1.4), 'hoodDark');
  c.line(t(-3.4, 8), t(2, 8), 'hoodMid');
  if (form) seams(c, j);
  c.poly([t(-14, -1), t(14, -0.6), t(14, -5), t(-14, -5)], 'seam', true);
  c.stamp('base');
  // The hood, down on his shoulders.
  c.poly([t(-9.4 - wx * 0.5, 16.4), t(-10 - wx * 0.8, 21 + wy), t(-6, 24), t(-1, 21.6), t(2.6, 17), t(-2, 16)], 'hoodMid');
  c.shade({ mid: 'hoodMid', light: 'hood', dark: 'hoodDark', line: 'seamDark' }, 2);
  c.stamp('seamDark');
}

function head(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const h = j.skull;
  const turn = j.skullTurn;
  const [bx, by] = p.wind;
  // Hair behind, then the masked head.
  c.poly([h(-4, 12), h(-12.4, 8), h(-14.6 - bx * 0.4, 1 + by * 0.4), h(-13.4 - bx, -5.4 + by), h(-10.4, -4.8), h(-9.6 - bx * 0.7, -8.6 + by), h(-6, -7), h(0, 6)], 'hair');
  c.shade(HAIR, 3);
  c.stamp('base');
  c.oval(...h(1.6, -1), 11.6, 10.6, 'mask', turn);
  c.poly([h(-8, -3), h(-5, -9.6), h(2, -13.4), h(8, -13.2), h(12, -8.6), h(13.2, -2), h(4, 2)], 'mask');
  c.shade({ mid: 'mask', dark: 'maskNavy', line: 'base' }, 2, 0);
  mask(c, j, p, form);
  c.stamp('base');
  // The fringe, softer than Adam's: that is how the mascot wears it.
  c.poly([
    h(-9.8, -3.4), h(-12.6, 1), h(-14.4 - bx * 0.2, 6), h(-14 - bx * 0.4, 11 + by * 0.3), h(-9.4, 14.8), h(-3, 16.6 + by * 0.3), h(4, 16.8 + by * 0.3), h(10, 15), h(14.2, 11.4), h(15.8, 6.8), h(14.8, 3 + by * 0.2),
    h(12.8, 5.4), h(11.4, 3.2), h(8.6, 7), h(6.2, 4), h(3.4, 7), h(0, 3.2), h(-2.4, 5.4), h(-5.8, 0.4), h(-6.4, 3), h(-8, -0.6),
  ], 'hair');
  c.shade(HAIR, 3, 0);
  for (const [ax, ay, ex, ey] of [[-9.6, 9, -5.6, 12.6], [-8, 8, -5.6, 10.4], [-2, 14, 3.4, 14], [-0.6, 12.4, 2.4, 12.6], [7, 12.8, 11, 10]]) c.line(h(ax, ay), h(ex, ey), 'hairLight', true);
  for (const [ax, ay, ex, ey] of [[-10.4, 5, -8.6, 0.6], [-4.2, 8.6, -3, 3.4], [2.6, 11, 3.8, 7], [8.8, 10, 9, 5.4], [-6.4, 6.4, -6, 3.6]]) c.line(h(ax, ay), h(ex, ey), 'hairDeep', true);
  c.stamp('hairDeep');
}

function mask(c: Cel, j: Joints, p: Pose, form: boolean): void {
  const h = j.skull;
  const turn = j.skullTurn;
  const k = p.look;
  const [web, webDark] = form ? (['lavender', 'cobaltPale'] as const) : (['web', 'webDark'] as const);
  // Lines: one down the middle, the rest run out from it.
  c.line(h(7.8, 8), h(7.4, -7.4), web, true, 2);
  c.line(h(-1, 4.6), h(7, 6.4), webDark);
  c.line(h(-9, -5), h(-2.6, -8.4), web);
  c.line(h(-6.6, -9), h(1.4, -9), web);
  c.line(h(-3.4, -5), h(-5, -10), webDark);
  c.line(h(9.6, -8.4), h(12.6, -7), web);
  c.line(h(8.6, 4.4), h(12.6, 6.6), web);
  const eyes: Array<readonly [Pt, number, number, number]> = [[[1.4, -1.8], 5, 5.4, -1], [[11.2, -1.8], 2.9, 5, 1]];
  for (const [e, rx, ry, side] of eyes) {
    const [x, y] = e;
    if (k === 'hurt') {
      c.line(h(x - rx + 1.4, y + 2.6), h(x + 1.6, y), 'eye', true, 2);
      c.line(h(x - rx + 1.4, y - 2.6), h(x + 1.6, y), 'eye', true, 2);
    } else if (k === 'out') {
      c.line(h(x - 2.4, y + 2.4), h(x + 2.4, y - 2.4), 'eye', true, 2);
      c.line(h(x - 2.4, y - 2.4), h(x + 2.4, y + 2.4), 'eye', true, 2);
    } else if (k === 'smile') {
      c.line(h(x - rx + 1.4, y - 1.4), h(x, y + 1.4), 'eye', true, 2);
      c.line(h(x, y + 1.4), h(x + rx - 1, y - 1.4), 'eye', true, 2);
    } else {
      c.oval(...h(x, y), rx, ry, 'eye', turn + j.face * side * 0.16, true);
      c.line(h(x - rx * 0.5, y - ry + 1), h(x + rx * 0.5, y - ry + 1), 'eyeShade');
      // A lid makes the big eyes look determined.
      const lid = k === 'focus' ? 2.4 : k === 'grit' ? 3.4 : k === 'down' ? 4 : 0;
      if (lid) {
        const [out, inner] = [y + ry + 1.4 - lid * 0.5, y + ry - 0.4 - lid * 1.1];
        c.poly([h(x - rx - 1, y + ry + 3), h(x + rx + 1, y + ry + 3), h(x + rx + 1, side < 0 ? inner : out), h(x - rx - 1, side < 0 ? out : inner)], 'mask', true);
      }
    }
  }
  // The mouth is the only skin that shows.
  const open = k === 'shout' ? 5.6 : k === 'grit' || k === 'hurt' ? 4 : k === 'out' ? 4.4 : 3.4;
  c.poly([h(3.6, -8), h(10.4, -8), h(10.8, -8 - open), h(4, -8 - open)], 'skin', true);
  if (k === 'shout' || k === 'out') c.poly([h(4.8, -9), h(9.8, -9), h(9.4, -7.4 - open), h(5.2, -7.4 - open)], 'mouth', true);
  if (k === 'grit' || k === 'hurt' || k === 'smile' || k === 'shout') c.poly([h(4.8, -9), h(9.8, -9), h(9.8, -10.8), h(4.8, -10.8)], 'tooth', true);
  if (k === 'calm' || k === 'focus' || k === 'down') c.line(h(5, -9.8), h(9.4, -9.6), 'skinDeep');
}
