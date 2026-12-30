// The four places as small pictures for the menu, 96 x 54, each with the one thing you know it by.

import { cable, fade, hash, line, type Ctx } from '../../../threadline/kit';
import { C } from '../palette';
import { b, clouds, disc, poly } from './parts';

export const THUMB = { w: 96, h: 54 };
const { w: W, h: H } = THUMB;

export function boardThumb(g: Ctx): void {
  b(g, 0, 0, W, H, 'sky2');
  fade(g, 0, 12, W, 22, C.haze2, (_x, y) => y / 34);
  for (let i = 0; i < 16; i++) b(g, hash(i) * W, hash(i + 30) * 26, 1, 1, 'farEdge');
  disc(g, 73, 14, 9, 'farEdge');
  disc(g, 73, 14, 8, 'silk');
  b(g, 70, 13, 7, 2, 'farEdge');
  b(g, 72, 11, 2, 6, 'farEdge');
  for (const [x, y, w] of [[0, 22, 9], [11, 28, 8], [66, 28, 9], [78, 24, 10], [90, 30, 8]]) {
    b(g, x, y, w, 30, 'farB');
    b(g, x, y, w, 1, 'farEdge');
    b(g, x + 2, y + 5, 1, 1, 'winLit');
    b(g, x + 5, y + 9, 1, 1, 'winDim');
  }
  // The cooler and its fan.
  b(g, 24, 10, 36, 32, 'midB');
  for (let x = 24; x < 60; x += 3) b(g, x, 10, 2, 32, 'midA');
  b(g, 24, 9, 36, 1, 'midEdge');
  disc(g, 42, 26, 14, 'midEdge');
  disc(g, 42, 26, 13, 'base');
  for (let i = 0; i < 6; i++) {
    const p = (r: number, a: number) => [42 + Math.cos(i * 1.047 + a) * r, 26 + Math.sin(i * 1.047 + a) * r] as const;
    poly(g, [p(3, 0), p(12, 0.1), p(12, 0.7), p(6, 0.6)], 'midEdge');
  }
  disc(g, 42, 26, 4, 'midA');
  b(g, 41, 25, 2, 2, 'spidey');
  b(g, 0, 40, W, 14, 'board');
  b(g, 0, 40, W, 1, 'boardEdge');
  for (const [x, c] of [[4, 'track'], [28, 'green'], [52, 'track'], [76, 'trackLit']] as const) {
    line(g, x, 53, x, 50, C[c]);
    line(g, x, 50, x + 5, 45, C[c]);
    line(g, x + 5, 45, x + 18, 45, C[c]);
    b(g, x + 18, 44, 3, 3, 'padLight');
  }
}

export function cloudThumb(g: Ctx): void {
  b(g, 0, 0, W, H, 'stagesDusk1');
  fade(g, 0, 4, W, 12, C.stagesDusk2, (_x, y) => y / 12);
  b(g, 0, 16, W, 40, 'stagesDusk3');
  fade(g, 0, 18, W, 14, C.stagesDusk5, (_x, y) => y / 14);
  b(g, 0, 32, W, 22, 'stagesDusk5');
  disc(g, 50, 24, 14, 'stagesSun');
  disc(g, 50, 25, 8, 'stagesDusk5');
  disc(g, 50, 25, 5, 'stagesSun');
  b(g, 46, 14, 8, 8, 'stagesSun');
  b(g, 49, 15, 2, 9, 'stagesDusk5');
  for (const [x, y, w] of [[6, 6, 15], [24, 18, 10], [74, 12, 14]]) {
    b(g, x, y, w, 40, 'stagesRack');
    b(g, x, y, w, 1, 'stagesPuffRim');
    b(g, x < 50 ? x + w : x - 1, y, 1, 40, 'stagesPuffRim');
    for (let k = y + 3; k < 40; k += 4) {
      b(g, x + 2, k, w - 4, 1, 'stagesRackLit');
      b(g, x + w - 4, k + 1, 1, 1, hash(k + x) > 0.4 ? 'cobaltPale' : 'yellow');
    }
  }
  cable(g, 21, 12, 24, 22, 4, C.stagesRack);
  clouds(g, [[4, 44, 8], [16, 42, 7], [28, 45, 8], [42, 42, 8], [56, 45, 7], [68, 42, 8], [82, 44, 9], [94, 42, 7]], 'stagesPuffRim', 'stagesPuff', 'stagesPuffDark', H);
  b(g, 0, 47, W, 7, 'stagesPuffDark');
}

export function scrapThumb(g: Ctx): void {
  b(g, 0, 0, W, H, 'stagesDust1');
  fade(g, 0, 6, W, 16, C.stagesDust2, (_x, y) => y / 16);
  b(g, 0, 22, W, 32, 'stagesDust2');
  fade(g, 0, 20, W, 14, C.stagesDust3, (_x, y) => y / 16);
  disc(g, 24, 13, 9, 'stagesDisc');
  disc(g, 24, 13, 3, 'stagesDust1');
  // The bin's far rim.
  for (let x = 0; x < W; x++) {
    const y = 26 - ((x - 48) / 48) ** 2 * 9;
    b(g, x, y, 1, 3, 'stagesBinLit');
    b(g, x, y + 3, 1, 22, x % 4 ? 'stagesBin' : 'stagesDust1');
  }
  poly(g, [[0, 34], [14, 30], [30, 40], [44, 46], [0, 48]], 'stagesJunk0');
  // A dead monitor on the heap, not quite dead.
  poly(g, [[44, 46], [58, 36], [96, 30], [96, 50], [40, 50]], 'stagesJunk0');
  b(g, 58, 17, 27, 21, 'stagesJunkLit');
  b(g, 59, 18, 25, 19, 'stagesJunk2');
  b(g, 61, 20, 21, 14, 'base');
  b(g, 61, 25, 21, 1, 'mint');
  b(g, 61, 29, 13, 1, 'chipDim');
  b(g, 66, 38, 11, 3, 'stagesJunk1');
  for (let i = 0; i < 26; i++) {
    const [x, y] = [2 + hash(i) * 34, 35 + hash(i + 9) * 9];
    b(g, x, y, 3, 2, 'stagesJunk1');
    b(g, x, y, 3, 1, 'stagesJunkLit');
  }
  b(g, 0, 44, W, 10, 'stagesGround');
  b(g, 0, 44, W, 1, 'stagesJunkLit');
  for (const [x, y] of [[8, 47], [40, 49], [70, 47]]) {
    poly(g, [[x, y], [x + 16, y - 1], [x + 19, y + 4], [x + 3, y + 5]], 'boardLight');
    line(g, x + 3, y + 2, x + 14, y + 2, C.padLight);
  }
}

export function psuThumb(g: Ctx): void {
  b(g, 0, 0, W, H, 'stagesCase');
  for (let x = 6; x < W; x += 12) b(g, x, 0, 1, H, 'stagesDeep');
  disc(g, 48, 22, 22, 'stagesCaseLit');
  disc(g, 48, 22, 20, 'stagesGlowLit');
  for (let i = 0; i < 7; i++) {
    const p = (r: number, a: number) => [48 + Math.cos(i * 0.8976 + a) * r, 22 + Math.sin(i * 0.8976 + a) * r] as const;
    poly(g, [p(4, 0), p(12, -0.1), p(20, 0.1), p(20, 0.62), p(11, 0.5)], 'stagesDeep');
  }
  disc(g, 48, 22, 6, 'stagesDeep');
  disc(g, 48, 22, 4, 'stagesCaseLit');
  // Copper on both sides, and what jumps between.
  for (const x of [6, 74]) {
    for (let y = 8; y < 44; y += 3) {
      b(g, x, y, 16, 2, 'stagesCopperMid');
      b(g, x + 2, y, 7, 2, 'stagesCopper');
      b(g, x, y + 2, 16, 1, 'stagesCopperDark');
    }
    b(g, x + 4, 3, 8, 5, 'stagesCanLit');
    b(g, x - 2, 42, 20, 3, 'stagesCan');
  }
  for (const [c, d] of [['lavender', 1], ['white', 0]] as const) {
    let [px, py] = [16, 4 + d];
    for (const [x, y] of [[28, 8], [38, 3], [52, 9], [64, 3], [78, 5]]) {
      line(g, px, py, x, y + d, C[c]);
      [px, py] = [x, y + d];
    }
  }
  b(g, 0, 44, W, 10, 'stagesDeep');
  b(g, 0, 44, W, 1, 'stagesGlow');
  for (let r = 0; r < 2; r++) for (let x = r * 3; x < W; x += 8) b(g, x, 47 + r * 4, 5, 2, 'stagesGlowLit');
}
