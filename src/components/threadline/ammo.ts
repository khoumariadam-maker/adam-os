// What the bosses throw, painted once in art pixels.

import type { ThrownKind } from '@/lib/games/threadline';
import { box, INK, picture, type Ctx, type Pic } from './kit';
import { inked, stamp } from './things';

/** The same picture in four quarter turns. */
const turns = (size: number, paint: (g: Ctx) => void): Pic[] => {
  const flat = picture(size, size, paint);
  return [0, 1, 2, 3].map((k) =>
    inked(size, size, (g) => {
      g.translate(size / 2, size / 2);
      g.rotate((k * Math.PI) / 2);
      g.drawImage(flat, -size / 2, -size / 2);
    })
  );
};

const plug = () =>
  turns(18, (g) => {
    box(g, 4, 5, 11, 8, '#b8e8ff');
    box(g, 4, 5, 11, 1, '#ffffff');
    box(g, 4, 11, 11, 2, '#9aa0bb');
    box(g, 6, 3, 6, 2, '#9aa0bb');
    box(g, 10, 6, 5, 5, '#c9a227');
    for (const y of [6, 8, 10]) box(g, 10, y, 5, 1, '#ffe55c');
    box(g, 1, 6, 3, 6, '#ff3a66');
    box(g, 1, 6, 3, 1, '#ff8fb1');
  });

/** A drop of molten solder: silver, with the heat still in it. */
const solder = () => {
  const drops = [
    ['....SS....', '....SS....', '...SWWS...', '...SWLS...', '..SWWLAS..', '..SWLLAS..', '.SWLLAARS.', '.SWLAARRS.', '.SLAARRRS.', '..SARRRS..', '...SSSS...'],
    ['..........', '....SS....', '....SS....', '...SWWS...', '..SWWLSS..', '.SWWLLAAS.', '.SWLLAARS.', 'SWLLAARRRS', 'SWLAARRRRS', '.SAARRRRS.', '..SSSSSS..'],
  ];
  const key = { S: '#9aa0bb', W: '#ffffff', L: '#fff6b8', A: '#ffb765', R: '#e08a2c' };
  return [0, 1, 0, 1].map((k) => inked(18, 18, (g) => stamp(g, drops[k], 4, 3, key)));
};

/** A shard of ice, point first. */
const ice = () =>
  [0, 1, 2, 1].map((k) =>
    inked(24, 18, (g) => {
      stamp(g, ['.............WWC...', '........WWWWPPPC...', '...WWWWWPPPPPPPPC..', 'WWWPPPPPPPPPCCCCCC.', '..CPPPPPPCCCCCCWWC.', '.....CCCCCCCWWWWC..', '..........CCCCCC...'], 2, 5, { W: '#ffffff', P: '#b8e8ff', C: '#8fd8ff' });
      box(g, 9 + k * 4, 7, 2, 3, '#ffffff');
    })
  );

/** A ball of lightning that rolls. */
const spark = () =>
  [0, 1, 2, 3].map((k) =>
    inked(24, 24, (g) => {
      for (let y = 0; y < 24; y++)
        for (let x = 0; x < 24; x++) {
          const [dx, dy] = [x - 11.5, y - 11.5];
          const a = Math.atan2(dy, dx) / (Math.PI * 2) + k * 0.07;
          const saw = Math.abs((((a * 7) % 1) + 1) % 1 - 0.5) * 2;
          const r = Math.hypot(dx, dy) - saw * saw * 4.4;
          if (r < 6.4) box(g, x, y, 1, 1, r < 2.6 ? '#ffffff' : r < 4 ? '#b8e8ff' : r < 5.4 ? '#8fd8ff' : '#4d58ff');
        }
    })
  );

/** A small one: an LED for an eye and a resistor for a body. */
const bug = () =>
  [0, 1, 2, 1].map((k) =>
    inked(24, 20, (g) => {
      const up = [0, 2, 5][k];
      for (const [x, tilt] of [[11, -1], [15, 1]])
        for (let i = 0; i < 6; i++) box(g, x + (tilt * i) / 2, 8 - i + (up > 3 ? i * 1.4 : up / 2), 3, 1, i % 3 ? '#b8e8ff' : '#ffffff');
      stamp(g, ['...SSSSSSSS..', '.RRSDDSDDSDD.', 'RPRSDDSDDSDDD', 'RRRSDDSDDSDDD', '.RRSDDSDDSDD.', '...SSSSSSSS..'], 4, 8, { S: '#5c6080', D: '#2d2d38', R: '#ff3a66', P: '#ffffff' });
      box(g, 5, 10, 1, 2, INK);
      for (const x of [8, 11, 14]) {
        box(g, x + (k % 2), 14, 1, 2, '#ffe55c');
        box(g, x - 1 + (k % 2), 16, 1, 1, '#c9a227');
      }
      box(g, 2, 7, 3, 1, '#9aa0bb');
      box(g, 1, 6, 1, 1, '#ffe55c');
    })
  );

/** The rim around everything that hurts, whatever is behind it. */
const rimmed = (pic: Pic): Pic => {
  const [w, h] = [pic.width + 2, pic.height + 2];
  const shape = picture(w, h, (g) => {
    for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(pic, x, y);
    g.globalCompositeOperation = 'source-in';
    box(g, 0, 0, w, h, '#ff3a66');
  });
  return picture(w, h, (g) => {
    g.drawImage(shape, 0, 0);
    g.drawImage(pic, 1, 1);
  });
};

export type Ammo = Record<ThrownKind, Pic[]>;
export const ammo = (): Ammo => ({ plug: plug().map(rimmed), solder: solder().map(rimmed), ice: ice().map(rimmed), spark: spark().map(rimmed), bug: bug().map(rimmed) });
/** The light each leaves behind it, near and far. */
export const TAILS: Record<ThrownKind, [string, string]> = { plug: ['#ff8fb1', '#a01c40'], solder: ['#ffb765', '#a3541f'], ice: ['#ffffff', '#8fd8ff'], spark: ['#b8e8ff', '#4d58ff'], bug: ['#c3c6ed', '#5c6080'] };
