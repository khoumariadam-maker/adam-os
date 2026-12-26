// The motherboard at night. Three layers that slide at their own speed: a skyline of heat sinks and chips
// under a coin-cell moon, the parts right behind the fight, and the board they stand on.

import { RULES } from '@/lib/games/fight';
import { box, cable, fade, hash, line, picture, type Ctx, type Pic } from '../../threadline/kit';
import { glyphs } from './glyphs';
import { C, type Shade } from './palette';
import { around, kept, shape } from './pics';

/** The line their feet stand on, and where the board begins behind them. */
export const FLOOR = 184;
const BACK = 166;
const H = 216;
const W = 524;
const SLOW = 0.22;
const MID = 0.55;

const b = (g: Ctx, x: number, y: number, w: number, h: number, c: Shade) => box(g, x, y, w, h, C[c]);

function sky(g: Ctx): void {
  b(g, 0, 0, W, H, 'sky');
  const bands: Array<[number, Shade]> = [[26, 'sky1'], [64, 'sky2'], [104, 'haze']];
  for (const [y, c] of bands) {
    fade(g, 0, y - 14, W, 14, C[c], (_x, v) => (v + 1) / 15);
    b(g, 0, y, W, H - y, c);
  }
  fade(g, 0, 126, W, 26, C.haze2, (_x, v) => (v / 26) * 0.55);
  for (let i = 0; i < 70; i++) b(g, hash(i) * W, 4 + hash(i + 80) * 84, 1, 1, i % 6 ? 'farEdge' : 'lavender');
}

/** The moon: a coin cell, plus side to us. */
function moon(g: Ctx, x: number, y: number): void {
  shape(g, around(x, y, 24, () => 25), 'farEdge');
  shape(g, around(x, y, 24, () => 23), 'silk');
  shape(g, around(x - 1, y - 1, 24, () => 20.4), 'farEdge');
  shape(g, around(x + 0.4, y + 0.4, 24, () => 19.4), 'silk');
  b(g, x - 5, y - 9, 10, 2, 'farEdge');
  b(g, x - 1, y - 13, 2, 10, 'farEdge');
  g.fillStyle = C.farEdge;
  glyphs('3V', (px, py) => g.fillRect(x - 3 + px, y + 3 + py, 1, 1));
}

function far(g: Ctx): void {
  sky(g);
  moon(g, 372, 58);
  let x = -8;
  for (let i = 0; x < W; i++) {
    const w = 22 + Math.floor(hash(i + 3) * 30);
    const h = 34 + Math.floor(hash(i + 40) * 62);
    const y = BACK - h;
    const c: Shade = i % 2 ? 'farA' : 'farB';
    b(g, x, y, w, h, c);
    b(g, x, y, w, 1, 'farEdge');
    b(g, x, y, 1, h, 'farEdge');
    const kind = i % 4;
    if (kind === 0) {
      // Heat sink: fins against the sky.
      for (let f = 2; f < w - 2; f += 4) b(g, x + f, y - 14, 2, 14, c);
      b(g, x + 2, y - 4, w - 4, 2, c);
    } else if (kind === 1) {
      // A chip on its edge: pins down the side, one dot.
      for (let p = 6; p < h - 4; p += 6) b(g, x - 3, y + p, 3, 2, 'farEdge');
      b(g, x + 4, y + 5, 3, 3, 'farEdge');
    } else if (kind === 2) {
      b(g, x + w / 2 - 1, y - 18, 1, 18, 'farEdge');
      b(g, x + w / 2 - 3, y - 12, 5, 1, 'farEdge');
    }
    // Lights somebody left on.
    for (let wy = y + 8; wy < BACK - 6; wy += 6) for (let wx = x + 5; wx < x + w - 5; wx += 5) {
      const n = hash(wx * 3 + wy * 7);
      if (n > 0.7) b(g, wx, wy, 2, 2, n > 0.95 ? 'winDim' : 'winOff');
    }
    x += w + Math.floor(hash(i + 90) * 6) - 2;
  }
}

/** Capacitor: a can with a stripe and a cross on top. */
function can(g: Ctx, x: number, w: number, h: number): void {
  const y = BACK - h;
  b(g, x + 1, y - 2, w - 2, 2, 'midEdge');
  b(g, x, y, w, h, 'midA');
  b(g, x, y, 2, h, 'midEdge');
  b(g, x + w - 5, y, 5, h, 'midB');
  for (let k = y + 5; k < BACK - 4; k += 7) b(g, x + w - 4, k, 2, 3, 'midEdge');
  b(g, x, y + 3, w, 1, 'midB');
}

function memory(g: Ctx, x: number): void {
  for (let i = 0; i < 4; i++) {
    const [sx, sy] = [x + i * 15, BACK - 62 + (i % 2) * 5];
    b(g, sx, sy, 10, 62 - (i % 2) * 5, 'midA');
    b(g, sx, sy, 10, 1, 'midEdge');
    b(g, sx, sy, 1, 62, 'midLine');
    for (let k = 0; k < 4; k++) b(g, sx + 3, sy + 6 + k * 13, 5, 9, 'midB');
    b(g, sx - 2, BACK - 8, 14, 8, 'midB');
    b(g, sx - 2, BACK - 8, 14, 1, 'midEdge');
    b(g, sx - 1, BACK - 12, 2, 5, 'midEdge');
  }
}

/** Where the fan turns, in the middle layer. */
const FAN = { x: 268, y: BACK - 44, r: 27 };

function middle(g: Ctx): void {
  // The big cooler, with a hole for the fan.
  b(g, 222, BACK - 86, 92, 86, 'midB');
  for (let f = 0; f < 92; f += 5) b(g, 222 + f, BACK - 86, 3, 86, 'midA');
  b(g, 222, BACK - 88, 92, 2, 'midEdge');
  b(g, 234, BACK - 78, 68, 68, 'midA');
  b(g, 234, BACK - 78, 68, 1, 'midEdge');
  b(g, 234, BACK - 78, 1, 68, 'midEdge');
  for (const [x, y] of [[237, BACK - 75], [296, BACK - 75], [237, BACK - 15], [296, BACK - 15]]) b(g, x, y, 3, 3, 'midEdge');
  shape(g, around(FAN.x, FAN.y, 28, () => FAN.r + 3), 'midEdge');
  shape(g, around(FAN.x, FAN.y, 28, () => FAN.r + 2), 'base');
  // Pipes out of the cooler.
  for (const k of [0, 6]) {
    line(g, 314, BACK - 70 + k, 340, BACK - 70 + k, C.midEdge);
    line(g, 340, BACK - 70 + k, 352, BACK - 58 + k, C.midEdge);
    line(g, 352, BACK - 58 + k, 352, BACK, C.midEdge);
  }
  memory(g, 36);
  can(g, 112, 22, 44);
  can(g, 138, 22, 52);
  can(g, 164, 16, 32);
  can(g, 364, 22, 40);
  can(g, 390, 22, 48);
  // A module with a shield can and an antenna drawn on the board: the author's favourite part.
  b(g, 424, BACK - 58, 58, 58, 'midB');
  b(g, 424, BACK - 58, 58, 1, 'midEdge');
  b(g, 430, BACK - 38, 46, 34, 'midA');
  b(g, 430, BACK - 38, 46, 1, 'midEdge');
  b(g, 430, BACK - 38, 1, 34, 'midEdge');
  g.fillStyle = C.midEdge;
  glyphs('ESP32', (x, y) => g.fillRect(443 + x, BACK - 26 + y, 1, 1));
  for (let k = 0; k < 5; k++) {
    b(g, 432 + k * 9, BACK - 54, 6, 2, 'midEdge');
    b(g, 432 + k * 9 + (k % 2 ? 0 : 5), BACK - 54, 1, 10, 'midEdge');
  }
  can(g, 8, 18, 30);
  can(g, 496, 20, 36);
  cable(g, 0, 40, 118, 118, 10, C.midB, 2);
  cable(g, 420, 26, W, 34, 14, C.midB, 2);
  // The far edge of the board.
  b(g, 0, BACK - 3, W, 3, 'midB');
}

/** Small lights in the middle layer: place, colour, and how slowly they blink. */
const LEDS: Array<[number, number, Shade, number]> = [
  [44, 112, 'green', 0], [59, 117, 'green', 90], [74, 112, 'green', 0], [89, 117, 'yellow', 150], [226, 86, 'red', 110], [306, 86, 'green', 0],
  [123, 119, 'cobaltPale', 0], [149, 111, 'cobaltPale', 130], [401, 115, 'cobaltPale', 0], [472, 113, 'green', 96], [466, 113, 'red', 0], [17, 133, 'yellow', 0], [505, 127, 'red', 170],
];

const fan = (): Pic[] => kept('fan', () => [0, 1, 2, 3].map((k) => picture(56, 56, (g) => {
  for (let i = 0; i < 7; i++) {
    const a = ((i + k / 4) / 7) * Math.PI * 2;
    const p = (r: number, d: number) => [28 + Math.cos(a + d) * r, 28 + Math.sin(a + d) * r] as const;
    shape(g, [p(5, 0), p(15, -0.24), p(26, -0.1), p(26, 0.46), p(14, 0.4)], 'midEdge');
    shape(g, [p(6, 0.12), p(15, 0.02), p(25, 0.2), p(25, 0.46), p(14, 0.4)], 'midA');
  }
  shape(g, around(28, 28, 16, () => 8), 'midEdge');
  shape(g, around(28, 28, 16, () => 6.6), 'midB');
  b(g, 26, 26, 3, 3, 'spidey');
})));

/** The traces on the board, corner to corner. They run in from the front edge and along the feet. */
const TRACKS: Array<Array<[number, number]>> = (() => {
  const out: Array<Array<[number, number]>> = [];
  for (let i = 0; i < 9; i++) {
    const x = i * 64 + 10;
    // Two legs stop short: the print on the board stands there.
    const print = i === 4;
    out.push([...(print ? [] : [[x, H], [x, 206]] as Array<[number, number]>), [x + 10, 196], [x + 44, 196], [x + 52, 188], [x + 52, BACK + 8]]);
    out.push([...(print ? [] : [[x + 6, H], [x + 6, 208]] as Array<[number, number]>), [x + 14, 200], [x + 50, 200]]);
    out.push([[x + 24, BACK + 2], [x + 24, 176], [x + 32, 184], [x + 84, 184]]);
    out.push([[x + 30, BACK + 2], [x + 30, 174], [x + 36, 180], [x + 58, 180]]);
  }
  return out;
})();

function tracks(g: Ctx, colour: Shade, wide: Shade | null): void {
  for (const t of TRACKS) for (let i = 1; i < t.length; i++) {
    const [[ax, ay], [bx, by]] = [t[i - 1], t[i]];
    if (wide) line(g, ax, ay + 1, bx, by + 1, C[wide]);
    line(g, ax, ay, bx, by, C[colour]);
  }
}

function board(g: Ctx): void {
  const S = RULES.STAGE_W;
  b(g, 0, BACK, S, H - BACK, 'board');
  b(g, 0, BACK, S, 1, 'boardEdge');
  b(g, 0, BACK + 1, S, 2, 'boardLight');
  // Darker towards us, so the feet stand out.
  fade(g, 0, 192, S, 24, C.boardDark, (_x, y) => y / 20);
  tracks(g, 'track', 'boardDark');
  for (const t of TRACKS) for (const [x, y] of [t[t.length - 1], t[0]]) {
    if (y >= H - 1) continue;
    b(g, x - 2, y - 1, 5, 3, 'pad');
    b(g, x - 1, y, 3, 1, 'boardDark');
  }
  for (let i = 0; i < 26; i++) {
    const [x, y] = [Math.floor(hash(i + 7) * S), 170 + Math.floor(hash(i + 60) * 40)];
    // The print stays readable.
    if (x > 236 && x < 324 && y > 198) continue;
    if (i % 3) b(g, x, y, 2, 1, 'pad');
    else {
      // A small part, soldered flat.
      b(g, x - 1, y, 9, 4, 'boardDark');
      b(g, x, y - 1, 7, 4, 'midB');
      b(g, x, y - 1, 2, 4, 'silk');
      b(g, x + 5, y - 1, 2, 4, 'silk');
    }
  }
  g.fillStyle = C.silk;
  glyphs('ADAM OS  REV 1.0', (x, y) => g.fillRect(248 + x, 207 + y, 1, 1));
  glyphs('U7', (x, y) => g.fillRect(70 + x, 170 + y, 1, 1));
  glyphs('C12', (x, y) => g.fillRect(452 + x, 171 + y, 1, 1));
}

const farLayer = () => kept('far', () => [picture(W, H, far)])[0];
const midLayer = () => kept('middle', () => [picture(W, H, middle)])[0];
const boardLayer = () => kept('board', () => [picture(RULES.STAGE_W, H - BACK, (g) => {
  g.translate(0, -BACK);
  board(g);
})])[0];
/** What the stage is made of, piece by piece, for painting it ahead of time. */
export const layerJobs: Array<() => void> = [farLayer, midLayer, boardLayer, fan, () => light('trackLit')];
/** Only the traces, in one colour: pieces of it are laid over the board where current runs. */
export const light = (c: Shade): Pic => kept(`lit${c}`, () => [picture(RULES.STAGE_W, H - BACK, (g) => {
  g.translate(0, -BACK);
  tracks(g, c, null);
})])[0];

/** `left`: the stage's x at the left edge of the screen. */
export function drawStage(g: Ctx, left: number, viewW: number, t: number, calm: boolean): void {
  const [back, mid, floor] = [farLayer(), midLayer(), boardLayer()];
  const off = left + viewW / 2 - RULES.STAGE_W / 2;
  const at = (p: number) => Math.round(viewW / 2 - W / 2 - off * p);
  g.drawImage(back, at(SLOW), 0);
  const m = at(MID);
  g.drawImage(mid, m, 0);
  g.drawImage(fan()[calm ? 0 : Math.floor(t / 5) % 4], m + FAN.x - 28, FAN.y - 28);
  for (const [x, y, c, slow] of LEDS) {
    if (slow && !calm && (t + x * 7) % slow < slow / 2) continue;
    g.fillStyle = C[c];
    g.fillRect(m + x, y, 2, 2);
  }
  g.drawImage(floor, -left, BACK);
  if (calm) return;
  // Bits on their way somewhere.
  g.fillStyle = C.trackLit;
  for (let i = 0; i < 6; i++) {
    const track = TRACKS[(i * 7) % TRACKS.length];
    const [[ax, ay], [bx, by]] = track.slice(-3);
    const u = ((t * 0.7 + i * 53) % 90) / 40;
    if (u < 1) g.fillRect(Math.round(ax + (bx - ax) * u) - left, Math.round(ay + (by - ay) * u), 3, 1);
  }
}

/** Lights the traces between two places on the stage. */
export function lightFloor(g: Ctx, left: number, from: number, to: number, c: Shade): void {
  const [a, z] = [Math.max(0, Math.round(from)), Math.min(RULES.STAGE_W, Math.round(to))];
  if (z > a) g.drawImage(light(c), a, 0, z - a, H - BACK, a - left, BACK, z - a, H - BACK);
}

const shadows = (): Pic[] => kept('shadow', () => [23, 18, 13].map((r) => picture(60, 12, (g) => shape(g, around(30, 6, 20, () => r, 0, 0.2), 'shadow'))));
export function drawShadow(g: Ctx, x: number, y: number, wide: number): void {
  const k = y < 14 ? 0 : y < 46 ? 1 : 2;
  const s = shadows()[Math.max(0, Math.min(2, k + wide))];
  g.drawImage(s, Math.round(x) - 30, FLOOR - 5);
}
