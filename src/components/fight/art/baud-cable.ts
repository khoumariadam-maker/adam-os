// Baud's cable: a coiled phone cord with a receiver at the end. It is a real thing that hangs, swings and cracks, so each
// drawing says where it runs. After the Overclock it is braided glass fibre, and her coat is patched like a switchboard.

import type { Cel, Pt } from './cel';
import { placer } from './limbs';
import type { Shade } from './palette';
import type { Joints, Pose, V } from './pose';

export interface Lie {
  /** Whose hand it runs out of. */
  near: boolean;
  /** From the hand to the receiver, in the units of a pose. */
  path?: readonly V[];
  /** The path is counted from the hand, and hangs from it. */
  hangs?: boolean;
  /** Which way the receiver points, degrees up from straight ahead; left out: on along the cable. */
  end?: number;
  /** Nothing at the end: it goes on outside the drawing. */
  open?: boolean;
  /** Loops over the forearm: how many, and how far they hang. */
  arm?: readonly [number, number];
}

/** Every line her poses use. A pose names its own with `prop`. */
const LIES: Lie[] = [];
export const lay = (l: Lie): number => LIES.push(l) - 1;
export const lieOf = (p: Pose): Lie | undefined => LIES[p.prop];

const RAD = Math.PI / 180;

/** A smooth line through all points, a step of about a pixel at a time. */
function smooth(pts: readonly Pt[]): Pt[] {
  const out: Pt[] = [pts[0]];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b, d, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    const n = Math.max(2, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / 1.4));
    for (let k = 1; k <= n; k++) {
      const u = k / n;
      const w = (m: 0 | 1) => 0.5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * u * u + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * u * u * u);
      out.push([w(0), w(1)]);
    }
  }
  return out;
}

/** The cord itself: a round line with the turns of its coil across it. As fibre: two bright strands plaited round each other. */
export function cord(c: Cel, pts: readonly Pt[], r = 1.7, fibre = false, tick = 0): Pt[] {
  const line = smooth(pts);
  for (let i = 0; i + 1 < line.length; i++) c.bone(line[i], line[i + 1], r, r, fibre ? 'cobaltPale' : 'lavender');
  let run = fibre ? tick * 3 : 0;
  for (let i = 1; i < line.length; i++) {
    const [dx, dy] = [line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]];
    const d = Math.hypot(dx, dy) || 0.001;
    run += d;
    if (fibre) {
      const w = Math.sin(run * 0.55) * r * 0.8;
      c.dot([line[i][0] - (dy / d) * w, line[i][1] + (dx / d) * w], 'white', true, r > 1.4 ? 2 : 1, 1);
      c.dot([line[i][0] + (dy / d) * w, line[i][1] - (dx / d) * w], run % 26 < 8 ? 'yellow' : 'lavender', true);
      continue;
    }
    if (run < 4) continue;
    run -= 4;
    const [nx, ny] = [(-dy / d) * (r + 0.4), (dx / d) * (r + 0.4)];
    c.line([line[i][0] - nx - dx / d, line[i][1] - ny - dy / d], [line[i][0] + nx + dx / d, line[i][1] + ny + dy / d], 'baudCord');
  }
  return line;
}

/** Which way is down for her, one unit long, in the cell. */
const sag = (j: Joints): Pt => {
  const [o, l] = [j.body(0, 0), j.body(0, -1)];
  return [l[0] - o[0], l[1] - o[1]];
};

/** Loops of cord over the forearm from a to b. */
export function loops(c: Cel, j: Joints, a: Pt, b: Pt, [n, hang]: readonly [number, number], p: Pose, fibre: boolean, tick: number): void {
  const [gx, gy] = sag(j);
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? 0.12 + (i / (n - 1)) * 0.56 : 0.45;
    const top: Pt = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4];
    const sway = Math.sin((tick / 5) * Math.PI + i) * 0.8 - p.wind[0] * j.face * 0.8;
    const h = hang * (i % 2 ? 0.86 : 1);
    // An oval that hangs from the arm.
    const ring = Array.from({ length: 9 }, (_, k): Pt => {
      const [x, y] = [Math.sin((k / 8) * 6.283) * 4.6, (0.5 - Math.cos((k / 8) * 6.283) * 0.5) * h];
      return [top[0] + x + gx * y + sway * (y / h), top[1] + gy * y];
    });
    cord(c, ring, 1.1, fibre, tick);
    c.stamp('baudCoatDeep');
  }
}

/** The cord from the hand, and the receiver at its end. */
export function whip(c: Cel, j: Joints, p: Pose, lie: Lie, from: Pt, fibre: boolean, tick: number): void {
  const sway = Math.sin((tick / 5) * Math.PI) * 0.8 - p.wind[0] * 0.7;
  const [o, ex, ey] = [j.body(0, 0), j.body(1, 0), j.body(0, 1)];
  const far = lie.path!.length;
  const pts = lie.path!.map(([x, y], i): Pt => {
    if (!lie.hangs) return j.body(x, y);
    const u = x + (sway * (i + 1)) / far;
    return [from[0] + (ex[0] - o[0]) * u + (ey[0] - o[0]) * y, from[1] + (ex[1] - o[1]) * u + (ey[1] - o[1]) * y];
  });
  // It never hangs lower than the drawing goes: then the last bit of cable gives.
  const down = lie.end !== undefined ? Math.sin(j.face * (p.rot - lie.end) * RAD) * j.face : 0;
  const last = pts[pts.length - 1];
  const low = last[1] + Math.max(3, down * 19 + 3 * Math.abs(1 - Math.abs(down))) - 133;
  if (low > 0 && !lie.open) pts[pts.length - 1] = [last[0], last[1] - low];
  const line = cord(c, [from, ...pts], 1.7, fibre, tick);
  c.stamp('base');
  if (lie.open) return;
  const [z, y] = [line[line.length - 1], line[Math.max(0, line.length - 4)]];
  const turn = lie.end !== undefined ? j.face * (p.rot - lie.end) * RAD : j.face === 1 ? Math.atan2(z[1] - y[1], z[0] - y[0]) : -Math.atan2(z[1] - y[1], y[0] - z[0]);
  phone(c, z, turn, j.face, fibre);
}

/** The receiver, drawn from the end the cord goes into. In the form it shines. */
export function phone(c: Cel, at: Pt, turn: number, face: 1 | -1, lit: boolean): void {
  const q = placer(at, turn, face);
  const [mid, light, dark, holes]: Shade[] = lit ? ['lavender', 'white', 'cobaltPale', 'spidey'] : ['hood', 'white', 'hoodDark', 'seamDark'];
  c.poly([q(1, 4), q(4, 5.6), q(13, 5.6), q(16, 4), q(16, 1.6), q(12, 2.4), q(5, 2.4), q(1, 1.6)], mid);
  c.poly([q(-1, 4), q(5, 4), q(4.4, -3), q(-0.4, -3)], mid);
  c.poly([q(12, 4), q(18, 4), q(17.4, -3), q(12.6, -3)], mid);
  c.shade({ mid, light, dark, line: 'base' }, 2);
  c.poly([q(-1, -1.6), q(5, -1.6), q(5, -4), q(-1, -4)], holes, true);
  c.poly([q(12, -1.6), q(18, -1.6), q(18, -4), q(12, -4)], holes, true);
  c.stamp('base');
}

/** A patch cord: from socket to socket, how far it hangs through, its colour. */
interface Patch { from: Pt; to: Pt; slack: number; c: Shade }

/** Thin cords of light that hang between two sockets each, like bunting: they swing when she moves, and pulses run through. */
export function patches(c: Cel, list: readonly Patch[], p: Pose, face: 1 | -1, tick: number): void {
  list.forEach(({ from, to, slack, c: tone }, i) => {
    const swing = Math.sin((tick / 5) * Math.PI + i * 1.3) * 1.2 - p.wind[0] * face * 0.8;
    // What hangs is always pulled down by the same floor, whichever way she lies.
    const lift = Math.min(slack * 0.8, Math.max(0, -p.wind[1]) * 0.4) - Math.max(0, p.wind[1]) * 0.9;
    const n = Math.max(8, Math.round((Math.hypot(to[0] - from[0], to[1] - from[1]) + slack * 1.6) / 1.2));
    const at = (k: number): Pt => {
      const u = k / n;
      const h = 4 * u * (1 - u);
      return [from[0] + (to[0] - from[0]) * u + swing * h, Math.min(127, from[1] + (to[1] - from[1]) * u + (slack + lift) * h)];
    };
    for (let k = 0; k < n; k++) c.line(at(k), at(k + 1), (k + tick * 2 + i * 5) % 17 < 5 ? 'white' : tone, false);
    c.stamp('base');
    for (const [x, y] of [from, to]) c.dot([x - 1, y - 1], 'warn', false, 2, 2);
    c.stamp('base');
  });
}
