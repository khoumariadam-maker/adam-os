// Zone 3, the cooling: fans as big as houses, frozen pipes, and mist that never settles.

import { box, cable, fade, hash, INK, line, mod, picture, round, sky, type Ctx, type Pic } from './kit';
import { distance, mist, type Layer, type Light, type Paint } from './zone';

const H = 240;
const STEPS = 6; // pictures from one blade to the next

interface Ice {
  frame: string;
  light: string;
  dark: string;
  back: string;
  blade: [string, string, string];
}

/** A fan, seen from the front, in as many pictures as it takes for one blade to reach the next. */
function fan(r: number, c: Ice, blades = 7): Pic[] {
  const size = r * 2 + 12;
  const m = size / 2;
  return Array.from({ length: STEPS }, (_, s) =>
    picture(size, size, (g) => {
      box(g, 0, 0, size, size, INK);
      box(g, 1, 1, size - 2, size - 2, c.frame);
      box(g, 1, 1, size - 2, 1, c.light);
      box(g, 1, 1, 1, size - 2, c.light);
      box(g, 1, size - 2, size - 2, 1, c.dark);
      for (const [x, y] of [[4, 4], [size - 7, 4], [4, size - 7], [size - 7, size - 7]]) box(g, x, y, 3, 3, c.dark);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const [dx, dy] = [x + 0.5 - m, y + 0.5 - m];
          const d = Math.hypot(dx, dy);
          if (d > r + 1.5) continue;
          let colour = c.back;
          if (d > r) colour = c.dark;
          else if (d < r * 0.24) colour = dx + dy < -r * 0.12 ? c.light : c.frame;
          else if (d < r * 0.27) colour = c.dark;
          else {
            // Blades sweep back toward the rim.
            const u = mod((Math.atan2(dy, dx) / (Math.PI * 2)) * blades - (d / r) * 0.9 - s / STEPS, 1);
            if (u < 0.62) colour = u < 0.1 ? c.blade[2] : u < 0.36 ? c.blade[1] : c.blade[0];
          }
          box(g, x, y, 1, 1, colour);
        }
      // The guard in front of it.
      for (const k of [0.5, 0.78])
        for (let a = 0; a < 360; a += 1) box(g, m + Math.cos((a / 180) * Math.PI) * r * k, m + Math.sin((a / 180) * Math.PI) * r * k, 1, 1, c.frame);
    })
  );
}

const spin = (g: Ctx, frames: Pic[], x: number, y: number, time: number, speed: number, viewW: number) => {
  if (x + frames[0].width < 0 || x > viewW) return;
  g.drawImage(frames[mod(Math.floor(time * speed), STEPS)], x, y);
};

function far(big: Pic[]): Layer {
  const W = 330;
  const tile = picture(W, H, (g) => {
    for (let x = 0; x < W; x += 110) {
      // Walls of fins between the fans.
      for (let k = 0; k < 14; k += 2) {
        box(g, x + 96 + k, 56, 1, H, '#7f8ad0');
        box(g, x + 97 + k, 56, 1, H, '#4c5599');
      }
      box(g, x, 158, 96, 4, '#5a64ac');
      box(g, x, 158, 96, 1, '#a7b0ec');
      box(g, x, 162, 96, H, '#3b4384');
      for (let y = 168; y < H; y += 7) box(g, x + 4, y, 88, 2, '#2e356e');
    }
  });
  return { speed: 0.12, tile, lights: [], live: (g, x, time, viewW) => [0, 110, 220].forEach((d, i) => spin(g, big, x + d + 1, 62, i % 2 ? time : 1000 - time, 9, viewW)) };
}

function pipes(small: Pic[]): Layer {
  const W = 420;
  const lights: Light[] = [];
  const RAMP = ['#39457e', '#5f70b0', '#93a6dc', '#d3e2ff'];
  const fans: Array<[number, number]> = [[60, 128], [250, 118], [316, 150]];
  const tile = picture(W, H, (g) => {
    const tube = (x: number, w: number, top: number, bottom = H) => {
      box(g, x - 1, top, w + 2, bottom - top, INK);
      for (let k = 0; k < w; k++) box(g, x + k, top, 1, bottom - top, round(RAMP, k, w));
      for (let y = top + 8; y < bottom; y += 38) {
        box(g, x - 3, y, w + 6, 6, INK);
        for (let k = -2; k < w + 2; k++) box(g, x + k, y + 1, 1, 4, round(['#2a335f', '#4d5b96', '#7f90cc', '#b8caf6'], k + 2, w + 4));
      }
    };
    tube(18, 12, 50);
    tube(36, 8, 50);
    tube(178, 14, 50);
    tube(200, 8, 50);
    tube(214, 8, 50);
    tube(396, 12, 50);
    // Pipes across, with frost on top and icicles under.
    for (const [x, w, y] of [[30, 150, 96], [206, 192, 88]]) {
      for (let k = 0; k < 9; k++) box(g, x, y + k, w, 1, ['#d3e2ff', '#d3e2ff', '#93a6dc', '#93a6dc', '#5f70b0', '#5f70b0', '#39457e', '#39457e', INK][k]);
      box(g, x, y - 1, w, 1, INK);
      for (let k = x + 2; k < x + w - 2; k++) if (hash(k) > 0.4) box(g, k, y - 1, 1, 1, '#ffffff');
      for (let k = x + 4; k < x + w - 4; k += 5 + Math.floor(hash(k) * 9)) {
        const l = 3 + Math.floor(hash(k + 1) * 9);
        box(g, k, y + 9, 2, Math.ceil(l * 0.5), '#b8e8ff');
        box(g, k, y + 9, 1, l, '#ffffff');
      }
    }
    distance(g, '#5f70b4', 0.42);
    // Racks that hold the smaller fans, and a gauge each.
    for (const [x, y] of fans) {
      box(g, x - 2, y - 2, 60, H, INK);
      box(g, x - 1, y - 1, 58, H, '#46518e');
      box(g, x - 1, y - 1, 58, 1, '#b8caf6');
      for (let k = y + 62; k < H; k += 5) box(g, x + 4, k, 48, 2, '#2a335f');
      lights.push({ x: x + 3, y: y + 58, w: 2, colour: '#72ffb4', rate: 0.8, phase: hash(x) }, { x: x + 7, y: y + 58, w: 2, colour: '#8fdcff', rate: 0, phase: 0 });
    }
  });
  return { speed: 0.3, tile, lights, live: (g, x, time, viewW) => fans.forEach(([fx, fy], i) => spin(g, small, x + fx, fy, time + i, 14 + i * 3, viewW)) };
}

function frost(fog: Pic): Layer {
  const W = 540;
  const tile = picture(W, H, (g) => {
    const dark = ['#0e1330', '#161d46', '#212b62', '#4c5fae'];
    const lying = (x: number, w: number, y: number, r: number) => {
      box(g, x, y - 1, w, r + 2, INK);
      for (let k = 0; k < r; k++) box(g, x, y + k, w, 1, dark[k < 1 ? 3 : k < r * 0.4 ? 2 : k < r * 0.75 ? 1 : 0]);
      for (let k = x + 1; k < x + w - 1; k++) {
        const deep = Math.floor(hash(k * 1.7) * 3);
        box(g, k, y - 1 - (deep > 1 ? 1 : 0), 1, 1 + deep, '#d3e2ff');
      }
      for (let k = x + 20; k < x + w; k += 60) {
        box(g, k - 1, y - 3, 8, r + 6, INK);
        box(g, k, y - 2, 6, r + 4, dark[2]);
        box(g, k, y - 2, 6, 1, dark[3]);
      }
    };
    lying(0, 190, 214, 13);
    lying(260, 280, 220, 12);
    // A valve somebody has to turn.
    box(g, 100, 196, 3, 18, '#212b62');
    for (let a = 0; a < 48; a++) box(g, 101 + Math.cos((a / 24) * Math.PI) * 10, 194 + Math.sin((a / 24) * Math.PI) * 4, 2, 1, a > 24 && a < 44 ? '#ff7f9b' : '#a01c40');
    line(g, 92, 194, 110, 194, '#a01c40');
    cable(g, 380, 219, 470, 219, -16, '#161d46', 4);
    cable(g, 380, 218, 470, 218, -16, '#4c5fae');
  });
  return {
    speed: 0.62, tile, lights: [],
    // Two banks of mist that drift against each other.
    live: (g, x, time) => {
      const d = Math.round(time * 9);
      for (let k = -1; k < 3; k++) {
        g.drawImage(fog, x + k * 256 + mod(d, 256), 168);
        g.drawImage(fog, x + k * 256 - mod(Math.round(d * 0.6), 256) + 90, 128);
      }
    },
  };
}

export const cooling: Paint = function* () {
  const back = picture(64, H, (g) =>
    sky(g, 64, H, [
      [0, '#141a3c'],
      [0.2, '#2a3468'],
      [0.4, '#5664a8'],
      [0.6, '#8fa0dc'],
      [0.78, '#5f70b4'],
      [0.92, '#2f3b74'],
    ])
  );
  const big = fan(42, { frame: '#5a64ac', light: '#a7b0ec', dark: '#343c7c', back: '#2b3270', blade: ['#4a5398', '#6a75bc', '#94a0e0'] });
  yield;
  const small = fan(22, { frame: '#5a6aac', light: '#a9b9ee', dark: '#343f74', back: '#232c5a', blade: ['#5262a4', '#7a8fd2', '#b8caf6'] }, 5);
  yield;
  const layers = [far(big)];
  yield;
  layers.push(pipes(small));
  yield;
  const fog = picture(256, 44, (g) =>
    fade(g, 0, 0, 256, 44, '#c3d4ff', (x, y) => {
      const wave = Math.sin((x / 256) * Math.PI * 2) * 7 + Math.sin((x / 256) * Math.PI * 6 + 1) * 4;
      return Math.max(0, 0.34 - Math.abs(y - 22 - wave) / 40) * (0.6 + 0.4 * Math.sin((x / 256) * Math.PI * 4));
    })
  );
  layers.push(frost(fog));
  yield;
  return { sky: back, layers, haze: mist('#8fa0dc', '#ffffff'), motes: ['#ffffff', '#d3e2ff', '#b8e8ff'], streaks: ['#93a6dc', '#e4eeff'], rim: '#b8caf6', edge: '#d3e2ff' };
};
