// The colours everything else is mixed from: the 11 tokens of the OS and the mascot's own.

import { PART_RGB } from '@/components/mascot/skins';

export const TOKENS = {
  base: '0b0b10', panel: '171722', panel2: '1f1f2e', spidey: '212cf4', text: 'ffffff', textDim: 'e1e2e7',
  lavender: 'c3c6ed', green: '72ffb4', red: 'ff3a66', yellow: 'ffe55c', slate: 'b0b3bc',
} as const;

/** Short names, for the lists of mixed shades. */
export const T = TOKENS;
export const P = PART_RGB;

/** `t` of b in a, both without the hash. */
export function mix(a: string, b: string, t: number): string {
  let out = '';
  for (let i = 0; i < 6; i += 2) {
    const [x, y] = [parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16)];
    out += Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  }
  return out;
}
