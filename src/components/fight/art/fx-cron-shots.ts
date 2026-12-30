// What Cron leaves in the air: seconds that fly, marks that go off later, and the beam that is made of cuts.

import { SHOTS, type Shot } from '@/lib/games/fight';
import { picture, type Ctx } from '../../threadline/kit';
import { drawBeam, type BeamLook, type BeamPen } from './beams';
import { FLOOR, type Around } from './fx';
import { b, cut, gear, hue, noise, on, pointer, tick, type Hue } from './fx-cron-kit';
import { kept, shape, stamp } from './pics';

type Draw = (g: Ctx, s: Shot, x: number, y: number, a: Around) => void;
const of = (a: Around): Hue => hue(a.sprite.twin);
/** Steps since it went off; below 0 while it waits. */
const since = (s: Shot) => s.t - (SHOTS[s.kind].delay ?? 0);

/** One second, thrown: a red hand that turns by eighths, in the ring it was cut from. */
export const second = (twin: boolean) => kept(`crsecond${twin}`, () => Array.from({ length: 8 }, (_, i) => picture(40, 40, (g) => {
  const k = hue(twin);
  const ring = (r: number, c: Parameters<typeof shape>[2]) => shape(g, Array.from({ length: 20 }, (_, n) => on(20, 20, n / 20, r)), c);
  ring(11, 'base');
  ring(10, k.main);
  ring(7.6, 'base');
  ring(6.6, null);
  pointer(g, 20, 20, i / 8 + 0.25, 19, 5.4, 'base', 1, 0.62);
  pointer(g, 20, 20, i / 8 + 0.25, 17, 3.8, 'red', 1, 0.56);
  pointer(g, 20, 20, i / 8 + 0.25, 14, 1.6, 'white', 1, 0.3);
})));

export const flying: Draw = (g, s, x, y, a) => {
  const k = of(a);
  // Behind it: the seconds that are over, as ticks.
  if (!a.calm) for (let i = 1; i < 6; i++) b(g, x - s.vx * (i * 1.9 + 1) - 1, y + s.vy * i * 1.9 - (6 - i), i < 3 ? 3 : 2, (6 - i) * 2, i < 3 ? k.pale : k.main);
  stamp(g, second(a.sprite.twin)[a.calm ? 0 : (s.t >> 1) & 7], x, y, s.face);
};

/** A mark that waits: hairlines through one point and a small dial that runs down. */
const mark = (cuts: ReadonlyArray<readonly [number, number, number]>, small = false): Draw => (g, s, x, y, a) => {
  const k = of(a);
  const t = since(s);
  const wait = SHOTS[s.kind].delay ?? 1;
  const life = SHOTS[s.kind].life - wait;
  if (t < 0) {
    const r = small ? 9 : 13;
    for (let i = 0; i < 12; i++) tick(g, x, y, i / 12, r, 3, 2, i / 12 < s.t / wait ? 'white' : k.main);
    pointer(g, x, y, s.t / wait, r - 3, 2, 'red', 1, 0.2);
  }
  cuts.forEach(([angle, len, w], i) => cut(g, x, y, angle, len, w, t - (t < 0 ? 0 : i), life, k, a.calm));
  // What the cut let out: ticks that fly off along it.
  if (t >= 0 && !a.calm) for (let i = 0; i < 10; i++) {
    const turn = i / 10 + 0.03;
    const [px, py] = on(x, y, turn, 12 + t * (3 + noise(i) * 3));
    if (t < life - 2) tick(g, px, py, turn, 4, 7, 2, i % 2 ? k.main : 'white');
  }
};

/** The copy of a blow: the same circle again, thinner, closing from where it began. */
const echo: Draw = (g, s, x, y, a) => {
  const k = of(a);
  const t = since(s);
  const u = t < 0 ? s.t / (SHOTS[s.kind].delay ?? 1) : 1;
  for (let i = 0; i < 36; i++) {
    if (i / 36 > u) break;
    const long = t < 0 ? 5 : Math.max(0, 22 - t * 2.4);
    tick(g, x, y, 0.4 + i / 36, 48 + (t > 0 ? t * 2 : 0), long, t < 0 ? 2 : 6, t < 0 ? (i % 3 ? k.dark : k.main) : i % 2 ? k.main : 'white');
  }
  if (t >= 0) [0.5, 2.5].forEach((angle) => cut(g, x, y, angle, 108, 9, t, 9, k, a.calm));
};

/** An appointment: a dial on the floor, filled by its hand; then the floor under it is cut out to the ceiling. */
const task = (r: number): Draw => (g, s, x, _y, a) => {
  const k = of(a);
  const floor = FLOOR + a.v.up;
  const t = since(s);
  const wait = SHOTS[s.kind].delay ?? 1;
  const u = Math.min(1, s.t / wait);
  const y = floor + 3;
  if (t < 0) {
    const flat = 0.24;
    shape(g, Array.from({ length: 28 }, (_, i) => on(x, y, i / 28, r + 2, flat)), 'base');
    shape(g, Array.from({ length: 28 }, (_, i) => on(x, y, i / 28, r, flat)), k.night);
    // The slice that is over.
    const n = Math.max(1, Math.round(u * 24));
    shape(g, [[x, y], ...Array.from({ length: n + 1 }, (_, i) => on(x, y, (i / 24) * (u * 24 / n), r - 2, flat))], u > 0.8 ? k.main : k.dark);
    for (let i = 0; i < 12; i++) tick(g, x, y, i / 12, r, 5, 3, i / 12 <= u ? 'white' : k.brass, flat);
    pointer(g, x, y, u, r - 3, 3, 'red', flat, 0.1);
    // Thin lines stand on the rim, higher and higher: this is how tall it will be.
    for (const side of [-1, 1]) for (let h = 0; h < 96 * u; h += 8) b(g, x + side * (r - 1), floor - h - 5, 1, 4, k.main);
    return;
  }
  const life = SHOTS[s.kind].life - wait;
  const open = a.calm ? 0.5 : Math.max(0, 1 - t / life);
  // A shaft with straight sides, and cuts across it one after the other.
  for (const [share, c] of [[1, 'base'], [0.9, k.dark], [0.66, k.main], [0.3, 'white']] as const) {
    const w = r * 0.8 * share * open;
    if (w >= 1) shape(g, [[x - w, floor + 4], [x - w * 0.8, floor - 128], [x, floor - 152 + (1 - share) * 20], [x + w * 0.8, floor - 128], [x + w, floor + 4]], c);
  }
  for (let i = 0; i < 5; i++) if (a.calm || t >= i) cut(g, x, floor - 14 - i * 21, i % 2 ? 0.42 : Math.PI - 0.42, r * 3.1, 8, t - i, 9, k, a.calm);
  for (let i = 0; i < 12; i++) tick(g, x, y, i / 12, r + t * 3, 8, 3, i % 3 ? k.main : 'white', 0.24);
};

/** The dial closes round somebody: twelve hands point at him, and then they are there. */
const shut = (big: number): Draw => (g, s, x, y, a) => {
  const k = of(a);
  const t = since(s);
  const u = a.calm ? 1 : Math.min(1, s.t / (SHOTS[s.kind].delay ?? 1));
  const r = big * (2.1 - u * 1.1);
  for (let i = 0; i < 12; i++) {
    if (i / 12 > u * 1.2) continue;
    const [px, py] = on(x, y, i / 12, r);
    pointer(g, px, py, i / 12 + 0.5, 24, 5, 'base', 1, 0.1);
    pointer(g, px, py, i / 12 + 0.5, 22, 3.4, t >= 0 ? 'white' : i % 3 ? k.main : k.pale, 1, 0.05);
  }
  for (let i = 0; i < 60; i++) if (i / 60 < u) tick(g, x, y, i / 60, r + 4, i % 5 ? 3 : 7, 1.6, i % 5 ? k.main : k.brass);
};

/** A beam cut out of what is there: with every tick a new stroke down its whole length, and short ones across. */
const slices = (n: number, every: number, wide: number): BeamLook => ({
  bare: 'body', muzzle: 'none', head: 'none',
  pattern: (p: BeamPen) => {
    const k = hue(p.a.sprite.twin);
    const beat = p.calm ? 1 : Math.floor(p.s.t / every);
    const in_ = p.calm ? 1 : p.s.t % every;
    const left = Math.min(1, (SHOTS[p.s.kind].life - p.s.t) / 8);
    // Each stroke is as long as the whole beam: a lens that is wide at once, and thin before the next one comes.
    for (let i = n - 1; i >= 0; i--) {
      const id = beat - i;
      if (id < 0) continue;
      const old = (i * every + in_) / (n * every);
      const w = p.h * wide * (1 - old) * left * (id % 3 ? 0.7 : 1);
      const [v0, v1] = [(noise(id) - 0.5) * p.h * 1.5, (noise(id + 40) - 0.5) * p.h * 1.9];
      const at = (u: number, v: number) => [u * p.n, v0 + (v1 - v0) * u + v] as const;
      for (const [share, c] of [[1.25, 'base'], [1, k.dark], [0.7, k.main], [0.36, 'white']] as const) {
        const h = w * share;
        if (h < 0.4) continue;
        p.poly([at(0, 0), at(0.12, h * 0.8), at(0.6, h), at(1.02, 0), at(0.6, -h), at(0.12, -h * 0.8)], c);
      }
    }
    // Across it: where the air has come apart, square and small.
    for (let i = 0; i < Math.floor(p.n / 34); i++) {
      const id = beat * 7 + i;
      if (noise(id) < 0.4) continue;
      const [u, r] = [22 + i * 34 + noise(id + 9) * 14, p.h * (0.9 + noise(id + 3) * 0.9) * left];
      const lean = (noise(id + 5) - 0.5) * 12;
      p.poly([[u - lean, -r], [u + 2 - lean * 0.4, 0], [u + lean, r], [u - 1.4 - lean * 0.4, 0]], in_ < 2 ? 'white' : k.main);
    }
    // At the blade: a dial that jumps one mark with every stroke.
    for (let i = 0; i < 12; i++) {
      const turn = (i / 12) * Math.PI * 2;
      const r = p.h * 2.1 * left;
      const c = i === beat % 12 ? 'red' : i % 3 ? k.main : 'white';
      p.poly([[Math.cos(turn) * r * 0.45 + 30, Math.sin(turn) * r], [Math.cos(turn) * (r - 6) * 0.45 + 30, Math.sin(turn) * (r - 6)], [Math.cos(turn + 0.16) * (r - 6) * 0.45 + 30, Math.sin(turn + 0.16) * (r - 6)], [Math.cos(turn + 0.16) * r * 0.45 + 30, Math.sin(turn + 0.16) * r]], c);
    }
  },
});
const SLICE = slices(3, 5, 0.9);
const DEEP = slices(4, 4, 1.05);

export const CRON_SHOTS: Record<string, Draw> = {
  'cron:tick': flying, 'cron:tock1': flying, 'cron:tock2': flying, 'cron:tock3': flying,
  'cron:quarter': mark([[0, 116, 11], [Math.PI / 2, 84, 7]]),
  'cron:late1': mark([[0.7, 92, 8]], true), 'cron:late2': mark([[2.5, 92, 8]], true), 'cron:late3': mark([[Math.PI / 2, 120, 11], [0.16, 84, 7]], true),
  'cron:echo': echo, 'cron:task': task(27), 'cron:job': task(25), 'cron:dark': shut(48), 'cron:overflow': shut(58),
  'cron:slice': (g, s, x, y, a) => drawBeam(g, s, x, y, a, SLICE),
  'cron:cut': (g, s, x, y, a) => drawBeam(g, s, x, y, a, DEEP),
};
export const CRON_JOBS = [() => void second(false), () => void gear(false, 70, 18, 'cronIvoryDeep'), () => void gear(false, 46, 12, 'cronIvoryDeep')];
