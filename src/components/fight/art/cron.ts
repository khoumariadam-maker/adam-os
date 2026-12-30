// Cron: a slim clockwork swordsman. His hat is the face of a clock, his blades are its two hands, and a pendulum
// swings at his hip. In his form the dial lights up, the coat goes dark so one can see the works, and a third hand,
// thin and red, never stops going round him.

import type { Cel, Pt, Stuff } from './cel';
import { blade, BRASS, BRASS_FAR, cog, dial, mask, wheel } from './cron-parts';
import { along, assemble, hand, placer, twoBones } from './limbs';
import type { Shade } from './palette';
import { solve, type Frame, type Joints, type Pose } from './pose';

export const FRAME: Frame = { thigh: 15, shin: 15, upper: 12, fore: 12, back: 22, neck: 11.6, shoulder: 8, pelvis: 4, drop: 3.5, ankle: 5, skull: 1.04 };
const RAD = Math.PI / 180;

interface Coat { near: Stuff; far: Stuff; inside: Shade; edge: Shade }
const DUSK: Coat = {
  near: { mid: 'cronCoat', light: 'cronCoatLight', dark: 'cronCoatDark', line: 'base' }, far: { mid: 'cronCoatDark', light: 'cronCoat', dark: 'cronCoatDeep', line: 'base' }, inside: 'cronCoatDeep', edge: 'cronBrass',
};
const NIGHT: Coat = {
  near: { mid: 'cronCoatDeep', light: 'cronGlowDark', dark: 'panel', line: 'base' }, far: { mid: 'cronCoatDeep', light: 'cronCoatDark', dark: 'base', line: 'base' }, inside: 'cronGlowDark', edge: 'cronGlow',
};
const HOSE: Stuff = { mid: 'lavenderDark', light: 'clothDark', dark: 'cronCoatDeep', line: 'base' };
const HOSE_FAR: Stuff = { mid: 'cronCoatDeep', light: 'lavenderDark', dark: 'panel', line: 'base' };
const GLOVE: Stuff = { mid: 'cronIvory', light: 'white', dark: 'cronIvoryDark', line: 'base' };
const GLOVE_FAR: Stuff = { mid: 'cronIvoryDark', light: 'cronIvory', dark: 'cronIvoryDeep', line: 'base' };

/** `prop` holds how each blade sits in its hand (degrees up from the forearm) and which ones he hasn't got just now. */
export const pack = (near: number, far: number, gone: number): number => {
  const w = (d: number) => ((Math.round(d) % 360) + 360) % 360;
  return w(near) + w(far) * 512 + gone * 262144;
};

export function drawCron(c: Cel, p: Pose, face: 1 | -1, tick = 0, form = false): void {
  const j = solve(p, FRAME, face);
  const coat = form ? NIGHT : DUSK;
  if (form) works(c, j, tick);
  tails(c, j, p, coat, false);
  assemble(c, j, p, {
    arm: (near) => arm(c, j, p, near, coat, form),
    leg: (near) => leg(c, j, near),
    torso: () => {
      tails(c, j, p, coat, true);
      torso(c, j, p, coat, tick, form);
    },
    head: () => head(c, j, p, tick, form),
  });
}

/** The long tails of the coat: they start at the waist and end in a point near the heels. */
function tails(c: Cel, j: Joints, p: Pose, coat: Coat, near: boolean): void {
  const [hx, hy] = p.hip;
  const [wx, wy] = p.wind;
  const b = (x: number, y: number) => j.body(hx + x, Math.max(hy + y, 1.5));
  const s = near ? coat.near : coat.far;
  const t = j.chest;
  const lift = near ? 0.9 : 1.25;
  const tip: Pt = b(-(near ? 8 : 15) - wx * 1.6 * lift, -23 + wy * 1.5 * lift);
  const knee = b(-(near ? 9.6 : 12) - wx * 0.8, -11 + wy * 0.6);
  const fold: Pt = b(near ? 0 : -5, -15 + wy * 0.7);
  if (near) c.poly([t(-6.4, 7), knee, tip, fold, b(1.6 - wx * 0.2, -9), t(2, 2), t(2, 7)], s.mid);
  else c.poly([t(-5, 6), knee, tip, fold, t(4, 0)], s.mid);
  c.shade(s, 2);
  c.line(tip, fold, coat.edge);
  c.line(tip, [tip[0] + (knee[0] - tip[0]) * 0.5, tip[1] + (knee[1] - tip[1]) * 0.5], coat.edge);
  c.stamp('base');
}

function leg(c: Cel, j: Joints, near: boolean): void {
  const [hip, knee, foot, toe] = near ? [j.nHip, j.nKnee, j.nFoot, j.nToe] : [j.fHip, j.fKnee, j.fFoot, j.fToe];
  const s = near ? HOSE : HOSE_FAR;
  twoBones(c, hip, knee, foot, [5.4, 4, 3.2], s, 2);
  c.stamp('base');
  // A long shoe with a point and a heel; a spat with a brass button over it.
  const k = placer(foot, toe, j.face);
  const h = -FRAME.ankle;
  c.poly([k(-4, 3), k(3, 3), k(5, -0.6), k(10, -2), k(16, h + 2.4), k(16.4, h + 0.6), k(4, h + 0.6), k(0, h + 1.4), k(-1.6, h), k(-5.6, h), k(-5.4, 0)], near ? 'hairDeep' : 'panel');
  c.shade({ mid: near ? 'hairDeep' : 'panel', light: near ? 'hairLight' : 'panel2', dark: 'panel', line: 'base' }, 1);
  c.stamp('base');
  const g = near ? GLOVE : GLOVE_FAR;
  c.poly([k(-4.4, 5.6), k(3.6, 5.6), k(6.4, -1.4), k(-4.6, -1.8)], g.mid);
  c.shade(g, 2);
  c.dot(k(0.6, 1.6), 'cronBrass', true, 2, 2);
  c.stamp('base');
}

function torso(c: Cel, j: Joints, p: Pose, coat: Coat, tick: number, form: boolean): void {
  const t = j.chest;
  const s = coat.near;
  // Narrow at the waist, padded at the shoulders, cut away in front.
  c.poly([t(-9, 21), t(-9.6, 15), t(-6.6, 7), t(-7.6, 0), t(-6, -4), t(1, -6), t(6.4, -2.6), t(6.2, 5), t(8.6, 13), t(9.4, 21), t(4, 24), t(-4, 24)], s.mid);
  c.shade(s, 3);
  if (form) {
    // The coat stands open: the works, and they run.
    c.poly([t(-3, 20.6), t(7.6, 20.6), t(7.4, 13), t(4.6, 5), t(-0.6, 5), t(-3.6, 13)], 'base', true);
    c.stamp('base');
    cog(c, t(2, 15.6), 4.2, 8, tick * 0.7854, BRASS, 'cronIvory');
    c.stamp('base');
    cog(c, t(3.4, 8), 2.4, 6, -tick * 0.7854, BRASS, 'cronGlow');
    c.stamp('base');
  } else {
    // A waistcoat, two rows of buttons, lapels.
    c.poly([t(0, 22), t(7.6, 22), t(6.4, 12), t(5.4, 4), t(2.4, 4), t(0.4, 12)], 'cronIvoryDeep', true);
    c.line(t(0, 22), t(2.4, 4), 'cronCoatLight');
    for (const y of [17, 12.6, 8.2]) {
      c.dot(t(5, y), 'yellow', true, 2, 2);
      c.dot(t(-2.6, y - 0.6), 'cronBrass', true, 2, 2);
    }
    c.stamp('base');
  }
  // The belt: a chain, and the pendulum that hangs from it.
  c.poly([t(-7, 4.6), t(6.6, 4.6), t(6.6, 1.8), t(-7.4, 1.8)], 'cronBrass');
  c.shade(BRASS, 1);
  c.stamp('base');
  const swing = Math.sin((tick / 8) * Math.PI * 2) * 0.5 - p.wind[0] * 0.07;
  const top = t(-3, 2);
  const n = 11;
  const bob: Pt = [top[0] + Math.sin(swing) * n * j.face, top[1] + Math.cos(swing) * n];
  c.line(top, bob, 'cronBrass', false, 1);
  c.stamp('base');
  c.oval(bob[0], bob[1], 3.2, 3.2, 'cronBrass');
  c.shade(BRASS, 1);
  if (form) c.oval(bob[0], bob[1], 1.6, 1.6, 'white', 0, true);
  c.stamp('base');
  // The collar stands up to his ears.
  c.poly([t(-8, 20), t(-9.4, 29.4), t(-3.4, 27), t(5.4, 26.4), t(8.4, 28), t(7.4, 20.6), t(3, 19.4)], s.mid);
  c.shade(s, 2);
  c.line(t(-9.4, 29.4), t(-3.4, 27), coat.edge);
  c.line(t(-3.4, 27), t(8.4, 27.6), coat.edge);
  c.stamp('base');
}

function arm(c: Cel, j: Joints, p: Pose, near: boolean, coat: Coat, form: boolean): void {
  const [a, b, d] = near ? [j.nSho, j.nElb, j.nHand] : [j.fSho, j.fElb, j.fHand];
  const s = near ? coat.near : coat.far;
  const turn = along(b, d, j.face);
  const gone = Math.floor(p.prop / 262144);
  const deg = near ? p.prop % 512 : Math.floor(p.prop / 512) % 512;
  const has = !(gone & (near ? 1 : 2));
  if (has) blade(c, placer(d, turn - j.face * deg * RAD, j.face), near, near, form);
  twoBones(c, a, b, d, [5.2, 4.2, 4], s, 2);
  if (form) c.line(a, b, 'cronGlow');
  c.stamp('base');
  // A round brass plate on the shoulder; a turned-back cuff.
  const br = near ? BRASS : BRASS_FAR;
  c.oval(a[0], a[1] - 0.6, 5, 4.4, br.mid, j.chestTurn);
  c.shade(br, 2);
  c.dot(a, br.dark, true, 1, 1);
  c.stamp('base');
  const q = placer(d, turn, j.face);
  c.poly([q(-7.4, 5), q(-2.4, 5.6), q(-2.4, -5.6), q(-7.4, -5)], s.light ?? s.mid);
  c.line(q(-2.6, 5.6), q(-2.6, -5.6), br.mid);
  c.stamp('base');
  hand(c, d, turn, j.face, has ? 'grip' : near ? p.ns : p.fs, near ? GLOVE : GLOVE_FAR, 0.94);
  c.stamp('base');
}

function head(c: Cel, j: Joints, p: Pose, tick: number, form: boolean): void {
  mask(c, j.skull, p.look, form);
  // Front down a little: he looks out from under it.
  dial(c, j.skull(-0.6, 14.6), j.skullTurn + j.face * 0.06, j.face, tick, form, p.look === 'out');
}

/** The form: a great wheel stands behind his shoulders, and on it turns a third hand, thin and red, a jump with every tick. */
function works(c: Cel, j: Joints, tick: number): void {
  const [cx, cy] = j.chest(-6, 15);
  // When he is down it stands on the floor behind him.
  const at: Pt = [cx, Math.min(cy, 95)];
  wheel(c, at, 23, 31, 16, (tick * Math.PI) / 64);
  c.stamp('base');
  const a = (tick / 8) * Math.PI * 2;
  const q = placer(at, j.face * a, j.face);
  // Straight up at the first tick, then clockwise the way he looks.
  const r = (x: number, y: number) => q(y, x);
  c.poly([r(-2, -12), r(2, -12), r(1.6, 26), r(3.4, 30), r(0, 43), r(-3.4, 30), r(-1.6, 26)], 'red');
  c.shade({ mid: 'red', light: 'white', dark: 'redCoat', line: 'base' }, 1);
  const [x, y] = r(0, -13);
  c.oval(x, y, 4, 4, 'red');
  c.stamp('base');
}
