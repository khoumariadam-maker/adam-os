// The Recycle Bin: they fight at the bottom of it. The rim runs along the horizon under a sun that was once a disc;
// hills of keyboards and dead monitors, a crane that never stops, and crumpled files that roll by in the wind.

import { cable, fade, hash, line, mod, picture, type Ctx, type Pic } from '../../../threadline/kit';
import { glyphs } from '../glyphs';
import { C, type Shade } from '../palette';
import { kept, type P2 } from '../pics';
import { b, BACK, disc, layer, lit, LOW, poly, S, type Place } from './parts';
import { board, GROUND, monitor, paper, STUFF, WALL_LOOK } from './scrap-parts';
import { crater, wall } from './scars';
import { scrapThumb } from './thumbs';

const SKY_W = 500;
const MID_W = 528;

function sky(g: Ctx): void {
  b(g, 0, -40, SKY_W, 280, 'stagesDust0');
  const bands: Array<[number, Shade, number]> = [[22, 'stagesDust1', 18], [66, 'stagesDust2', 18], [112, 'stagesDust3', 20]];
  for (const [y, c, soft] of bands) {
    fade(g, 0, y - soft, SKY_W, soft, C[c], (_x, v) => (v + 1) / (soft + 1));
    b(g, 0, y, SKY_W, 240 - y, c);
  }
  // Dust in layers, blown flat.
  for (let i = 0; i < 24; i++) {
    const y = -10 + hash(i + 4) * 116;
    const w = 50 + hash(i + 14) * 130;
    const c: Shade = y < 20 ? 'stagesDust1' : y < 70 ? 'stagesDust2' : 'stagesDust3';
    const x = hash(i + 24) * (SKY_W + 80) - 80;
    fade(g, x, y, w, 4, C[c], (px, py) => (1 - Math.abs(px / w - 0.5) * 2) * (py === 1 || py === 2 ? 0.95 : 0.4));
  }
}
/** The sun: a disc somebody threw away. */
function sun(g: Ctx): void {
  const [x, y] = [150, 60];
  fade(g, x - 60, y - 60, 120, 120, C.stagesDust3, (i, j) => 0.75 - Math.hypot(i - 60, j - 60) / 62);
  disc(g, x, y, 27, 'stagesDust3');
  disc(g, x, y, 25, 'stagesDisc');
  // The shimmer on it.
  const ray = (a: number, wide: number, c: Shade) => {
    const p = (r: number, d: number): P2 => [x + Math.cos(a + d) * r, y + Math.sin(a + d) * r];
    poly(g, [p(9, -wide), p(23, -wide), p(23, wide), p(9, wide)], c);
  };
  for (const a of [-0.7, -0.7 + Math.PI]) {
    ray(a, 0.3, 'hoodDark');
    ray(a, 0.12, 'hoodMid');
    ray(a - 0.5, 0.08, 'chipDim');
    ray(a + 0.5, 0.08, 'blood');
    ray(a + 0.68, 0.06, 'stagesJunkLit');
  }
  disc(g, x, y, 9, 'stagesDust3');
  disc(g, x, y, 7.6, 'stagesDisc');
  disc(g, x, y, 4, 'stagesDust2');
  b(g, x - 44, y + 12, 62, 2, 'stagesDust3');
  b(g, x - 20, y + 17, 54, 1, 'stagesDust3');
}
const skyLayer = layer('scrap sky', SKY_W, 0.08, [sky, sun]);

const rim = (x: number) => 84 - ((x - 250) / 250) ** 2 * 46;
const farLayer = layer('scrap far', SKY_W, 0.2, [
  (g) => {
    // The bin from the inside: staves, hoops and the thick lip. The sky shows between them.
    for (let x = 0; x < SKY_W; x++) {
      const y = Math.round(rim(x));
      if (x % 10 < 4) b(g, x, y, 1, LOW - y, x % 10 ? 'stagesBin' : 'stagesBinLit');
      for (const k of [30, 62]) b(g, x, y + k, 1, 4, 'stagesBin');
      b(g, x, y - 1, 1, 8, 'stagesBin');
      b(g, x, y - 2, 1, 3, 'stagesBinLit');
      b(g, x, y + 6, 1, 1, 'stagesDust0');
    }
  },
  (g) => {
    // The sign on it: three arrows that chase each other.
    disc(g, 318, 114, 25, 'stagesBinLit');
    disc(g, 318, 114, 23.6, 'stagesBin');
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      const p = (r: number, d: number): P2 => [318 + Math.cos(a + d) * r, 115 + Math.sin(a + d) * r];
      poly(g, [p(17, 0.1), p(17, 0.55), p(12, 1.05), p(12.5, 1.5), p(6.5, 1.4), p(8, 0.4), p(11, 0.1)], 'stagesBinLit');
      poly(g, [p(19, 1.36), p(3, 1.3), p(13.4, 1.98)], 'stagesBinLit');
    }
    // Heaps far away.
    const far: P2[] = [[0, LOW]];
    for (let x = 0; x <= SKY_W; x += 5) far.push([x, 146 - Math.abs(Math.sin(x / 61 + 1)) * 22 - hash(x) * 6]);
    poly(g, [...far.map(([x, y]) => [x, y - 1] as const), [SKY_W, LOW]], 'stagesDust2');
    poly(g, [...far, [SKY_W, LOW]], 'stagesDust1');
    for (let i = 0; i < 50; i++) {
      const [x, y] = [hash(i + 3) * SKY_W, 134 + hash(i + 70) * 34];
      b(g, x, y, 3 + hash(i) * 6, 2 + hash(i + 9) * 4, 'stagesDust0');
    }
    // What sticks out of them: a mast, a dish, cases that lean.
    for (const [x, y, w, h, lean] of [[96, 128, 14, 24, 4], [186, 108, 11, 30, -5], [204, 118, 16, 16, 3], [372, 120, 12, 26, -3], [462, 122, 16, 22, 5]]) {
      poly(g, [[x, y], [x + w, y + lean * 0.4], [x + w - lean, y + h], [x - lean, y + h]], 'stagesDust0');
      line(g, x, y - 1, x + w, y - 1 + lean * 0.4, C.stagesDust2);
    }
    line(g, 236, 90, 240, 134, C.stagesDust0);
    b(g, 230, 97, 14, 1, 'stagesDust0');
    b(g, 233, 104, 11, 1, 'stagesDust0');
    poly(g, [[258, 112], [276, 121], [262, 126]], 'stagesDust0');
    line(g, 265, 124, 265, 134, C.stagesDust0);
  },
]);

/** A keyboard, thrown away: a slab that leans, with its keys. */
function keyboard(g: Ctx, x: number, y: number, w: number, lean: number, seed: number): void {
  const at = (u: number, v: number): P2 => [x + u + v * 0.5, y + v + u * lean];
  poly(g, [at(0, 2), at(w, 2), at(w, 15), at(0, 15)], 'stagesDust0');
  poly(g, [at(0, 0), at(w, 0), at(w, 13), at(0, 13)], 'stagesJunk1');
  const [p, q] = [at(0, 0), at(w, 0)];
  line(g, p[0], p[1], q[0], q[1], C.stagesJunkLit);
  for (let r = 0; r < 3; r++) for (let k = 3; k < w - 5; k += 5) {
    if (hash(seed + r * 40 + k) < 0.17) continue;
    const [kx, ky] = at(k, 2 + r * 4);
    b(g, kx, ky, 4, 3, 'stagesJunk2');
    b(g, kx, ky, 4, 1, hash(seed + k + r) > 0.93 ? 'red' : 'stagesJunkLit');
  }
}

/** The hill's outline: how high the heap is at x. */
const left = (x: number) => 82 + Math.abs(x - 84) * (x < 84 ? 0.3 : 0.62) + Math.sin(x / 9) * 2;
const right = (x: number) => 84 + Math.abs(x - 446) * 0.52 + Math.sin(x / 11) * 2;

const CRANE = { x: 206, top: -46 };
function crane(g: Ctx): void {
  const { x, top } = CRANE;
  // The mast: a ladder of crosses.
  for (let y = top; y < 176; y += 12) {
    line(g, x, y, x + 12, y + 12, C.stagesJunk1);
    line(g, x + 12, y, x, y + 12, C.stagesJunk1);
    b(g, x, y, 13, 1, 'stagesJunk1');
  }
  b(g, x - 1, top, 3, 230, 'stagesJunk0');
  b(g, x + 11, top, 3, 230, 'stagesJunk0');
  b(g, x - 1, top, 1, 230, 'stagesJunk2');
  // The arm, its cab, and the weight at the back.
  const arm = top + 16;
  for (let k = 0; k < 172; k += 10) line(g, x + 14 + k, arm - 8 + k * 0.03, x + 19 + k, arm, C.stagesJunk1);
  line(g, x + 14, arm - 8, x + 186, arm - 3, C.stagesJunk2);
  b(g, x - 48, arm, 236, 3, 'stagesJunk0');
  b(g, x - 48, arm, 236, 1, 'stagesJunk2');
  line(g, x + 6, top - 10, x - 44, arm, C.stagesJunk1);
  line(g, x + 6, top - 10, x + 110, arm - 6, C.stagesJunk1);
  b(g, x + 4, top - 11, 5, 12, 'stagesJunk0');
  b(g, x - 48, arm + 2, 18, 14, 'stagesJunk0');
  b(g, x - 48, arm + 2, 18, 1, 'stagesJunk2');
  b(g, x + 14, arm + 3, 18, 17, 'stagesJunk0');
  b(g, x + 14, arm + 3, 18, 1, 'stagesJunkLit');
  b(g, x + 18, arm + 6, 12, 8, 'winLit');
  b(g, x + 23, arm + 6, 1, 8, 'stagesJunk0');
}

const midLayer = layer('scrap mid', MID_W, 0.5, [
  crane,
  (g) => {
    // The hill of keyboards.
    poly(g, [[0, LOW], [0, left(0)], ...Array.from({ length: 40 }, (_, i) => [i * 5, left(i * 5) + 4] as const), [222, LOW]], 'stagesDust0');
    for (let r = 0; r < 9; r++) for (let i = 0; i < 6; i++) {
      const x = i * 42 - 30 + (r % 2) * 20 + hash(r * 9 + i) * 10;
      const y = 82 + r * 11;
      if (y < left(x + 20) - 3 || x > 186) continue;
      keyboard(g, x, y, 34 + hash(r + i * 5) * 16, (hash(r * 5 + i * 3) - 0.5) * 0.36, r * 50 + i * 7);
    }
  },
  (g) => {
    // The hill of screens.
    poly(g, [[318, LOW], ...Array.from({ length: 42 }, (_, i) => [322 + i * 5, right(322 + i * 5) + 10] as const), [MID_W, LOW]], 'stagesDust0');
    for (let i = 0; i < 24; i++) {
      const [x, y] = [350 + hash(i + 5) * 170, 128 + hash(i + 50) * 44];
      if (y < right(x) + 8) continue;
      b(g, x, y, 16, 10, 'stagesJunk0');
      b(g, x, y, 16, 1, 'stagesJunk1');
    }
    for (const [x, y, w] of MONITORS) monitor(g, x, y, w);
    // A tower with its side off, and cables down the slope.
    b(g, 502, 62, 26, 66, 'stagesJunk0');
    b(g, 502, 62, 26, 1, 'stagesJunkLit');
    b(g, 502, 62, 1, 66, 'stagesJunk2');
    for (const y of [68, 76]) b(g, 506, y, 18, 5, 'stagesJunk1');
    cable(g, 380, 138, 434, 156, 8, C.stagesDust0, 2);
    cable(g, 470, 100, 500, 150, -8, C.stagesDust0, 2);
    // Rubble at the foot of both, for those who look down from above.
    b(g, 0, 163, MID_W, LOW - 163, 'stagesDust0');
    for (let i = 0; i < 90; i++) {
      const [x, y] = [hash(i + 500) * MID_W, 164 + (i / 90) * 54];
      const [w, h] = [6 + hash(i + 520) * 16, 4 + hash(i + 540) * 6];
      b(g, x, y, w, h, i % 3 ? 'stagesJunk0' : 'stagesJunk1');
      b(g, x, y, w, 1, i % 3 ? 'stagesJunk1' : 'stagesJunk2');
    }
    for (const [x, y] of [[60, 178], [214, 172], [262, 190], [330, 180], [440, 188]]) keyboard(g, x, y, 38, 0.1 - (x % 7) * 0.04, x);
  },
]);

/** The screens on the right hill: place and width. Some still have something to say. */
const MONITORS: ReadonlyArray<readonly [number, number, number]> = [[428, 56, 40], [386, 84, 36], [470, 92, 40], [428, 100, 34], [350, 112, 34], [390, 126, 38], [440, 132, 34], [484, 130, 38], [326, 140, 26]];

/** What is on a screen that isn't quite dead: noise, or a line that hangs. */
const noise = (): Pic[] => kept('scrap noise', () => [0, 1, 2, 3].map((k) => picture(32, 22, (g) => {
  b(g, 0, 0, 32, 22, 'chipDark');
  for (let i = 0; i < 90; i++) b(g, hash(i + k * 100) * 32, hash(i * 3 + k * 77) * 22, 2, 1, i % 3 ? 'greenDark' : 'chipDim');
  b(g, 0, 5 + k * 4, 32, 1, 'mint');
})));

function flicker(g: Ctx, x: number, y: number, t: number, calm: boolean): void {
  MONITORS.forEach(([mx, my, w], i) => {
    if (i % 3 === 1) return;
    const at = calm ? 0 : (t + i * 170) % 560;
    const [iw, ih] = [w - 12, Math.round(w * 0.5)];
    const [px, py] = [x + mx + 4, y + my + 4];
    if (at < 190) g.drawImage(noise()[calm ? 1 : Math.floor(t / 7) % 4], 0, 0, iw, ih, px, py, iw, ih);
    else if (at < 230) b(g, px, py + ih / 2, iw, 1, 'mint');
    else if (at < 250) b(g, px + iw / 2 - 1, py + ih / 2, 2, 1, 'mint');
  });
}

/** What hangs from the crane: a magnet, and a screen it will not let go of. */
const load = (): Pic => kept('scrap load', () => [picture(52, 54, (g) => {
  poly(g, [[24, 0], [27, 0], [40, 10], [11, 10]], 'stagesJunk1');
  b(g, 9, 9, 33, 6, 'stagesJunk0');
  b(g, 9, 9, 33, 1, 'stagesJunkLit');
  b(g, 9, 13, 33, 1, 'redDark');
  g.translate(8, 15);
  monitor(g, 0, 0, 36);
})])[0];

function floor(g: Ctx): void {
  b(g, 0, BACK, S, LOW - BACK, 'stagesGround');
  b(g, 0, BACK, S, 1, 'stagesJunkLit');
  fade(g, 0, BACK + 1, S, 5, C.stagesJunk2, (_x, y) => 0.8 - y / 6);
  fade(g, 0, 188, S, LOW - 188, C.stagesGroundDark, (_x, y) => y / 26);
  // Ripples the wind made.
  for (let i = 0; i < 70; i++) {
    const [x, y] = [hash(i + 11) * S, 171 + hash(i + 90) * 48];
    const w = 8 + hash(i + 40) * 22;
    b(g, x, y, w, 1, 'stagesJunk1');
    b(g, x + 2, y + 1, w - 3, 1, 'stagesGroundDark');
  }
  GROUND.forEach((p) => board(g, p));
  // Cables half under the dust, a disc, and loose keys.
  for (const [x, y, w, sag, c] of [[70, 196, 80, 8, 'stagesDust0'], [300, 180, 90, 6, 'redDark'], [430, 206, 90, -7, 'stagesDust0'], [190, 209, 60, 5, 'cobaltDark']] as const) {
    cable(g, x, y, x + w, y + 3, sag, C[c], 2);
  }
  for (const [x, y] of [[146, 193], [398, 196]]) {
    disc(g, x, y + 1, 11, 'stagesDust0', 0.34);
    disc(g, x, y, 11, 'stagesJunkLit', 0.34);
    disc(g, x + 3, y, 6, 'stagesDisc', 0.3);
    disc(g, x, y, 3, 'stagesGroundDark', 0.4);
  }
  for (let i = 0; i < 16; i++) {
    const [x, y] = [hash(i + 300) * S, 172 + hash(i + 320) * 38];
    b(g, x, y + 1, 6, 4, 'stagesDust0');
    b(g, x, y, 5, 4, 'stagesJunk2');
    b(g, x, y, 5, 1, 'stagesJunkLit');
  }
}
const floorLayer = layer('scrap floor', S, 1, [floor], BACK);

const puff = (): Pic[] => kept('scrap dust', () => [0, 1].map((k) => picture(190, 26, (g) => {
  const w = 180 - k * 50;
  fade(g, 4, 2, w, 22, C.stagesJunk1, (x, y) => (1 - ((x - w / 2) / (w / 2)) ** 2) * (y / 22) * (0.6 + Math.sin(x / 11 + k) * 0.2));
})));

export const SCRAP: Place = {
  own: 'padLight',
  crumbs: ['stagesJunkLit', 'stagesJunk2'],
  jobs: [...skyLayer.jobs, ...farLayer.jobs, ...midLayer.jobs, ...floorLayer.jobs, noise, load, puff, paper, () => SCRAP.light('padLight')],
  far(g, v, t, calm) {
    skyLayer.draw(g, v);
    farLayer.draw(g, v);
    const m = midLayer.draw(g, v);
    // The crane's load swings on its rope.
    const swing = calm ? 0 : Math.sin(t / 58) * 9;
    const [ax, ay] = [m.x + CRANE.x + 98, m.y + CRANE.top + 19];
    const [ex, ey] = [Math.round(ax + swing), m.y + 42 - Math.round(Math.abs(swing) * 0.12)];
    line(g, ax, ay, ex, ey, C.stagesJunk0);
    line(g, ax + 1, ay, ex + 1, ey, C.stagesJunk1);
    g.drawImage(load(), ex - 25, ey);
    // It knows how it is doing.
    if (calm || t % 420 > 150) {
      g.fillStyle = C.mint;
      glyphs(':(', (x, y) => g.fillRect(ex - 25 + 17 + x * 2, ey + 23 + y * 2, 2, 2));
    }
    flicker(g, m.x, m.y, t, calm);
    if (!calm && t % 120 < 60) b(g, m.x + CRANE.x + 5, m.y + CRANE.top - 14, 3, 3, 'red');
  },
  floor: floorLayer.pic,
  light: (c) => lit('scrap', c, (g, x) => GROUND.forEach((p) => board(g, p, x))),
  life(g, v, t, calm) {
    // Deleted files, rolling by.
    for (const [from, speed, y] of [[80, 0.9, 170], [420, 0.62, 174]] as const) {
      const x = mod(from + (calm ? 0 : t * speed), S + 400) - 60;
      const hop = calm ? 0 : Math.abs(Math.sin(t / 19 + from)) * 9;
      g.drawImage(paper()[calm ? 0 : Math.floor(t / 7) % 4], Math.round(x) - v.left, Math.round(y - 12 - hop) + v.up);
    }
  },
  wall: (side, level) => wall('scrap', side, level, WALL_LOOK),
  spark(g, x, y, dir, _level, t) {
    // Dust still trickles out.
    for (let i = 0; i < 3; i++) {
      const k = (t * 1.3 + i * 23) % 70;
      b(g, x + dir * (24 + i * 4), y - 74 + k, 1, 2, 'stagesJunkLit');
    }
  },
  crater: (big, heat) => crater('scrap', big, heat, ['yellow', 'padLight'], STUFF, (g, r) => {
    b(g, 64 - r * 0.5, 29, 9, 3, 'boardEdge');
    b(g, 64 + r * 0.2, 31, 6, 3, 'stagesJunkLit');
  }),
  front(g, v, t, calm) {
    for (const [k, speed, from, y] of [[0, 1.1, 0, 196], [1, 1.6, 400, 199]]) {
      const x = mod(from + (calm ? 0 : t * speed) - v.left * 1.3, 860) - 190;
      if (x < v.w) g.drawImage(puff()[k], Math.round(x), Math.round(y + v.up * 1.15));
    }
    if (calm) return;
    // Wind you can see: short streaks, gone again.
    g.fillStyle = C.stagesJunkLit;
    for (let i = 0; i < 6; i++) {
      const x = mod(i * 191 + t * (4.2 + i * 0.4) - v.left * 1.2, 900) - 80;
      if (x < v.w) g.fillRect(Math.round(x), 60 + ((i * 53) % 130) + Math.round(Math.sin(t / 30 + i) * 3), 14 + i * 4, 1);
    }
  },
  thumb: scrapThumb,
};
