// The two moments that belong to Baud alone: Hang Up, where a telephone as big as a car stands behind him and the receiver
// comes down on its cradle with him in between, and Full Bandwidth, where every line in the sky carries her voice.

import type { Shot } from '@/lib/games/fight';
import { hash, picture, type Ctx } from '../../threadline/kit';
import { beamEnd, drawBeam } from './beams';
import { sx, sy, type Around } from './fx';
import { bow, cable, channels, handset, hoop, strand } from './fx-baud-wave';
import { C, type Shade } from './palette';
import { around, kept, shape, stamp } from './pics';
import type { Show } from './show';

/** Steps of the super (as in fighters/baud.ts): the telephone comes up, the receiver is let go, it is on the hook, it is over. */
const [COMES, DROPS, DOWN, LEAVES] = [4, 46, 60, 96];
/** How high the middle of the receiver is when it lies on the forks. */
const HOOK = 70;
/** Of the final: the first line lights up, she speaks, the last word. */
const [SPEAKS, LAST] = [18, 98];
/** Where the telephone stands: under whoever is called, and from the moment she lets go it stays there. And where the receiver was last. */
const place = new WeakMap<Show, number>();
const fell = new WeakMap<Show, { t: number; y: number }>();

/** The telephone without its receiver: a sloping body, a dial, two forks to put it on. 132 x 92. */
const telephone = (form: boolean) => kept(`telephone${form}`, () => [picture(134, 94, (g) => {
  const [mid, light, dark, deep]: Shade[] = form ? ['cobaltPale', 'lavender', 'spidey', 'cobaltDark'] : ['baudCoat', 'baudCoatLight', 'baudCoatDark', 'baudCoatDeep'];
  // The forks, then the body.
  for (const x of [32, 90]) {
    shape(g, [[x - 2, 34], [x - 2, 4], [x + 12, 4], [x + 12, 34]], 'base');
    shape(g, [[x, 34], [x, 6], [x + 10, 6], [x + 10, 34]], 'warn');
    shape(g, [[x, 34], [x, 6], [x + 3, 6], [x + 3, 34]], 'yellow');
  }
  shape(g, [[28, 22], [106, 22], [116, 34], [132, 84], [132, 94], [2, 94], [2, 84], [18, 34]], 'base');
  shape(g, [[30, 25], [104, 25], [113, 36], [129, 85], [129, 91], [5, 91], [5, 85], [21, 36]], mid);
  shape(g, [[30, 25], [104, 25], [108, 30], [26, 30]], light);
  shape(g, [[21, 36], [26, 30], [16, 70], [9, 85], [5, 85]], light);
  shape(g, [[113, 36], [129, 85], [129, 91], [100, 91], [104, 40]], dark);
  shape(g, [[5, 85], [129, 85], [129, 91], [5, 91]], deep);
  // The dial: ten holes and a stop.
  shape(g, around(67, 58, 28, () => 29), 'base');
  shape(g, around(67, 58, 28, () => 27), 'hood');
  shape(g, around(66, 57, 28, () => 25), 'white');
  for (let i = 0; i < 10; i++) {
    const a = 0.75 - (i / 10) * 5.3;
    shape(g, around(67 + Math.cos(a) * 19, 58 + Math.sin(a) * 19, 10, () => 4.4), form ? 'spidey' : 'base');
  }
  shape(g, around(67, 58, 16, () => 11), 'base');
  shape(g, around(67, 58, 16, () => 9.5), 'warn');
  shape(g, around(65.6, 56.4, 12, () => 5), 'yellow');
  shape(g, [[84, 72], [94, 80], [91, 83], [81, 75]], 'warnDark');
})])[0];
export const bigJobs = [() => void telephone(false), () => void telephone(true), () => void handset(5.4, false), () => void handset(5.4, true)];

const foeX = (a: Around): number => {
  const shot = a.w.shots.find((s) => s.owner === a.f.side && s.kind === 'baud:hangup');
  const x = shot ? shot.x : a.f.t < DROPS ? a.w.fighters[1 - a.f.side].x : place.get(a.s) ?? a.w.fighters[1 - a.f.side].x;
  place.set(a.s, x);
  return x;
};

export function baudUnder(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return sky(g, a);
  const { t } = a.f;
  if (t < COMES || t > LEAVES + 14) return;
  const x = sx(a.v, foeX(a));
  const floor = sy(a.v, 0);
  // Up out of the floor behind him; it jumps with every ring, and gives when the receiver lands on it.
  const up = t < LEAVES ? 1 - (1 - Math.min(1, (t - COMES) / 12)) ** 2 : 1 - ((t - LEAVES) / 14) ** 2;
  const rings = !a.calm && t > 12 && t < DROPS - 4 && t % 12 < 7;
  const hop = rings ? (t % 4 < 2 ? -3 : 1) : t >= DOWN && t < DOWN + 6 ? 5 : 0;
  const tall = Math.round(94 * up);
  if (tall < 2) return;
  const p = telephone(a.f.form);
  g.drawImage(p, 0, 0, 134, tall, x - 67 + (rings ? (t % 4 < 2 ? 1 : -1) : 0), floor + 4 - tall + hop, 134, tall);
  if (t < DROPS && t > 12) {
    const tones = channels(a);
    for (const d of [1, -1] as const) for (let i = 0; i < 4; i++) {
      const u = (((a.calm ? 6 : t) * 0.045 + i / 4) % 1);
      bow(g, x + d * (64 + u * 90), floor - 66 - u * 14, 46 + u * 90, 10 + u * 12, d, tones[i % tones.length], { thick: u < 0.6 ? 5 : 2, amp: 2.4, turn: t * 0.9 });
    }
  }
}

/** The receiver, as big as a car, on a cable as thick as an arm that goes up out of the picture. */
function big(g: Ctx, a: Around, x: number, y: number): void {
  strand(g, (u) => [x - 52 + Math.sin(u * 16) * 7, y - 20 - u * 200] as const, 110, [[13, 'base'], [9, a.f.form ? 'white' : a.glow[0]]]);
  for (let i = 0; i < 34; i++) {
    g.fillStyle = C[a.glow[2]];
    g.fillRect(Math.round(x - 56 + Math.sin((i / 34) * 16) * 7), Math.round(y - 20 - (i / 34) * 200), 9, 2);
  }
  stamp(g, handset(5.4, a.f.form), x, y, 1);
}

/** While it falls. */
export const hangup = (g: Ctx, _s: Shot, x: number, y: number, a: Around): void => {
  const floor = sy(a.v, 0);
  // Its shadow is there first.
  const near = Math.max(0.25, 1 - (floor - y) / 190);
  shape(g, around(x, floor + 1, 18, () => 66 * near, 0, 0.12), 'base');
  if (!a.calm) for (let i = 0; i < 7; i++) {
    g.fillStyle = C[i % 2 ? 'white' : a.glow[0]];
    g.fillRect(x - 60 + i * 20, y - 60 - hash(i + a.f.t) * 50, 3, 40);
  }
  big(g, a, x, y);
  fell.set(a.s, { t: a.f.t, y: floor - y });
};

export function baudOver(g: Ctx, a: Around): void {
  const { t } = a.f;
  const floor = sy(a.v, 0);
  if (a.f.move === 'final') return voice(g, a);
  if (t <= DROPS || t > LEAVES + 14 || a.w.shots.some((s) => s.owner === a.f.side && s.kind === 'baud:hangup' && !s.gone)) return;
  // It has met him. The last bit it falls with him under it, and then it is on the hook, and nobody lifts it any more.
  const x = sx(a.v, foeX(a));
  const from = fell.get(a.s) ?? { t: DOWN - 6, y: HOOK };
  const low = Math.min(1, Math.max(0, (t - from.t - 1) / 5));
  const since = t - from.t - 6;
  const rest = from.y + (HOOK - from.y) * low;
  const hop = since > 0 && since < 12 && !a.calm ? Math.abs(Math.sin(since * 0.5)) * (10 - since * 0.8) : 0;
  const sinks = t > LEAVES ? ((t - LEAVES) / 14) ** 2 * 120 : 0;
  g.save();
  g.beginPath();
  g.rect(0, 0, a.v.w, floor + 5);
  g.clip();
  if (low < 1) big(g, a, x, floor - rest);
  else stamp(g, handset(5.4, a.f.form), x, floor - rest + (since < 6 ? 5 : 0) - hop + sinks, 1);
  g.restore();
  if (since >= 0 && since < 16) for (const d of [1, -1] as const) for (let i = 0; i < 3; i++) {
    const out = since * 12 - i * 14;
    if (out > 0) bow(g, x + d * (60 + out), floor - 50, 90 + out * 0.4, 14, d, i ? a.glow[0] : 'white', { thick: 8 - i * 2, amp: 2, turn: t });
  }
}

/** Every wire over the town, from pole to pole. At first they only hum. */
function sky(g: Ctx, a: Around): void {
  const { t } = a.f;
  const { v, calm } = a;
  const k = calm ? 0 : t;
  const tones = channels(a);
  const floor = sy(v, 0);
  const loud = t < SPEAKS ? t / SPEAKS * 0.25 : t < LAST ? 1 : Math.max(0, 1 - (t - LAST) / 30);
  // The poles, far off.
  for (let i = 0; i < 4; i++) {
    const px = Math.round((i + 0.5) * (v.w / 4));
    g.fillStyle = C.base;
    g.fillRect(px - 3, 6, 7, floor - 14);
    for (const y of [14, 34, 54]) g.fillRect(px - 26, y, 53, 5);
    g.fillStyle = C.lavenderDark;
    g.fillRect(px - 2, 7, 2, floor - 16);
    for (const y of [14, 34, 54]) {
      g.fillRect(px - 25, y, 51, 1);
      g.fillStyle = C.warn;
      for (const d of [-22, -10, 9, 21]) g.fillRect(px + d, y - 4, 3, 4);
      g.fillStyle = C.lavenderDark;
    }
  }
  const span = v.w / 4;
  for (let i = 0; i < 9; i++) {
    const lit = t > i * 1.6;
    const y0 = 10 + (i % 3) * 20 + Math.floor(i / 3) * 3;
    const c = tones[i % tones.length];
    let was = y0;
    g.fillStyle = C[lit ? c : 'lavenderDark'];
    for (let px = 0; px < v.w; px += 3) {
      const u = ((px / span + 0.5) % 1);
      const y = y0 + u * (1 - u) * 36 + (lit ? Math.sin(px * (0.1 + (i % 4) * 0.03) - k * 0.7 + i) * 7 * loud * Math.sin(u * Math.PI) : 0);
      g.fillRect(px, Math.round(Math.min(y, was)), 3, Math.max(lit ? 2 : 1, Math.round(Math.abs(y - was)) + 1));
      was = y;
    }
    // What is being said, in lights that run towards her.
    if (lit && !calm) {
      g.fillStyle = C.white;
      for (let n = 0; n < 3; n++) {
        const run = ((k * (5 + (i % 3)) + n * 170 + i * 57) % (v.w + 60)) - 30;
        const px = a.f.face > 0 ? v.w - run : run;
        const u = ((px / span + 0.5) % 1 + 1) % 1;
        g.fillRect(Math.round(px), Math.round(y0 + u * (1 - u) * 36) - 1, 14, 3);
      }
    }
  }
}

/** The band itself: four channels, each as thick as anyone else's beam, wound round each other. */
export const band = (g: Ctx, s: Shot, x: number, y: number, a: Around): void => {
  const tones = channels(a);
  const { n, on } = beamEnd(a.w, s);
  // It has its own end: his place in it is not covered by a burst, he stands in the wind of it.
  const free = { ...a, w: { ...a.w, fighters: a.w.fighters.map((f) => ({ ...f, state: 'idle' as const })) as unknown as typeof a.w.fighters } };
  if (on === 'body') for (let i = 0; i < 5; i++) {
    const out = (((a.calm ? 0 : s.t) * 7 + i * 34) % 170);
    bow(g, x + s.face * (n + 14 + out), y, 92 + out * 0.3, 20, s.face, tones[i % 4], { thick: out < 90 ? 6 : 3, amp: 2.4, turn: s.t + i, waves: 7 });
  }
  drawBeam(g, { ...s, w: n }, x, y, free, {
    grain: 6,
    shape: (u, t) => Math.min(1, 0.3 + u / 90) * (0.94 + 0.06 * Math.sin(u * 0.08 - t * 0.8)),
    colours: ['white', 'base', 'white', 'white'], fill: [0.93, 0, 0],
    pattern: (p) => {
      for (let i = 0, u = (p.t * 9) % 34; u < p.n; u += 34, i++) {
        const r = p.edge(u) * 0.92;
        for (let v = -r; v < r; v += 4) p.box(u + Math.sqrt(Math.max(0, 1 - (v / r) ** 2)) * 13, v, 3, 4, 'cobaltDark');
      }
      // Those that are at the back of the winding first.
      for (const near of [false, true]) for (let i = 0; i < 4; i++) {
        let was = 0;
        for (let u = 0; u < p.n; u += 5) {
          const turn = u * 0.034 - p.t * 0.4 + (i / 4) * 6.283;
          const v = Math.sin(turn) * p.edge(u) * 0.72 + Math.sin(u * 0.4 - p.t * 1.3 + i) * 2;
          if (Math.cos(turn) > 0 === near) {
            const [lo, hi] = [Math.min(v, was), Math.max(v, was)];
            const thick = near ? 13 : 8;
            p.box(u, lo - thick / 2 - 1.5, 5, hi - lo + thick + 3, 'base');
            p.box(u, lo - thick / 2, 5, hi - lo + thick, tones[i]);
            if (near) p.box(u, lo - 1, 5, hi - lo + 4, 'white');
          }
          was = v;
        }
      }
    },
    muzzle: (p) => {
      for (let i = 0; i < 4; i++) bow(g, x + s.face * (30 - i * 9), y, p.h * (1.5 - i * 0.24), 15, s.face, tones[i], { thick: 7 - i, amp: 2, turn: p.t + i });
    },
    head: 'none',
  });
};

/** The last word: wave fronts as high as the picture. */
export const last = (g: Ctx, s: Shot, x: number, y: number, a: Around): void => {
  const tones = channels(a);
  const k = a.calm ? 0 : s.t;
  for (let i = 6; i >= 0; i--) {
    const at = x + s.face * (44 - i * 17);
    const high = Math.min(1, 0.4 + s.t / 8) * s.h * (1.15 - i * 0.07);
    bow(g, at + s.face * 3, y, high + 6, 40, s.face, 'base', { thick: 18 - i, amp: 4, turn: k + i, waves: 9 });
    bow(g, at, y, high, 40, s.face, i ? tones[i % 4] : 'white', { thick: 13 - i, amp: 4, turn: k + i, waves: 9 });
  }
};

function voice(g: Ctx, a: Around): void {
  const { t } = a.f;
  const tones = channels(a);
  const { x, y, calm, v } = a;
  if (t < SPEAKS) {
    // Every line in town comes to her.
    for (let i = 0; i < 8; i++) {
      const d = i % 2 ? 1 : -1;
      const u = Math.min(1, Math.max(0, (t - i * 1.1) / 7));
      if (!u) continue;
      const [fx, fy] = [d > 0 ? v.w + 6 : -6, 10 + (i >> 1) * 24];
      const at = (w: number) => [fx + (x - fx) * w * u, fy + (y - 60 - fy) * w * u + Math.sin(w * Math.PI) * 16 + (calm ? 0 : Math.sin(w * 18 - t) * 2)] as const;
      cable(g, at, Math.abs(x - fx) * u, a, { c: tones[i % 4], run: t * 0.08 });
    }
    return;
  }
  if (t >= LAST && t < LAST + 26) {
    const since = t - LAST;
    for (let i = 0; i < 4; i++) {
      const r = 20 + since * 12 - i * 22;
      if (r > 6 && r < 260) hoop(g, x, y - 46, r, r * 0.5, tones[i], { amp: 5, turn: t * 0.8 + i, waves: 15, thick: Math.max(2, 7 - since / 5) });
    }
  }
}
