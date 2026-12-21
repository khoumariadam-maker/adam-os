// Canvas helpers shared by the games: theme colours and a crisp backing store.

export type Colours = Record<'base' | 'panel' | 'panel2' | 'spidey' | 'text' | 'lavender' | 'green' | 'red' | 'yellow' | 'slate' | 'hilite' | 'shade', string>;

const NAMES: Array<keyof Colours> = ['base', 'panel', 'panel2', 'spidey', 'text', 'lavender', 'green', 'red', 'yellow', 'slate', 'hilite', 'shade'];

/** The current theme's colours, for drawing outside CSS. */
export function themeColours(): Colours {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(NAMES.map((n) => [n, `rgb(${css.getPropertyValue(`--c-${n}`).trim().split(/\s+/).join(',')})`])) as Colours;
}

/** Sizes the backing store for the screen and returns a context scaled to `w` × `h` drawing units. */
export function fit(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = canvas.clientWidth || w;
  const pw = Math.round(cssW * dpr);
  const ph = Math.round((pw * h) / w);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const ctx = canvas.getContext('2d');
  ctx?.setTransform(pw / w, 0, 0, pw / w, 0, 0);
  return ctx;
}
