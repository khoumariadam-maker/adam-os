// Zone 2, the copper forest: a circuit board at night. The trees are traces that branch at 45°, their
// leaves are pads, and the current runs up them.

import { box, fade, hash, INK, line, picture, round, sky, type Ctx } from './kit';
import { distance, mist, pulse, type Layer, type Light, type Paint, type Path } from './zone';

const H = 240;

/** A ring with a hole: where a trace ends. */
function pad(g: Ctx, x: number, y: number, r: number, rim: string, light: string, hole: string) {
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j);
      if (d < r + 0.4) box(g, x + i, y + j, 1, 1, d < r - 1.6 ? hole : i + j < -r * 0.5 ? light : rim);
    }
}

interface Look {
  dark: string;
  wire: string;
  light: string;
  hole: string;
}

/** One tree: a bundle of traces that part one by one, left and right. */
function tree(g: Ctx, x: number, base: number, top: number, n: number, spread: number, seed: number, look: Look, paths: Path[], leaf: number) {
  for (let k = 0; k < n; k++) {
    const side = k % 2 ? 1 : -1;
    const lane = side * Math.ceil(k / 2) * 2;
    const u = k / Math.max(1, n - 1);
    const reach = k === 0 ? 0 : Math.round(spread * (1.05 - 0.75 * u) * (0.75 + 0.5 * hash(seed + k)));
    // The outer traces leave first, low on the trunk.
    const turn = Math.round(base - (base - top) * (0.34 + 0.4 * (1 - u) + 0.12 * hash(seed + k * 7)));
    const end = k === 0 ? top : Math.round(turn - reach - 8 - 22 * hash(seed + k * 3));
    const path: Path = [[x + lane, base], [x + lane, turn], [x + lane + side * reach, turn - reach], [x + lane + side * reach, end]];
    for (let i = 1; i < path.length; i++) {
      line(g, path[i - 1][0] + 1, path[i - 1][1], path[i][0] + 1, path[i][1], look.dark);
      line(g, path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], look.wire);
    }
    pad(g, path[3][0], end - leaf, leaf, look.wire, look.light, look.hole);
    // A twig on the longer ones.
    if (reach > 16) {
      const [tx, ty] = [x + lane + side * Math.round(reach * 0.5), turn - Math.round(reach * 0.5)];
      line(g, tx, ty, tx, ty - 12, look.wire);
      pad(g, tx, ty - 12 - Math.max(1, leaf - 1), Math.max(1, leaf - 1), look.wire, look.light, look.hole);
    }
    paths.push(path);
  }
}

const currents = (paths: Path[], every: number, head: string, tail: string): Layer['live'] => (g, x, time, viewW) =>
  paths.forEach((p, i) => {
    if (x + p[0][0] < -60 || x + p[0][0] > viewW + 60) return;
    const u = (time * (0.32 + hash(i) * 0.2) + hash(i + 30) * every) % every;
    if (u < 1) pulse(g, x, p, u, head, tail);
  });

function far(): Layer {
  const W = 300;
  const paths: Path[] = [];
  const tile = picture(W, H, (g) => {
    const look = { dark: '#0b3b3a', wire: '#1c6a58', light: '#2f9478', hole: '#0d4a44' };
    for (let i = 0; i < 9; i++) {
      // Capacitors stand between the trees like water towers.
      const x = 16 + i * 33;
      if (i % 3 === 1) {
        const w = 18;
        const top = 118 + Math.round(hash(i) * 20);
        for (let k = 0; k < w; k++) box(g, x - 9 + k, top + 2, 1, H, round(['#0a3436', '#0f4646', '#17605a', '#227a6c'], k, w));
        box(g, x - 8, top, w - 2, 2, '#2f9478');
      } else tree(g, x, H, 74 + Math.round(hash(i + 3) * 24), 5, 15, i * 11, look, paths, 2);
    }
    fade(g, 0, 150, W, 90, '#07282c', (_, y) => (y / 90) * 0.75);
  });
  return { speed: 0.12, tile, lights: [], live: currents(paths, 5, '#a8ffd6', '#3fc79a') };
}

function wood(): Layer {
  const W = 432;
  const paths: Path[] = [];
  const lights: Light[] = [];
  const tile = picture(W, H, (g) => {
    const look = { dark: '#5a2a16', wire: '#c0703a', light: '#ffd08a', hole: '#0c3331' };
    // The board he flies over, with its silkscreen.
    box(g, 0, 212, W, 28, '#0d3f3a');
    box(g, 0, 212, W, 1, '#35a182');
    box(g, 0, 213, W, 2, '#17594e');
    for (let x = 6; x < W; x += 34) {
      line(g, x, 226, x + 12, 226, '#1f7463');
      line(g, x + 12, 226, x + 18, 220, '#1f7463');
      line(g, x + 18, 220, x + 34, 220, '#1f7463');
    }
    [[46, 6, 30, 62], [140, 5, 22, 84], [232, 7, 34, 58], [330, 5, 24, 78], [398, 4, 16, 98]].forEach(([x, n, spread, top], i) => {
      // Its foot is a chip: the traces come out of the pins.
      box(g, x - 12, 204, 25, 9, INK);
      box(g, x - 11, 205, 23, 7, '#15201f');
      box(g, x - 11, 205, 23, 1, '#3f6d66');
      for (let k = -9; k < 11; k += 4) box(g, x + k, 212, 2, 3, '#c3c6ed');
      tree(g, x, 205, top, n, spread, i * 29 + 5, look, paths, 3);
    });
    const can = (x: number, w: number, top: number, i: number) => {
      box(g, x - 1, top - 1, w + 2, 215 - top, INK);
      for (let k = 0; k < w; k++) box(g, x + k, top + 4, 1, 209 - top, round(['#0a3436', '#0f4a4c', '#176266', '#2a8480'], k, w));
      for (let k = 1; k < w - 1; k++) box(g, x + k, top, 1, 4, round(['#17605a', '#2f9478', '#5cc4a4', '#8fe8c4'], k, w));
      box(g, x + w - 7, top + 7, 4, 204 - top, '#2f9478');
      for (let y = top + 12; y < 206; y += 9) box(g, x + w - 6, y, 2, 2, '#0f4a4c');
      lights.push({ x: x + 3, y: top + 8, w: 2, colour: '#72ffb4', rate: 0.6 + hash(i), phase: hash(i + 4) });
    };
    can(86, 24, 150, 1);
    can(113, 16, 172, 2);
    can(277, 26, 144, 3);
    can(362, 18, 166, 4);
    distance(g, '#135249', 0.16);
  });
  return { speed: 0.3, tile, lights, live: currents(paths, 3, '#fff7c4', '#ffb765') };
}

function undergrowth(): Layer {
  const W = 560;
  const lights: Light[] = [];
  const tile = picture(W, H, (g) => {
    const rim = '#2f9478';
    box(g, 0, 232, W, 8, '#041a1c');
    // Pin headers, LEDs like mushrooms, and coils of trace like ferns.
    for (const [x, n] of [[24, 7], [330, 9]]) {
      box(g, x, 216, n * 7 + 2, 18, '#04191b');
      box(g, x, 216, n * 7 + 2, 1, rim);
      for (let k = 0; k < n; k++) {
        box(g, x + 3 + k * 7, 198, 3, 18, '#6a5a1c');
        box(g, x + 3 + k * 7, 198, 1, 18, '#c9a227');
      }
    }
    for (const [x, r, c] of [[118, 7, 0], [134, 5, 1], [260, 8, 1], [440, 6, 0], [456, 8, 2], [470, 5, 0]] as const) {
      const [on, off] = [['#ff3a66', '#7a1230'], ['#ffe55c', '#8a5a10'], ['#72ffb4', '#1f7463']][c];
      const top = 222 - r * 2;
      line(g, x - 2, 232, x - 2, top + r, '#8a90b0');
      line(g, x + 2, 232, x + 2, top + r, '#8a90b0');
      fade(g, x - r * 2, top - r, r * 4, r * 4, on, (i, j) => 0.5 * (1 - Math.hypot(i - r * 2, j - r * 1.6) / (r * 2)));
      for (let j = 0; j < r + 3; j++) {
        const half = j < r ? Math.round(Math.sqrt(r * r - (r - j) ** 2) * 0.8) : Math.round(r * 0.8);
        box(g, x - half - 1, top + j, half * 2 + 3, 1, INK);
        box(g, x - half, top + j, half * 2 + 1, 1, j > r - 1 ? off : on);
        if (j > 1 && j < r) box(g, x - half + 1, top + j, 2, 1, '#ffffff');
      }
      lights.push({ x: x - 1, y: top + 2, w: 2, colour: '#ffffff', rate: 0.4 + r * 0.03, phase: hash(x) });
    }
    for (const x of [180, 212, 392, 520]) for (let k = 0; k < 5; k++) {
      const h = 22 - Math.abs(k - 2) * 5;
      line(g, x, 234, x + (k - 2) * 5, 234 - h * 0.5, '#0f4a44');
      line(g, x + (k - 2) * 5, 234 - h * 0.5, x + (k - 2) * 6, 234 - h, rim);
      box(g, x + (k - 2) * 6 - 1, 232 - h, 3, 3, '#c0703a');
    }
  });
  return { speed: 0.62, tile, lights };
}

export const copperForest: Paint = function* () {
  const back = picture(64, H, (g) =>
    sky(g, 64, H, [
      [0, '#04161c'],
      [0.2, '#07282c'],
      [0.4, '#0e4a48'],
      [0.6, '#1f7a68'],
      [0.76, '#135249'],
      [0.9, '#07282c'],
    ])
  );
  const layers = [far()];
  yield;
  layers.push(wood());
  yield;
  layers.push(undergrowth());
  yield;
  return { sky: back, layers, haze: mist('#1f7a68', '#8fe8c4'), motes: ['#72ffb4', '#ffe55c', '#3fc79a'], streaks: ['#2f9478', '#a8ffd6'], rim: '#72e8b4', edge: '#3fc79a' };
};
