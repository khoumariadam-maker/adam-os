// Zone 4, the power supply: warm copper, humming coils, and a spark now and then.

import { box, cable, fade, hash, INK, line, picture, round, sky, type Ctx } from './kit';
import { distance, mist, type Layer, type Light, type Paint } from './zone';

const H = 240;
const COPPER = ['#5a2413', '#94431f', '#d0733a', '#ffb765', '#ffe2ae'];

/** A coil standing up: turns of wire around a core. */
function coil(g: Ctx, x: number, top: number, w: number, h: number, ramp: string[], ink = true) {
  if (ink) box(g, x - 1, top - 1, w + 2, h + 1, INK);
  for (let y = 0; y < h; y += 4)
    for (let k = 0; k < w; k++) {
      const c = round(ramp, k, w);
      box(g, x + k, top + y, 1, 3, c);
      box(g, x + k, top + y + 3, 1, 1, ramp[0]);
    }
}

/** A ring wound with wire, seen from the front. */
function toroid(g: Ctx, cx: number, cy: number, r: number) {
  const hole = r * 0.42;
  for (let y = -r - 1; y <= r + 1; y++)
    for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 1 || d < hole - 1) continue;
      if (d > r || d < hole) {
        box(g, cx + x, cy + y, 1, 1, INK);
        continue;
      }
      const turn = ((Math.atan2(y, x) / (Math.PI * 2)) * 26 + 52) % 1;
      const mid = 1 - Math.abs((d - hole) / (r - hole) - 0.45) * 1.7;
      const lit = mid * 0.75 + (x + y < 0 ? 0.32 : 0);
      box(g, cx + x, cy + y, 1, 1, turn > 0.78 ? COPPER[0] : COPPER[Math.max(0, Math.min(4, Math.floor(lit * 5)))]);
    }
}

function far(): Layer {
  const W = 320;
  const lights: Light[] = [];
  const tile = picture(W, H, (g) => {
    for (let i = 0; i < 8; i++) {
      const x = i * 40 + 4;
      const top = 104 + Math.round(hash(i + 2) * 34);
      if (i % 2) {
        // Transformers: a block of plates with a coil on each side.
        box(g, x, top, 30, H, '#6a3420');
        for (let k = 0; k < 30; k += 3) box(g, x + k, top, 1, H, '#4c2318');
        box(g, x, top, 30, 1, '#c47a42');
        coil(g, x + 3, top + 14, 10, 52, ['#5a2a1a', '#7c3d22', '#a05a30', '#c47a42'], false);
        coil(g, x + 17, top + 14, 10, 52, ['#5a2a1a', '#7c3d22', '#a05a30', '#c47a42'], false);
      } else {
        // Insulators, like pylons in the evening.
        line(g, x + 14, top - 26, x + 14, H, '#5a2a1a');
        line(g, x + 15, top - 26, x + 15, H, '#84452a');
        for (let k = 0; k < 6; k++) box(g, x + 8 - (k % 2), top - 20 + k * 7, 14 + (k % 2) * 2, 3, k % 2 ? '#84452a' : '#a05a30');
        lights.push({ x: x + 14, y: top - 28, w: 2, colour: '#ff7f9b', rate: 0.5, phase: hash(i) });
      }
    }
    for (let i = 0; i < 4; i++) for (const s of [0, 5]) cable(g, i * 80 + 18, 78 + Math.round(hash(i * 2 + 2) * 34) + s, i * 80 + 98, 78 + Math.round(hash(((i + 1) % 4) * 2 + 2) * 34) + s, 14, '#5a2a1a');
    fade(g, 0, 170, W, 70, '#2a1220', (_, y) => (y / 70) * 0.8);
  });
  return { speed: 0.12, tile, lights };
}

/** A spark between two points: alive for a moment, then a long pause. */
function spark(g: Ctx, x0: number, y0: number, x1: number, y1: number, time: number, seed: number) {
  const every = 2.6 + hash(seed) * 2.2;
  const t = (time + hash(seed + 5) * every) % every;
  if (t > 0.26 || time === 0) return;
  const shape = Math.floor(time / every) * 7 + Math.floor(t / 0.09) + seed * 31;
  let [px, py] = [x0, y0];
  const n = 7;
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const x = x0 + (x1 - x0) * u + (i < n ? (hash(shape + i) - 0.5) * 4 : 0);
    const y = y0 + (y1 - y0) * u + (i < n ? (hash(shape + i * 3) - 0.5) * 11 : 0);
    line(g, px, py + 1, x, y + 1, '#ffb765');
    line(g, px, py, x, y, '#fff7c4');
    [px, py] = [x, y];
  }
  for (let k = 0; k < 5; k++) {
    const fall = t * 90 * (0.4 + hash(shape + k));
    box(g, x1 + (hash(k + seed) - 0.5) * 40 * t * 4, y1 + fall, 1, 1, '#ffe55c');
  }
}

function plant(): Layer {
  const W = 440;
  const lights: Light[] = [];
  const gaps: Array<[number, number, number, number]> = [[127, 128, 159, 128], [341, 120, 373, 120]];
  const tile = picture(W, H, (g) => {
    box(g, 0, 212, W, 28, '#2a1220');
    box(g, 0, 212, W, 1, '#c47a42');
    box(g, 0, 213, W, 2, '#5a2a1a');
    for (let x = 0; x < W; x += 22) box(g, x, 215, 1, 25, '#1a0a14');
    // Coils in frames.
    for (const [x, top, w] of [[14, 118, 30], [52, 136, 24], [226, 112, 32]]) {
      box(g, x - 4, top - 8, w + 8, 220 - top, INK);
      box(g, x - 3, top - 7, w + 6, 6, '#6b6f93');
      box(g, x - 3, top - 7, w + 6, 1, '#c3c6ed');
      box(g, x - 3, 206, w + 6, 6, '#4a4d6e');
      coil(g, x, top, w, 206 - top, COPPER);
    }
    toroid(g, 290, 184, 28);
    toroid(g, 408, 178, 30);
    box(g, 286, 211, 9, 3, '#4a4d6e');
    box(g, 404, 209, 9, 4, '#4a4d6e');
    // Electrodes that the sparks jump between.
    for (const [x0, y0, x1] of gaps) for (const [x, s] of [[x0, -1], [x1, 1]]) {
      box(g, x + (s < 0 ? -7 : 1), y0 + 4, 7, 214 - y0, INK);
      for (let k = 0; k < 5; k++) box(g, x + (s < 0 ? -6 : 2) + k, y0 + 6, 1, 206 - y0, round(['#4a4d6e', '#8a90b0', '#f1f2ff'], k, 5));
      for (let y = y0 + 20; y < 204; y += 14) box(g, x + (s < 0 ? -9 : -1), y, 11, 5, '#7c3d22');
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (Math.hypot(i, j) < 5.4) box(g, x + s * 3 + i, y0 + j, 1, 1, Math.hypot(i, j) > 4.4 ? INK : i + j < -3 ? '#fff7c4' : i + j < 2 ? '#ffb765' : '#94431f');
    }
    distance(g, '#74381f', 0.46);
    // A fuse box with a warning triangle.
    box(g, 182, 164, 30, 49, INK);
    box(g, 183, 165, 28, 47, '#7c4a2c');
    box(g, 183, 165, 28, 1, '#ffb765');
    for (let j = 0; j < 14; j++) box(g, 197 - Math.floor(j / 1.6), 170 + j, Math.floor(j / 1.6) * 2 + 1, 1, '#ffe55c');
    box(g, 197, 174, 1, 5, INK);
    box(g, 197, 181, 1, 1, INK);
    for (let k = 0; k < 3; k++) {
      box(g, 187 + k * 7, 190, 5, 14, '#3a1a18');
      box(g, 188 + k * 7, 192 + (k === 1 ? 5 : 0), 3, 5, '#ffe2ae');
      lights.push({ x: 188 + k * 7, y: 207, w: 3, colour: k === 1 ? '#ff3a66' : '#72ffb4', rate: k === 1 ? 1 : 0, phase: 0 });
    }
    distance(g, '#74381f', 0.14);
  });
  return { speed: 0.3, tile, lights, live: (g, x, time, viewW) => gaps.forEach(([a, b, c, d], i) => x + a < viewW && x + c > 0 && spark(g, x + a + 2, b, x + c - 2, d, time, i + 1)) };
}

function trench(): Layer {
  const W = 600;
  const lights: Light[] = [];
  const tile = picture(W, H, (g) => {
    const rim = '#94431f';
    // Cables as thick as pipes.
    [[0, 224, 210, 8], [150, 230, 330, 10], [420, 222, 180, 8]].forEach(([x, y, w, r], i) => {
      cable(g, x, y - 1, x + w, y - 1, -10 - i * 3, INK, r + 2);
      cable(g, x, y, x + w, y, -10 - i * 3, '#26101a', r);
      cable(g, x, y, x + w, y, -10 - i * 3, rim);
      cable(g, x, y + 2, x + w, y + 2, -10 - i * 3, '#4c2318');
    });
    // A row of big capacitors in the dark.
    for (const [x, w, top] of [[250, 30, 196], [284, 24, 206], [520, 34, 192]]) {
      box(g, x - 1, top - 1, w + 2, H, INK);
      for (let k = 0; k < w; k++) box(g, x + k, top, 1, H, round(['#160a12', '#26101a', '#3a1a20', '#6a3420'], k, w));
      box(g, x, top, w, 1, '#c47a42');
      line(g, x + w / 2 - 5, top + 3, x + w / 2 + 5, top + 3, '#6a3420');
      lights.push({ x: x + 3, y: top + 7, w: 2, colour: '#ffe55c', rate: 0.7, phase: hash(x) });
    }
  });
  return { speed: 0.62, tile, lights };
}

export const powerSupply: Paint = function* () {
  const back = picture(64, H, (g) =>
    sky(g, 64, H, [
      [0, '#150a16'],
      [0.18, '#34182a'],
      [0.36, '#74381f'],
      [0.54, '#c87a34'],
      [0.68, '#ffbe6a'],
      [0.8, '#9a4e28'],
      [0.94, '#34182a'],
    ])
  );
  const layers = [far()];
  yield;
  layers.push(plant());
  yield;
  layers.push(trench());
  yield;
  return { sky: back, layers, haze: mist('#a85a2a', '#ffe2ae'), motes: ['#ffe55c', '#ffb765', '#ffe2ae'], streaks: ['#d0733a', '#ffe2ae'], rim: '#ffb765', edge: '#ffb765' };
};
