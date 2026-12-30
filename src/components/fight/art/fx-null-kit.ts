// The small pictures Null's effects are put together from: squares, lines of a memory dump, panels nobody asked for,
// and copies of itself.

import { box, hash, picture, type Ctx, type Pic } from '../../threadline/kit';
import { Cel, CELL_H, CELL_W } from './cel';
import type { Glow } from './fx';
import { glyphs } from './glyphs';
import { drawNull } from './null';
import { GONE, RED } from './null-parts';
import { C, pixels, type Shade, type Swap } from './palette';
import { kept, stamp } from './pics';
import { n as raw, p } from './poses-null-kit';
import type { Pose } from './pose';

export const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, x, y, w, h, C[c]);
export { hash };

export const SECOND: Swap = {
  clothLight: 'redCoatLight', cloth: 'redCoat', clothDark: 'redCoatDark', clothDeep: 'redCoatDeep', red: 'lavender', blood: 'cobaltPale', redDark: 'lavenderDark',
  nullVoid: 'redCoatDeep', nullBrick: 'lavenderDark', nullPink: 'lavender', nullDust: 'redCoatDeep',
};
/** Does he wear his second colours? */
export const second = (glow: Glow) => glow[0] !== 'red' && glow[0] !== 'nullPink';

/** A loose block: rim, face, a lit corner. (x, y) is its middle. */
export function cube(g: Ctx, x: number, y: number, s: number, c: Shade, lit: Shade | null = null): void {
  const [l, t, w] = [Math.round(x - s / 2), Math.round(y - s / 2), Math.max(1, Math.round(s))];
  if (w > 2) b(g, l - 1, t - 1, w + 2, w + 2, 'base');
  b(g, l, t, w, w, c);
  if (lit && w > 3) b(g, l, t, Math.max(1, w >> 2), Math.max(1, w >> 2), lit);
}

/** Text as large as you like. (x, y) is its upper left corner. */
export function print(g: Ctx, text: string, x: number, y: number, c: Shade, k = 1): void {
  g.fillStyle = C[c];
  glyphs(text, (i, j) => g.fillRect(Math.round(x + i * k), Math.round(y + j * k), k, k));
}

const HEX = '0123456789ABCDEF';
const word = (seed: number, n: number) => Array.from({ length: n }, (_, i) => HEX[Math.floor(hash(seed * 31 + i * 7) * 16)]).join('');

/** A line of memory, 512 px long, seven of them. */
export const DUMP_W = 512;
export const dump = (c: Shade) => kept(`null-dump-${c}`, () => Array.from({ length: 7 }, (_, r) => picture(DUMP_W, 5, (g) => {
  let at = 0;
  for (let i = 0; at < DUMP_W; i++) {
    const text = i % 9 === 0 ? `0X${word(r * 50 + i, 6)}:` : hash(r * 17 + i) > 0.8 ? '0000' : word(r * 90 + i, 4);
    print(g, text, at, 0, hash(r * 5 + i * 3) > 0.93 ? 'white' : c);
    at += text.length * 4 + 4;
  }
})));

/** The addresses that go round him in the form. */
export const RING = 6;
export const addresses = (c: Shade) => kept(`null-ring-${c}`, () => Array.from({ length: RING }, (_, i) => picture(34, 9, (g) => {
  b(g, 0, 0, 34, 9, 'base');
  b(g, 1, 1, 32, 7, i % 3 === 0 ? c : 'nullVoid');
  print(g, i % 3 === 0 ? '0X000000' : `0X${word(i + 3, 6)}`, 2, 2, i % 3 === 0 ? 'white' : c);
})));

/** What the panels say. All of it is made up. */
const PANIC: ReadonlyArray<readonly [string, string]> = [
  ['KERNEL PANIC', 'NOTHING TO RETURN TO'], ['NULL AT 0X00000000', 'WHO PUT THIS HERE?'], ['STACK: GONE', 'HEAP: ALSO GONE'],
  ['CORE 0 HALTED', 'CORE 1 LEFT EARLY'], ['PID 1 HAS EXITED', 'SO SHOULD YOU'], ['READ PAST THE END', 'IT WAS NOT A HAPPY END'],
  ['OUT OF MEMORY', 'WHAT WAS I SAYING?'], ['DOUBLE FREE', 'TRIPLE REGRET'], ['TASK HUNG: 99 S', 'IT IS THINKING'], ['LOST INTERRUPT', 'PLEASE HOLD'],
  ['CANNOT CLOSE THIS', 'NOBODY CAN'], ['SAVE CHANGES?', 'TOO LATE'],
];
export const PANELS = PANIC.length;
const panels = (c: Shade) => kept(`null-panel-${c}`, () => PANIC.map(([a, z]) => {
  const w = Math.max(a.length, z.length) * 4 + 13;
  return picture(w + 2, 29, (g) => {
    b(g, 0, 0, w + 2, 29, 'base');
    b(g, 1, 1, w, 27, c);
    b(g, 2, 9, w - 2, 18, 'nullVoid');
    b(g, w - 7, 3, 5, 5, 'base');
    print(g, '*', w - 6, 3, 'white');
    print(g, a, 5, 11, 'white');
    print(g, z, 5, 19, 'lavender');
  });
}));

/** A panel, `t` steps after it came and `left` before it goes. (x, y) is its middle. It opens like a window on a slow machine, and drops out of the picture. */
export function panel(g: Ctx, i: number, x: number, y: number, t: number, left: number, c: Shade): void {
  if (t < 0 || left <= 0) return;
  const pic = panels(c)[((i % PANELS) + PANELS) % PANELS];
  const h = Math.round(29 * Math.min(1, (t + 1) / 4));
  const drop = left < 12 ? (12 - left) ** 2 * 1.5 : 0;
  g.drawImage(pic, 0, 0, pic.width, h, Math.round(x - pic.width / 2), Math.round(y - h / 2 + drop), pic.width, h);
}
export const panelWidth = (i: number, c: Shade) => panels(c)[i % PANELS].width;

const DOLLS: Record<string, readonly [Pose, boolean]> = {
  left: [p({ hip: [-2, 33], lean: 2, nh: [-8, 40], fh: [16, 42], look: 'calm' }), false],
  hot: [p({ hip: [-2, 34], lean: -4, nh: [-20, 50], fh: [22, 54], look: 'shout', prop: RED, wind: [0, -4] }), false],
  part: [p({ hip: [-2, 34], lean: 0, look: 'shout', prop: GONE + RED }), false],
  raw: [raw({ nh: [-30, 62], fh: [34, 64], ns: 'grip', fs: 'grip', look: 'shout' }), true],
  cut: [raw({ hip: [6, 32], lean: 24, nh: [48, 44], fh: [-26, 62], ns: 'flat', nf: [-20, 13], ff: [-12, 9], look: 'shout', wind: [6, 0] }), true],
};
/** A copy of him that stands still. The same drawing code, painted once. */
const doll = (name: keyof typeof DOLLS, twin: boolean): Pic => kept(`null-doll-${name}${twin}`, () => [picture(CELL_W, CELL_H, (g) => {
  const cel = new Cel();
  const [pose, form] = DOLLS[name];
  drawNull(cel, pose, 1, 2, form);
  cel.finish();
  const pal = pixels(twin ? SECOND : {});
  const img = g.createImageData(CELL_W, CELL_H);
  const px = new Uint32Array(img.data.buffer);
  for (let i = 0; i < px.length; i++) px[i] = pal[cel.px[i]];
  g.putImageData(img, 0, 0);
})])[0];
/** (x, y): between his feet. */
export const copy = (g: Ctx, name: keyof typeof DOLLS, x: number, y: number, face: 1 | -1, twin: boolean) => stamp(g, doll(name, twin), x, y - 58, face);
export const dollJobs: Array<() => void> = Object.keys(DOLLS).map((d) => () => void doll(d, false));
