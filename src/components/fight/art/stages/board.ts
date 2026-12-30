// The Motherboard at night: a coin-cell moon, a skyline of heat sinks with a bus line running through it, the parts
// right behind the fight, and the board they stand on, whose traces answer to their feet.

import { cable, fade, hash, line, mod, picture, type Ctx, type Pic } from '../../../threadline/kit';
import { glyphs } from '../glyphs';
import { C, type Shade } from '../palette';
import { around, kept } from '../pics';
import { floor, STUFF, tracks, TRACKS, WALL_LOOK } from './board-parts';
import { b, BACK, disc, layer, leds, lit, LOW, poly, S, type Led, type Place } from './parts';
import { crater, wall } from './scars';
import { boardThumb } from './thumbs';

const SKY_W = 500;
const MID_W = 528;

function sky(g: Ctx): void {
  b(g, 0, -40, SKY_W, 280, 'sky');
  const bands: Array<[number, Shade]> = [[26, 'sky1'], [64, 'sky2'], [104, 'haze']];
  for (const [y, c] of bands) {
    fade(g, 0, y - 14, SKY_W, 14, C[c], (_x, v) => (v + 1) / 15);
    b(g, 0, y, SKY_W, 240 - y, c);
  }
  fade(g, 0, 122, SKY_W, 40, C.haze2, (_x, v) => (v / 40) * 0.8);
  for (let i = 0; i < 90; i++) b(g, hash(i) * SKY_W, -16 + hash(i + 80) * 104, 1, 1, i % 6 ? 'farEdge' : 'lavender');
}

/** Star signs nobody ever named: a resistor, a gate and a diode. */
function signs(g: Ctx): void {
  const sign = (x: number, y: number, pts: Array<[number, number]>) => {
    pts.forEach(([px, py], i) => {
      if (i) line(g, x + pts[i - 1][0], y + pts[i - 1][1], x + px, y + py, C.sky2);
    });
    for (const [px, py] of pts) b(g, x + px, y + py, 1, 1, 'lavender');
  };
  sign(60, 34, [[0, 8], [12, 6], [16, 0], [22, 14], [28, 2], [34, 16], [38, 9], [52, 11]]);
  sign(190, 40, [[0, 0], [18, 2], [28, 10], [17, 19], [0, 18], [0, 0]]);
  sign(446, 28, [[0, 0], [16, 9], [0, 19], [0, 0]]);
  sign(462, 28, [[0, 0], [0, 19]]);
}

/** The moon: a coin cell, plus side to us. */
function moon(g: Ctx): void {
  const [x, y] = [352, 62];
  fade(g, x - 40, y - 40, 80, 80, C.haze, (i, j) => 0.9 - Math.hypot(i - 40, j - 40) / 42);
  disc(g, x, y, 25, 'farEdge');
  disc(g, x, y, 23, 'silk');
  disc(g, x - 1, y - 1, 20, 'farEdge');
  disc(g, x + 0.4, y + 0.4, 19, 'silk');
  // In shade on the right, and worn.
  fade(g, x - 18, y - 18, 38, 38, C.farEdge, (i, j) => (Math.hypot(i - 19, j - 19) < 18.5 && Math.hypot(i - 11, j - 13) > 21 ? 0.7 : 0));
  b(g, x - 5, y - 9, 10, 2, 'farEdge');
  b(g, x - 1, y - 13, 2, 10, 'farEdge');
  g.fillStyle = C.farEdge;
  glyphs('3V', (px, py) => g.fillRect(x - 3 + px, y + 3 + py, 1, 1));
}
const skyLayer = layer('board sky', SKY_W, 0.08, [sky, signs, moon]);

const CITY = 206;
function tower(g: Ctx, x: number, w: number, h: number, i: number): void {
  const y = BACK - h;
  const c: Shade = i % 2 ? 'farA' : 'farB';
  b(g, x, y, w, CITY - y, c);
  b(g, x, y, w, 1, 'farEdge');
  b(g, x, y, 1, CITY - y, 'farEdge');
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
  for (let wy = y + 8; wy < 196; wy += 6) for (let wx = x + 5; wx < x + w - 5; wx += 5) {
    const n = hash(wx * 3 + wy * 7);
    if (n > 0.7) b(g, wx, wy, 2, 2, n > 0.95 ? 'winDim' : 'winOff');
  }
}
/** The bus line: how high it runs over the skyline. */
const BUS = 104;
const farLayer = layer('board far', SKY_W, 0.24, [
  (g) => {
    for (let i = 0, x = -8; x < SKY_W; i++) {
      const w = 22 + Math.floor(hash(i + 3) * 30);
      tower(g, x, w, 34 + Math.floor(hash(i + 40) * 62), i);
      x += w + Math.floor(hash(i + 90) * 6) - 2;
    }
  },
  (g) => {
    // Two that stick out, for those who fly.
    tower(g, 138, 26, 158, 6);
    tower(g, 414, 30, 176, 4);
    for (let x = 6; x < SKY_W; x += 62) {
      b(g, x, BUS + 6, 4, 100, 'farA');
      b(g, x, BUS + 6, 1, 100, 'farEdge');
      b(g, x - 3, BUS + 6, 10, 3, 'farB');
    }
    b(g, 0, BUS, SKY_W, 7, 'farB');
    b(g, 0, BUS, SKY_W, 1, 'farEdge');
    for (let y = 2; y < 6; y += 2) b(g, 0, BUS + y, SKY_W, 1, 'farA');
  },
]);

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
    const [px, py] = [x + i * 15, BACK - 62 + (i % 2) * 5];
    b(g, px, py, 10, 62 - (i % 2) * 5, 'midA');
    b(g, px, py, 10, 1, 'midEdge');
    b(g, px, py, 1, 62, 'midLine');
    for (let k = 0; k < 4; k++) b(g, px + 3, py + 6 + k * 13, 5, 9, 'midB');
    b(g, px - 2, BACK - 8, 14, 8, 'midB');
    b(g, px - 2, BACK - 8, 14, 1, 'midEdge');
    b(g, px - 1, BACK - 12, 2, 5, 'midEdge');
  }
}

/** Where the fans turn, in the middle layer: the cooler's, and two small ones high up on the card. */
const FAN = { x: 268, y: BACK - 44, r: 27 };
const SMALL: Array<[number, number]> = [[133, 8], [133, -28]];

function cooler(g: Ctx): void {
  b(g, 222, BACK - 86, 92, 86, 'midB');
  for (let f = 0; f < 92; f += 5) b(g, 222 + f, BACK - 86, 3, 86, 'midA');
  b(g, 222, BACK - 88, 92, 2, 'midEdge');
  b(g, 234, BACK - 78, 68, 68, 'midA');
  b(g, 234, BACK - 78, 68, 1, 'midEdge');
  b(g, 234, BACK - 78, 1, 68, 'midEdge');
  for (const [x, y] of [[237, BACK - 75], [296, BACK - 75], [237, BACK - 15], [296, BACK - 15]]) b(g, x, y, 3, 3, 'midEdge');
  disc(g, FAN.x, FAN.y, FAN.r + 3, 'midEdge');
  disc(g, FAN.x, FAN.y, FAN.r + 2, 'base');
  // Pipes out of the cooler.
  for (const k of [0, 6]) {
    line(g, 314, BACK - 70 + k, 340, BACK - 70 + k, C.midEdge);
    line(g, 340, BACK - 70 + k, 352, BACK - 58 + k, C.midEdge);
    line(g, 352, BACK - 58 + k, 352, BACK, C.midEdge);
  }
}

/** A graphics card that stands on its end, taller than everything: gold contacts below, two fans up in the dark. */
function card(g: Ctx): void {
  const [x, top] = [112, -52];
  b(g, x, top, 44, BACK - top, 'midB');
  b(g, x, top, 2, BACK - top, 'midEdge');
  b(g, x, top, 44, 1, 'midEdge');
  b(g, x + 4, top + 4, 36, 84, 'midA');
  b(g, x + 4, top + 4, 36, 1, 'midEdge');
  for (const [fx, fy] of SMALL) {
    disc(g, fx, fy, 16, 'midEdge');
    disc(g, fx, fy, 15, 'base');
  }
  for (let y = 40; y < 96; y += 14) for (const dx of [6, 24]) {
    b(g, x + dx, y, 14, 10, 'midA');
    b(g, x + dx, y, 14, 1, 'midLine');
    b(g, x + dx + 2, y + 3, 1, 1, 'midEdge');
  }
  for (let y = 100; y < 120; y += 4) b(g, x + 8, y, 28, 2, 'midA');
  b(g, x + 44, top + 10, 4, 40, 'midA');
  for (let y = top + 12; y < top + 48; y += 6) b(g, x + 44, y, 4, 3, 'midEdge');
}

function module(g: Ctx): void {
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
  // Its mast: a coil on a rod, far up into the night.
  b(g, 452, -40, 2, BACK - 18, 'midA');
  b(g, 452, -40, 1, BACK - 18, 'midEdge');
  for (let y = 10; y < 50; y += 4) {
    line(g, 446, y + 2, 460, y, C.midEdge);
    line(g, 446, y + 3, 460, y + 1, C.midB);
  }
  for (const [y, w] of [[-10, 26], [-22, 18], [-34, 10]]) b(g, 453 - w / 2, y, w, 1, 'midEdge');
}

/** The board goes on behind the edge: slots and small parts you only see from above. */
function behindEdge(g: Ctx): void {
  b(g, 0, BACK - 3, MID_W, LOW - BACK + 3, 'midB');
  b(g, 0, BACK, MID_W, 1, 'midA');
  for (let r = 0; r < 3; r++) for (let x = r * 17 - 10, i = r * 40; x < MID_W; i++) {
    const w = 14 + Math.floor(hash(i + 2) * 40);
    const [y, h] = [171 + r * 17, 6 + r * 2];
    if (hash(i + 5) > 0.25) {
      b(g, x, y, w, h, 'midA');
      b(g, x, y, w, 1, i % 4 ? 'midLine' : 'midEdge');
      b(g, x, y + h, w, 1, 'base');
      if (w > 30) b(g, x + 3, y + 3, w - 6, 2, 'base');
      else for (let k = 2; k < w - 2; k += 4) b(g, x + k, y + h, 2, 2, 'midEdge');
    }
    x += w + 8;
  }
}
const midLayer = layer('board mid', MID_W, 0.55, [
  (g) => {
    behindEdge(g);
    cable(g, 156, -20, 300, -64, 26, C.midB, 2);
    cable(g, 156, -8, 452, 8, 40, C.midB, 2);
    memory(g, 36);
    can(g, 8, 18, 30);
  },
  card,
  cooler,
  (g) => {
    can(g, 164, 22, 52);
    can(g, 190, 18, 36);
    can(g, 364, 22, 40);
    can(g, 390, 22, 48);
    can(g, 496, 20, 36);
    module(g);
    cable(g, 0, 40, 112, 92, 10, C.midB, 2);
    cable(g, 454, 26, MID_W, 34, 14, C.midB, 2);
  },
]);

/** Small lights in the middle layer. */
const LEDS: Led[] = [
  [44, 112, 'green', 0], [59, 117, 'green', 90], [74, 112, 'green', 0], [89, 117, 'yellow', 150], [226, 86, 'red', 110], [306, 86, 'green', 0],
  [175, 111, 'cobaltPale', 0], [198, 127, 'cobaltPale', 130], [401, 115, 'cobaltPale', 0], [472, 113, 'green', 96], [466, 113, 'red', 0], [17, 133, 'yellow', 0], [505, 127, 'red', 170],
  [452, -43, 'red', 130], [114, -49, 'green', 0], [120, -49, 'green', 74], [126, -49, 'yellow', 210],
];

const wheel = (name: string, r: number, blades: number): Pic[] => kept(name, () => [0, 1, 2, 3].map((k) => picture(r * 2 + 2, r * 2 + 2, (g) => {
  const m = r + 1;
  const s = r / 27;
  for (let i = 0; i < blades; i++) {
    const a = ((i + k / 4) / blades) * Math.PI * 2;
    const p = (q: number, d: number) => [m + Math.cos(a + d) * q * s, m + Math.sin(a + d) * q * s] as const;
    poly(g, [p(5, 0), p(15, -0.24), p(26, -0.1), p(26, 0.46), p(14, 0.4)], 'midEdge');
    poly(g, [p(6, 0.12), p(15, 0.02), p(25, 0.2), p(25, 0.46), p(14, 0.4)], 'midA');
  }
  poly(g, around(m, m, 16, () => 8 * s), 'midEdge');
  poly(g, around(m, m, 16, () => 6.6 * s), 'midB');
  b(g, m - 1, m - 1, r > 20 ? 3 : 2, r > 20 ? 3 : 2, 'spidey');
})));
const fan = () => wheel('board fan', 27, 7);
const small = () => wheel('board small fan', 14, 5);

const floorLayer = layer('board floor', S, 1, [floor], BACK);

export const BOARD: Place = {
  own: 'trackLit',
  crumbs: ['boardEdge', 'boardLight'],
  jobs: [...skyLayer.jobs, ...farLayer.jobs, ...midLayer.jobs, ...floorLayer.jobs, fan, small, () => BOARD.light('trackLit')],
  far(g, v, t, calm) {
    skyLayer.draw(g, v);
    const f = farLayer.draw(g, v);
    // A train of light on the bus, and later one the other way.
    for (const [dir, y, wait, c] of [[1, 1, 0, 'green'], [-1, 4, 300, 'yellow']] as const) {
      const run = calm ? 240 : mod(t * 1.1 + wait, 760) - 60;
      for (let k = 0; k < 6; k++) {
        const x = f.x + (dir > 0 ? run - k * 9 : SKY_W - run + k * 9);
        g.fillStyle = C[k ? 'chipDim' : c];
        g.fillRect(Math.round(x), f.y + BUS + y, 7, 2);
      }
    }
    const m = midLayer.draw(g, v);
    g.drawImage(fan()[calm ? 0 : Math.floor(t / 5) % 4], m.x + FAN.x - 28, m.y + FAN.y - 28);
    SMALL.forEach(([x, y], i) => g.drawImage(small()[calm ? 0 : Math.floor(t / (3 + i)) % 4], m.x + x - 15, m.y + y - 15));
    leds(g, m, LEDS, t, calm);
  },
  floor: floorLayer.pic,
  light: (c) => lit('board', c, (g, x) => tracks(g, x, null)),
  life(g, v, t, calm) {
    if (calm) return;
    // Bits on their way somewhere.
    g.fillStyle = C.trackLit;
    for (let i = 0; i < 6; i++) {
      const track = TRACKS[(i * 7) % TRACKS.length];
      const [[ax, ay], [bx, by]] = track.slice(-3);
      const u = ((t * 0.7 + i * 53) % 90) / 40;
      if (u < 1) g.fillRect(Math.round(ax + (bx - ax) * u) - v.left, Math.round(ay + (by - ay) * u) + v.up, 3, 1);
    }
  },
  wall: (side, level) => wall('board', side, level, WALL_LOOK),
  spark(g, x, y, dir, _level, t) {
    if (t % 110 > 8) return;
    b(g, x + dir * 13, y - 78, 2, 2, 'white');
    b(g, x + dir * (15 + (t % 5)), y - 75 + (t % 110), 1, 2, 'green');
  },
  crater: (big, heat) => crater('board', big, heat, ['green', 'trackLit'], STUFF, (g, r) => {
    // The layers of the board, cut through.
    b(g, 64 - r * 0.75, 27, r * 1.5, 1, 'pad');
    b(g, 64 - r * 0.6, 30, r * 1.2, 1, 'boardLight');
  }),
  front(g, v) {
    // Pins of the row nearest to us, out of the light.
    const x = Math.round(-v.left * 1.4);
    for (const at of [40, 590]) for (let i = 0; i < 9; i++) {
      const px = x + at + i * 12;
      if (px < -8 || px > v.w) continue;
      b(g, px, 206 + v.up * 1.4, 4, 16, 'base');
      b(g, px, 206 + v.up * 1.4, 1, 16, 'midB');
    }
  },
  thumb: boardThumb,
};
