// The drawings of the fighters, made once and kept. What is kept is small (one byte per pixel); the
// canvases that go on the screen are made from it when they are first needed, and the oldest are dropped.

import { newMatch, type Fighter, type FighterId } from '@/lib/games/fight';
import { pen, type Pic } from '../../threadline/kit';
import { rehearse, still, type Still } from './book';
import { CAST, dress } from './cast';
import { Cel, CELL_W, FOOT_X, FOOT_Y } from './cel';
import { flat, pixels, type Shade } from './palette';

/** `lit0` and `lit1`: the two beats of Overclock. `gone1`–`gone3`: coming apart into blocks. A colour: only that
 * colour; with a ~ behind it, already half gone. */
export type Tint = 'plain' | 'lit0' | 'lit1' | 'gone1' | 'gone2' | 'gone3' | Shade | `${Shade}~`;

export interface Sprite {
  name: string;
  id: FighterId;
  /** In his second colours. */
  twin: boolean;
  px: Uint8Array;
  /** Where the kept piece lies, from the middle of his feet. */
  x: number;
  y: number;
  w: number;
  h: number;
}

const cel = typeof window === 'undefined' ? null : new Cel();
const store = new Map<string, Sprite>();
const canvases = new Map<string, Pic>();
/** About 30 kB each. */
const MOST = 420;
const palettes = new Map<string, Uint32Array>();

export function make(id: FighterId, s: Still, face: 1 | -1, twin = false): Sprite {
  const name = `${id}${face}${s.key}${twin ? '*' : ''}`;
  const known = store.get(name);
  if (known) return known;
  if (twin) {
    // The same drawing; only the paint differs.
    const other = { ...make(id, s, face), name, twin };
    store.set(name, other);
    return other;
  }
  const c = cel ?? new Cel();
  c.clear();
  CAST[id].draw(c, s.pose, face, s.tick);
  const { x, y, w, h } = c.finish();
  const px = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) px.set(c.px.subarray((y + j) * CELL_W + x, (y + j) * CELL_W + x + w), j * w);
  const out = { name, id, twin, px, x: x - FOOT_X, y: y - FOOT_Y, w, h };
  store.set(name, out);
  return out;
}

function paletteOf({ id, twin }: Sprite, tint: Tint): Uint32Array {
  const own = tint.startsWith('lit');
  const plain = tint === 'plain' || tint.startsWith('gone');
  const name = own || plain ? `${id}${twin}${own ? tint : ''}` : tint;
  const known = palettes.get(name);
  if (known) return known;
  const p = own ? pixels(dress(id, twin, CAST[id].lit[tint === 'lit0' ? 0 : 1])) : plain ? pixels(dress(id, twin)) : flat(tint.replace('~', '') as Shade);
  palettes.set(name, p);
  return p;
}

/** The canvas of a drawing in one tint. */
export function pic(s: Sprite, tint: Tint = 'plain'): Pic {
  const name = s.name + tint;
  const known = canvases.get(name);
  if (known) {
    // Used again: to the back of the queue of those that may go.
    canvases.delete(name);
    canvases.set(name, known);
    return known;
  }
  const c = document.createElement('canvas');
  c.width = s.w;
  c.height = s.h;
  const g = pen(c);
  if (g) {
    const data = g.createImageData(s.w, s.h);
    const out = new Uint32Array(data.data.buffer);
    const p = paletteOf(s, tint);
    for (let i = 0; i < out.length; i++) out[i] = p[s.px[i]];
    if (tint.startsWith('gone')) crumble(out, s, Number(tint[4]));
    if (tint.endsWith('~')) crumble(out, s, 2);
    g.putImageData(data, 0, 0);
  }
  canvases.set(name, c);
  if (canvases.size > MOST) {
    const [old, pic] = canvases.entries().next().value as [string, Pic];
    canvases.delete(old);
    pic.width = 0;
  }
  return c;
}

/** Leaves only some of the 5 x 5 blocks. */
function crumble(out: Uint32Array, s: Sprite, step: number) {
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const [bx, by] = [Math.floor((x + s.x) / 5), Math.floor((y + s.y) / 5)];
    const n = Math.sin(bx * 12.9 + by * 78.2) * 43758.5;
    if (n - Math.floor(n) < step * 0.27) out[y * s.w + x] = 0;
  }
}

/** The drawing for a fighter as he is now. `intro`: steps into the entrance, or -1. */
export const spriteOf = (f: Fighter, intro: number, twin: boolean): Sprite => make(f.id, still(CAST[f.id].book, f, intro), f.face, twin);

export const put = (g: CanvasRenderingContext2D, s: Sprite, x: number, y: number, tint: Tint = 'plain') => g.drawImage(pic(s, tint), x + s.x, y + s.y);

// ------------------------------------------------------------------ making them ahead of time

const lists = new Map<string, Still[]>();
const listOf = (id: FighterId) => {
  let l = lists.get(id);
  if (!l) {
    const blank = newMatch({ fighters: [id, id], seed: 1 }).fighters[0];
    l = rehearse(CAST[id].book, id, blank);
    lists.set(id, l);
  }
  return l;
};
const busy = new Map<string, Promise<void>>();

/** Gives the page a turn. A message is quicker than a timer, which browsers hold back. */
export const breathe = () => new Promise<void>((done) => {
  if (typeof MessageChannel === 'undefined') return void setTimeout(done, 0);
  const m = new MessageChannel();
  m.port1.onmessage = () => {
    m.port1.close();
    done();
  };
  m.port2.postMessage(0);
});

/** All drawings of one fighter for one side, a few milliseconds at a time. Asking twice costs nothing. */
export function ready(id: FighterId, face: 1 | -1): Promise<void> {
  const name = `${id}${face}`;
  const known = busy.get(name);
  if (known) return known;
  const job = (async () => {
    await breathe();
    const list = listOf(id);
    let i = 0;
    while (i < list.length) {
      await breathe();
      const until = performance.now() + 4;
      while (i < list.length && performance.now() < until) make(id, list[i++], face);
    }
  })();
  busy.set(name, job);
  return job;
}
export const kept = () => ({ drawings: store.size, bytes: Array.from(store.values()).reduce((n, s) => n + s.px.length, 0), canvases: canvases.size });
