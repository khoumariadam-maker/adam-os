// The stuff everything of Pixel Spider's is made of: thread, slack or tight, and the small windows and arrows that hang on
// it when he is Webmaster.

import { hash, line, picture, type Ctx, type Pic } from '../../threadline/kit';
import type { Glow } from './fx';
import { glyphs } from './glyphs';
import { C, type Shade } from './palette';
import { kept, shape, type P2 } from './pics';

/** The three blues of thread, or for his twin the greens in their place: main, second, dark. */
export const strands = (glow: Glow): readonly [Shade, Shade, Shade] => (glow[0] === 'cobaltPale' || glow[0] === 'lavender' ? ['lavender', 'cobaltPale', 'spidey'] : ['mint', 'green', 'greenDark']);

/** One thread from a to b. `sag`: how far it hangs through in the middle, px; 0 is tight. `w` lines side by side. */
export function thread(g: Ctx, x0: number, y0: number, x1: number, y1: number, c: Shade, w = 1, sag = 0): void {
  const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  const n = sag ? Math.max(3, Math.min(12, Math.round(Math.hypot(x1 - x0, y1 - y0) / 12))) : 1;
  let [px, py] = [x0, y0];
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const [x, y] = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag];
    for (let k = 0; k < w; k++) line(g, px + (steep ? k - (w >> 1) : 0), py + (steep ? 0 : k - (w >> 1)), x + (steep ? k - (w >> 1) : 0), y + (steep ? 0 : k - (w >> 1)), C[c]);
    [px, py] = [x, y];
  }
}

/** A cord: dark, light and white in it. */
export function cord(g: Ctx, x0: number, y0: number, x1: number, y1: number, glow: Glow, size = 1, sag = 0): void {
  thread(g, x0, y0, x1, y1, glow[2], 2 + size * 2, sag);
  thread(g, x0, y0, x1, y1, glow[0], size * 2, sag);
  thread(g, x0, y0, x1, y1, 'white', Math.max(1, size - 1), sag);
}

/** From (x, y) that way until the picture ends. */
export function toEdge(x: number, y: number, dx: number, dy: number, w: number, h = 216): P2 {
  const u = Math.min(dx > 0 ? (w + 4 - x) / dx : dx < 0 ? (-4 - x) / dx : 1e9, dy > 0 ? (h + 4 - y) / dy : dy < 0 ? (-4 - y) / dy : 1e9);
  return [x + dx * Math.max(0, u), y + dy * Math.max(0, u)];
}

/** What stands in a window, so that no two next to each other are the same. */
const PAGES = ['text', '404', 'picture', 'bar', 'WWW', 'text2'] as const;

/** A browser window, `w` × `h`, in six kinds. */
export const windows = (glow: Glow, w: number, h: number): Pic[] => kept(`window${glow[0]}${w}.${h}`, () => PAGES.map((page, k) => picture(w, h, (g) => {
  const b = (x: number, y: number, bw: number, bh: number, c: Shade) => { g.fillStyle = C[c]; g.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh)); };
  const bar = h > 30 ? 8 : h > 18 ? 6 : 4;
  b(0, 0, w, h, 'base');
  b(1, 1, w - 2, h - 2, glow[0]);
  b(1, 1, w - 2, bar, glow[2]);
  const dot = bar > 5 ? 3 : 2;
  (['red', 'yellow', 'green'] as const).forEach((c, i) => b(3 + i * (dot + 2), 1 + (bar - dot) / 2, dot, dot, c));
  // The address.
  if (w > 34) b(6 + 3 * (dot + 2), 3, w - 12 - 3 * (dot + 2), bar - 4, 'white');
  b(3, bar + 3, w - 6, h - bar - 6, 'white');
  const [x, y, iw, ih] = [5, bar + 5, w - 10, h - bar - 10];
  if (ih < 3) return;
  const word = (s: string) => {
    const size = Math.max(1, Math.min(3, Math.floor(iw / (s.length * 4)), Math.floor(ih / 5)));
    const [ox, oy] = [x + (iw - (s.length * 4 - 1) * size) / 2, y + (ih - 5 * size) / 2];
    glyphs(s, (i, j) => b(ox + i * size, oy + j * size, size, size, page === '404' ? 'red' : glow[2]));
  };
  if (page === '404' || page === 'WWW') return word(page);
  if (page === 'picture') {
    b(x, y, iw, ih, 'cobaltDark');
    b(x + iw * 0.66, y + ih * 0.14, Math.max(2, iw * 0.16), Math.max(2, iw * 0.16), 'yellow');
    shape(g, [[x, y + ih], [x + iw * 0.34, y + ih * 0.3], [x + iw * 0.6, y + ih * 0.72], [x + iw * 0.76, y + ih * 0.5], [x + iw, y + ih]], glow[0]);
    return;
  }
  if (page === 'bar') {
    b(x, y + ih / 2 - 2, iw, 5, glow[2]);
    b(x + 1, y + ih / 2 - 1, iw * 0.62, 3, 'green');
    return;
  }
  for (let i = 0; i * 4 < ih - 1; i++) b(x, y + i * 4, iw * (0.45 + 0.5 * hash(i * 3 + k)), 2, i === 0 ? glow[2] : 'slate');
})));

/** A window opening round (x, y): a line, a strip, there. `u` 0 to 1. */
export function open(g: Ctx, p: Pic, x: number, y: number, u: number, size = 1): void {
  if (u <= 0) return;
  const [w, h] = [p.width * size * (u < 0.5 ? 0.4 + u * 1.2 : u < 0.8 ? 1.08 : 1), p.height * size * (u < 0.35 ? 0.12 : u < 0.6 ? 0.55 : u < 0.8 ? 1.1 : 1)];
  g.drawImage(p, 0, 0, p.width, p.height, Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h));
}

const ARROW: readonly P2[] = [[0, 0], [0, 15], [3.4, 11.8], [6.2, 17.6], [9, 16.4], [6.4, 10.6], [11, 10.6]];
/** The arrow of a mouse, turned: 16 ways round, tip first. `size` 1 or 2. */
export const arrows = (glow: Glow, size: number): Pic[] => kept(`arrow${glow[0]}${size}`, () => Array.from({ length: 16 }, (_, i) => {
  const side = Math.ceil(26 * size);
  return picture(side, side, (g) => {
    // On its own it points up and left.
    const a = (i / 16) * Math.PI * 2 + Math.PI * 0.63;
    const put = (grow: number): P2[] => ARROW.map(([x, y]) => {
      const [dx, dy] = [(x - 4) * size, (y - 8) * size];
      const d = Math.hypot(dx, dy) || 1;
      const [px, py] = [dx * (1 + grow / d), dy * (1 + grow / d)];
      return [side / 2 + px * Math.cos(a) - py * Math.sin(a), side / 2 + px * Math.sin(a) + py * Math.cos(a)];
    });
    shape(g, put(2.2), 'base');
    shape(g, put(1), glow[2]);
    shape(g, put(-0.4), 'white');
  });
}));
/** The one that points along (dx, dy), y down. */
export const arrowFor = (dx: number, dy: number): number => ((Math.round((Math.atan2(dy, dx) / (Math.PI * 2)) * 16) % 16) + 16) % 16;
