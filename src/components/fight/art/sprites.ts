// The drawings of the fighters, made once and kept. What is kept is small (one byte per pixel); the
// canvases that go on the screen are made from it when they are first needed, and the oldest are dropped.

import { newMatch, type Fighter, type FighterId } from '@/lib/games/fight';
import { pen, type Pic } from '../../threadline/kit';
import { rehearse, still, type Still } from './book';
import { CAST, changed, dress } from './cast';
import { Cel, CELL_W, FOOT_X, FOOT_Y } from './cel';
import { flat, pixels, type Shade } from './palette';

/** `lit0` and `lit1`: the two beats of Overclock. `gone1`–`gone3`: coming apart into blocks. A colour: only that
 * colour; with a ~ behind it, already half gone. */
export type Tint = 'plain' | 'lit0' | 'lit1' | 'gone1' | 'gone2' | 'gone3' | Shade | `${Shade}~`;

export interface Sprite {
  name: string;
  id: FighterId;
  /** In his second colours; and after the Overclock. */
  twin: boolean;
  form: boolean;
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
/** About 25 kB each: 16 MB at most. */
const MOST = 640;
const palettes = new Map<string, Uint32Array>();

export function make(id: FighterId, s: Still, face: 1 | -1, twin = false, form = false): Sprite {
  const name = `${id}${form ? '+' : ''}${face}${s.key}${twin ? '*' : ''}`;
  const known = store.get(name);
  if (known) return known;
  if (twin) {
    // The same drawing; only the paint differs.
    const other = { ...make(id, s, face, false, form), name, twin };
    store.set(name, other);
    return other;
  }
  const c = cel ?? new Cel();
  c.clear();
  CAST[id].draw(c, s.pose, face, s.tick, form);
  const { x, y, w, h } = c.finish();
  const px = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) px.set(c.px.subarray((y + j) * CELL_W + x, (y + j) * CELL_W + x + w), j * w);
  const out = { name, id, twin, form, px, x: x - FOOT_X, y: y - FOOT_Y, w, h };
  store.set(name, out);
  return out;
}

function paletteOf({ id, twin }: Sprite, tint: Tint): Uint32Array {
  const own = tint.startsWith('lit');
  const plain = tint === 'plain' || tint.startsWith('gone');
  const name = own || plain ? `${id}${twin}${own ? tint : ''}` : tint;
  const known = palettes.get(name);
  if (known) return known;
  const p = own ? pixels(dress(id, twin, CAST[id].fx.lit[tint === 'lit0' ? 0 : 1])) : plain ? pixels(dress(id, twin)) : flat(tint.replace('~', '') as Shade);
  palettes.set(name, p);
  return p;
}

/** The canvas of a drawing in one tint. */
export function pic(s: Sprite, tint: Tint = 'plain'): Pic {
  const name = `${s.name}|${tint}`;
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
export const spriteOf = (f: Fighter, intro: number, twin: boolean): Sprite => make(f.id, still(CAST[f.id].book, f, intro, changed(f)), f.face, twin, changed(f));

export const put = (g: CanvasRenderingContext2D, s: Sprite, x: number, y: number, tint: Tint = 'plain') => g.drawImage(pic(s, tint), x + s.x, y + s.y);

// ------------------------------------------------------------------ making them ahead of time

const lists = new Map<string, Still[] & { first?: number }>();
const listOf = (id: FighterId, form: boolean) => {
  let l = lists.get(id + form);
  if (!l) {
    const blank = newMatch({ fighters: [id, id], seed: 1 }).fighters[0];
    l = rehearse(CAST[id].book, id, blank, form);
    lists.set(id + form, l);
  }
  return l;
};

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
/** Waits for the next picture. Hidden pages get none, so a timer is behind it. */
export const nextFrame = () => new Promise<void>((done) => {
  const late = setTimeout(done, 200);
  requestAnimationFrame(() => {
    clearTimeout(late);
    done();
  });
});

const done = new Set<string>();
/** Milliseconds of painting at a time: while a fight waits for it, and per picture while one is on. */
export const LOADING = 8;
export const PLAYING = 2;

/** The drawings of one fighter for one side, a few milliseconds at a time. `part`: what the opening seconds need, or
 * everything. `waits`: a fight waits for it; otherwise it is a small piece with every picture. `goes`: false as soon as
 * nobody needs them any more. Asking twice costs nothing. */
export async function ready(id: FighterId, face: 1 | -1, form: boolean, part: 'first' | 'all', waits: boolean, goes: () => boolean = () => true): Promise<void> {
  const name = `${id}${face}${form}`;
  if (done.has(name + part) || done.has(`${name}all`)) return;
  const list = listOf(id, form);
  const end = part === 'first' ? list.first ?? list.length : list.length;
  for (let i = 0; i < end; ) {
    await (waits ? breathe() : nextFrame());
    if (!goes()) return;
    const until = performance.now() + (waits ? LOADING : PLAYING);
    // What is already there costs nothing; at least one new one every time.
    while (i < end && performance.now() < until) make(id, list[i++], face, false, form);
  }
  done.add(name + part);
}

/** Who fought last, the latest at the end. */
let guests: FighterId[] = [];
const ROOM = 4;
/** Makes room: only the drawings of the last few fighters are kept. */
export function keep(ids: readonly FighterId[]): void {
  guests = [...guests.filter((g) => !ids.includes(g)), ...ids].slice(-Math.max(ROOM, ids.length));
  const gone = (id: FighterId) => !guests.includes(id);
  store.forEach((s, name) => {
    if (gone(s.id)) store.delete(name);
  });
  canvases.forEach((p, name) => {
    if (store.has(name.slice(0, name.indexOf('|')))) return;
    canvases.delete(name);
    p.width = 0;
  });
  for (const name of Array.from(done)) if (guests.every((g) => !name.startsWith(g))) done.delete(name);
}
/** For checks: how many drawings there are, their bytes, and those of the canvases made from them. */
export const kept = () => ({
  drawings: store.size, bytes: Array.from(store.values()).reduce((n, s) => n + s.px.length, 0),
  canvases: canvases.size, canvasBytes: Array.from(canvases.values()).reduce((n, p) => n + p.width * p.height * 4, 0),
});
