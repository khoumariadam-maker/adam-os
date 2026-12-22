// Zone 1, the server hall: aisles of racks fading into blue haze.

import { box, cable, fade, hash, INK, line, picture, sky, type Ctx, type Pic } from './kit';

/** A light that blinks: where it is on its tile, and its rhythm. */
export interface Light {
  x: number;
  y: number;
  w: number;
  colour: string;
  /** Blinks per second (0 = always on) and where in its cycle it starts. */
  rate: number;
  phase: number;
}
export interface Layer {
  /** How fast it moves compared with the ceiling. */
  speed: number;
  tile: Pic;
  lights: Light[];
}
export interface Zone {
  sky: Pic;
  layers: Layer[];
  haze: Pic;
  motes: string[];
}

const H = 240;
const GREEN = '#72ffb4';
const YELLOW = '#ffe55c';
const RED = '#ff3a66';

/** Far aisles: only shapes and pinpricks of light. */
function far(): Layer {
  const W = 300;
  const lights: Light[] = [];
  const tile = picture(W, H, (g) => {
    for (let i = 0; i < 12; i++) {
      const x = i * 25;
      const top = 92 + Math.round(hash(i) * 14);
      box(g, x, top, 21, H - top, '#272e86');
      box(g, x, top, 21, 1, '#4650c4');
      box(g, x, top, 1, H - top, '#3a43ae');
      box(g, x + 21, top + 3, 4, H - top, '#1a1f5c');
      for (let y = top + 6; y < 204; y += 6) {
        box(g, x + 3, y, 15, 3, '#1f2570');
        if (hash(i * 31 + y) > 0.62) box(g, x + 4 + Math.floor(hash(i + y) * 11), y + 1, 1, 1, '#8f97ff');
      }
      if (hash(i + 5) > 0.4) lights.push({ x: x + 5 + Math.floor(hash(i + 9) * 10), y: top + 13 + 6 * Math.floor(hash(i + 3) * 8), w: 1, colour: GREEN, rate: 0.5 + hash(i), phase: hash(i + 2) });
    }
    // Lamps over the aisles, and the light they pour down.
    for (let x = 24; x < W; x += 75) {
      box(g, x - 9, 58, 18, 2, '#dfe2ff');
      box(g, x - 10, 57, 20, 1, '#4650c4');
      line(g, x, 0, x, 56, '#262c78');
      fade(g, x - 32, 60, 64, 130, '#6a74f0', (i, j) => (Math.abs(i - 32) < 9 + j * 0.17 ? 0.34 * (1 - j / 130) : 0));
    }
  });
  return { speed: 0.12, tile, lights };
}

const RACK = 48;
type Face = (g: Ctx, x: number, y: number, seed: number, lights: Light[]) => void;
const led = (lights: Light[], x: number, y: number, seed: number, w = 1) => {
  const v = hash(seed);
  lights.push({ x, y, w, colour: v > 0.94 ? RED : v > 0.74 ? YELLOW : GREEN, rate: v < 0.25 ? 0 : 0.7 + hash(seed + 1) * 3, phase: hash(seed + 2) });
};
// What can be in a rack: drives, a switch, vents, a screen, a drawer.
const FACES: Face[] = [
  (g, x, y, s, l) => {
    for (let k = 0; k < 7; k++) {
      box(g, x + 2 + k * 4, y + 2, 3, 6, '#2c338c');
      box(g, x + 2 + k * 4, y + 2, 3, 1, '#4650c4');
      box(g, x + 3 + k * 4, y + 6, 1, 1, '#0b0c22');
    }
    led(l, x + 31, y + 3, s);
    led(l, x + 31, y + 6, s + 7);
  },
  (g, x, y, s, l) => {
    for (let k = 0; k < 8; k++) {
      box(g, x + 2 + k * 3, y + 5, 2, 2, '#070817');
      if (hash(s + k) > 0.45) led(l, x + 2 + k * 3, y + 3, s + k * 3);
    }
    if (hash(s + 40) > 0.4) cable(g, x + 6, y + 6, x + 20, y + 6, 5, hash(s) > 0.5 ? '#5a63d8' : '#6b3a86');
  },
  (g, x, y, s, l) => {
    for (let j = 0; j < 3; j++) for (let k = 0; k < 13; k++) box(g, x + 2 + k * 2 + (j % 2), y + 2 + j * 2, 1, 1, '#090a1e');
    led(l, x + 31, y + 4, s, 2);
  },
  (g, x, y, s, l) => {
    box(g, x + 2, y + 1, 20, 8, '#0b1838');
    let v = 5;
    for (let k = 0; k < 18; k++) {
      v = Math.max(2, Math.min(7, v + Math.round((hash(s + k * 5) - 0.5) * 4)));
      box(g, x + 3 + k, y + v, 1, 1, '#3aa88a');
    }
    led(l, x + 26, y + 4, s);
  },
  (g, x, y) => {
    box(g, x + 9, y + 4, 14, 2, '#3b44b2');
    box(g, x + 9, y + 6, 14, 1, '#0b0c22');
  },
];

/** The aisle he flies past: racks you can read. */
function aisle(): Layer {
  const n = 9;
  const W = n * RACK;
  const lights: Light[] = [];
  const tile = picture(W, H, (g) => {
    // The cable tray above them.
    box(g, 0, 60, W, 1, '#4650c4');
    box(g, 0, 61, W, 3, '#1c2166');
    for (let x = 0; x < W; x += 8) box(g, x, 64, 1, 4, '#262c78');
    box(g, 0, 68, W, 1, '#262c78');
    for (let i = 0; i < n; i++) {
      if (i === 5) continue; // a gap in the row lets the light through
      const x = i * RACK + 3;
      const top = 82 + (i % 3 === 1 ? 6 : 0);
      box(g, x - 1, top - 1, 41, H, INK);
      box(g, x, top, 39, H, '#181d5a');
      box(g, x, top, 39, 1, '#6a74f0');
      box(g, x, top + 1, 1, H, '#4a54cc');
      box(g, x + 38, top + 1, 1, H, '#0c0e2c');
      box(g, x + 2, top + 4, 35, H, '#0f1136');
      for (let y = top + 5, k = 0; y < H - 14; y += 11, k++) {
        const seed = i * 53 + k * 17;
        const kind = Math.floor(hash(seed) * FACES.length);
        box(g, x + 3, y, 33, 10, hash(seed + 4) > 0.8 ? '#20266c' : '#1a1f5e');
        box(g, x + 3, y, 33, 1, '#2b328a');
        FACES[kind](g, x + 1, y, seed, lights);
      }
      // Bundles run up to the tray.
      cable(g, x + 8, top, x + 14 + hash(i) * 10, 66, 3, '#333b9c', 2);
      cable(g, x + 26, top, x + 20 + hash(i + 4) * 14, 66, -2, '#20265f', 2);
      if (hash(i + 7) > 0.5) cable(g, x + 32, 67, x + RACK + 10, 67, 9 + hash(i) * 8, '#20265f');
    }
  });
  return { speed: 0.3, tile, lights };
}

/** Close by, at the very bottom: dark shapes, and somebody asleep. */
function near(): Layer {
  const W = 620;
  const lights: Light[] = [];
  const tile = picture(W, H, (g) => {
    const rim = '#3a43ae';
    const crate = (x: number, w: number, top: number) => {
      box(g, x - 1, top - 1, w + 2, H, INK);
      box(g, x, top, w, H, '#0b0d2a');
      box(g, x, top, w, 1, rim);
      box(g, x, top, 1, H, '#262c78');
      for (let y = top + 6; y < H; y += 8) box(g, x + 4, y, w - 8, 1, '#15194a');
      led(lights, x + w - 7, top + 4, x, 2);
      led(lights, x + w - 11, top + 4, x + 3);
    };
    crate(40, 62, 190);
    crate(102, 34, 204);
    // A trolley with a monitor.
    box(g, 236, 214, 44, 3, INK);
    box(g, 236, 214, 44, 1, rim);
    box(g, 240, 217, 2, 23, '#15194a');
    box(g, 274, 217, 2, 23, '#15194a');
    box(g, 244, 188, 30, 22, INK);
    box(g, 245, 189, 28, 20, '#15194a');
    box(g, 247, 191, 24, 15, '#0d3a2a');
    for (let k = 0; k < 5; k++) box(g, 249, 193 + k * 3, 6 + Math.floor(hash(k + 60) * 13), 1, '#3aa88a');
    box(g, 256, 210, 6, 4, '#15194a');
    crate(420, 78, 198);
    // The cat, asleep where it is warm.
    const cat = ['............aa.....aa.', '............aaaaaaaaa.', '.....aaaaaaaaooooooooa', '..aaaooodooodooooooooa', '.aooodooodooookoookooa', 'aoooooooooooooccpccoa.', 'aooooooooooooooccccoa.', '.aaaaoooooooooooooaa..'];
    const key: Record<string, string> = { a: '#6e3416', o: '#e08a2c', d: '#a3541f', k: INK, c: '#fff3dc', p: '#d9727f' };
    cat.forEach((row, y) => row.split('').forEach((c, x) => c !== '.' && box(g, 446 + x, 190 + y, 1, 1, key[c])));
  });
  return { speed: 0.62, tile, lights };
}

export function serverHall(): Zone {
  return {
    sky: picture(64, H, (g) =>
      sky(g, 64, H, [
        [0, '#0b0d26'],
        [0.2, '#141848'],
        [0.38, '#232a7c'],
        [0.56, '#3b45b4'],
        [0.72, '#2a3190'],
        [0.88, '#151a50'],
      ])
    ),
    layers: [far(), aisle(), near()],
    // Mist at the bottom: what he falls into.
    haze: picture(128, 34, (g) => {
      fade(g, 0, 0, 128, 34, '#4a54d8', (x, y) => (y / 34) ** 1.5 * 0.62 + 0.09 * Math.sin((x / 128) * Math.PI * 4 + y / 5) * (y / 34));
      fade(g, 0, 16, 128, 18, '#a3aaff', (x, y) => (y / 18) ** 2 * 0.42 + 0.08 * Math.sin((x / 128) * Math.PI * 2) * (y / 18));
    }),
    motes: ['#8f97ff', '#c3c6ed', '#5a63d8'],
  };
}
