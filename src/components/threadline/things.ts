// The small things in the way: keys to bounce on, rings of wire, gifts, dust bunnies and what gets thrown.
// All painted once, in art pixels.

import type { GiftKind } from '@/lib/games/threadline';
import { box, hash, INK, line, picture, round, type Ctx, type Pic } from './kit';

type Rows = readonly string[];
/** ASCII art to pixels; anything not in the key stays clear. */
export function stamp(g: Ctx, rows: Rows, x: number, y: number, key: Record<string, string>) {
  rows.forEach((r, j) => r.split('').forEach((c, i) => key[c] && box(g, x + i, y + j, 1, 1, key[c])));
}

/** A picture with a 1px ink edge around everything painted. */
export function inked(w: number, h: number, paint: (g: Ctx) => void): Pic {
  const inner = picture(w, h, paint);
  const ink = picture(w, h, (g) => {
    g.drawImage(inner, 0, 0);
    g.globalCompositeOperation = 'source-in';
    box(g, 0, 0, w, h, INK);
  });
  return picture(w, h, (g) => {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(ink, dx, dy);
    g.drawImage(inner, 0, 0);
  });
}

const LETTERS: Rows[] = [
  ['.##.', '#..#', '####', '#..#', '#..#'],
  ['###.', '#..#', '#..#', '#..#', '###.'],
  ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  ['#...#', '#..#.', '###..', '#..#.', '#...#'],
  ['..#..', '.###.', '#.#.#', '..#..', '..#..'],
];
export const KEY_W = 36;
export const KEY_H = 18;
/** A keyboard key seen from the front, up or pressed down. */
const key = (letter: number, down: boolean): Pic =>
  picture(KEY_W + 2, KEY_H + 2, (g) => {
    const y = down ? 6 : 0;
    box(g, 1, y, KEY_W, KEY_H + 2, INK);
    box(g, 0, y + 1, KEY_W + 2, KEY_H, INK);
    box(g, 1, y + 1, KEY_W, KEY_H, '#a89d8d');
    box(g, 4, y + 1, KEY_W - 6, 11, '#fff3dc');
    box(g, 4, y + 1, KEY_W - 6, 1, '#ffffff');
    box(g, 4, y + 11, KEY_W - 6, 1, '#d5ccbd');
    box(g, 1, y + 1, 3, KEY_H, '#eee7d6');
    box(g, KEY_W - 2, y + 1, 3, KEY_H, '#8a7f70');
    box(g, 1, y + 13, KEY_W, 1, '#6f6558');
    stamp(g, LETTERS[letter], 7, y + 4, { '#': '#03020a' });
    // Two chevrons: this throws you up.
    for (const k of [0, 3]) stamp(g, ['..#..', '.#.#.', '#...#'], 22, y + 3 + k, { '#': '#4d58ff' });
  });

/** A loop of glowing wire, in two halves so he goes through it. */
const loop = (front: boolean, lit: boolean): Pic =>
  inked(24, 52, (g) => {
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      if (Math.cos(a) > 0 !== front && Math.abs(Math.cos(a)) > 0.05) continue;
      const [x, y] = [12 + Math.cos(a) * 8, 26 + Math.sin(a) * 22];
      box(g, x - 1, y - 1, 3, 3, lit ? '#ffe55c' : front ? '#8fd8ff' : '#4a7fd8');
      if (front) box(g, x, y - 1, 1, 2, '#ffffff');
    }
  });

const ICONS: Record<GiftKind, { rows: Rows; key: Record<string, string>; glow: string }> = {
  heart: { rows: ['.RR.RR.', 'RPRRRRR', 'RPRRRRR', 'RRRRRRD', '.RRRRD.', '..RRD..', '...D...'], key: { R: '#ff3a66', P: '#ffd0da', D: '#a01c40' }, glow: '#ff8fb1' },
  shield: { rows: ['CCCCCCC', 'CWWCcCc', 'CWCCcCc', 'CCCCcCc', '.CCCcc.', '..CCc..', '...c...'], key: { C: '#8fd8ff', c: '#4a7fd8', W: '#ffffff' }, glow: '#8fd8ff' },
  magnet: { rows: ['WW...WW', 'WW...WW', 'RR...RR', 'RR...RR', 'RRR.RRR', '.RRRRR.', '..RRR..'], key: { R: '#ff3a66', W: '#f1f2ff' }, glow: '#c3c6ed' },
  gloves: { rows: ['.A.A.A.', '.A.A.A.', 'AAAAAA.', 'AAAAAAA', 'AAAAAAA', '.AAAAA.', '.YYYYY.'], key: { A: '#e08a2c', Y: '#ffe55c' }, glow: '#ffb765' },
};
/** A soap bubble with something useful in it. Two pictures: the light on it wobbles. */
const gift = (kind: GiftKind, beat: number): Pic =>
  picture(24, 24, (g) => {
    const { rows, key: colours, glow } = ICONS[kind];
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5);
        if (d < 11.4 && d >= 10.2) box(g, x, y, 1, 1, INK);
        else if (d < 10.2 && d >= 8.9) box(g, x, y, 1, 1, glow);
        else if (d < 8.9) box(g, x, y, 1, 1, (x + y) % 2 && d > 7 ? glow : '#1e214a');
      }
    stamp(g, rows, 8, 9, colours);
    stamp(g, ['.WW', 'W..', 'W..'], 5 + beat, 5, { W: '#ffffff' });
  });

const DUST = ['#4a4d6e', '#7a80a8', '#a9aed0', '#dfe2f6'];
/** A ball of dust that has been in there long enough to grow ears. */
const bunny = (frame: number): Pic =>
  inked(30, 34, (g) => {
    const hop = [0, 1, 2, 1][frame];
    const cy = 21 - hop;
    const tuft = (cx: number, y: number, rx: number, ry: number, seed: number) => {
      for (let j = -Math.ceil(ry) - 2; j <= ry + 2; j++)
        for (let i = -Math.ceil(rx) - 2; i <= rx + 2; i++) {
          const a = Math.atan2(j, i);
          const r = Math.hypot(i / rx, j / ry) + 0.13 * Math.sin(a * 7 + seed + frame * 0.8);
          if (r > 1) continue;
          const light = -i * 0.05 - j * 0.09 + hash(i * 3 + j * 7 + seed) * 0.55;
          box(g, cx + i, y + j, 1, 1, DUST[light > 0.85 ? 3 : light > 0.32 ? 2 : light > -0.25 ? 1 : 0]);
        }
    };
    const perk = frame === 2 ? 1 : 0;
    tuft(9, cy - 11 - perk, 2.6, 6, 1);
    tuft(20, cy - 11 - perk, 2.6, 6, 5);
    tuft(14.5, cy, 10, 8.4 + (frame === 0 ? -0.6 : 0.4), 3);
    box(g, 9, cy - 9 - perk, 1, 5, '#ff8fb1');
    box(g, 20, cy - 9 - perk, 1, 5, '#ff8fb1');
    for (const x of [8, 17]) {
      box(g, x, cy - 3, 4, 4, '#ffffff');
      box(g, x, cy - 2, 2, 3, INK);
      line(g, x - 1, cy - 5 + (x < 12 ? 0 : 2), x + 4, cy - 5 + (x < 12 ? 2 : 0), INK);
    }
    box(g, 13, cy + 2, 3, 1, '#ff3a66');
    box(g, 13, cy + 4, 1, 2, '#ffffff');
    box(g, 15, cy + 4, 1, 2, '#ffffff');
  });

/** Anything a web has caught, wrapped up like a parcel. */
const parcel = (): Pic =>
  inked(22, 24, (g) => {
    for (let y = 0; y < 20; y++) {
      const half = Math.round(9 * Math.sin(((y + 1.5) / 22) * Math.PI) ** 0.6);
      for (let x = -half; x < half; x++) box(g, 11 + x, 2 + y, 1, 1, round(['#8f95cf', '#c3c6ed', '#e4e6ff', '#ffffff'], x + half, half * 2));
    }
    for (let k = 0; k < 5; k++) line(g, 3, 4 + k * 4, 18, 7 + k * 4 - (k % 2) * 5, '#8f95cf');
    box(g, 7, 9, 2, 2, INK);
    box(g, 13, 9, 2, 2, INK);
  });

/** A network plug in the air, in four turns. */
const connector = (turn: number): Pic => {
  const flat = picture(18, 18, (g) => {
    box(g, 4, 5, 11, 8, '#b8e8ff');
    box(g, 4, 5, 11, 1, '#ffffff');
    box(g, 4, 11, 11, 2, '#9aa0bb');
    box(g, 6, 3, 6, 2, '#9aa0bb');
    box(g, 10, 6, 5, 5, '#c9a227');
    for (const y of [6, 8, 10]) box(g, 10, y, 5, 1, '#ffe55c');
    box(g, 1, 6, 3, 6, '#ff3a66');
    box(g, 1, 6, 3, 1, '#ff8fb1');
  });
  return inked(18, 18, (g) => {
    g.translate(9, 9);
    g.rotate((turn * Math.PI) / 2);
    g.drawImage(flat, -9, -9);
  });
};

export interface Things {
  keys: Array<{ up: Pic; down: Pic }>;
  loops: Record<'back' | 'front', { off: Pic; on: Pic }>;
  gifts: Record<GiftKind, Pic[]>;
  bunnies: Pic[];
  parcel: Pic;
  plugs: Pic[];
}
export const things = (): Things => ({
  keys: LETTERS.map((_, i) => ({ up: key(i, false), down: key(i, true) })),
  loops: { back: { off: loop(false, false), on: loop(false, true) }, front: { off: loop(true, false), on: loop(true, true) } },
  gifts: { heart: [0, 1].map((b) => gift('heart', b)), shield: [0, 1].map((b) => gift('shield', b)), magnet: [0, 1].map((b) => gift('magnet', b)), gloves: [0, 1].map((b) => gift('gloves', b)) },
  bunnies: [0, 1, 2, 3].map(bunny),
  parcel: parcel(),
  plugs: [0, 1, 2, 3].map(connector),
});
