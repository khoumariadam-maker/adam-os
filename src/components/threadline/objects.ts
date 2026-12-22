// The things he can touch: ceiling, towers and bits. Each is painted once and kept.

import type { Slab, Spike } from '@/lib/games/threadline';
import { zoneAt } from './journey';
import { box, fade, hash, INK, line, picture, round, type Ctx, type Pic } from './kit';

const COBALT = ['#0d1270', '#1820b8', '#212cf4', '#4d58ff', '#a3aaff'];
const STEEL = ['#2f3248', '#565a78', '#8a90b0', '#b9bede', '#f1f2ff'];
export const GOLD = ['#8a5a10', '#c9a227', '#ffe55c', '#fff7c4'];

type Painter = (g: Ctx, w: number, h: number) => void;

const capacitor = (body: string[], stripe: string, mark: string): Painter => (g, w, h) => {
  for (let x = 0; x < w; x++) box(g, x, 5, 1, h, round(body, x, w));
  for (let x = 1; x < w - 1; x++) box(g, x, 1, 1, 5, round(STEEL, x, w));
  box(g, 1, 1, w - 2, 1, STEEL[4]);
  const m = Math.floor(w / 2);
  line(g, m - 4, 3, m + 4, 3, STEEL[0]);
  box(g, 0, 6, w, 1, body[0]);
  box(g, 0, 8, w, 1, body[0]);
  const s = Math.max(4, Math.round(w * 0.2));
  box(g, w - s - 3, 9, s, h, stripe);
  box(g, w - 4, 9, 1, h, mark);
  for (let y = 14; y < h; y += 9) box(g, w - s - 2, y, s - 2, 2, body[1]);
};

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

/** A resistor on its end, with its colour bands. */
const resistor: Painter = (g, w, h) => {
  const body = ['#6b4a2a', '#a87a48', '#dcb27a', '#ffe2ae'];
  const m = Math.floor(w / 2);
  box(g, m - 1, 0, 3, 4, STEEL[3]);
  for (let x = 0; x < w; x++) {
    const cut = x < 2 || x > w - 3 ? 2 : 0;
    box(g, x, 3 + cut, 1, h, round(body, x, w));
  }
  const bands = [['#8a3a1c', '#5a2413'], ['#212cf4', '#0d1270'], ['#ff3a66', '#7a1230'], ['#ffe55c', '#8a5a10']];
  for (let y = 11, k = 0; y < h; y += k % 4 === 3 ? 17 : 10, k++) {
    box(g, 0, y, w, 5, bands[k % 4][0]);
    box(g, Math.round(w * 0.7), y, w, 5, bands[k % 4][1]);
    box(g, Math.round(w * 0.28), y, 2, 5, '#fff3dc');
  }
};

/** Rows of gold pins in their black blocks. */
const header: Painter = (g, w, h) => {
  for (let x = 2; x < w - 3; x += 7) {
    box(g, x, 0, 4, h, GOLD[1]);
    box(g, x, 0, 1, h, GOLD[3]);
    box(g, x + 3, 0, 1, h, GOLD[0]);
  }
  for (let y = 10; y < h; y += 24) {
    box(g, 0, y, w, 13, '#141c22');
    box(g, 0, y, w, 1, '#3f6d66');
    box(g, 0, y + 12, w, 1, '#05080a');
    for (let x = 2; x < w - 3; x += 7) box(g, x, y + 4, 4, 4, '#05080a');
  }
};

/** A radiator with snow on it. */
const radiator: Painter = (g, w, h) => {
  heatsink(g, w, h);
  for (let y = 3; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 2 && hash(x * 3 + y) > 0.86) box(g, x, y, 1, 1, '#ffffff');
  for (let x = 0; x < w; x++) box(g, x, 0, 1, 2 + Math.floor(hash(x * 1.3) * 5), '#ffffff');
  for (let x = 1; x < w; x += 2) box(g, x, 1, 1, 2, '#b8e8ff');
};

/** A coolant tank: bubbles behind glass. */
const tank: Painter = (g, w, h) => {
  for (let x = 0; x < w; x++) box(g, x, 6, 1, h, round(['#123a6a', '#1f6aa8', '#4ab0e0', '#a8ecff'], x, w));
  for (const y of [0, h - 8]) {
    for (let x = 0; x < w; x++) box(g, x, y, 1, 7, round(STEEL, x, w));
    box(g, 0, y + 6, w, 1, STEEL[0]);
  }
  for (let k = 0; k < h / 7; k++) {
    const [x, y] = [4 + hash(k) * (w - 9), 12 + hash(k + 9) * (h - 24)];
    box(g, x, y, 2, 2, '#ffffff');
    if (hash(k + 3) > 0.5) box(g, x + 2, y + 2, 1, 1, '#a8ecff');
  }
  box(g, 2, 9, 1, h - 20, '#ffffff');
};

/** Turns of copper wire. */
const coil: Painter = (g, w, h) => {
  const wire = ['#5a2413', '#94431f', '#d0733a', '#ffb765', '#ffe2ae'];
  for (let y = 4; y < h; y += 5)
    for (let x = 0; x < w; x++) {
      const lift = x > w * 0.75 ? 1 : 0;
      box(g, x, y + lift, 1, 4, round(wire, x, w));
      box(g, x, y + 3 + lift, 1, 1, wire[0]);
      box(g, x, y + 4 + lift, 1, 1, '#2a1220');
    }
  for (let x = 0; x < w; x++) box(g, x, 0, 1, 4, round(STEEL, x, w));
};

/** A glass fuse with its wire glowing. */
const fuse: Painter = (g, w, h) => {
  for (let x = 0; x < w; x++) box(g, x, 0, 1, h, round(['#3a1a18', '#6a3420', '#a8683c', '#ffd9a0'], x, w));
  const m = Math.floor(w / 2);
  fade(g, m - 9, 12, 18, h, '#ffe55c', (x) => 0.55 * (1 - Math.abs(x - 9) / 9));
  for (let y = 10; y < h; y++) box(g, m + Math.round(Math.sin(y / 3) * 2), y, 2, 1, '#fffbe0');
  for (let y = 0; y < h; y += 58) {
    for (let x = 0; x < w; x++) box(g, x, y, 1, 10, round(STEEL, x, w));
    box(g, 0, y + 9, w, 1, STEEL[0]);
    box(g, 0, y + 3, w, 1, STEEL[1]);
  }
  box(g, 2, 11, 1, h, '#ffffff');
};

/** Memory stacked floor on floor, each with its lights on. */
const stack: Painter = (g, w, h) => {
  box(g, 0, 0, w, h, '#0f0a34');
  for (let y = 0, k = 0; y < h; y += 9, k++) {
    box(g, 0, y, w, 7, '#241c70');
    box(g, 0, y, w, 1, '#a3aaff');
    box(g, 0, y + 1, 1, 6, '#6a64e0');
    box(g, w - 1, y + 1, 1, 6, '#120c3c');
    for (let x = 3; x < w - 4; x += 4) if (hash(x + k * 13) > 0.35) box(g, x, y + 3, 2, 2, hash(x * 7 + k) > 0.8 ? '#ffe55c' : '#8fdcff');
  }
};

/** A pillar of light in a dark frame. */
const pillar: Painter = (g, w, h) => {
  box(g, 0, 0, w, h, '#1a1254');
  box(g, 0, 0, w, 1, '#a3aaff');
  box(g, 0, 0, 1, h, '#6a64e0');
  box(g, w - 1, 0, 1, h, '#0c0830');
  const [a, b] = [Math.round(w * 0.24), Math.round(w * 0.76)];
  for (let x = a; x < b; x++) box(g, x, 5, 1, h, round(['#4a3cc8', '#6a8af0', '#8fdcff', '#ffffff'], x - a, b - a));
  for (let y = 9; y < h; y += 12) {
    box(g, 0, y, w, 3, '#120c3c');
    box(g, 0, y, w, 1, '#5a54d8');
  }
};

// Three kinds of tower for every zone, in the order the journey goes through them.
const TOWERS: Painter[][] = [
  [capacitor(COBALT, '#c3c6ed', '#8f95cf'), heatsink, chips],
  [resistor, header, capacitor(['#0b3b3a', '#17605a', '#2f9478', '#72e8b4', '#c8ffe6'], '#ffe2ae', '#c9a227')],
  [radiator, tank, capacitor(['#2a335f', '#4d5b96', '#7f90cc', '#b8caf6', '#ffffff'], '#ffffff', '#b8e8ff')],
  [coil, fuse, capacitor(['#2a1014', '#5a2413', '#94431f', '#d0733a', '#ffb765'], '#ffe2ae', '#d0733a')],
  [stack, pillar, chips],
];

const towers = new WeakMap<Spike, Pic>();
/** A tower with a 1px ink outline, so it stands off the scenery behind it. */
export function tower(s: Spike, w: number, h: number): Pic {
  let p = towers.get(s);
  if (!p) {
    const inner = picture(w, h, (g) => TOWERS[zoneAt(s.x)][s.kind % 3](g, w, h));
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

/** The rail he can hold: always the brightest line up there, whatever hangs above it. */
function rail(g: Ctx, w: number, h: number, [dark, body, light, foot]: string[], stud: string) {
  box(g, 0, h - 6, w, 1, dark);
  box(g, 0, h - 5, w, 4, body);
  box(g, 0, h - 5, w, 1, light);
  box(g, 0, h - 2, w, 1, '#ffffff');
  box(g, 0, h - 1, w, 1, foot);
  for (let x = 5; x < w - 2; x += 12) box(g, x, h - 4, 2, 1, stud);
}

type Overhead = (g: Ctx, w: number, h: number, seed: number) => void;

const gantry: Overhead = (g, w, h, seed) => {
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
  rail(g, w, h, ['#0a0b1c', '#5f68c4', '#a9b0f4', '#232768'], '#2f3684');
};

/** The underside of a board: traces that turn at 45°, and vias. */
const underside: Overhead = (g, w, h, seed) => {
  box(g, 0, 0, w, h, '#06211f');
  for (let k = 0; k < 4; k++) {
    let y = h - 10 - k * 4;
    for (let x = 0; x < w; ) {
      const run = 14 + Math.floor(hash(seed + k * 9 + x) * 26);
      const c = k % 2 ? '#1f7463' : '#c0703a';
      line(g, x, y, Math.min(w, x + run), y, c);
      const turn = hash(seed + x + k) > 0.5 ? -4 : 4;
      if (y + turn < h - 8 && y + turn > h - 34) {
        line(g, x + run, y, x + run + 4, y + turn, c);
        y += turn;
      }
      x += run + 4;
    }
  }
  for (let x = 8 + Math.floor(hash(seed) * 12); x < w - 6; x += 31) {
    const y = h - 14 - Math.floor(hash(x + seed) * 12);
    box(g, x - 1, y - 2, 4, 6, '#ffb765');
    box(g, x - 2, y - 1, 6, 4, '#ffb765');
    box(g, x, y, 2, 2, '#03100f');
  }
  rail(g, w, h, ['#03100f', '#c9a227', '#ffe55c', '#5a3a10'], '#8a5a10');
};

/** An air duct: panels, slots and frost along the edge. */
const duct: Overhead = (g, w, h, seed) => {
  box(g, 0, 0, w, h, '#343f74');
  const panel = 46;
  for (let x = -Math.floor(hash(seed) * 30); x < w; x += panel) {
    box(g, x, 0, 1, h, '#1b2246');
    box(g, x + 1, 0, 1, h, '#8fa0dc');
    for (let y = h - 10; y > -4; y -= 5) {
      box(g, x + 8, y - 2, panel - 16, 2, '#171e42');
      box(g, x + 8, y, panel - 16, 1, '#6a78ba');
    }
  }
  rail(g, w, h, ['#171e42', '#8fa0dc', '#d3e2ff', '#2a335f'], '#4d5b96');
  for (let x = 0; x < w; x++) if (hash(x + seed) > 0.45) box(g, x, h - 6 - Math.floor(hash(x * 2 + seed) * 3), 1, 3, '#ffffff');
};

/** Copper busbars bolted to the roof. */
const busbar: Overhead = (g, w, h, seed) => {
  box(g, 0, 0, w, h, '#1c0c14');
  [['#ffb765', '#d0733a', '#94431f'], ['#d0733a', '#94431f', '#5a2413'], ['#94431f', '#5a2413', '#3a1a18']].forEach((c, i) => {
    const y = h - 15 - i * 9;
    if (y < -5) return;
    box(g, 0, y, w, 6, c[1]);
    box(g, 0, y, w, 1, c[0]);
    box(g, 0, y + 5, w, 1, c[2]);
  });
  for (let x = 12 + Math.floor(hash(seed) * 16); x < w - 10; x += 44) {
    box(g, x, 0, 8, h - 6, '#4a4d6e');
    box(g, x, 0, 1, h - 6, '#b9bede');
    box(g, x + 7, 0, 1, h - 6, '#1a1428');
    for (let y = h - 13; y > 0; y -= 9) box(g, x + 3, y, 2, 2, '#f1f2ff');
  }
  rail(g, w, h, ['#12060c', '#d0733a', '#ffe2ae', '#5a2413'], '#7c3d22');
};

/** Dark glass with light running in its grid. */
const lattice: Overhead = (g, w, h, seed) => {
  box(g, 0, 0, w, h, '#0c0830');
  for (let y = h - 9; y > 0; y -= 6) box(g, 0, y, w, 1, '#2f2a8a');
  for (let x = Math.floor(hash(seed) * 8); x < w; x += 8) box(g, x, 0, 1, h, '#2f2a8a');
  for (let x = Math.floor(hash(seed) * 8); x < w - 8; x += 8)
    for (let y = h - 9; y > 0; y -= 6) {
      const v = hash(x * 3 + y + seed);
      if (v > 0.72) box(g, x + 1, y + 1, 7, 5, v > 0.94 ? '#8fdcff' : v > 0.84 ? '#4a7fd8' : '#241c70');
    }
  rail(g, w, h, ['#05031a', '#5a54d8', '#8fdcff', '#1a1254'], '#c3e8ff');
};

const OVERHEAD: Overhead[] = [gantry, underside, duct, busbar, lattice];

/** The same in every zone: a red heater with hazard stripes means "no thread here". */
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
      else OVERHEAD[zoneAt(s.x)](g, w, h, s.x);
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
