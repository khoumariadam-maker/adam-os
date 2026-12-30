// What leaves Null: pointers, cuts, blocks that go off, copies that go off, and a beam you could read.

import { SHOTS, type Shot } from '@/lib/games/fight';
import { picture, type Ctx } from '../../threadline/kit';
import { drawBeam, type BeamPen } from './beams';
import { sy, type Around, type Fx } from './fx';
import { b, copy, cube, dump, DUMP_W, hash, print, second } from './fx-null-kit';
import type { Shade } from './palette';
import { kept, shape, stamp, type P2 } from './pics';

/** A mouse pointer that has lost its mouse. It tips the way it flies. */
export const pointer = (stray = false) => kept(`pointer${stray}`, () => [-2, -1, 0, 1, 2].map((k) => picture(28, 28, (g) => {
  const a = k * 0.3;
  const q = (x: number, y: number): P2 => [14 + x * Math.cos(a) + y * Math.sin(a), 14 + x * Math.sin(a) - y * Math.cos(a)];
  shape(g, [q(12.6, 0), q(-6, 10.6), q(-3.4, 3.4), q(-12.6, 3.6), q(-12.6, -3.6), q(-3.4, -3.4), q(-6, -10.6)], 'base');
  shape(g, [q(10.4, 0), q(-4, 8), q(-1.4, 1.8), q(-11, 2), q(-11, -2), q(-1.4, -1.8), q(-4, -8)], stray ? 'red' : 'white');
  shape(g, [q(-2, 1), q(-11, 1.8), q(-11, -2), q(-2, -1.4)], stray ? 'white' : 'red');
})));

/** The cut: one stroke, falling apart into blocks at its ends. */
export const slice = () => kept('slice', () => [0, 1].map((k) => picture(48, 58, (g) => {
  shape(g, [[10, 2], [30, 16], [38, 32], [30, 46], [12, 56], [24, 42], [28, 30], [22, 16]], 'blood');
  shape(g, [[12, 4], [32, 18], [40, 31], [32, 45], [14, 54], [28, 42], [32, 30], [26, 17]], 'red');
  shape(g, [[22, 11], [36, 23], [40, 31], [35, 41], [24, 49], [32, 40], [35, 31], [31, 21]], 'white');
  for (const [x, y, s] of [[4, 6, 4], [8 - k * 3, 14, 3], [3, 48, 3], [9 - k * 3, 40, 4], [15, 28 + k * 3, 3]]) b(g, x, y, s, s, 'red');
})));

const fly = (stray: boolean) => (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const tip = Math.max(0, Math.min(4, 2 + Math.round(-s.vy * 1.2)));
  for (const [d, k] of [[13, 4], [20, 3], [26, 2]] as const) b(g, x - s.face * d - k / 2, y + (s.vy * d) / 4 - k / 2, k, k, d === 13 ? a.glow[0] : a.glow[2]);
  stamp(g, pointer(stray)[tip], x, y, s.face);
};

/** Blocks thrown out from the middle, `u` from 0 to 1. */
function pop(g: Ctx, x: number, y: number, rx: number, ry: number, u: number, n: number, c: Shade): void {
  if (u < 0 || u >= 1) return;
  for (let i = 0; i < n; i++) {
    const turn = (i / n) * 6.283 + hash(i) * 0.7;
    const r = (0.3 + 0.8 * Math.sqrt(u)) * (0.75 + hash(i + 40) * 0.5);
    cube(g, x + Math.cos(turn) * rx * r, y - Math.sin(turn) * ry * r, (4 + hash(i + 9) * 7) * (1 - u) + 1, i % 3 ? c : 'white', i % 3 ? 'white' : null);
  }
}

/** Double Free: an empty place in the shape of a block that closes round him, and then is given back at once. */
function free(g: Ctx, s: Shot, x: number, y: number, a: Around): void {
  const wait = SHOTS[s.kind].delay ?? 0;
  if (s.t < wait) {
    const u = s.t / wait;
    const r = 44 - u * 24;
    const c: Shade = !a.calm && s.t > wait - 9 && s.t % 4 < 2 ? 'white' : a.glow[0];
    // Four corners that come nearer.
    for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      b(g, x + i * r - (i > 0 ? 9 : 0), y + j * r - (j > 0 ? 3 : 0), 9, 3, c);
      b(g, x + i * r - (i > 0 ? 3 : 0), y + j * r - (j > 0 ? 9 : 0), 3, 9, c);
    }
    print(g, 'FREE', x - 7, y - r - 8, c);
    if (s.t > 6) print(g, 'FREE', x - 7, y + r + 4, c);
    return;
  }
  const u = (s.t - wait) / 10;
  if (u < 0.35) {
    b(g, x - 24, y - 40, 48, 80, a.glow[0]);
    b(g, x - 18, y - 34, 36, 68, 'white');
  }
  pop(g, x, y, 46, 58, u, 16, a.glow[0]);
}

/** Fork Bomb: 1, 3, 9. Each block swells, shakes, and goes off; and there are more. */
const fork = (n: number, wide: number, size: number) => (g: Ctx, s: Shot, x: number, _y: number, a: Around) => {
  const floor = sy(a.v, 0);
  const life = SHOTS[s.kind].life;
  const born = Math.min(1, (s.t + 1) / 5);
  const late = s.t > life - 7;
  for (let i = 0; i < n; i++) {
    const off = n === 1 ? 0 : (i / (n - 1) - 0.5) * wide;
    const high = n > 4 ? Math.abs(Math.sin(i * 1.9)) * 18 : n > 1 && i === 1 ? 12 : 0;
    const shake = a.calm ? 0 : ((s.t + i) % 4 < 2 ? 1 : -1) * (s.t > life - 14 ? 1 : 0);
    const [cx, cy] = [x + off * born + shake, floor - (size / 2 + high) * born];
    if (late) {
      pop(g, cx, cy, size * 1.3, size * 1.2, (s.t - life + 7) / 7, 6, a.glow[0]);
      continue;
    }
    cube(g, cx, cy, size * (0.4 + born * 0.6), (i + (s.t >> 3)) % 2 ? a.glow[0] : 'clothDeep', 'white');
    if (size > 11) print(g, String(n > 1 ? i + 1 : 1), cx - 1, cy - 2, 'white');
  }
};

/** Use After Free: he still stands there. Then a corner is missing, then the middle, then it is over. */
function double(g: Ctx, s: Shot, x: number, _y: number, a: Around): void {
  const spec = SHOTS[s.kind];
  const wait = spec.delay ?? 0;
  const foot = sy(a.v, s.y - 38);
  const twin = second(a.glow);
  if (s.t < wait) {
    const u = s.t / wait;
    const quick = u > 0.7 ? 4 : 10;
    const slip = a.calm || s.t % quick > 1 ? 0 : s.face * 4;
    copy(g, u > 0.8 && (a.calm || s.t % 6 < 3) ? 'part' : u > 0.4 ? 'hot' : 'left', x + slip, foot, s.face, twin);
    // The bar over its head: what is left of its second.
    const w = 34;
    b(g, x - w / 2 - 1, foot - 92, w + 2, 6, 'base');
    b(g, x - w / 2, foot - 91, w * (1 - u), 4, u > 0.7 ? 'white' : a.glow[0]);
    return;
  }
  const u = (s.t - wait) / (spec.life - wait);
  const [cy, r] = [foot - 40, spec.w / 2];
  if (u < 0.3) {
    b(g, x - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8, 'base');
    b(g, x - r * 0.84, cy - r * 0.84, r * 1.68, r * 1.68, a.glow[0]);
    b(g, x - r * 0.6, cy - r * 0.6, r * 1.2, r * 1.2, 'white');
  } else for (const [k, c] of [[1, a.glow[0]], [0.7, a.glow[2]]] as const) {
    // A frame that grows and gets thinner.
    const [q, thick] = [r * (0.7 + u * 0.5) * k, Math.max(1, 7 * (1 - u))];
    b(g, x - q, cy - q, q * 2, thick, c);
    b(g, x - q, cy + q - thick, q * 2, thick, c);
    b(g, x - q, cy - q, thick, q * 2, c);
    b(g, x + q - thick, cy - q, thick, q * 2, c);
  }
  pop(g, x, cy, r * 1.25, r * 1.2, u, 20, a.glow[0]);
}

const LINE = 7;
/** Stack Trace: lines of text on bars, stacked. Every line runs at its own speed, and none ends where the others do. */
const trace = (g: Ctx, x: number, y: number, a: Around) => (p: BeamPen) => {
  const rows = Math.max(1, Math.round((p.h * 2) / LINE));
  const f = p.s.face;
  for (let i = 0; i < rows; i++) {
    const v = (i - (rows - 1) / 2) * LINE;
    const hot = i % 2 === (rows > 4 ? 1 : 0);
    const end = p.n - (p.n < SHOTS[p.s.kind].w - 2 ? 0 : hash(i * 3 + 1) * 26);
    const start = hash(i * 7) * 10;
    p.box(start - 1, v - 4.5, end - start + 1, 9, 'base');
    p.box(start, v - 3.5, end - start, 7, hot ? a.glow[0] : 'nullVoid');
    // Now and then a line slips.
    const slip = a.calm || (p.t + i * 7) % 23 > 2 ? 0 : 2;
    const [l, w] = [Math.round(f > 0 ? x + start + 2 : x - end), Math.round(end - start - 3)];
    if (w < 6) continue;
    const from = Math.round((((-f * p.t * (4 + hash(i) * 4) + i * 90) % (DUMP_W / 2)) + DUMP_W / 2) % (DUMP_W / 2));
    g.drawImage(dump(hot ? 'white' : a.glow[0])[i % 7], from, 0, w, 5, l, Math.round(y - v - 2.5 + slip), w, 5);
  }
};
/** The hole it comes out of: a bracket in front of his face. */
const bracket = (p: BeamPen) => {
  const r = p.h + 7;
  for (const [k, c] of [[2, 'base'], [0, p.glow[0]]] as const) {
    p.poly([[-6 - k, r + k], [7 + k, r + k], [7 + k, r - 4 - k], [0 + k, r - 4 - k], [0 + k, 4 + k - r], [7 + k, 4 + k - r], [7 + k, -r - k], [-6 - k, -r - k]], c);
  }
  p.poly([[-4, r - 2], [-2, r - 2], [-2, 2 - r], [-4, 2 - r]], 'white');
};
const beam = (g: Ctx, s: Shot, x: number, y: number, a: Around) => drawBeam(g, s, x, y, a, { bare: 'body', pattern: trace(g, x, y, a), muzzle: bracket, head: 'none' });

export const NULL_SHOTS: Fx['shots'] = {
  'null:pointer': fly(false),
  'null:stray': fly(true),
  'null:slice': (g, s, x, y, a) => stamp(g, slice()[((a.calm ? 0 : a.t) >> 1) & 1], x, y, s.face),
  'null:free': free,
  'null:fork': fork(1, 0, 16),
  'null:fork2': fork(3, 44, 14),
  'null:fork3': fork(9, 108, 11),
  'null:double': double,
  'null:double2': double,
  'null:trace': beam,
  'null:trace2': beam,
};
