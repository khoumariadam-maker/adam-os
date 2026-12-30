// The two moments that belong to Pixel Spider alone: World Wide Wrap, where every pass leaves a thread through the whole
// picture, and Site Takedown, where windows open everywhere and come down in one place.

import type { FightEvent, Fighter } from '@/lib/games/fight';
import { hash, type Ctx } from '../../threadline/kit';
import { sx, sy, type Around, type Glow } from './fx';
import { cord, open, strands, thread, toEdge, windows } from './fx-spider-thread';
import { C, type Shade } from './palette';
import type { Show } from './show';

/** The passes of World Wide Wrap, on the stage: from where to where. One list per show, forgotten with it. */
interface Pass { side: number; x0: number; y0: number; x1: number; y1: number }
const passes = new WeakMap<Show, Pass[]>();
export function notePass(s: Show, e: Extract<FightEvent, { type: 'warp' }>): void {
  const list = passes.get(s) ?? [];
  list.push({ side: e.side, x0: e.fromX, y0: e.fromY + 36, x1: e.x, y1: e.y + 36 });
  passes.set(s, list.slice(-14));
}
export const forgetPasses = (s: Show, side: number): void => void passes.set(s, (passes.get(s) ?? []).filter((p) => p.side !== side));

/** When he lets go of the floor, when the last drop lands, and when the threads are gone. As in fighters/spider.ts. */
const [LOOSE, DROP, GONE] = [42, 94, 112];
/** The final: first window, pull, crash, end. */
const [FIRST, PULL, CRASH, OVER] = [46, 90, 104, 128];

const foeOf = (a: Around): Fighter => a.w.fighters[1 - a.f.side];
const caught = (a: Around) => a.f.touched === 'hit';

export function spiderUnder(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return site(g, a, false);
  const { t } = a.f;
  if (!caught(a) || t < LOOSE || t >= GONE) return;
  const o = foeOf(a);
  const [x, y] = [sx(a.v, o.x), sy(a.v, o.y + 40)];
  // Behind them: each pass has left three threads that go right through the picture.
  const n = Math.min(6, Math.floor((t - LOOSE) / 8) + 1);
  for (let i = 0; i < n * 3; i++) {
    const pass = Math.floor(i / 3);
    const turn = pass * 1.03 + ((i % 3) - 1) * 0.16 + 0.35;
    const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
    const at = t - (LOOSE + pass * 8);
    const fall = Math.max(0, t - DROP - (i % 5));
    const [l, r] = [toEdge(x, y, cs, sn, a.v.w), toEdge(x, y, -cs, -sn, a.v.w)];
    // It shoots across, shivers, and hangs. After the drop it lets go of one edge.
    const u = Math.min(1, (at + 1) / 3);
    const end = [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u] as const;
    const keep = Math.max(0, 1 - fall / 9);
    if (!keep) continue;
    const shake = a.calm || at > 9 ? 0 : (at % 2 ? 1 : -1) * (9 - at) * 0.5;
    const w = t >= DROP && t < DROP + 4 ? 5 : i % 3 === 1 ? 3 : 2;
    thread(g, end[0] + (l[0] - end[0]) * keep, end[1] + (l[1] - end[1]) * keep, end[0], end[1], i % 3 === 1 ? a.glow[0] : a.glow[2], w, shake + fall * 2);
    if (i % 3 === 1 || t >= DROP) thread(g, end[0] + (l[0] - end[0]) * keep, end[1] + (l[1] - end[1]) * keep, end[0], end[1], 'white', 1, shake + fall * 2);
  }
}

export function spiderOver(g: Ctx, a: Around): void {
  if (a.f.move === 'final') return site(g, a, true);
  const { t } = a.f;
  if (!caught(a)) return;
  const o = foeOf(a);
  const [x, y] = [sx(a.v, o.x), sy(a.v, o.y)];
  // Until he goes, one thread holds the two of them together, tighter every step.
  if (t < LOOSE) return cord(g, sx(a.v, a.f.x + a.f.face * 26), sy(a.v, a.f.y + 47), x, y - 40, a.glow, 1, a.calm ? 0 : Math.max(0, 14 - t * 0.6));
  if (t >= GONE) return;
  const [main, second] = strands(a.glow);
  // The way he went, kept as thread.
  for (const p of (passes.get(a.s) ?? []).slice(-6)) if (p.side === a.f.side) thread(g, sx(a.v, p.x0), sy(a.v, p.y0), sx(a.v, p.x1), sy(a.v, p.y1), main, 2);
  // And what it leaves on the other one: windings, one more for every pass, tight at the end.
  const n = Math.min(7, Math.floor((t - LOOSE) / 8) + 1);
  const tight = t >= DROP ? 0.74 : 1;
  const shed = Math.max(0, t - DROP - 6) / 12;
  if (shed >= 1) return;
  for (let i = 0; i < n; i++) {
    const h = y - 16 - ((i * 23) % 47);
    const half = (17 + (i % 3) * 2) * tight * (1 + shed * 1.8);
    const tilt = (i % 2 ? 6 : -5) + i - 3;
    thread(g, x - half, h - tilt, x + half, h + tilt + shed * 24, 'base', 5);
    thread(g, x - half, h - tilt, x + half, h + tilt + shed * 24, i % 3 ? main : second, 3);
    thread(g, x - half, h - tilt, x + half, h + tilt + shed * 24, 'white', 1);
  }
}

/** Every window of the site: where it opens (from the one in the middle, px), how big, when, and whether in front. */
interface Page { x: number; y: number; size: number; at: number; front: boolean; page: number }
const BIG: readonly [number, number] = [74, 54];
const SMALL: readonly [number, number] = [40, 30];
const PAGES: readonly Page[] = [
  // One for each click, all round.
  ...([[-84, -74, 1], [86, -58, 1.05], [-6, -112, 1.1], [92, 6, 0.9], [-96, -8, 0.95], [40, -100, 0.9]] as const).map(([x, y, size], i) => ({ x, y, size, at: FIRST + i * 7, front: false, page: (i * 5 + 1) % 6 })),
  // And the ones nobody asked for.
  ...Array.from({ length: 11 }, (_, i) => ({
    x: Math.cos(i * 2.4) * (112 + (i % 3) * 34), y: -46 + Math.sin(i * 2.4) * 74, size: i % 4 === 3 ? 1.3 : 0.8 + hash(i) * 0.4, at: FIRST + 6 + i * 3.3, front: i % 4 === 3, page: (i * 7 + 2) % 6,
  })),
];

export const bigJobs = (glow: Glow): Array<() => void> => [() => void windows(glow, ...BIG), () => void windows(glow, ...SMALL)];

function site(g: Ctx, a: Around, front: boolean): void {
  const { t } = a.f;
  if (!caught(a) || t < 16 || t >= OVER) return;
  const { glow, calm } = a;
  const o = foeOf(a);
  const [x, y] = [sx(a.v, o.x), sy(a.v, o.y + 40)];
  const floor = sy(a.v, 0);
  const [hx, hy] = [a.x + a.f.face * 6, a.y - (t < PULL ? 74 : t < CRASH - 3 ? 48 : 26)];
  if (front && t < CRASH) marquee(g, x, y, t, calm, strands(glow)[2]);
  PAGES.forEach((p, i) => {
    if (p.front !== front && t < CRASH - 5) return;
    const since = t - p.at;
    if (since < 0) return;
    const big = i < 6;
    const pic = windows(glow, ...(big ? BIG : SMALL))[p.page];
    // Home until the pull; then it gives way slowly, and all at once.
    const pulled = t < PULL ? 0 : Math.min(1, (t - PULL + 1) / (CRASH - PULL));
    const go = pulled ** 3;
    const drift = calm ? 0 : Math.sin(t * 0.09 + i) * 2;
    const [ox, oy] = [Math.max(26, Math.min(a.v.w - 26, x + p.x)), Math.max(22, Math.min(floor - 8, floor - 36 + p.y))];
    const pileX = x + ((i % 5) - 2) * 9;
    const pileY = floor - 16 - ((i * 7) % 5) * 13;
    let [px, py] = [ox + (pileX - ox) * go, oy + drift + (pileY - oy) * go];
    if (t >= CRASH) {
      // It has come down. What it was made of flies apart.
      if (!front) return;
      const k = t - CRASH;
      const turn = i * 2.4 + 0.3;
      const out = (1 - (1 - Math.min(1, k / 22)) ** 2) * (40 + hash(i) * 110);
      [px, py] = [pileX + Math.cos(turn) * out, pileY - Math.abs(Math.sin(turn)) * out * 0.8 + k * k * 0.16];
      const left = 1 - k / (14 + (i % 4) * 3);
      if (left > 0) open(g, pic, px, py, 1, p.size * (big ? 0.8 : 1) * Math.max(0.24, left));
      return;
    }
    // Its thread, to his hands: slack while he is still opening them, then tight.
    if (since > 4) {
      const sag = t < PULL - 8 ? 16 : Math.max(0, (PULL - t) * 2);
      thread(g, px, py, hx, hy, glow[2], t >= PULL ? 3 : 2, sag);
      thread(g, px, py, hx, hy, t >= PULL ? 'white' : glow[0], 1, sag);
    }
    open(g, pic, px, py, Math.min(1, (since + 1) / 6), p.size * (since === 6 && !calm ? 1.06 : 1));
  });
}

/** Selected: the frame of dashes that runs round whatever is about to be deleted. */
function marquee(g: Ctx, x: number, y: number, t: number, calm: boolean, dark: Shade): void {
  const [w, h] = [25, 45];
  const run = calm ? 0 : Math.floor(t / 2);
  const round = (w + h) * 4;
  for (let i = 0; i < round; i += 2) {
    const [px, py] = i < w * 2 ? [x - w + i, y - h] : i < w * 2 + h * 2 ? [x + w, y - h + i - w * 2] : i < w * 4 + h * 2 ? [x + w - (i - w * 2 - h * 2), y + h] : [x - w, y + h - (i - w * 4 - h * 2)];
    g.fillStyle = (i + run) % 10 < 6 ? C.white : C[dark];
    g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2);
  }
  g.fillStyle = C.white;
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(Math.round(x + i * w) - 3, Math.round(y + j * h) - 3, 6, 6);
}
