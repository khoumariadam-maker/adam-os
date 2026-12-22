// The things he can touch: ceiling, towers and bits. Each is painted once and kept.

import type { Slab, Spike } from '@/lib/games/threadline';
import { box, fade, hash, INK, line, picture, round, type Ctx, type Pic } from './kit';

const COBALT = ['#0d1270', '#1820b8', '#212cf4', '#4d58ff', '#a3aaff'];
const STEEL = ['#2f3248', '#565a78', '#8a90b0', '#b9bede', '#f1f2ff'];
export const GOLD = ['#8a5a10', '#c9a227', '#ffe55c', '#fff7c4'];

function capacitor(g: Ctx, w: number, h: number) {
  for (let x = 0; x < w; x++) box(g, x, 5, 1, h, round(COBALT, x, w));
  for (let x = 1; x < w - 1; x++) box(g, x, 1, 1, 5, round(STEEL, x, w));
  box(g, 1, 1, w - 2, 1, STEEL[4]);
  const m = Math.floor(w / 2);
  line(g, m - 4, 3, m + 4, 3, STEEL[0]);
  box(g, 0, 6, w, 1, COBALT[0]);
  box(g, 0, 8, w, 1, COBALT[0]);
  const s = Math.max(4, Math.round(w * 0.2));
  box(g, w - s - 3, 9, s, h, '#c3c6ed');
  box(g, w - 4, 9, 1, h, '#8f95cf');
  for (let y = 14; y < h; y += 9) box(g, w - s - 2, y, s - 2, 2, COBALT[1]);
}

function heatsink(g: Ctx, w: number, h: number) {
  box(g, 0, 6, w, h, '#0d0e1c');
  for (let x = 0; x < w; x += 5) {
    const top = (x / 5) % 2 ? 2 : 0;
    const fin = Math.min(3, w - x);
    box(g, x, top, fin, h, STEEL[2]);
    box(g, x, top, 1, h, STEEL[4]);
    if (fin > 2) box(g, x + 2, top, 1, h, STEEL[1]);
    box(g, x, top, fin, 1, STEEL[4]);
  }
  // The heat pipe that ties the fins together.
  for (let y = 16; y < h; y += 26) {
    box(g, 0, y, w, 4, '#b5673a');
    box(g, 0, y, w, 1, '#ffb765');
    box(g, 0, y + 3, w, 1, '#6e3416');
  }
}

function chips(g: Ctx, w: number, h: number) {
  const body = w - 6;
  for (let y = 0, k = 0; y < h; y += 15, k++) {
    box(g, 3, y, body, 12, '#1a1b2c');
    box(g, 3, y, body, 1, '#565a86');
    box(g, 3, y + 1, 1, 11, '#3a3d62');
    box(g, 3, y + 11, body, 1, '#0b0b16');
    for (let p = 2; p < 11; p += 3) {
      box(g, 0, y + p, 3, 2, STEEL[3]);
      box(g, 0, y + p + 1, 3, 1, STEEL[1]);
      box(g, w - 3, y + p, 3, 2, STEEL[2]);
      box(g, w - 3, y + p + 1, 3, 1, STEEL[0]);
    }
    box(g, 6, y + 3, 2, 2, '#8a90b0');
    for (let x = 10; x < body - 2; x += 4) if (hash(x + k * 17) > 0.3) box(g, x, y + 5, 3, 1, '#7a80b4');
    for (let x = 7; x < body - 4; x += 4) if (hash(x * 3 + k) > 0.45) box(g, x, y + 8, 2, 1, '#565a86');
    for (let x = 5; x < body; x += 4) box(g, x, y + 12, 2, 3, GOLD[1]); // solder balls to the next chip
  }
}

const towers = new WeakMap<Spike, Pic>();
/** A tower with a 1px ink outline, so it stands off the scenery behind it. */
export function tower(s: Spike, w: number, h: number): Pic {
  let p = towers.get(s);
  if (!p) {
    const inner = picture(w, h, (g) => [capacitor, heatsink, chips][s.kind % 3](g, w, h));
    p = picture(w + 2, h + 1, (g) => {
      box(g, 0, 1, w + 2, h, INK);
      box(g, 1, 0, w, h, INK);
      g.drawImage(inner, 1, 1);
    });
    towers.set(s, p);
  }
  return p;
}

const slabs = new WeakMap<Slab, Pic>();
export const HOT_GLOW = 14;

function gantry(g: Ctx, w: number, h: number, seed: number) {
  box(g, 0, 0, w, h, '#0e1028');
  // Girders cross behind a run of cables.
  const top = Math.max(0, h - 30);
  for (let x = -24; x < w; x += 24) {
    line(g, x, h - 6, x + 24, top, '#2b3070');
    line(g, x + 24, h - 6, x, top, '#23275c');
  }
  ['#3a43c0', '#1b1f50', '#5a63d8', '#262b6c'].forEach((c, i) => {
    const y = h - 12 - i * 3;
    if (y > 0) box(g, 0, y, w, 2, c);
  });
  for (let x = 10 + Math.floor(hash(seed) * 14); x < w - 6; x += 38) {
    box(g, x, Math.max(0, h - 24), 4, 24, '#4a52a8');
    box(g, x, Math.max(0, h - 24), 1, 24, '#8f97ec');
    box(g, x + 4, Math.max(0, h - 24), 1, 24, '#0a0b1c');
  }
  // The rail he can hold: the brightest line up there.
  box(g, 0, h - 6, w, 1, '#0a0b1c');
  box(g, 0, h - 5, w, 4, '#5f68c4');
  box(g, 0, h - 5, w, 1, '#a9b0f4');
  box(g, 0, h - 2, w, 1, '#e4e6ff');
  box(g, 0, h - 1, w, 1, '#232768');
  for (let x = 5; x < w - 2; x += 12) box(g, x, h - 4, 2, 1, '#2f3684');
}

function heater(g: Ctx, w: number, h: number) {
  box(g, 0, 0, w, h, '#1d0713');
  for (let y = h - 14; y > -8; y -= 9)
    for (let x = -8; x < w; x += 12) {
      line(g, x, y + 6, x + 6, y, '#a01c40');
      line(g, x + 6, y, x + 12, y + 6, '#a01c40');
      line(g, x, y + 7, x + 6, y + 1, '#5a1028');
      line(g, x + 6, y + 1, x + 12, y + 7, '#5a1028');
    }
  box(g, 0, h - 5, w, 5, '#ff3a66');
  box(g, 0, h - 5, w, 1, '#7a1230');
  box(g, 0, h - 3, w, 1, '#ffb3c4');
  for (const x of [0, w - 7]) {
    // Hazard stripes mark both ends.
    box(g, x, 0, 7, h - 5, '#ffe55c');
    for (let y = -7; y < h - 5; y += 6) for (let k = 0; k < 7; k++) if (y + k < h - 5) box(g, x + k, Math.max(0, y + k), 1, Math.min(3, h - 5 - y - k), INK);
  }
  fade(g, 0, h, w, HOT_GLOW, '#ff3a66', (_, y) => 0.62 * (1 - y / HOT_GLOW) ** 1.6);
}

export function ceiling(s: Slab, w: number, h: number): Pic {
  let p = slabs.get(s);
  if (!p) {
    p = picture(w, h + (s.hot ? HOT_GLOW : 0), (g) => {
      if (s.hot) heater(g, w, h);
      else gantry(g, w, h, s.x);
      box(g, 0, 0, 1, h, INK);
    });
    slabs.set(s, p);
  }
  return p;
}

const DIGITS = { '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'] };

/** A bit turning like a coin: six frames each for 0 and 1, 13px wide. */
export function coins(): Record<'0' | '1', Pic[]> {
  const make = (d: '0' | '1') =>
    [6, 5, 3, 1, 3, 5].map((half, i) =>
      picture(13, 14, (g) => {
        for (let y = 0; y < 13; y++) {
          const cut = y < 1 || y > 11 ? 3 : y < 2 || y > 10 ? 2 : y < 3 || y > 9 ? 1 : 0;
          const r = Math.max(half > 1 ? 1 : 0, half - Math.round((cut * half) / 6));
          box(g, 6 - r, y, r * 2 + 1, 1, INK);
          if (y > 0 && y < 12 && r > 0) box(g, 7 - r, y, r * 2 - 1, 1, half === 1 ? GOLD[3] : y < 4 ? GOLD[3] : y > 9 ? GOLD[1] : GOLD[2]);
        }
        if (half >= 5) DIGITS[d].forEach((row, y) => row.split('').forEach((c, x) => c === '#' && box(g, 5 + x, 4 + y, 1, 1, GOLD[0])));
      })
    );
  return { '0': make('0'), '1': make('1') };
}

/** The flag at your best distance. */
export const flag = (wave: number): Pic =>
  picture(24, 16, (g) => {
    for (let x = 0; x < 22; x++) {
      const dy = Math.round(1.4 * Math.sin((x / 22) * Math.PI * 2 - wave * (Math.PI / 2)) * (x / 22)) + 2;
      box(g, x, dy - 1, 1, 13, INK);
      for (let y = 0; y < 11; y++) box(g, x, dy + y, 1, 1, (Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? '#212cf4' : '#ffffff');
    }
  });
