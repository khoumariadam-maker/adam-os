// The Cloud: a rack's roof high above a sea of clouds at dusk. The sun goes down in the shape of a power button,
// other racks stand up to their knees in cloud, and their cables hang into nothing.

import { cable, fade, hash, line, mod, picture, type Ctx, type Pic } from '../../../threadline/kit';
import { glyphs } from '../glyphs';
import { C, type Shade } from '../palette';
import { kept, type P2 } from '../pics';
import { b, BACK, clouds, disc, layer, leds, lit, LOW, poly, S, type Led, type Place, type Puff } from './parts';
import { crater, wall, WALL, type Stuff, type WallLook } from './scars';
import { cloudThumb } from './thumbs';

const SKY_W = 500;
const MID_W = 528;
const SUN = { x: 316, y: 106 };

function sky(g: Ctx): void {
  b(g, 0, -40, SKY_W, 280, 'stagesDusk0');
  const bands: Array<[number, Shade, number]> = [[22, 'stagesDusk1', 26], [58, 'stagesDusk2', 24], [90, 'stagesDusk3', 22], [118, 'stagesDusk4', 20], [140, 'stagesDusk5', 18]];
  for (const [y, c, soft] of bands) {
    fade(g, 0, y - soft, SKY_W, soft, C[c], (_x, v) => (v + 1) / (soft + 1));
    b(g, 0, y, SKY_W, 240 - y, c);
  }
  for (let i = 0; i < 60; i++) {
    const y = -18 + hash(i + 80) ** 1.6 * 84;
    b(g, hash(i) * SKY_W, y, 1, 1, i % 5 ? 'stagesPuff' : 'lavender');
  }
}

/** The sun, with the sign everybody presses. */
function sun(g: Ctx): void {
  const { x, y } = SUN;
  // Its light in the air, thinner further out.
  fade(g, x - 74, y - 62, 148, 112, C.stagesDusk4, (i, j) => 0.86 - Math.hypot(i - 74, (j - 62) * 1.15) / 74);
  disc(g, x, y, 30, 'stagesDusk5');
  disc(g, x, y, 27, 'stagesSun');
  disc(g, x, y + 1, 17, 'stagesDusk5');
  disc(g, x, y + 1, 12, 'stagesSun');
  b(g, x - 7, y - 18, 14, 14, 'stagesSun');
  b(g, x - 2, y - 17, 5, 17, 'stagesDusk5');
  // Thin cloud across it, and streaks all along the sky.
  for (let i = 0; i < 26; i++) {
    const w = 26 + hash(i + 5) * 70;
    const [px, py] = [hash(i + 21) * (SKY_W + 40) - 40, 62 + hash(i + 33) * 66];
    const c: Shade = py < 90 ? 'stagesDusk4' : py < 112 ? 'stagesDusk5' : 'stagesPuffRim';
    b(g, px, py, w, 1, c);
    b(g, px + w * 0.2, py + 1, w * 0.5, 1, c);
    if (i % 3 === 0) b(g, px + w * 0.3, py - 1, w * 0.3, 1, c);
  }
  b(g, x - 34, y + 9, 58, 2, 'stagesDusk4');
  b(g, x - 12, y + 15, 50, 2, 'stagesDusk4');
}

const bank = (seed: number, w: number, y: number, step: number, r: number, wave: number): Puff[] =>
  Array.from({ length: Math.ceil(w / step) + 2 }, (_, i) => {
    const x = i * step - step / 2 + (hash(seed + i) - 0.5) * step;
    return [x, y + Math.sin(x / 47 + seed) * wave + (hash(seed + i * 3) - 0.5) * 6, r * (0.6 + hash(seed + i * 7) * 0.7)] as const;
  });

const skyLayer = layer('cloud sky', SKY_W, 0.08, [sky, sun]);

/** A rack far away: only its outline, its shelves and a few lights. */
function farRack(g: Ctx, x: number, top: number, w: number, seed: number): void {
  b(g, x, top, w, 210 - top, 'stagesDusk2');
  b(g, x + w - 1, top, 1, 210 - top, 'stagesDusk5');
  b(g, x, top, w, 1, 'stagesDusk5');
  for (let y = top + 5; y < 150; y += 5) {
    b(g, x + 2, y, w - 4, 1, 'stagesDusk1');
    if (hash(seed + y) > 0.55) b(g, x + 3 + Math.floor(hash(seed + y * 3) * (w - 8)), y + 2, 2, 1, hash(y + seed * 2) > 0.7 ? 'stagesSun' : 'stagesPuffRim');
  }
}
const farLayer = layer('cloud far', SKY_W, 0.24, [
  (g) => {
    const list: Array<[number, number, number]> = [[18, 74, 20], [44, 96, 16], [66, 52, 14], [150, 104, 18], [172, 86, 14], [226, 112, 12], [382, 90, 16], [402, 66, 20], [428, 100, 14], [470, 58, 18]];
    list.forEach(([x, top, w], i) => farRack(g, x, top, w, i * 31));
    line(g, 73, 52, 73, 30, C.stagesDusk2);
    line(g, 412, 66, 412, 44, C.stagesDusk2);
    cable(g, 38, 78, 66, 60, 9, C.stagesDusk2);
    cable(g, 80, 60, 150, 108, 12, C.stagesDusk2);
    cable(g, 422, 70, 470, 64, 14, C.stagesDusk2);
  },
  (g) => clouds(g, bank(3, SKY_W, 146, 17, 17, 5), 'stagesPuffRim', 'stagesDusk4', 'stagesDusk3', LOW),
]);

/** Where the lights of the near racks are; filled while they are painted, always the same. */
const LEDS: Led[] = [];
const RACKS: Array<[x: number, top: number, w: number]> = [[22, 34, 46], [84, -36, 40], [142, 78, 36], [392, 60, 38], [444, -14, 46]];

function rack(g: Ctx, x: number, top: number, w: number, seed: number): void {
  // Its side, away from the sun or towards it.
  const right = x < 260;
  const sideX = right ? x + w : x - 7;
  b(g, sideX, top + 3, 7, LOW - top, right ? 'stagesRackEdge' : 'stagesDusk0');
  b(g, right ? sideX + 6 : sideX, top + 3, 1, LOW - top, right ? 'stagesPuffRim' : 'stagesRack');
  b(g, x, top, w, LOW - top, 'stagesRack');
  b(g, x, top, w, 2, 'stagesRackLit');
  b(g, right ? x : sideX + 3, top - 1, w + 4, 1, 'stagesPuffRim');
  b(g, x, top, 2, LOW - top, 'stagesRackLit');
  b(g, x + w - 2, top, 2, LOW - top, 'stagesRackLit');
  for (let y = top + 6, i = 0; y < 170; i++) {
    const kind = Math.floor(hash(seed + i) * 5);
    const h = kind === 0 ? 14 : kind === 1 ? 10 : 6;
    b(g, x + 3, y, w - 6, h, 'stagesDusk0');
    b(g, x + 3, y, w - 6, 1, 'stagesRackLit');
    if (kind === 0) {
      // Drives, upright.
      for (let k = x + 5; k < x + w - 7; k += 4) b(g, k, y + 3, 3, 9, 'stagesRack');
      for (let k = x + 5; k < x + w - 7; k += 4) b(g, k, y + 3, 3, 1, 'stagesRackLit');
    } else if (kind === 1) {
      // A patch panel: holes, and cables out of some of them.
      for (let k = x + 6; k < x + w - 8; k += 4) b(g, k, y + 4, 2, 3, 'stagesRackLit');
      cable(g, x + 7, y + 6, x + w - 12, y + 7, 7, C.stagesRackEdge);
    } else for (let k = x + 6; k < x + w - 14; k += 2) b(g, k, y + 3, 1, 2, 'stagesRack');
    const c: Shade = hash(seed + i * 5) > 0.8 ? 'red' : hash(seed + i * 5) > 0.5 ? 'yellow' : 'cobaltPale';
    // Lower down they are in the cloud.
    const seen = y < 140;
    if (seen) LEDS.push([x + w - 7, y + 2, c, i % 3 ? 70 + Math.floor(hash(seed + i * 9) * 130) : 0]);
    if (seen && kind !== 1) LEDS.push([x + w - 11, y + 2, 'cobaltPale', i % 2 ? 40 + i * 9 : 0]);
    y += h + 2;
  }
}
const midLayer = layer('cloud mid', MID_W, 0.52, [
  (g) => {
    LEDS.length = 0;
    RACKS.slice(0, 3).forEach(([x, top, w], i) => rack(g, x, top, w, i * 70 + 5));
    // A dish and a mast on the tall one.
    line(g, 92, -36, 92, -58, C.stagesRackLit);
    b(g, 88, -50, 9, 1, 'stagesRackLit');
    b(g, 90, -55, 5, 1, 'stagesRackLit');
    poly(g, [[104, -52], [120, -44], [112, -38]], 'stagesRackLit');
    poly(g, [[104, -52], [120, -44], [115, -46]], 'stagesPuffRim');
    b(g, 111, -42, 2, 7, 'stagesRackLit');
  },
  (g) => {
    RACKS.slice(3).forEach(([x, top, w], i) => rack(g, x, top, w, i * 70 + 305));
    line(g, 480, -14, 480, -40, C.stagesRackLit);
    b(g, 477, -34, 7, 1, 'stagesRackLit');
    cable(g, 68, 40, 84, -20, 14, C.stagesRack, 2);
    cable(g, 124, 0, 150, 78, 20, C.stagesRack, 2);
    cable(g, 430, 66, 446, 10, 10, C.stagesRack, 2);
    // Cables that used to go somewhere.
    for (const [x, y, len] of [[178, 92, 40], [173, 96, 30], [388, 74, 46], [384, 80, 30], [130, 30, 34]]) {
      line(g, x, y, x + 1, y + len, C.stagesRack);
      b(g, x, y + len, 3, 4, 'stagesRackLit');
    }
  },
  (g) => clouds(g, bank(11, MID_W, 166, 21, 21, 6), 'stagesPuffRim', 'stagesPuff', 'stagesPuffDark', LOW),
]);

/** A rack that tore loose and floats, with its cables hanging into nothing. */
const islet = (): Pic => kept('cloud islet', () => [picture(70, 84, (g) => {
  b(g, 8, 6, 50, 22, 'stagesRack');
  b(g, 8, 6, 50, 1, 'stagesPuffRim');
  b(g, 58, 8, 5, 20, 'stagesRackEdge');
  for (const y of [9, 16, 23]) {
    b(g, 11, y, 44, 4, 'stagesDusk0');
    b(g, 11, y, 44, 1, 'stagesRackLit');
    for (let k = 14; k < 40; k += 3) b(g, k, y + 2, 2, 1, 'stagesRackLit');
  }
  b(g, 20, 1, 12, 5, 'stagesRackLit');
  poly(g, [[8, 28], [63, 28], [54, 36], [42, 33], [30, 40], [18, 34]], 'stagesDusk0');
  for (const [x, len, k] of [[16, 30, 3], [24, 42, -2], [33, 26, 2], [44, 38, 4], [52, 20, -3]]) {
    cable(g, x, 32, x + k, 32 + len, 1, C.stagesRack);
    b(g, x + k - 1, 32 + len, 3, 4, 'stagesRackLit');
  }
})])[0];

const airship = (): Pic => kept('cloud airship', () => [picture(74, 30, (g) => {
  disc(g, 36, 11, 32, 'stagesDusk2', 0.31);
  disc(g, 36, 9, 29, 'stagesDusk3', 0.24);
  b(g, 14, 2, 40, 1, 'stagesPuffRim');
  poly(g, [[2, 1], [12, 8], [12, 14], [2, 21], [5, 11]], 'stagesDusk2');
  b(g, 28, 20, 17, 5, 'stagesDusk2');
  b(g, 30, 21, 3, 2, 'stagesSun');
  b(g, 35, 21, 3, 2, 'stagesSun');
  g.fillStyle = C.stagesPuffRim;
  glyphs('99.9%', (x, y) => g.fillRect(27 + x, 9 + y, 1, 1));
})])[0];

/** A strip of loose cloud that drifts between the racks. It joins up with itself. */
const DRIFT = 640;
const drift = (): Pic => kept('cloud drift', () => [picture(DRIFT, 44, (g) => {
  const list: Puff[] = [];
  for (const x of [60, 214, 330, 520]) for (let i = 0; i < 7; i++) list.push([x + (i - 3) * 13, 30 + Math.abs(i - 3) * 2.4, 13 - Math.abs(i - 3) * 2.6 + hash(x + i) * 4]);
  clouds(g, list, 'stagesPuffRim', 'stagesDusk4', 'stagesDusk3');
  for (const x of [60, 214, 330, 520]) g.clearRect(x - 70, 37, 140, 10);
  for (const x of [60, 214, 330, 520]) b(g, x - 48, 36, 96, 1, 'stagesDusk3');
})])[0];

const wisp = (): Pic[] => kept('cloud wisps', () => [0, 1, 2].map((k) => picture(170, 30, (g) => {
  const w = 150 - k * 30;
  // Flat heaps, one behind the other, with loose ends.
  const flat: Array<[number, number, number]> = [[0.3, 13, 0.24], [0.62, 10, 0.3], [0.8, 15, 0.18], [0.46, 17, 0.4]];
  fade(g, 8, 6, w, 20, C.stagesPuffDark, (x, y) => (1 - ((x - w / 2) / (w / 2)) ** 2) * (1 - ((y - 10) / 10) ** 2) * 1.1);
  for (const [u, y, r] of flat) disc(g, 8 + u * w, y, r * w * 0.8, 'stagesPuffRim', 0.13);
  for (const [u, y, r] of flat) disc(g, 8 + u * w, y + 1, r * w * 0.8, 'stagesPuff', 0.13);
  for (const [u, y, r] of flat) disc(g, 8 + u * w + 4, y + 3, r * w * 0.68, 'stagesPuffDark', 0.1);
})));

/** The slots in the roof: rows of slanting bars, in groups. */
const GRILLES: Array<P2[]> = (() => {
  const out: Array<P2[]> = [];
  const lean = (x: number, y: number): P2 => [280 + (x - 280) * (1 + (y - BACK) * 0.0026), y];
  const rows: Array<[number, number]> = [[171, 176], [189, 196], [204, 213]];
  rows.forEach(([y0, y1], r) => {
    for (let cell = -1; cell < 13; cell++) {
      if ((cell * 5 + r * 3) % 4 === 0) continue;
      for (let k = 0; k < 7; k++) {
        const x = cell * 46 + 5 + k * 5 + r * 2;
        out.push([lean(x, y0), lean(x + 3, y0), lean(x + 3, y1), lean(x, y1)]);
      }
    }
  });
  return out;
})();
const grilles = (g: Ctx, c: Shade) => GRILLES.forEach((p) => poly(g, p, c));

function roof(g: Ctx): void {
  b(g, 0, BACK, S, LOW - BACK, 'stagesRoof');
  fade(g, 0, 190, S, 32, C.stagesRack, (_x, y) => y / 26);
  // The plates: seams that run towards us, and bolts at their corners.
  for (const y of [BACK + 14, 200]) {
    b(g, 0, y, S, 1, 'stagesRack');
    b(g, 0, y + 1, S, 1, 'stagesRackLit');
  }
  for (let i = -1; i < 14; i++) {
    const [x0, x1] = [i * 46, 280 + (i * 46 - 280) * 1.146];
    line(g, x0, BACK, x1, LOW, C.stagesRack);
    line(g, x0 + 1, BACK, x1 + 1, LOW, C.stagesRackLit);
    b(g, x0 + 4, BACK + 11, 1, 1, 'stagesRoofLit');
    b(g, 280 + (i * 46 - 280) * 1.09 + 4, 197, 1, 1, 'stagesRoofLit');
  }
  grilles(g, 'stagesDusk0');
  // The sun on the far edge.
  b(g, 0, BACK, S, 1, 'stagesPuffRim');
  b(g, 0, BACK + 1, S, 2, 'stagesRoofLit');
}
const floorLayer = layer('cloud floor', S, 1, [roof], BACK);

const STUFF: Stuff = { pit: 'stagesDusk0', core: 'stagesRack', edge: 'stagesPuffRim', plate: 'stagesRackLit', plateLit: 'stagesRoofLit' };
const WALL_LOOK: WallLook = {
  ...STUFF, plate: 'stagesRackEdge', plateLit: 'stagesPuffRim',
  paint(g, side) {
    const { top, foot, front, side: wide } = WALL;
    // The side that faces the fight, with the sun on its edge.
    poly(g, [[front, top], [wide, top], [wide, foot - 9], [front, foot]], 'stagesRackEdge');
    b(g, wide - 1, top, 1, foot - 9 - top, 'stagesPuffRim');
    for (let y = top + 8; y < foot - 16; y += 12) b(g, front + 3, y, 5, 2, 'stagesDusk1');
    b(g, 0, top, front, foot - top, 'stagesRack');
    b(g, front - 2, top, 2, foot - top, 'stagesRackLit');
    for (let y = top + 3, i = 0; y < foot - 6; i++) {
      const kind = Math.floor(hash(i + side * 40 + 3) * 3);
      const h = kind ? 11 : 19;
      b(g, 0, y, front - 3, Math.min(h, foot - 2 - y), 'stagesRoof');
      b(g, 0, y, front - 3, 1, 'stagesRoofLit');
      if (kind === 0) for (let k = 1; k < front - 6; k += 5) {
        b(g, k, y + 4, 4, 13, 'stagesDusk0');
        b(g, k, y + 4, 4, 1, 'stagesRackLit');
      } else if (kind === 1) for (let k = 2; k < 14; k += 3) b(g, k, y + 4, 2, 4, 'stagesDusk0');
      else b(g, 2, y + 4, 12, 4, 'stagesDusk0');
      if (kind) {
        b(g, 17, y + 4, 2, 2, i % 3 ? 'cobaltPale' : 'yellow');
        b(g, 20, y + 4, 2, 2, i % 4 ? 'stagesRackLit' : 'red');
      }
      y += h + 2;
    }
    b(g, 0, foot - 2, front, 2, 'stagesDusk0');
  },
  behind(g) {
    b(g, 0, WALL.top, WALL.w, 400, 'stagesDusk4');
    fade(g, 0, 60, WALL.w, 60, C.stagesDusk5, (_x, y) => y / 60);
    b(g, 0, 120, WALL.w, 100, 'stagesDusk5');
    clouds(g, [[6, 150, 14], [24, 146, 12], [40, 154, 14]], 'stagesSun', 'stagesPuffRim', 'stagesDusk4', LOW);
    clouds(g, [[10, 34, 8], [22, 32, 10], [34, 36, 7]], 'stagesPuffRim', 'stagesDusk4', 'stagesDusk3', 60);
  },
  loose(g) {
    cable(g, 4, 72, 34, 80, 16, C.stagesDusk0, 2);
    cable(g, 10, 76, 14, 118, 6, C.stagesDusk0, 2);
    b(g, 12, 118, 5, 6, 'stagesRackLit');
    line(g, 27, 74, 25, 104, C.red);
    b(g, 24, 104, 3, 4, 'stagesRoofLit');
    poly(g, [[2, 132], [24, 139], [23, 143], [2, 137]], 'stagesRackLit');
  },
};

export const CLOUD: Place = {
  own: 'trace',
  crumbs: ['stagesRoofLit', 'stagesRackLit'],
  jobs: [...skyLayer.jobs, ...farLayer.jobs, ...midLayer.jobs, ...floorLayer.jobs, islet, airship, drift, wisp, () => CLOUD.light('trace')],
  far(g, v, now, calm) {
    const t = calm ? 900 : now;
    const s = skyLayer.draw(g, v);
    // Two satellites: slow points, far too high.
    for (const [k, y, slow] of [[0, 6, 9], [1, 30, 14]]) {
      const x = s.x + mod(k * 260 + 90 + t / slow, SKY_W);
      g.fillStyle = C.lavender;
      g.fillRect(Math.round(x), s.y + y, 2, 1);
      g.fillStyle = C[!calm && t % 80 < 40 ? 'red' : 'stagesPuff'];
      g.fillRect(Math.round(x) - 1, s.y + y, 1, 1);
    }
    g.drawImage(airship(), Math.round(s.x + mod(150 + t * 0.035, SKY_W + 90) - 80), s.y + 48);
    const f = farLayer.spot(v);
    const d = Math.round(mod(f.x + t * 0.06, DRIFT));
    for (const x of [d - DRIFT, d]) if (x < v.w) g.drawImage(drift(), x, f.y + 98);
    farLayer.draw(g, v);
    const m = midLayer.draw(g, v);
    leds(g, m, LEDS, t, calm);
    leds(g, m, [[91, -60, 'red', 120], [479, -42, 'red', 160]], t, calm);
    g.drawImage(islet(), m.x + 262, m.y - 46 + Math.round(Math.sin(t / 70) * 3));
    leds(g, { x: m.x, y: m.y + Math.round(Math.sin(t / 70) * 3) }, [[312, -35, 'cobaltPale', 90], [312, -28, 'yellow', 0], [308, -21, 'cobaltPale', 130]], t, calm);
  },
  floor: floorLayer.pic,
  light: (c) => lit('cloud', c, grilles),
  life(g, v, t, calm) {
    if (calm) return;
    // Air through the slots: one grille after another warms up a little.
    const at = mod(t * 0.9, S + 240) - 120;
    const [a, z] = [Math.max(0, Math.round(at)), Math.min(S, Math.round(at + 40))];
    if (z > a) g.drawImage(CLOUD.light('stagesPuffDark'), a, 0, z - a, LOW - BACK, a - v.left, BACK + v.up, z - a, LOW - BACK);
  },
  wall: (side, level) => wall('cloud', side, level, WALL_LOOK),
  spark(g, x, y, dir, _level, t) {
    if (t % 90 > 7) return;
    b(g, x + dir * 14, y - 62, 2, 2, 'white');
    b(g, x + dir * (17 + (t % 4)), y - 60 + (t % 90), 2, 1, 'yellow');
  },
  crater: (big, heat) => crater('cloud', big, heat, ['trace', 'cobaltPale'], STUFF, (g, r) => {
    // Shelves inside, seen from above.
    for (const y of [3, 6]) b(g, 64 - r * 0.6, 30 + y, r * 1.2, 1, 'stagesRackLit');
  }),
  front(g, v, t, calm) {
    // Wisps between us and them, low, so that nobody loses sight of a fist.
    const w = wisp();
    for (const [k, y, speed, from] of [[0, 198, 0.34, 0], [1, 203, 0.5, 330], [2, 196, 0.26, 560], [1, -40, 0.3, 200], [0, -96, 0.42, 420]]) {
      const x = mod(from + (calm ? 0 : t * speed) - v.left * 1.3, 740) - 170;
      if (x < v.w) g.drawImage(w[k], Math.round(x), Math.round(y + v.up * 1.15));
    }
  },
  thumb: cloudThumb,
};
