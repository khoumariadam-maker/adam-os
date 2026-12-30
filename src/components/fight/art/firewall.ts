// Firewall: a gate that learned to walk. A coat laid in bricks from the shoulders to the shins, a coping of stone
// across the top with teeth like a wall, a furnace door on each forearm, and a helmet with a stovepipe, a slit, and
// fire behind the slit. In its form the bricks are burnt black, every joint glows, and the visor stands open.

import type { Cel, Pt, Stuff } from './cel';
import { blocks, bricks, fireFace, mid, type Course } from './firewall-parts';
import { along, assemble, placer, twoBones } from './limbs';
import type { Shade } from './palette';
import { solve, type Frame, type Joints, type Pose } from './pose';

const FRAME: Frame = { thigh: 13, shin: 12.5, upper: 13.5, fore: 13.5, back: 26, neck: 12.5, shoulder: 19.5, pelvis: 9, drop: 5, ankle: 5.5, skull: 1.16 };

const IRON: Stuff = { mid: 'firewallIron', light: 'firewallIronLight', dark: 'firewallIronDark', line: 'base' };
const IRON_FAR: Stuff = { mid: 'firewallIronDark', light: 'firewallIron', dark: 'panel', line: 'base' };
const STONE: Stuff = { mid: 'hoodDark', light: 'hoodMid', dark: 'seamDark', line: 'base' };
const STONE_FAR: Stuff = { mid: 'seamDark', light: 'hoodDark', dark: 'hair', line: 'base' };
const LEATHER: Stuff = { mid: 'hair', light: 'hairLight', dark: 'hairDeep', line: 'base' };
const LEATHER_FAR: Stuff = { mid: 'hairDeep', light: 'hair', dark: 'panel', line: 'base' };

/** What the coat is made of: clay with dark joints, or coal with fire in them. */
interface Coat { near: Stuff; far: Stuff; joint: Shade; jointFar: Shade; odd: Shade; lining: Shade }
const CLAY: Coat = {
  near: { mid: 'firewallBrick', light: 'firewallBrickLight', dark: 'firewallBrickDark', line: 'firewallJoint' },
  far: { mid: 'firewallBrickDark', light: 'firewallBrick', dark: 'hair', line: 'base' }, joint: 'firewallJoint', jointFar: 'firewallJoint', odd: 'firewallBrickLight', lining: 'hairDeep',
};
const COAL: Coat = {
  near: { mid: 'firewallCoal', light: 'firewallCoalLight', dark: 'firewallCoalDark', line: 'base' },
  far: { mid: 'firewallCoalDark', light: 'firewallCoal', dark: 'base', line: 'base' }, joint: 'hot', jointFar: 'firewallEmber', odd: 'firewallCoalLight', lining: 'firewallEmber',
};

/** `prop`: which furnace doors stand open: 1 the near one, 2 the far one, 3 both. */
export function drawFirewall(c: Cel, p: Pose, face: 1 | -1, tick = 0, form = false): void {
  const j = solve(p, FRAME, face);
  const coat = form ? COAL : CLAY;
  if (form) mantle(c, j, p, tick);
  lining(c, j, p, coat);
  assemble(c, j, p, {
    arm: (near) => arm(c, j, p, near, coat, tick, form),
    leg: (near) => leg(c, j, near),
    torso: () => torso(c, j, p, coat, form),
    head: () => head(c, j, p, tick, form),
  });
}

/** The coat from the shoulders to the hem, as cross-sections: its back edge and its front edge. */
function courses(j: Joints, p: Pose): Course[] {
  const t = j.chest;
  const f = j.face;
  const [wx, wy] = p.wind;
  const w = 1 + Math.abs(p.twist) * 0.04;
  // The skirt hangs on whichever leg is further back or further ahead.
  const [back, front] = (j.nKnee[0] - j.fKnee[0]) * f < 0 ? [[j.nKnee, j.nFoot], [j.fKnee, j.fFoot]] : [[j.fKnee, j.fFoot], [j.nKnee, j.nFoot]];
  const kb: Pt = [back[0][0] - f * (9.4 + wx * 0.35), back[0][1] - wy * 0.3];
  const kf: Pt = [front[0][0] + f * 8, front[0][1]];
  const hb = mid(back[0], back[1], 0.86);
  const hf = mid(front[0], front[1], 0.8);
  return [
    [t(-17 * w, 24.6), t(17.6 * w, 24.6)], [t(-17, 13), t(17.4, 13)], [t(-14.6, 2), t(15.2, 2)],
    [kb, kf], [[hb[0] - f * (10.4 + wx * 0.8), hb[1] - wy * 0.7], [hf[0] + f * 9, hf[1]]],
  ];
}

/** The inside of the skirt, behind the legs. */
function lining(c: Cel, j: Joints, p: Pose, coat: Coat): void {
  const s = courses(j, p);
  c.poly([s[2][0], s[2][1], s[3][1], [s[4][1][0], s[4][1][1] - 3], [s[4][0][0], s[4][0][1] - 3], s[3][0]], coat.lining);
  c.stamp('base');
}

function leg(c: Cel, j: Joints, near: boolean): void {
  const [hip, knee, foot, toe] = near ? [j.nHip, j.nKnee, j.nFoot, j.nToe] : [j.fHip, j.fKnee, j.fFoot, j.fToe];
  twoBones(c, hip, knee, foot, [6.4, 5.4, 4.8], near ? LEATHER : LEATHER_FAR);
  c.stamp('base');
  // An iron boot, square at the toe like the foot of a stove.
  const s = near ? IRON : IRON_FAR;
  const k = placer(foot, toe, j.face);
  const h = -FRAME.ankle;
  c.poly([k(-6.6, 5), k(5, 5), k(6, 1.4), k(12, 0.6), k(13, h + 1), k(13, h), k(-7.4, h), k(-7.4, 1)], s.mid);
  c.shade(s, 2);
  c.poly([k(-9, h + 2), k(15, h + 2), k(15, h - 1), k(-9, h - 1)], near ? 'firewallIronDark' : 'panel', true);
  c.line(k(5.4, 4), k(5.8, h + 2), s.dark);
  c.stamp('base');
}

function torso(c: Cel, j: Joints, p: Pose, coat: Coat, form: boolean): void {
  const t = j.chest;
  const s = courses(j, p);
  const hem = (u: number, up: number): Pt => {
    const q = mid(s[4][0], s[4][1], u);
    return [q[0], q[1] - up];
  };
  c.poly([...s.map((x) => x[0]), hem(0.34, -1.4), hem(0.7, -0.6), ...s.map((x) => x[1]).reverse()], coat.near.mid);
  c.shade(coat.near, 4);
  bricks(c, s, 6, 4, coat.joint, coat.odd);
  // Where the coat closes: one line from the throat to the hem.
  const seam = (i: number, u = 0.7): Pt => mid(s[i][0], s[i][1], u);
  for (let i = 0; i < 4; i++) c.line(seam(i), seam(i + 1), form ? 'yellow' : 'base', true, form ? 2 : 1);
  // The hem is bound in iron: it has to hang straight in any wind.
  c.poly([hem(-0.1, 3), hem(1.1, 3), hem(1.1, -4), hem(-0.1, -4)], 'firewallIronDark', true);
  c.line(hem(-0.1, 3), hem(1.1, 3), 'firewallIron');
  c.stamp('base');
  // Two gate hinges of iron, one across the chest and one round the waist.
  for (const [y, from, to] of [[14.6, -10, 13], [3, -15.6, 16]] as const) {
    c.poly([t(from, y + 1.9), t(to, y + 1.9), t(to, y - 1.7), t(from, y - 1.7)], 'firewallIron');
    c.shade(IRON, 1);
    for (let x = from + 3; x < to; x += 5) c.dot(t(x, y + 0.6), 'firewallIronLight', true, 1, 1);
    c.stamp('base');
  }
  // The bolt itself.
  c.poly([t(3.6, 7), t(8.8, 7), t(8.8, 0), t(3.6, 0)], 'firewallIronLight');
  c.shade({ mid: 'firewallIronLight', light: 'slate', dark: 'firewallIron', line: 'base' }, 2);
  c.dot(t(5.6, 4.4), form ? 'white' : 'base', true, 2, 3);
  c.stamp('base');
  // The coping: a course of stone over the shoulders, with teeth at both ends.
  c.poly([t(-18.4, 20), t(-19.8, 25), t(-19.4, 31), t(-13, 31.4), t(-13, 27.4), t(-6.4, 27.4), t(7, 27.4), t(13, 27.4), t(13, 31.4), t(19.4, 31), t(20, 25), t(18.6, 20)], 'hoodDark');
  c.shade(STONE, 3);
  for (const x of [-9, 1, 11]) c.line(t(x, 27), t(x + 0.4, 20), 'seamDark');
  c.stamp('base');
}

/** The furnace on the forearm, seen from its side: shut, with a glow in the slots, or with the door swung back. */
function furnace(c: Cel, q: (x: number, y: number) => Pt, open: boolean, near: boolean, tick: number, form: boolean): void {
  const s = near ? IRON : IRON_FAR;
  if (open) {
    // The leaf stands off the arm, lit from inside.
    c.poly([q(-3, 9), q(-7.4, 20), q(9, 23), q(13.4, 10.4)], s.mid);
    c.shade(s, 2);
    c.poly([q(-0.6, 10.6), q(-3.8, 18), q(7.4, 20), q(10.6, 11.6)], near ? 'firewallEmber' : 'hotDark', true);
    c.stamp('base');
  }
  // An arched door, wider than the arm it hangs on.
  c.poly([q(-6, 8), q(-3, 11), q(9.4, 11), q(13.4, 8.4), q(15.4, 4), q(15.4, -4), q(13.4, -8.4), q(9.4, -11), q(-3, -11), q(-6, -8)], s.mid);
  c.shade(s, 3);
  if (open) {
    c.poly([q(-3, 8), q(9, 8), q(12.4, 4), q(12.4, -4), q(9, -8), q(-3, -8)], 'hotDark', true);
    blocks(c, q, [-2.6, -7.6, 11.4, 7.4], tick, near);
  } else {
    // A frame, three slots with a glow in them, rivets in the corners, a latch.
    c.poly([q(-3.4, 8), q(9, 8), q(12.4, 4), q(12.4, -4), q(9, -8), q(-3.4, -8)], s.dark, true);
    c.poly([q(-2.4, 7), q(8.4, 7), q(11.4, 3.6), q(11.4, -3.6), q(8.4, -7), q(-2.4, -7)], s.mid, true);
    for (const x of [0.4, 4, 7.6]) c.line(q(x, 4), q(x, -4), form ? 'yellow' : near ? 'hot' : 'firewallEmber', true, 2);
    for (const y of [9.2, -9.6]) for (const x of [-2.6, 8]) c.dot(q(x, y), s.light ?? s.mid, true, 2, 1);
    c.poly([q(-7, 2), q(-2.6, 2), q(-2.6, -2), q(-7, -2)], s.light ?? s.mid, true);
  }
  c.stamp('base');
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean, coat: Coat, tick: number, form: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const turn = along(b, d, j.face);
  twoBones(c, a, b, d, [7.6, 7.2, 6], near ? coat.near : coat.far);
  // The sleeve is laid in bricks too.
  const u = placer(a, along(a, b, j.face), j.face);
  const joint = near ? coat.joint : coat.jointFar;
  for (const x of [4, 8.6]) c.line(u(x, 8), u(x, -8), joint);
  c.line(u(-2, 1.6), u(4, 1.6), joint);
  c.line(u(4, -2), u(8.6, -2), joint);
  c.line(u(8.6, 2), u(13, 2), joint);
  c.stamp('base');
  // The hand first, then the door over the wrist.
  mitt(c, placer(d, turn, j.face), near ? p.ns : p.fs, near);
  furnace(c, placer(b, turn, j.face), near ? (p.prop & 1) > 0 : (p.prop & 2) > 0, near, tick, form);
  // A tooth of the coping sits on the shoulder.
  const up = placer(a, j.chestTurn * j.face * 0.7, j.face);
  const st = near ? STONE : STONE_FAR;
  c.poly([up(-9, -2.4), up(-9.6, 4), up(-9.2, 10.4), up(-3.4, 10.6), up(-3.4, 6.8), up(3.4, 6.8), up(3.4, 10.6), up(9.2, 10.4), up(9.6, 4), up(8.6, -2.4)], st.mid);
  c.shade(st, 3);
  c.line(up(0, 6), up(0, -2), st.dark);
  c.stamp('base');
}

/** A leather mitt: a slab when closed, a wide palm when open. */
function mitt(c: Cel, h: (x: number, y: number) => Pt, shape: Pose['ns'], near: boolean): void {
  const s = near ? LEATHER : LEATHER_FAR;
  if (shape === 'open' || shape === 'flat') {
    for (const y of [4.8, 1.4, -2]) c.bone(h(4, y * 0.8), h(11.4, y + 0.6), 1.9, 1.7, s.mid);
    c.bone(h(1.4, 3), h(4, 8.4), 1.9, 1.6, s.mid);
    c.poly([h(-1, 5.4), h(6, 6), h(6.4, -4.4), h(-1, -5)], s.mid);
    c.shade(s, 2);
    c.poly([h(1, 2.6), h(5, 2.6), h(5, -2), h(1, -2)], s.dark, true);
  } else {
    c.poly([h(-1, 5.6), h(2, 6.8), h(8.6, 6), h(10, 3.6), h(9.6, -4.6), h(7, -6.2), h(-1, -5.4)], s.mid);
    c.shade(s, 2);
    for (const y of [2.6, -1.2]) c.line(h(6, y), h(10, y), s.dark);
  }
  c.stamp('base');
}

function head(c: Cel, j: Joints, p: Pose, tick: number, form: boolean): void {
  const h = j.skull;
  // The stovepipe, with a lid.
  c.poly([h(-9.6, 7), h(-9.8, 17), h(-4.4, 17.6), h(-4, 9)], 'firewallIronDark');
  c.shade(IRON_FAR, 2);
  c.stamp('base');
  c.poly([h(-11.6, 16.6), h(-11.6, 19.6), h(-2.6, 20.4), h(-2.6, 17.2)], 'firewallIron');
  c.shade(IRON, 1);
  c.stamp('base');
  // The helmet: an arch, like the mouth of a kiln.
  c.poly([h(-11, -9.4), h(-12.8, -2), h(-12.4, 5), h(-8.6, 11.2), h(-2, 14.2), h(5, 13.6), h(11, 9.6), h(13.6, 3), h(13.4, -5), h(11.4, -11), h(2, -12.6), h(-7, -11.6)], 'firewallIron');
  c.shade(IRON, 4);
  // A seam from the top to the jaw, with rivets behind it.
  for (const [x, y] of [[-10.4, 1], [-9, 6.4], [-9.6, -5]]) c.dot(h(x, y), 'firewallIronLight', true, 2, 1);
  c.line(h(-5.6, 13), h(-6.6, -11.6), 'firewallIronDark');
  c.stamp('base');
  fireFace(c, h, p.look, tick, form);
}

/** The mantle of the form: square embers that hang over its shoulders like a cape, three deep, and trail behind it. */
function mantle(c: Cel, j: Joints, p: Pose, tick: number): void {
  const t = j.chest;
  const [wx, wy] = p.wind;
  const n = 12;
  for (let row = 2; row >= 0; row--) for (let i = 0; i < n; i++) {
    // From low on the back, up over the shoulders, and a little way down the front.
    const a = -0.75 + ((i + (row % 2) * 0.5) / n) * 3.6;
    const bob = Math.sin(((tick * 2 + i * 3 + row * 5) / 8) * Math.PI) * 1.3;
    const r = 24 + row * 7.5 + bob;
    const back = Math.cos(a) > 0 ? 1 : 0.86;
    const at = t(-Math.cos(a) * r * back - 1, 19 + Math.sin(a) * r * 0.88);
    const drag = 0.3 + row * 0.45;
    // Lying down it burns on the floor, not through it.
    const [x, y] = [Math.round(at[0] - j.face * wx * drag), Math.min(130, Math.round(at[1] - wy * drag))];
    const s = [10, 6, 3][row];
    const box = (d: number, col: Shade) => c.poly([[x - s / 2 - d, y - s / 2 - d], [x + s / 2 + d, y - s / 2 - d], [x + s / 2 + d, y + s / 2 + d], [x - s / 2 - d, y + s / 2 + d]], col);
    c.smear('under', () => {
      box(1, 'base');
      box(0, row === 2 ? ((i + tick) % 3 ? 'hot' : 'yellow') : row ? 'hot' : 'firewallEmber');
      if (row < 2) box(-1.6, row ? 'yellow' : 'hot');
    });
  }
}
