// The fire around him while he is overclocked. His own outline burns (so the flame always fits the pose),
// and tongues of flame leave his back and shrink as they go. Three passes, from amber to white-hot.

import { box, hash, type Ctx, type Pic, picture } from './kit';

const COLOURS = ['#e08a2c', '#ffe55c', '#fff6b8'] as const;
const disc = (r: number, colour: string): Pic =>
  picture(r * 2 + 1, r * 2 + 1, (g) => {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt((r + 0.4) ** 2 - y * y));
      box(g, r - half, y + r, half * 2 + 1, 1, colour);
    }
  });

export type Discs = Pic[][];
export const discs = (): Discs => COLOURS.map((c) => Array.from({ length: 10 }, (_, r) => disc(r, c)));

const TONGUES = 18;
/** How far each pass reaches past his outline, and how much it adds to a tongue. */
export const EDGE = [4, 2, 1];
/** Room around his picture for the widest outline. */
export const RIM = 4;

/** His shape in the three colours, each grown outward by its edge. `shape` paints him, in one colour, at a corner. */
export const outlines = (w: number, h: number, shape: (colour: string) => (g: Ctx, x: number, y: number) => void): Pic[] =>
  COLOURS.map((colour, pass) => {
    const put = shape(colour);
    const e = EDGE[pass];
    return picture(w + RIM * 2, h + RIM * 2, (g) => {
      // The thin inner edges need no corners.
      for (const [ox, oy] of pass ? [[e, 0], [-e, 0], [0, e], [0, -e]] : [[e, 0], [-e, 0], [0, e], [0, -e], [3, 3], [-3, 3], [3, -3], [-3, -3]]) put(g, RIM + ox, RIM + oy);
    });
  });
const GROW = [2.2, 0.4, -1.8];

/**
 * x, y: his middle. wx, wy: how the air moves past him, in art pixels a second. `power` 0..1 is how strong it is.
 * `edges` are his outlines (see above); left, top: the corner of his picture.
 */
export function fire(g: Ctx, d: Discs, x: number, y: number, wx: number, wy: number, time: number, power: number, calm: boolean, edges: Pic[], left: number, top: number) {
  // It streams away behind him, and always a little upward.
  const v = Math.hypot(wx, wy);
  let [dx, dy] = [wx, wy - 130];
  const n = Math.hypot(dx, dy) || 1;
  [dx, dy] = [dx / n, dy / n];
  // Hanging still, it climbs: the tongues leave from the top of his hair, not from his sides.
  const up = Math.max(0, -dy) ** 3;
  const reach = (19 + Math.min(1, v / 400) * 42 + up * 9) * power;
  const tongues = Array.from({ length: TONGUES }, (_, i) => {
    const u = calm ? (i / TONGUES + 0.15) % 1 : (time * (1.7 + hash(i) * 1.1) + hash(i + 31)) % 1;
    // Each leaves from somewhere on his back and drifts toward the middle of the stream.
    const side = (hash(i + 57) * 2 - 1) * 19 * (1 - u * 0.6);
    const wag = calm ? 0 : Math.sin(time * 11 + i * 2.1) * 3.5 * u;
    const out = u * reach + 6 + up * 20 - Math.abs(side) * 0.45;
    return { x: x + dx * out - dy * (side + wag), y: y + dy * out + dx * (side + wag), r: (1 - u) ** 0.8 * (3.4 + hash(i + 9) * 2.6) * (0.4 + 0.6 * power) };
  });
  EDGE.forEach((e, pass) => {
    for (const t of tongues) {
      let r = t.r + GROW[pass];
      let [px, py] = [t.x, t.y];
      // A round root and a tip that thins out.
      for (let k = 0; k < 3 && r >= 0.6; k++) {
        const q = Math.min(9, Math.round(r));
        g.drawImage(d[pass][q], Math.round(px) - q, Math.round(py) - q);
        px += dx * r * 1.1;
        py += dy * r * 1.1;
        r *= 0.6;
      }
    }
    g.drawImage(edges[pass], left - RIM + Math.round(dx * e), top - RIM + Math.round(dy * e));
  });
}
