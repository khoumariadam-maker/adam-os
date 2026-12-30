// What leaves Watchdog: the ring, the jaw on its chain, the trap, the torn floor, and its two beams.

import type { Shot } from '@/lib/games/fight';
import { picture, type Ctx } from '../../threadline/kit';
import { drawBeam, type BeamPen } from './beams';
import { sx, sy, type Around, type Fx } from './fx';
import { b, chain, hash, jaw } from './fx-watchdog-kit';
import type { Shade } from './palette';
import { around, kept, shape, stamp } from './pics';

/** The reset pulse: a tall square-cornered ring, notched like a gear. `hot`: off the leash. */
export const ring = (hot = false) => kept(`wd-ring${hot}`, () => [0, 1, 2].map((k) => picture(40, 66, (g) => {
  const ov = (rx: number, ry: number, n = 16) => around(0, 0, n, () => 1).map(([x, y]) => [20 + x * rx, 33 + y * ry] as const);
  shape(g, ov(14.6, 30), 'base');
  shape(g, ov(13, 28), hot ? 'watchdogEmber' : 'warn');
  shape(g, ov(11, 26), hot ? 'hot' : 'yellow');
  shape(g, ov(8.6, 23.4), hot ? 'watchdogCore' : 'white');
  shape(g, ov(6.4, 21), hot ? 'red' : 'warnDark');
  shape(g, ov(5, 19), null);
  for (let i = 0; i < 8; i++) {
    const a = ((i + k / 3) / 8) * Math.PI * 2;
    b(g, 20 + Math.cos(a) * 11.6 - 1.5, 33 + Math.sin(a) * 26 - 1.5, 3, 3, 'base');
    if (hot) b(g, 20 + Math.cos(a) * 16 - 2, 33 + Math.sin(a) * 31 - 2, 3, 3, i % 2 ? 'yellow' : 'hot');
  }
})));

/** The trap: flat, half up, wide open with a light in it. */
export const trap = () => kept('wd-trap', () => [0, 1, 2].map((k) => picture(40, 26, (g) => {
  const high = [4, 10, 15][k];
  for (const side of [1, -1]) {
    const x = (d: number) => 20 + side * d;
    const jawLine = [[2, 21], [9, 20], [14 + k, 20 - high * 0.6], [13 + k * 1.4, 21 - high]] as const;
    shape(g, [...jawLine.map(([d, y]) => [x(d), y - 1.6] as const), ...jawLine.slice().reverse().map(([d, y]) => [x(d + 4.4), y + 3.4] as const)], 'base');
    shape(g, [...jawLine.map(([d, y]) => [x(d + 1), y] as const), ...jawLine.slice().reverse().map(([d, y]) => [x(d + 3.2), y + 2.2] as const)], side > 0 ? 'warnDark' : 'warn');
    for (let i = 0; i < 3; i++) {
      const [d, y] = [6.4 + i * 3.4 + k * (i * 0.5), 18.6 - high * [0.1, 0.42, 0.86][i]];
      shape(g, [[x(d + 3), y - 2.4], [x(d - 2.4), y - 3.4], [x(d + 2), y + 2.4]], 'white');
    }
  }
  b(g, 8, 20, 24, 5, 'base');
  b(g, 9, 21, 22, 3, 'metal');
  b(g, 9, 21, 22, 1, 'metalLight');
  b(g, 17, 18, 6, 4, 'base');
  b(g, 18, 19, 4, 2, k === 2 ? 'red' : 'warnDark');
})));

function fetch(g: Ctx, s: Shot, x: number, y: number, a: Around, twin: boolean): void {
  const { f, v } = a;
  const from: readonly [number, number] = [sx(v, f.x + f.face * 56), sy(v, f.y + 40)];
  // While the other one is being pulled, the jaw is where he is: it has him.
  const foe = a.w.fighters[1 - f.side];
  const holds = s.hitsLeft <= 0 && (foe.state === 'hurt' || foe.state === 'blockstun');
  if (holds) [x, y] = [sx(v, foe.x - f.face * 10), sy(v, foe.y + 40)];
  const open = s.back || holds ? 2 : s.t < 3 ? 1 : 0;
  // It flies with its mouth ahead, and comes home backwards.
  const face = (holds ? Math.sign(foe.x - f.x) || s.face : s.back ? -Math.sign(s.vx) || s.face : s.face) as 1 | -1;
  const wave = a.calm ? 0 : Math.sin(a.t * 0.7) * (s.back || holds ? 1 : 4);
  for (const d of twin ? [-12, 12] : [0]) {
    chain(g, from[0], from[1] + d * 0.4, x - face * 12, y + d, wave * (d < 0 ? -1 : 1));
    stamp(g, jaw()[open], x + face * 4, y + d, face);
  }
}

/** The trace of a heart: flat, a small step, up, far down, up again, flat. In shares of the beam's height. */
const BEAT: ReadonlyArray<readonly [number, number]> = [[0, 0], [10, 0], [14, 0.24], [18, 0], [23, 0], [27, 0.92], [33, -0.86], [38, 0.42], [42, 0], [54, 0]];
const CYCLE = 76;
/** A swelling that runs outwards with every beat. */
const pulseShape = (wide: number) => (u: number, t: number) => {
  const k = (((u - t * 6.4) % CYCLE) + CYCLE) % CYCLE;
  return k < 40 ? 0.74 + wide * Math.sin((k / 40) * Math.PI) ** 2 : 0.74;
};
const trace = (c: Shade, thick: number) => (p: BeamPen) => {
  const first = ((p.t * 6.4) % CYCLE) - CYCLE;
  for (let at = first; at < p.n; at += CYCLE) {
    for (let i = 1; i < BEAT.length; i++) {
      const [[u0, v0], [u1, v1]] = [BEAT[i - 1], BEAT[i]];
      p.line(at + u0, v0 * p.h * 0.9 - 1, at + u1, v1 * p.h * 0.9 - 1, c, thick);
    }
    p.line(at + 54, -1, at + CYCLE, -1, c, thick);
  }
};
/** The two open doors of the chest, with the light forcing them apart. */
const doors = (hot: boolean) => (p: BeamPen) => {
  const r = p.h * 1.25 + 3;
  p.poly([[-7, r], [5, r + 2], [5, -r - 2], [-7, -r]], 'base');
  p.poly([[-5, r - 2], [3, r], [3, -r], [-5, 2 - r]], hot ? 'hot' : 'warn');
  p.poly([[-4, r * 0.62], [5, r * 0.8], [5, -r * 0.8], [-4, -r * 0.62]], 'white');
  for (const d of [1, -1]) {
    p.poly([[-2, d * (r - 1)], [15, d * (r + 5)], [17, d * (r + 1)], [2, d * (r - 5)]], 'base');
    p.poly([[0, d * (r - 1.6)], [14, d * (r + 3.4)], [15, d * (r + 1.4)], [2, d * (r - 3.6)]], 'metalLight');
  }
};
/** A flat front with claws: it takes hold before it burns. */
const grip = (p: BeamPen) => {
  const h = p.h;
  p.poly([[p.n - 4, h * 1.3], [p.n + 7, h * 1.7], [p.n + 10, h * 0.7], [p.n + 3, h * 0.5], [p.n + 3, -h * 0.5], [p.n + 10, -h * 0.7], [p.n + 7, -h * 1.7], [p.n - 4, -h * 1.3]], 'base');
  p.poly([[p.n - 5, h * 1.1], [p.n + 6, h * 1.45], [p.n + 8, h * 0.8], [p.n + 1, h * 0.5], [p.n + 1, -h * 0.5], [p.n + 8, -h * 0.8], [p.n + 6, -h * 1.45], [p.n - 5, -h * 1.1]], p.glow[0]);
  p.poly([[p.n - 6, h * 0.6], [p.n + 1, h * 0.4], [p.n + 1, -h * 0.4], [p.n - 6, -h * 0.6]], 'white');
};

/** Hard Reset: as high as itself, straight as a wall, with steps running along both edges. */
function reset(g: Ctx, s: Shot, x: number, y: number, a: Around): void {
  drawBeam(g, s, x, y, a, {
    shape: (u, t) => ((((u - t * 7) % 48) + 48) % 48 < 24 ? 1 : 0.84), grain: 8, fill: [0.86, 0.56, 0.3],
    colours: [a.glow[2], a.glow[0], 'watchdogCore', 'white'], muzzle: doors(false), head: 'flat',
    pattern: (p) => {
      for (let i = -1; i * 34 < p.n; i++) {
        const u = i * 34 + ((p.t * 9) % 34);
        for (const d of [1, -1]) p.box(u, d * p.h * 0.7 - 2, 14, 4, d > 0 ? 'white' : a.glow[2]);
      }
    },
  });
}

/** Slabs of the floor that stand up one after another, with fire in the gaps. */
function rift(g: Ctx, s: Shot, x: number, y: number, a: Around): void {
  const floor = sy(a.v, 0);
  for (let i = 4; i >= 0; i--) {
    const at = x - s.face * i * 13;
    const high = [34, 40, 28, 16, 7][i] * Math.min(1, (s.t + 1) / 3);
    if ((at - sx(a.v, a.f.x)) * s.face < 40) continue;
    const lean = s.face * (6 - i);
    shape(g, [[at - 9, floor + 2], [at - 6 + lean, floor - high], [at + 5 + lean, floor - high * 0.86], [at + 9, floor + 2]], 'base');
    shape(g, [[at - 7, floor + 1], [at - 4.6 + lean, floor - high + 2.4], [at + 3.4 + lean, floor - high * 0.86 + 2], [at + 7, floor + 1]], i < 2 ? 'watchdogEmber' : 'metalDeep');
    shape(g, [[at - 4, floor + 1], [at - 2 + lean, floor - high * 0.8], [at + 1 + lean, floor - high * 0.7], [at + 2, floor + 1]], i < 2 ? 'yellow' : 'watchdogEmber');
    if (!a.calm) b(g, at + lean + (hash(i + s.t) - 0.5) * 16, floor - high - 4 - hash(i * 3 + s.t) * 12, 3, 3, i % 2 ? 'yellow' : 'hot');
  }
}

export const WATCHDOG_SHOTS: Fx['shots'] = {
  'watchdog:ring': (g, s, x, y, a) => stamp(g, ring(a.f.form)[((a.calm ? 0 : a.t) >> 2) % 3], x, y, s.face),
  'watchdog:fetch': (g, s, x, y, a) => fetch(g, s, x, y, a, false),
  'watchdog:fetch2': (g, s, x, y, a) => fetch(g, s, x, y, a, true),
  'watchdog:post': (g, s, x, y, a) => {
    const floor = sy(a.v, 0);
    g.drawImage(trap()[s.t < 10 ? 0 : s.t < 20 ? 1 : 2], Math.round(x) - 20, floor - 22);
    // A light that says: armed.
    if (s.t > 22 && (a.calm || s.t % 32 < 16)) b(g, x - 1, floor - 5, 3, 2, 'white');
  },
  'watchdog:heart': (g, s, x, y, a) => drawBeam(g, s, x, y, a, { shape: pulseShape(0.34), pattern: trace(a.glow[2], 3), fill: [0.84, 0.6, 0], muzzle: doors(false), head: 'round' }),
  'watchdog:heart2': (g, s, x, y, a) => drawBeam(g, s, x, y, a, {
    shape: pulseShape(0.5), pattern: (p) => (trace('watchdogEmber', 5)(p), trace('white', 2)(p)), fill: [0.82, 0.56, 0], colours: ['watchdogEmber', a.glow[0], 'watchdogCore', 'white'], muzzle: doors(true), head: grip,
  }),
  'watchdog:reset': reset,
  'watchdog:rift': rift,
};
