// Pixel tools for the game's scenery. Everything is painted once into small canvases, on whole
// pixels, and then only copied: one picture pixel here is one of the spider's pixels.

export type Ctx = CanvasRenderingContext2D;
export type Pic = HTMLCanvasElement;

/**
 * A canvas the processor draws, not the graphics chip. The picture is tiny (240 pixels high) but made of
 * hundreds of little pieces, and handing those over one by one is what makes weak phones stutter.
 * Every canvas of the game must agree, or copying between them gets slow.
 */
export const pen = (c: HTMLCanvasElement) => c.getContext('2d', { willReadFrequently: true });

/** A sheet of frames, unpacked and ready to draw. */
export type Sheet = ImageBitmap | HTMLImageElement;

/** Loads a sheet and unpacks it away from the game, so its first use costs nothing. */
export async function loadSheet(src: string): Promise<Sheet> {
  if (typeof createImageBitmap === 'function') {
    try {
      const res = await fetch(src);
      if (res.ok) return await createImageBitmap(await res.blob());
    } catch {
      // The old way still works.
    }
  }
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
export const dropSheet = (s?: Sheet) => {
  if (s && 'close' in s) s.close();
};

export const INK = '#03020a';

export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Stable noise, 0..1: the same number always gives the same scenery. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function picture(w: number, h: number, paint: (g: Ctx) => void): Pic {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const g = pen(c);
  if (g) paint(g);
  return c;
}

export function box(g: Ctx, x: number, y: number, w: number, h: number, colour: string) {
  g.fillStyle = colour;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** A one-pixel line. */
export function line(g: Ctx, x0: number, y0: number, x1: number, y1: number, colour: string) {
  g.fillStyle = colour;
  let [x, y] = [Math.round(x0), Math.round(y0)];
  const [ex, ey] = [Math.round(x1), Math.round(y1)];
  const [dx, dy] = [Math.abs(ex - x), -Math.abs(ey - y)];
  const [sx, sy] = [x < ex ? 1 : -1, y < ey ? 1 : -1];
  let err = dx + dy;
  // Pixels in a row are painted as one piece: far fewer calls for the same picture.
  const flat = dx >= -dy;
  let [fromX, fromY] = [x, y];
  const flush = (toX: number, toY: number) => g.fillRect(Math.min(fromX, toX), Math.min(fromY, toY), Math.abs(toX - fromX) + 1, Math.abs(toY - fromY) + 1);
  for (let i = 0; i < 2000; i++) {
    const [px, py] = [x, y];
    if (x === ex && y === ey) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
    if (flat ? y !== py : x !== px) {
      flush(px, py);
      [fromX, fromY] = [x, y];
    }
  }
  flush(x, y);
}

/** A cable that hangs between two points. */
export function cable(g: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number, colour: string, thick = 1) {
  const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 4));
  let px = x0;
  let py = y0;
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u + sag * 4 * u * (1 - u);
    for (let k = 0; k < thick; k++) line(g, px, py + k, x, y + k, colour);
    [px, py] = [x, y];
  }
}

// Ordered dithering: how pixel art fades one colour into the next without inventing new ones.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const threshold = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

/** Fills with a chequered fade. `at(x, y)` says how much of the colour a pixel gets, 0..1. */
export function fade(g: Ctx, x: number, y: number, w: number, h: number, colour: string, at: (x: number, y: number) => number) {
  g.fillStyle = colour;
  for (let j = 0; j < h; j++) {
    let run = 0;
    for (let i = 0; i <= w; i++) {
      const on = i < w && at(i, j) > threshold(x + i, y + j);
      if (on) run++;
      else if (run) {
        g.fillRect(x + i - run, y + j, run, 1);
        run = 0;
      }
    }
  }
}

/** Top-to-bottom sky through several colours. */
export function sky(g: Ctx, w: number, h: number, stops: Array<[number, string]>) {
  stops.forEach(([from, colour], i) => {
    const to = stops[i + 1]?.[0] ?? 1;
    box(g, 0, from * h, w, (to - from) * h + 1, colour);
  });
  for (let i = 1; i < stops.length; i++) {
    const a = Math.round(stops[i - 1][0] * h);
    const b = Math.round(stops[i][0] * h);
    fade(g, 0, a, w, b - a, stops[i][1], (_, y) => (y + 0.5) / (b - a));
  }
}

/** A cylinder's shading: which step of a ramp (dark to light) column x of w gets. */
export const round = (ramp: string[], x: number, w: number) => {
  const u = (x + 0.5) / w;
  const v = 1 - Math.min(1, Math.abs(u - 0.32) / (u < 0.32 ? 0.36 : 0.62));
  return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
};
