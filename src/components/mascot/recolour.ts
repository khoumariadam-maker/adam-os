// Recolours an animation strip by editing the PNG file itself: the strips are palette images, so
// changing a skin only means rewriting the few hundred bytes of the PLTE chunk (and its checksum).
// The pixels are never decoded or touched, which keeps them exact and makes a change instant.

import { asset } from '@/lib/asset';
import type { FlightAnim } from '@/components/threadline/actor';
import type { AnimName } from './anims';
import { DEFAULT_SKIN, PART_RGB, skinById, type Part, type Skin } from './skins';

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

const crc32 = (b: Uint8Array, from: number, to: number) => {
  let c = 0xffffffff;
  for (let i = from; i < to; i++) c = crcTable[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const hex = (n: number) => n.toString(16).padStart(6, '0');

const mix = (a: string, b: string, t: number) => {
  const [x, y] = [parseInt(a, 16), parseInt(b, 16)];
  return hex([16, 8, 0].reduce((n, s) => n | (Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t) << s), 0));
};

/** What each palette colour becomes under a skin. */
export function colourMap(skin: Skin): (rgb: string) => string {
  if (skin.mono) {
    const tones = skin.mono;
    // Eyes and highlights stay the lightest tone, outlines the darkest.
    return (rgb) => {
      const v = parseInt(rgb, 16);
      const luma = (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255;
      const steps = [0.13, 0.42, 0.78];
      return tones[steps.filter((s) => luma > s).length] ?? tones[tones.length - 1];
    };
  }
  const table: Record<string, string> = {};
  const set = { ...skin.colours };
  // Highlights and shades a skin doesn't name follow from its base colour.
  if (set.pants) {
    set.pantsLight ??= mix(set.pants, 'ffffff', 0.16);
    set.pantsDark ??= mix(set.pants, '000000', 0.38);
  }
  if (set.eye) set.eyeShade ??= mix(set.eye, set.mask ?? PART_RGB.mask, 0.22);
  if (set.shoe) set.shoeDark ??= mix(set.shoe, '000000', 0.32);
  (Object.keys(set) as Part[]).forEach((part) => {
    table[PART_RGB[part]] = set[part]!;
  });
  return (rgb) => table[rgb] ?? rgb;
}

/** Returns a copy of a palette PNG with its colours mapped. Throws if it isn't a palette PNG. */
export function recolourPng(src: ArrayBuffer, map: (rgb: string) => string): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(src.slice(0));
  const view = new DataView(b.buffer);
  let at = 8;
  while (at < b.length) {
    const len = view.getUint32(at);
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7]);
    if (type === 'PLTE') {
      for (let i = at + 8; i < at + 8 + len; i += 3) {
        const to = parseInt(map(hex((b[i] << 16) | (b[i + 1] << 8) | b[i + 2])), 16);
        b[i] = to >> 16;
        b[i + 1] = (to >> 8) & 255;
        b[i + 2] = to & 255;
      }
      view.setUint32(at + 8 + len, crc32(b, at + 4, at + 8 + len));
      return b;
    }
    at += 12 + len;
  }
  throw new Error('not a palette PNG');
}

/** A strip by name: one of the mascot's moves, or one only a game uses. */
type StripName = AnimName | FlightAnim;

export const stripPath = (skin: Skin, anim: StripName) => asset(`/mascot/v3/${skin.outfit ? `${skin.outfit}/` : ''}${anim}.png`);

const cache: Record<string, Promise<string>> = {};

/** URL of one animation strip in a skin; a plain file for the original look, else a recoloured blob. */
export function skinStrip(skinId: string, anim: StripName): Promise<string> {
  const skin = skinById(skinId);
  const key = `${skin.id}/${anim}`;
  cache[key] ??= (async () => {
    const url = stripPath(skin, anim);
    if (skin.id === DEFAULT_SKIN) return url;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    const png = recolourPng(await res.arrayBuffer(), colourMap(skin));
    const blob = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
    // Decode before anyone shows it, so switching never flashes an empty frame.
    const img = new Image();
    img.src = blob;
    await img.decode().catch(() => undefined);
    return blob;
  })().catch((e) => {
    delete cache[key]; // let a later try succeed (offline, for example)
    throw e;
  });
  return cache[key];
}
