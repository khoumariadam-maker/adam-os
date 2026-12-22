// Zone 5, the processor core: the city everything else was built for. Glowing blocks on a grid, and
// data pouring down between them.

import { box, cable, fade, hash, INK, line, picture, sky, type Ctx } from './kit';
import { mist, pulse, type Layer, type Light, type Paint, type Path } from './zone';

const H = 240;

const frame = (g: Ctx, x: number, y: number, w: number, h: number, colour: string) => {
  box(g, x, y, w, 1, colour);
  box(g, x, y + h - 1, w, 1, colour);
  box(g, x, y, 1, h, colour);
  box(g, x + w - 1, y, 1, h, colour);
};

/** The heart of it: squares inside squares, and a slow beat going outward. */
function heart(): Layer {
  const W = 480;
  const [cx, cy] = [150, 122];
  const tile = picture(W, H, (g) => {
    // A floor of lines that meet at the horizon.
    for (let k = -14; k <= 14; k++) line(g, W / 2 + k * 14, 158, W / 2 + k * 66, H, '#2f2a8a');
    for (let k = 0, y = 158; y < H; k++, y += 3 + k * 2.4) box(g, 0, y, W, 1, k ? '#3b36a8' : '#7d87ff');
    fade(g, cx - 90, cy - 90, 180, 180, '#5a4ee0', (x, y) => 0.62 * (1 - Math.hypot(x - 90, y - 90) / 88));
    fade(g, cx - 56, cy - 56, 112, 112, '#8fdcff', (x, y) => 0.6 * (1 - Math.max(Math.abs(x - 56), Math.abs(y - 56)) / 52));
    box(g, cx - 25, cy - 25, 50, 50, INK);
    box(g, cx - 24, cy - 24, 48, 48, '#241c70');
    frame(g, cx - 24, cy - 24, 48, 48, '#a3aaff');
    frame(g, cx - 20, cy - 20, 40, 40, '#4a44c8');
    for (let k = -18; k <= 16; k += 6) for (const s of [-1, 1]) {
      box(g, cx + k, cy + (s < 0 ? -30 : 25), 2, 5, '#a3aaff');
      box(g, cx + (s < 0 ? -30 : 25), cy + k, 5, 2, '#a3aaff');
    }
    box(g, cx - 12, cy - 12, 24, 24, '#c3e8ff');
    box(g, cx - 9, cy - 9, 18, 18, '#ffffff');
    // Towers of memory on the horizon.
    for (let i = 0; i < 16; i++) {
      const x = i * 30;
      if (Math.abs(x + 10 - cx) < 48) continue;
      const h = 18 + Math.round(hash(i + 4) * 44);
      box(g, x, 158 - h, 20, h, '#1d1760');
      box(g, x, 158 - h, 20, 1, '#6a64e0');
      box(g, x, 158 - h, 1, h, '#443ec0');
      for (let y = 162 - h; y < 155; y += 5) box(g, x + 4, y, 12, 2, hash(i * 9 + y) > 0.5 ? '#4a8fd0' : '#2f2a8a');
    }
  });
  return {
    speed: 0.1, tile, lights: [],
    live: (g, x, time) => {
      for (let k = 0; k < 2; k++) {
        const u = (time * 0.28 + k / 2) % 1;
        const r = 30 + Math.round(u * 44);
        if (time && u < 0.86) frame(g, x + cx - r, cy - r, r * 2, r * 2, u < 0.4 ? '#8fdcff' : u < 0.65 ? '#6a64e0' : '#443ec0');
      }
    },
  };
}

/** Blocks of logic with their wiring lit up. */
function blocks(): Layer {
  const W = 450;
  const lights: Light[] = [];
  const paths: Path[] = [];
  const falls = [28, 122, 214, 306, 396];
  const tile = picture(W, H, (g) => {
    for (let i = 0; i < 5; i++) {
      const x = i * 90 + 44;
      const w = 52 + (i % 2) * 10;
      const top = 128 + Math.round(hash(i * 3 + 1) * 34);
      box(g, x - 1, top - 1, w + 2, H, INK);
      box(g, x, top, w, H, '#120d3e');
      frame(g, x, top, w, H, '#8f97ff');
      box(g, x + 1, top + 1, w - 2, 1, '#443ec0');
      // Its own floor plan.
      let y = top + 6;
      for (let k = 0; y < H - 10; k++) {
        const h = 10 + Math.floor(hash(i * 7 + k) * 8);
        const cut = 10 + Math.floor(hash(i * 5 + k * 3) * (w - 28));
        frame(g, x + 5, y, cut, h, '#4a44c8');
        frame(g, x + 7 + cut, y, w - cut - 12, h, '#4a44c8');
        fade(g, x + 6, y + 1, cut - 2, h - 2, ['#8fdcff', '#5a4ee0', '#72ffb4'][(i + k) % 3], () => 0.3);
        for (let q = x + 10 + cut; q < x + w - 8; q += 3) box(g, q, y + 3, 1, h - 6, '#6a64e0');
        lights.push({ x: x + 7, y: y + 2, w: 2, colour: hash(i + k * 5) > 0.7 ? '#ffe55c' : '#8fdcff', rate: 0.5 + hash(k + i) * 2, phase: hash(k * 3 + i) });
        y += h + 4;
      }
      // Wires to the neighbour.
      const y0 = top + 14;
      const y1 = 128 + Math.round(hash(((i + 1) % 5) * 3 + 1) * 34) + 24;
      const p: Path = [[x + w, y0], [x + w + 8, y0], [x + w + 8 + Math.abs(y1 - y0) * 0.5, y1], [x + 90, y1]];
      for (let k = 1; k < p.length; k++) line(g, p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], '#5a54d8');
      paths.push(p);
    }
  });
  const digit = { '0': ['###', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '###'] };
  // The two digits in three strengths, ready to copy.
  const ink = ['#e4fbff', '#8fdcff', '#4a7fd8'];
  const glyphs = ink.map((c) => (['0', '1'] as const).map((d) => picture(3, 4, (g) => digit[d].forEach((row, y) => row.split('').forEach((v, x) => v === '#' && box(g, x, y, 1, 1, c))))));
  return {
    speed: 0.3, tile, lights,
    live: (g, x, time, viewW) => {
      falls.forEach((f, i) => {
        if (x + f < -10 || x + f > viewW) return;
        for (let c = 0; c < 2; c++) {
          const head = (time * (34 + hash(i + c * 9) * 26) + hash(i * 3 + c) * 220 + 60) % 260;
          for (let k = 0; k < 11; k++) {
            const y = Math.floor((head - k * 7) / 7) * 7 + 40;
            if (y > 44 && y < 226) g.drawImage(glyphs[k === 0 ? 0 : k < 5 ? 1 : 2][hash(i * 17 + c * 5 + y) > 0.5 ? 1 : 0], x + f + c * 6, y);
          }
        }
      });
      paths.forEach((p, i) => pulse(g, x, p, (time * 0.7 + hash(i)) % 1, '#ffffff', '#8fdcff', 9));
    },
  };
}

/** Bond wires in front: gold arches from the edge of the chip to its legs. */
function wires(): Layer {
  const W = 520;
  const tile = picture(W, H, (g) => {
    box(g, 0, 230, W, 10, '#0a0726');
    box(g, 0, 230, W, 1, '#5a54d8');
    for (let i = 0; i < 9; i++) {
      const x = i * 58 + 6;
      if (i === 4) continue;
      const w = 40;
      const top = 186 + Math.round(hash(i + 6) * 16);
      let [px, py] = [x, 232];
      for (let k = 1; k <= 20; k++) {
        const u = k / 20;
        const [nx, ny] = [x + w * u, 232 - Math.sin(Math.PI * u ** 0.75) * (232 - top)];
        line(g, px, py + 1, nx, ny + 1, '#5a3a10');
        line(g, px, py - 1, nx, ny - 1, '#ffe9a0');
        line(g, px, py, nx, ny, '#c9a227');
        [px, py] = [nx, ny];
      }
      for (const q of [x, x + w]) {
        box(g, q - 4, 229, 9, 5, INK);
        box(g, q - 3, 230, 7, 3, '#c9a227');
        box(g, q - 3, 230, 7, 1, '#fff7c4');
      }
    }
    cable(g, 238, 232, 300, 232, 0, '#5a54d8');
  });
  return { speed: 0.62, tile, lights: [] };
}

export const processorCore: Paint = function* () {
  const back = picture(64, H, (g) =>
    sky(g, 64, H, [
      [0, '#070417'],
      [0.24, '#130c3c'],
      [0.46, '#2a1f7c'],
      [0.64, '#4a3cc8'],
      [0.67, '#1a1254'],
      [0.9, '#0c0830'],
    ])
  );
  const layers = [heart()];
  yield;
  layers.push(blocks());
  yield;
  layers.push(wires());
  yield;
  return { sky: back, layers, haze: mist('#4a3cc8', '#8fdcff'), motes: ['#8fdcff', '#ffffff', '#a3aaff'], streaks: ['#5a4ee0', '#8fdcff'], rim: '#8fdcff', edge: '#8fdcff' };
};
