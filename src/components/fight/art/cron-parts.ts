// What Cron is put together from: the dial on his head, the two hands he fights with, and the wheels behind it all.

import type { Cel, Pt, Stuff } from './cel';
import type { Shade } from './palette';
import type { Look } from './pose';

export type Place = (x: number, y: number) => Pt;
export const BRASS: Stuff = { mid: 'cronBrass', light: 'yellow', dark: 'warnDark', line: 'base' };
export const BRASS_FAR: Stuff = { mid: 'warnDark', light: 'cronBrass', dark: 'hairDeep', line: 'base' };
const STEEL: Stuff = { mid: 'cronSteel', light: 'white', dark: 'cronSteelDark', line: 'base' };
const STEEL_FAR: Stuff = { mid: 'cronSteelDark', light: 'cronSteel', dark: 'cronGlowDark', line: 'base' };

/** How far each blade reaches from the hand that holds it. */
export const LONG = 37;
export const SHORT = 23;

/** One hand of the clock: a slim shaft, a leaf with a hole in it, a point, and a ring behind the grip to balance it. */
export function blade(c: Cel, q: Place, long: boolean, near: boolean, form: boolean): void {
  const s = near ? STEEL : STEEL_FAR;
  const n = long ? LONG : SHORT;
  const w = long ? 1.5 : 1.9;
  const leaf = long ? 13 : 12;
  const wide = long ? 4.2 : 5;
  c.poly([q(2, w), q(n - leaf, w * 0.8), q(n - leaf + 3.4, wide), q(n - 5, w), q(n, 0), q(n - 5, -w), q(n - leaf + 3.4, -wide), q(n - leaf, -w * 0.8), q(2, -w)], s.mid);
  c.shade(s, 1);
  c.line(q(5, 0.4), q(n - leaf - 1, 0.4), s.light ?? s.mid);
  c.poly([q(n - leaf + 1.8, 0.4), q(n - leaf + 3.8, 1.7), q(n - leaf + 6, 0.2), q(n - leaf + 3.8, -1.7)], form ? 'white' : 'base', true);
  if (form) c.line(q(3, 0), q(n, 0), 'white');
  c.stamp('base');
  // The guard is a small brass disc: the axle it once turned on.
  const b = near ? BRASS : BRASS_FAR;
  const [x, y] = q(3.4, 0);
  c.oval(x, y, 2.9, 2.9, b.mid);
  c.shade(b, 1);
  c.stamp('base');
  const [rx, ry] = q(-7.4, 0);
  c.bone(q(-2, 0), q(-5, 0), 1.2, 1.2, s.mid);
  c.oval(rx, ry, 3.2, 3.2, s.mid);
  c.shade(s, 1);
  c.oval(rx, ry, 1.2, 1.2, 'base', 0, true);
  c.stamp('base');
}

/** A wheel with teeth, straight from the front. `spin` in radians. */
export function cog(c: Cel, [x, y]: Pt, r: number, teeth: number, spin: number, s: Stuff, hole: Shade): void {
  const pts: Pt[] = [];
  for (let i = 0; i < teeth; i++) for (const [d, k] of [[-0.3, r], [-0.2, r + r * 0.16 + 1], [0.2, r + r * 0.16 + 1], [0.3, r]] as const) {
    const a = spin + ((i + d) / teeth) * Math.PI * 2;
    pts.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
  }
  c.poly(pts, s.mid);
  c.shade(s, 1);
  c.oval(x, y, r * 0.62, r * 0.62, hole, 0, true);
  for (let i = 0; i < 3; i++) {
    const a = spin + (i / 3) * Math.PI;
    c.line([x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7], [x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7], s.mid, true, r > 8 ? 2 : 1);
  }
  c.oval(x, y, r * 0.2, r * 0.2, s.light ?? s.mid, 0, true);
}

/** A great wheel one can see through: a ring with teeth, and three spokes. */
export function wheel(c: Cel, [x, y]: Pt, inner: number, outer: number, teeth: number, spin: number): void {
  const at = (a: number, r: number): Pt => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  for (let i = 0; i < 3; i++) c.bone(at(spin + (i / 3) * Math.PI, inner + 1), at(spin + (i / 3) * Math.PI + Math.PI, inner + 1), 1.5, 1.5, 'cronBrass');
  const rim: Pt[] = [];
  for (let i = 0; i <= teeth; i++) for (const [d, r] of [[-0.3, outer - 4], [-0.2, outer], [0.2, outer], [0.3, outer - 4]] as const) if (i < teeth || d === -0.3) rim.push(at(spin + ((i + d) / teeth) * Math.PI * 2, r));
  const hole: Pt[] = [];
  for (let i = 0; i <= 32; i++) hole.push(at(spin - (0.3 / teeth) * Math.PI * 2 - (i / 32) * Math.PI * 2, inner));
  c.poly([...rim, ...hole], 'cronBrass');
  c.shade(BRASS, 1);
}

const RAD = Math.PI / 180;
/** The hat: a watch face, tipped so that one can read it. `at`: its middle. Its small hands really go round. */
export function dial(c: Cel, at: Pt, turn: number, face: 1 | -1, tick: number, lit: boolean, still: boolean): void {
  const [rx, ry] = [23, 8.8];
  const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
  // A place on it: `deg` clockwise from twelve, `r` 0 to 1.
  const on = (deg: number, r: number): Pt => {
    const [x, y] = [Math.sin(deg * RAD) * rx * r * face, -Math.cos(deg * RAD) * ry * r];
    return [at[0] + x * cs - y * sn, at[1] + x * sn + y * cs];
  };
  // The knob to wind him up, at the back.
  const knob = on(-62, 1.16);
  c.oval(knob[0], knob[1], 3.4, 3, 'cronBrass', turn);
  c.shade(BRASS, 1);
  c.stamp('base');
  // The case, seen a little from below: a thick brass rim.
  c.oval(at[0], at[1] + 2.6, rx, ry, 'warnDark', turn);
  c.stamp('base');
  c.oval(at[0], at[1], rx, ry, 'cronBrass', turn);
  c.shade(BRASS, 2);
  c.oval(at[0], at[1], rx - 2.6, ry - 1.9, lit ? 'cronIvoryDark' : 'cronCoatDeep', turn, true);
  c.oval(at[0] - 0.5, at[1] - 0.6, rx - 3.4, ry - 2.6, lit ? 'cronIvory' : 'cronCoatDark', turn, true);
  for (let i = 0; i < 12; i++) {
    const big = i % 3 === 0;
    const col: Shade = lit ? 'cronCoatDeep' : big ? 'cronIvory' : 'cronIvoryDeep';
    const p = on(i * 30, 0.78);
    if (big) c.dot([p[0] - (i % 6 ? 1.5 : 0.5), p[1] - (i % 6 ? 0.5 : 1)], col, true, i % 6 ? 3 : 2, i % 6 ? 2 : 2);
    else c.dot(p, col, true, 1, 1);
  }
  const min = still ? 60 : tick * 45;
  const hour = still ? -60 : -60 + tick * 45 / 12;
  c.line(on(min + 180, 0.14), on(min, 0.66), lit ? 'cronCoat' : 'cronIvory', true, 2);
  c.line(on(0, 0), on(hour, 0.44), lit ? 'cronCoat' : 'cronIvory', true, 2);
  c.dot([at[0] - 1, at[1] - 1], lit ? 'red' : 'cronBrass', true, 3, 2);
  c.stamp('base');
}

/** Ivory, in the shadow of the hat. The eyes are lamps; the moustache is two small hands, and they tell his mood. */
export function mask(c: Cel, h: Place, look: Look, lit: boolean): void {
  c.poly([h(-7, 9), h(-8.6, -1), h(-6.4, -7.4), h(-0.6, -11.6), h(5, -12.4), h(9, -9), h(11.4, -2.4), h(11.4, 9)], 'cronIvory');
  c.shade({ mid: 'cronIvory', dark: 'cronIvoryDark', line: 'base' }, 3);
  // The ear is a screw.
  c.poly([h(-9, 9), h(-9, -8), h(-4.6, -9), h(-3.4, 9)], 'cronIvoryDark', true);
  c.dot(h(-6.4, 0), 'cronBrass', true, 3, 3);
  c.line(h(-6.4, 0), h(-5, -1.6), 'hairDeep');
  // The shadow of the brim.
  c.poly([h(-9, 9), h(13, 9), h(13, 4), h(-9, 4.6)], lit ? 'cronIvoryDark' : 'cronIvoryDeep', true);
  // A dark band across, with the lamps in it.
  c.poly([h(-1.4, 5), h(13, 5), h(12.6, -1.8), h(9, -2.6), h(6.6, -1.8), h(1, -2.6), h(-1.4, -0.6)], 'base', true);
  lamps(c, h, look, lit);
  // The moustache: where the two hands point.
  const [a, b] = look === 'smile' ? [40, 42] : look === 'calm' ? [8, 8] : look === 'focus' ? [-4, 18] : look === 'grit' ? [-22, -20] : look === 'shout' ? [24, 26] : look === 'hurt' ? [30, -40] : look === 'down' ? [-52, -54] : [-84, -66];
  if (look === 'shout' || look === 'hurt') c.poly([h(3.6, -5.6), h(9, -5.6), h(8.4, look === 'shout' ? -10.6 : -9), h(4.4, look === 'shout' ? -10.4 : -9)], 'base', true);
  else if (look === 'grit') c.line(h(4, -8.4), h(8.6, -8.4), 'base');
  c.stamp('base');
  const o: Pt = h(6.6, -5);
  const hair = (deg: number, side: number, n: number) => {
    const [x, y] = [Math.cos(deg * RAD) * side, Math.sin(deg * RAD)];
    c.poly([h(6.6, -4), h(6.6 + x * n * 0.55 - y * 1.7 * side, -5 + y * n * 0.55 + Math.abs(x) * 1.9), h(6.6 + x * n, -5 + y * n), h(6.6 + x * n * 0.55 + y * 1.4 * side, -5 + y * n * 0.55 - Math.abs(x) * 1.5), h(6.6, -6)], 'cronCoatDeep');
  };
  hair(a, -1, 10.6);
  hair(b, 1, 8.4);
  c.dot([o[0] - 1, o[1] - 1], 'cronBrass', true, 2, 2);
  c.stamp();
}

function lamps(c: Cel, h: Place, look: Look, lit: boolean): void {
  const col: Shade = lit ? 'white' : 'yellow';
  for (const [x, w] of [[2.8, 1], [9.6, 0.8]] as const) {
    const y = 1.2;
    if (look === 'out') c.line(h(x - 2, y - 0.6), h(x + 2, y - 0.6), 'cronIvoryDeep');
    else if (look === 'hurt') {
      const s = x < 6 ? 1 : -1;
      c.line(h(x - 2 * s, y + 2), h(x + 1.4 * s, y), col);
      c.line(h(x - 2 * s, y - 2), h(x + 1.4 * s, y), col);
    } else if (look === 'smile') {
      c.line(h(x - 2.4 * w, y - 1), h(x, y + 1.4), col, true, 2);
      c.line(h(x, y + 1.4), h(x + 2.4 * w, y - 1), col, true, 2);
    } else {
      const [t, slant] = look === 'shout' ? [3, 1.4] : look === 'grit' ? [1.2, 1.6] : look === 'focus' ? [1.6, 1.3] : look === 'down' ? [0.2, -0.8] : [2, 0];
      const drop = look === 'down' ? 1.2 : 0;
      c.poly([h(x - 2.4 * w, y + t + slant * 0.6 - drop), h(x + 2.2 * w, y + t - slant - drop), h(x + 2.2 * w, y - 1.6 - drop), h(x - 2.4 * w, y - 1.6 - drop)], col, true);
    }
  }
}
