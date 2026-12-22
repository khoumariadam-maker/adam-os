// What a stretch of scenery is made of. Every zone is a list of pictures painted once, plus a few
// moving parts drawn on top of them.

import { fade, picture, type Ctx, type Pic } from './kit';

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
  /** Moving parts of one tile whose left edge is at x. With reduced motion, time stands still at 0. */
  live?: (g: Ctx, x: number, time: number, viewW: number) => void;
}

export interface Zone {
  sky: Pic;
  layers: Layer[];
  haze: Pic;
  /** Colours of the dust in the air and of the streaks when he is fast. */
  motes: string[];
  streaks: [string, string];
  /** The light that catches his outline, and the edge of the gate into this zone. */
  rim: string;
  edge: string;
}

/** Paints a zone one picture at a time, so the game can spread the work over quiet moments. */
export type Paint = () => Generator<void, Zone, void>;

/** The mist along the floor. */
export const mist = (low: string, light: string): Pic =>
  picture(128, 34, (g) => {
    fade(g, 0, 0, 128, 34, low, (x, y) => (y / 34) ** 1.5 * 0.62 + 0.09 * Math.sin((x / 128) * Math.PI * 4 + y / 5) * (y / 34));
    fade(g, 0, 16, 128, 18, light, (x, y) => (y / 18) ** 2 * 0.42 + 0.08 * Math.sin((x / 128) * Math.PI * 2) * (y / 18));
  });

/** Puts air between the player and what was painted so far: scenery must never look like something to hit. */
export function distance(g: Ctx, colour: string, amount: number) {
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = amount;
  g.fillStyle = colour;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.restore();
}

export type Path = Array<[number, number]>;

/** A bright dot with a short tail running along a path; `u` 0..1 says how far it is. */
export function pulse(g: Ctx, x: number, path: Path, u: number, head: string, tail: string, length = 7) {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  const at = u * (total + length);
  for (let k = length; k >= 0; k--) {
    let d = at - k;
    if (d < 0 || d > total) continue;
    for (let i = 1; i < path.length; i++) {
      const [ax, ay] = path[i - 1];
      const [bx, by] = path[i];
      const l = Math.hypot(bx - ax, by - ay);
      if (d <= l) {
        g.fillStyle = k < 2 ? head : tail;
        g.fillRect(Math.round(x + ax + ((bx - ax) * d) / l), Math.round(ay + ((by - ay) * d) / l), 1, 1);
        break;
      }
      d -= l;
    }
  }
}
