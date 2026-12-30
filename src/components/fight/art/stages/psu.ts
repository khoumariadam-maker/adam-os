// The Power Supply, from the inside: a fan as big as a house with light behind it, capacitors like towers, pillars of
// copper wire, and arcs that jump between them now and then. The floor is a grating, and the light comes from below.

import { cable, fade, hash, line, mod, picture, type Ctx, type Pic } from '../../../threadline/kit';
import { C, type Shade } from '../palette';
import { kept, type P2 } from '../pics';
import { b, BACK, disc, layer, leds, lit, LOW, poly, S, type Led, type Place } from './parts';
import { crater, wall, WALL, type Stuff, type WallLook } from './scars';
import { psuThumb } from './thumbs';

const SKY_W = 500;
const MID_W = 528;
const FAN = { x: 250, y: 84, r: 70 };

function back(g: Ctx): void {
  b(g, 0, -40, SKY_W, 280, 'stagesDeep');
  // Light that gets past the fan, on the sheet metal round it.
  fade(g, 60, -40, 380, 260, C.stagesCase, (i, j) => 3.4 - Math.hypot(i - 190, (j - 124) * 1.1) / 44);
}
function glow(g: Ctx): void {
  fade(g, 120, -40, 260, 250, C.stagesCaseLit, (i, j) => 3.2 - Math.hypot(i - 130, (j - 124) * 1.05) / 32);
}
function sheet(g: Ctx): void {
  // The sheet: seams, rivets, and a field of holes on each side.
  for (const x of [20, 128, 372, 480]) {
    b(g, x, -40, 1, 280, 'base');
    b(g, x + 1, -40, 1, 280, 'stagesCaseLit');
    for (let y = -30; y < 200; y += 16) b(g, x + 5, y, 2, 2, 'stagesCaseLit');
  }
  for (const y of [-6, 146]) {
    b(g, 0, y, SKY_W, 1, 'base');
    b(g, 0, y + 1, SKY_W, 1, 'stagesCaseLit');
  }
  for (const x0 of [36, 390]) for (let y = 6; y < 92; y += 6) for (let x = 0; x < 80; x += 6) disc(g, x0 + x + (y % 12 ? 3 : 0), y, 2, x > 20 && x < 60 ? 'base' : 'stagesCase');
}
function opening(g: Ctx): void {
  const { x, y, r } = FAN;
  disc(g, x, y, r + 8, 'base');
  disc(g, x, y - 1, r + 7, 'stagesCaseLit');
  disc(g, x, y, r + 3, 'stagesDeep');
  disc(g, x, y, r, 'stagesGlow');
  fade(g, x - r, y - r, r * 2, r * 2, C.stagesGlowLit, (i, j) => (Math.hypot(i - r, j - r) < r ? 0.95 - Math.hypot(i - r, j - r) / (r * 1.05) : 0));
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    disc(g, x + dx * 62, y + dy * 62, 4, 'base');
    disc(g, x + dx * 62, y + dy * 62 - 1, 3, 'stagesCaseLit');
  }
  // A sign for those who opened it anyway.
  poly(g, [[350, 2], [364, 26], [336, 26]], 'yellowDark');
  poly(g, [[350, 6], [360, 24], [340, 24]], 'stagesDeep');
  poly(g, [[351, 9], [346, 17], [349, 17], [347, 23], [354, 15], [351, 15], [353, 9]], 'yellowDark');
}
const skyLayer = layer('psu back', SKY_W, 0.12, [back, glow, sheet, opening]);

const STEPS = 6;
const blades = (k: number): Pic => kept(`psu fan ${k}`, () => [picture(FAN.r * 2 + 2, FAN.r * 2 + 2, (g) => {
  const m = FAN.r + 1;
  for (let i = 0; i < 7; i++) {
    const a = ((i + k / STEPS) / 7) * Math.PI * 2;
    const p = (r: number, d: number): P2 => [m + Math.cos(a + d) * r, m + Math.sin(a + d) * r];
    poly(g, [p(14, 0), p(34, -0.2), p(56, -0.16), p(69, 0.02), p(69, 0.5), p(52, 0.46), p(34, 0.4), p(16, 0.7)], 'stagesCaseLit');
    poly(g, [p(14, 0.1), p(34, -0.12), p(56, -0.08), p(68, 0.1), p(68, 0.5), p(52, 0.46), p(34, 0.4), p(16, 0.7)], 'stagesCase');
  }
  disc(g, m, m, 20, 'stagesCaseLit');
  disc(g, m, m + 1, 19, 'stagesDeep');
  disc(g, m, m, 9, 'stagesCase');
  // The guard: rings and four bars, always still.
  for (const r of [33, 50, 67]) for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    b(g, m + Math.cos(a) * r, m + Math.sin(a) * r, 2, 1, 'base');
  }
  for (const [sx, sy] of [[1, 1], [1, -1]]) for (const o of [0, 1]) line(g, m - 48 * sx + o, m - 48 * sy, m + 48 * sx + o, m + 48 * sy, C.base);
})])[0];

/** Copper wire round a post: every turn catches the light on its left. */
function winding(g: Ctx, x: number, y: number, w: number, h: number): void {
  b(g, x, y, w, h, 'stagesCopperDark');
  for (let k = 0; k < h; k += 3) {
    b(g, x, y + k, w, 2, 'stagesCopperDark');
    b(g, x + 1, y + k, w * 0.72, 2, 'stagesCopperMid');
    b(g, x + w * 0.16, y + k, w * 0.3, 1, 'stagesCopper');
    b(g, x, y + k + 2, w, 1, 'base');
  }
}

/** Far away: a transformer, a ring core, and the small fry under the fan. */
const farLayer = layer('psu far', SKY_W, 0.28, [
  (g) => {
    // The transformer: sheets of iron round a fat coil.
    b(g, 34, 84, 96, 140, 'stagesCase');
    for (let y = 86; y < 170; y += 3) b(g, 34, y, 96, 1, 'stagesDeep');
    b(g, 34, 84, 96, 1, 'stagesCaseLit');
    b(g, 34, 84, 1, 100, 'stagesCaseLit');
    b(g, 46, 98, 72, 60, 'base');
    for (let k = 0; k < 72; k += 3) {
      b(g, 46 + k, 100, 2, 56, k % 9 ? 'stagesCopperDark' : 'stagesCopperMid');
    }
    b(g, 46, 118, 72, 20, 'yellowDark');
    b(g, 46, 118, 72, 1, 'warnDark');
    // The ring core.
    const [x, y] = [414, 126];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const p = (r: number, d: number): P2 => [x + Math.cos(a + d) * r, y + Math.sin(a + d) * r];
      poly(g, [p(20, 0), p(44, 0), p(44, 0.13), p(20, 0.13)], 'stagesCopperDark');
      poly(g, [p(24, 0.01), p(43, 0.01), p(43, 0.07), p(24, 0.07)], Math.sin(a) < 0.2 ? 'stagesCopperMid' : 'stagesCopperDark');
    }
    b(g, 0, 170, SKY_W, 60, 'stagesDeep');
  },
  (g) => {
    for (let i = 0, x = 142; x < 360; i++) {
      const w = 12 + Math.floor(hash(i + 7) * 12);
      const h = 14 + Math.floor(hash(i + 17) * 24);
      const y = BACK - h;
      if (i % 3 === 1) {
        for (let k = 0; k < w + 6; k += 4) {
          b(g, x + k, y, 3, 60, 'stagesCase');
          b(g, x + k, y, 3, 1, 'stagesCaseLit');
        }
        x += 6;
      } else {
        b(g, x, y, w, 60, 'stagesCase');
        b(g, x, y, w, 1, 'stagesGlow');
        b(g, x + w - 3, y + 1, 2, 60, 'stagesCaseLit');
      }
      x += w + 3;
    }
    // Bundles of cable from above.
    for (const [x0, y0, x1, y1, c] of [[150, -40, 92, 84, 'stagesCaseLit'], [156, -40, 98, 84, 'stagesCopperDark'], [162, -40, 104, 84, 'stagesCase'], [330, -40, 408, 84, 'stagesCaseLit'], [337, -40, 415, 84, 'stagesCopperDark']] as const) {
      cable(g, x0, y0, x1, y1, 26, C[c], 3);
    }
  },
]);

/** A capacitor as tall as a house: round, with a stripe of minus signs and a cross stamped into its top. */
function can(g: Ctx, x: number, top: number, w: number): void {
  const h = LOW - top;
  b(g, x, top, w, h, 'stagesCan');
  b(g, x + 1, top, 2, h, 'stagesCaseLit');
  b(g, x + 5, top, Math.round(w * 0.24), h, 'stagesCanLit');
  b(g, x + 7, top, 2, h, 'silk');
  b(g, x + w - 11, top, 8, h, 'stagesCanLit');
  for (let y = top + 12; y < 176; y += 14) b(g, x + w - 9, y, 4, 6, 'stagesDeep');
  b(g, x + w - 2, top, 2, h, 'stagesDeep');
  disc(g, x + w / 2, top, w / 2, 'stagesCanLit', 0.2);
  disc(g, x + w / 2, top + 1, w / 2 - 2, 'stagesCan', 0.18);
  line(g, x + 7, top + 1, x + w - 7, top + 1, C.base);
  line(g, x + w / 2 - 4, top - 1, x + w / 2 + 4, top + 3, C.base);
  b(g, x, top + 9, w, 1, 'stagesDeep');
  b(g, x + 1, top + 10, w - 2, 1, 'stagesCaseLit');
}
/** A pillar of copper with a glass neck and a ball on top. */
function pillar(g: Ctx, x: number, top: number, w: number): void {
  winding(g, x, top + 26, w, BACK - top - 32);
  b(g, x - 4, top + 22, w + 8, 5, 'stagesCanLit');
  b(g, x - 4, top + 22, w + 8, 1, 'silk');
  for (let k = 0; k < 4; k++) {
    b(g, x + w / 2 - 6 + (k % 2), top + 8 + k * 4, 12 - (k % 2) * 2, 3, 'stagesCanLit');
    b(g, x + w / 2 - 6 + (k % 2), top + 8 + k * 4, 12 - (k % 2) * 2, 1, 'silk');
  }
  disc(g, x + w / 2, top + 4, 6, 'silk');
  disc(g, x + w / 2 - 1, top + 3, 4, 'slate');
  b(g, x + w / 2 - 3, top + 1, 2, 2, 'white');
  b(g, x - 6, BACK - 8, w + 12, LOW - BACK + 8, 'stagesCan');
  b(g, x - 6, BACK - 8, w + 12, 1, 'silk');
}
const midLayer = layer('psu mid', MID_W, 0.52, [
  (g) => {
    b(g, 0, BACK - 2, MID_W, LOW - BACK + 2, 'stagesDeep');
    b(g, 0, BACK - 2, MID_W, 1, 'stagesCaseLit');
    // Pipes and cable along the bottom, behind the edge of the grating.
    for (const [y, h, c, top] of [[171, 5, 'stagesCase', 'stagesCaseLit'], [180, 4, 'stagesCopperDark', 'stagesCopperMid'], [189, 8, 'stagesCase', 'stagesGlow'], [203, 5, 'stagesCopperDark', 'stagesCopperMid'], [213, 9, 'stagesCase', 'stagesCaseLit']] as const) {
      b(g, 0, y, MID_W, h, c);
      b(g, 0, y, MID_W, 1, top);
      for (let x = (y * 7) % 60; x < MID_W; x += 74) {
        b(g, x, y - 2, 5, h + 4, 'stagesCan');
        b(g, x, y - 2, 5, 1, 'stagesCanLit');
      }
    }
    can(g, 6, 8, 38);
    pillar(g, 62, 18, 24);
    can(g, 104, 58, 36);
    can(g, 146, 104, 26);
  },
  (g) => {
    pillar(g, 372, -34, 24);
    can(g, 340, 112, 24);
    can(g, 410, 74, 34);
    pillar(g, 458, -26, 26);
    can(g, 494, 24, 34);
    // A bus bar, bolted across high up.
    cable(g, 74, 8, 40, -60, 6, C.stagesCopperDark, 3);
    b(g, 482, -46, 46, 6, 'stagesCopperMid');
    b(g, 482, -46, 46, 1, 'stagesCopper');
    cable(g, 471, -26, 486, -42, 4, C.stagesCopperMid, 2);
  },
]);
const LEDS: Led[] = [[355, 160, 'green', 0], [152, 160, 'red', 140], [70, 160, 'yellow', 0], [466, 160, 'green', 190], [380, 160, 'red', 230]];

/** Where arcs jump: from, to, how often, and when. */
const ARCS: ReadonlyArray<readonly [number, number, number, number, number, number]> = [[78, 20, 121, 56, 330, 40], [388, -30, 466, -22, 270, 150], [386, -26, 424, 70, 410, 300]];
function arcs(g: Ctx, x: number, y: number, t: number): void {
  for (const [x0, y0, x1, y1, every, at] of ARCS) {
    const k = (t + at) % every;
    if (k > 26) continue;
    // A new way through the air every fourth step; thin at both ends of its life.
    const seed = Math.floor(k / 4) * 7 + x0;
    let [px, py] = [x + x0, y + y0];
    const [dx, dy] = [x1 - x0, y1 - y0];
    const far = Math.hypot(dx, dy);
    const n = Math.round(far / 8);
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      // To the left and right of the straight way, and bowed a little upwards.
      const off = i < n ? (hash(seed + i) - 0.5) * 15 : 0;
      const [nx, ny] = [x + x0 + dx * u - (dy / far) * off, y + y0 + dy * u + (dx / far) * off - Math.sin(u * Math.PI) * 9];
      if (k > 3 && k < 22) line(g, px, py + 1, nx, ny + 1, C.cobaltPale);
      line(g, px, py, nx, ny, C[k > 3 && k < 22 ? 'white' : 'lavender']);
      [px, py] = [nx, ny];
    }
  }
}

/** The grating: slots between the bars, longer the nearer they are. */
const SLOTS: P2[][] = (() => {
  const out: P2[][] = [];
  const lean = (x: number, y: number): P2 => [280 + (x - 280) * (1 + (y - BACK) * 0.0026), y];
  [[170, 172], [176, 179], [184, 188], [194, 199], [206, 213]].forEach(([y0, y1], r) => {
    for (let x = -20 + (r % 2) * 8; x < S + 20; x += 16) out.push([lean(x, y0), lean(x + 11, y0), lean(x + 11, y1), lean(x, y1)]);
  });
  return out;
})();
const slots = (g: Ctx, c: Shade) => SLOTS.forEach((p) => poly(g, p, c));

function floor(g: Ctx): void {
  b(g, 0, BACK, S, LOW - BACK, 'stagesCan');
  fade(g, 0, 190, S, LOW - 190, C.stagesDeep, (_x, y) => y / 40);
  b(g, 0, BACK, S, 1, 'silk');
  b(g, 0, BACK + 1, S, 1, 'stagesCanLit');
  slots(g, 'base');
  // Light from below reaches the lower lip of every slot.
  SLOTS.forEach((p) => {
    const [, , [x1, y1], [x0]] = p;
    b(g, x0, y1 - 1, x1 - x0, 1, 'stagesGlow');
    b(g, x0, y1, x1 - x0, 1, 'stagesCanLit');
  });
  for (let i = 0; i < 8; i++) {
    const x = i * 80;
    line(g, x, BACK, 280 + (x - 280) * 1.146, LOW, C.base);
    line(g, x + 1, BACK, 281 + (x - 280) * 1.146, LOW, C.stagesCanLit);
  }
}
const floorLayer = layer('psu floor', S, 1, [floor], BACK);

const STUFF: Stuff = { pit: 'base', core: 'stagesCan', edge: 'stagesGlowLit', plate: 'stagesCanLit', plateLit: 'silk' };
const WALL_LOOK: WallLook = {
  ...STUFF, core: 'stagesCopperDark', edge: 'silk', plate: 'stagesCopperDark', plateLit: 'stagesCopper',
  // A choke bigger than they are: iron sheets, and copper wound round them.
  paint(g) {
    const { top, foot, front, side } = WALL;
    poly(g, [[front, top], [side - 2, top], [side - 2, foot - 9], [front, foot]], 'stagesDeep');
    b(g, side - 3, top, 1, foot - 9 - top, 'stagesGlow');
    b(g, 0, top, front, foot - top, 'stagesCan');
    for (let y = top; y < foot; y += 3) b(g, 0, y, front, 1, 'stagesDeep');
    b(g, front - 2, top, 2, foot - top, 'stagesCanLit');
    for (let y = foot - 62; y > top - 60; y -= 74) {
      // One coil: it bulges out over the iron.
      b(g, 0, y - 3, side + 1, 58, 'base');
      for (let k = 0; k < 52; k += 4) {
        b(g, 0, y + k, side, 3, 'stagesCopperMid');
        b(g, 0, y + k, side - 10, 1, 'stagesCopper');
        b(g, side - 6, y + k, 6, 3, 'stagesCopperDark');
      }
      b(g, 0, y - 4, side + 2, 3, 'stagesCanLit');
      b(g, 0, y - 4, side + 2, 1, 'silk');
      b(g, 0, y + 52, side + 2, 3, 'stagesCanLit');
      b(g, 0, y + 52, side + 2, 1, 'silk');
    }
    for (const y of [foot - 5, foot - 72]) b(g, 6, y, 4, 3, 'silk');
  },
  behind(g) {
    b(g, 0, WALL.top, WALL.w, 400, 'stagesCaseLit');
    fade(g, 0, 60, WALL.w, 100, C.stagesGlowLit, (x, y) => 1.1 - Math.hypot(x - 20, y - 52) / 40);
    fade(g, 0, -16, WALL.w, 60, C.stagesGlow, (x, y) => 1.1 - Math.hypot(x - 22, y - 30) / 26);
    for (const x of [6, 26]) b(g, x, 60, 5, 110, 'stagesDeep');
    for (const y of [84, 124]) b(g, 0, y, WALL.w, 4, 'stagesDeep');
  },
  loose(g) {
    for (const [x, y, len, sag] of [[4, 72, 40, 10], [14, 68, 26, -8], [30, 76, 34, 6]]) cable(g, x, y, x + sag, y + len, sag, C.stagesCopper, 2);
    line(g, 6, 150, 26, 140, C.stagesCopperMid);
    line(g, 26, 140, 34, 146, C.stagesCopper);
  },
};

export const PSU: Place = {
  own: 'stagesGlowLit',
  crumbs: ['silk', 'stagesCanLit'],
  jobs: [...skyLayer.jobs, ...farLayer.jobs, ...midLayer.jobs, ...floorLayer.jobs, ...Array.from({ length: STEPS }, (_, k) => () => void blades(k)), () => PSU.light('stagesGlowLit'), () => PSU.light('stagesGlow'), () => PSU.light('stagesCaseLit')],
  far(g, v, t, calm) {
    const s = skyLayer.draw(g, v);
    g.drawImage(blades(calm ? 0 : Math.floor(t / 6) % STEPS), s.x + FAN.x - FAN.r - 1, s.y + FAN.y - FAN.r - 1);
    farLayer.draw(g, v);
    const m = midLayer.draw(g, v);
    leds(g, m, LEDS, t, calm);
    if (!calm) arcs(g, m.x, m.y, t);
  },
  floor: floorLayer.pic,
  // Seen from here, light fills only the lower half of a slot.
  light: (c) => lit('psu', c, (g, x) => SLOTS.forEach(([, , [x1, y1], [x0, y0]]) => b(g, x0, y0 - Math.ceil((y0 - BACK) / 16), x1 - x0, Math.ceil((y1 - BACK) / 16), x))),
  life(g, v, t, calm) {
    // Something big moves about down there, and its light with it.
    const at = Math.round((calm ? 280 : S / 2 + Math.sin(t / 190) * 230) / 16) * 16;
    for (const [c, r] of [['stagesCaseLit', 88], ['stagesGlow', 40]] as const) {
      const [a, z] = [Math.max(0, at - r), Math.min(S, at + r)];
      g.drawImage(PSU.light(c), a, 0, z - a, LOW - BACK, a - v.left, BACK + v.up, z - a, LOW - BACK);
    }
  },
  wall: (side, level) => wall('psu', side, level, WALL_LOOK),
  spark(g, x, y, dir, _level, t) {
    const k = t % 130;
    if (k > 14) return;
    line(g, x + dir * 6, y - 82, x + dir * (12 + (k % 5)), y - 74, C.white);
    line(g, x + dir * (12 + (k % 5)), y - 74, x + dir * 22, y - 66, C.lavender);
  },
  crater: (big, heat) => crater('psu', big, heat, ['stagesGlowLit', 'stagesGlow'], STUFF, (g, r) => {
    fade(g, 64 - r * 0.6, 28, r * 1.2, 8, C.stagesGlow, (x, y) => 0.8 - Math.hypot((x - r * 0.6) / r, (y - 5) / 6));
    b(g, 64 - r * 0.7, 30, r * 1.4, 1, 'stagesCan');
  }),
  front(g, v, t, calm) {
    if (calm) return;
    // Specks that rise in the warm air.
    for (let i = 0; i < 9; i++) {
      const k = mod(t * (0.3 + hash(i) * 0.4) + i * 61, 250);
      const x = mod(i * 97 + Math.sin(t / 60 + i) * 8 - v.left * 1.25, 700);
      if (x < v.w) b(g, x, 216 + v.up - k, 1, 1 + (i % 2), i % 3 ? 'stagesGlowLit' : 'stagesCopper');
    }
  },
  thumb: psuThumb,
};
