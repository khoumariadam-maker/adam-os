// The board they stand on, and the stacked connectors at both ends of it.

import { cable, fade, hash, line, type Ctx } from '../../../threadline/kit';
import { glyphs } from '../glyphs';
import { C, type Shade } from '../palette';
import { b, BACK, LOW, poly, S } from './parts';
import { WALL, type Stuff, type WallLook } from './scars';

/** The traces on the board, corner to corner. They run in from the front edge and along the feet. */
export const TRACKS: Array<Array<[number, number]>> = (() => {
  const out: Array<Array<[number, number]>> = [];
  for (let i = 0; i < 9; i++) {
    const x = i * 64 + 10;
    // Two legs stop short: the print on the board stands there.
    const print = i === 4;
    out.push([...(print ? [] : [[x, LOW], [x, 206]] as Array<[number, number]>), [x + 10, 196], [x + 44, 196], [x + 52, 188], [x + 52, BACK + 8]]);
    out.push([...(print ? [] : [[x + 6, LOW], [x + 6, 208]] as Array<[number, number]>), [x + 14, 200], [x + 50, 200]]);
    out.push([[x + 24, BACK + 2], [x + 24, 176], [x + 32, 184], [x + 84, 184]]);
    out.push([[x + 30, BACK + 2], [x + 30, 174], [x + 36, 180], [x + 58, 180]]);
  }
  return out;
})();

export function tracks(g: Ctx, colour: Shade, wide: Shade | null): void {
  for (const t of TRACKS) for (let i = 1; i < t.length; i++) {
    const [[ax, ay], [bx, by]] = [t[i - 1], t[i]];
    if (wide) line(g, ax, ay + 1, bx, by + 1, C[wide]);
    line(g, ax, ay, bx, by, C[colour]);
  }
}

export function floor(g: Ctx): void {
  b(g, 0, BACK, S, LOW - BACK, 'board');
  b(g, 0, BACK, S, 1, 'boardEdge');
  b(g, 0, BACK + 1, S, 2, 'boardLight');
  // Darker towards us, so the feet stand out.
  fade(g, 0, 192, S, LOW - 192, C.boardDark, (_x, y) => y / 20);
  tracks(g, 'track', 'boardDark');
  for (const t of TRACKS) for (const [x, y] of [t[t.length - 1], t[0]]) {
    if (y >= 215) continue;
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

export const STUFF: Stuff = { pit: 'base', core: 'pad', edge: 'boardEdge', plate: 'boardLight', plateLit: 'track' };
export const WALL_LOOK: WallLook = {
  pit: 'base', core: 'metalDeep', edge: 'silk', plate: 'metalDeep', plateLit: 'silk',
  // The board's connectors, stacked: metal jackets with a socket in each.
  paint(g) {
    const { top, foot, front, side } = WALL;
    poly(g, [[front, top], [side, top], [side, foot - 9], [front, foot]], 'metalDark');
    b(g, side - 1, top, 1, foot - 9 - top, 'silk');
    b(g, 0, top, front, foot - top, 'metalDeep');
    for (let i = 0, y = foot - 34; y > top - 34; i++, y -= 34) {
      b(g, 0, y, front, 34, 'metalDeep');
      b(g, 0, y, front, 1, 'silk');
      b(g, front - 1, y, 1, 34, 'metalDark');
      b(g, 0, y + 33, front, 1, 'base');
      // The spring in the jacket's side.
      poly(g, [[front + 3, y + 10], [side - 2, y + 7], [side - 2, y + 22], [front + 3, y + 25]], 'metalDeep');
      b(g, front + 3, y + 10, 1, 15, 'silk');
      if (i % 2) {
        // Two flat ones, blue tongue.
        for (const k of [5, 19]) {
          b(g, -2, y + k, 22, 10, 'base');
          b(g, -2, y + k + 3, 20, 3, 'cobaltDark');
          b(g, -2, y + k + 6, 20, 1, 'pad');
        }
      } else {
        // A network socket: gold wires, two lights.
        b(g, -2, y + 5, 21, 23, 'base');
        b(g, -2, y + 5, 14, 3, 'metalDeep');
        for (let k = 0; k < 14; k += 3) b(g, k, y + 9, 1, 9, 'padLight');
        b(g, 21, y + 6, 3, 3, i % 4 ? 'green' : 'greenDark');
        b(g, 21, y + 24, 3, 3, i % 4 ? 'yellowDark' : 'yellow');
      }
    }
    b(g, 0, foot - 2, front, 2, 'base');
  },
  behind(g) {
    b(g, 0, WALL.top, WALL.w, 400, 'boardDark');
    for (let i = 0; i < 9; i++) {
      const y = 62 + i * 13;
      line(g, 0, y, 14 + (i % 3) * 5, y, C.trackLit);
      line(g, 14 + (i % 3) * 5, y, 44, y + 18, C.trackLit);
      b(g, 12 + (i % 3) * 5, y - 1, 3, 3, 'green');
    }
    for (let y = -20; y < 50; y += 9) line(g, 0, y + 12, 44, y - 6, C.track);
    b(g, 6, 98, 12, 20, 'midA');
    b(g, 6, 98, 12, 1, 'midEdge');
    b(g, 9, 101, 2, 2, 'red');
  },
  loose(g) {
    for (const [x, len, c] of [[8, 34, 'red'], [14, 22, 'yellow'], [27, 42, 'cobaltPale']] as const) {
      cable(g, x, 68, x + 4, 72 + len, 5, C[c]);
      b(g, x + 3, 72 + len, 3, 3, 'padLight');
    }
    poly(g, [[0, 138], [18, 146], [16, 150], [0, 145]], 'silk');
  },
};
