// What Firewall is laid from: courses of bricks, blocks of fire, and the fire that looks out of the helmet.

import type { Cel, Pt } from './cel';
import type { Shade } from './palette';
import type { Look } from './pose';

/** One cross-section of the coat: its back edge, its front edge. */
export type Course = readonly [Pt, Pt];
type Place = (x: number, y: number) => Pt;

export const mid = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const far = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Lays bricks over the part being painted: rows `high` apart, `n` to a row, every second row half a brick aside. */
export function bricks(c: Cel, s: readonly Course[], high: number, n: number, joint: Shade, odd: Shade): void {
  const long = [0];
  for (let i = 1; i < s.length; i++) long.push(long[i - 1] + far(mid(...s[i - 1], 0.5), mid(...s[i], 0.5)));
  const at = (d: number): Course => {
    let i = 1;
    while (i < s.length - 1 && long[i] < d) i++;
    const u = Math.max(0, Math.min(1.2, (d - long[i - 1]) / (long[i] - long[i - 1] || 1)));
    return [mid(s[i - 1][0], s[i][0], u), mid(s[i - 1][1], s[i][1], u)];
  };
  const rows = Math.ceil(long[s.length - 1] / high) + 1;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [at(r * high), at((r + 1) * high)];
    for (let k = 0; k <= n; k++) {
      const u = (k + (r % 2) * 0.5) / n;
      // Here and there one was fired a little longer.
      if ((r * 3 + k * 5) % 7 === 1 && u > 0.12 && u < 0.62) c.poly([mid(...a, u), mid(...a, u + 1 / n), mid(...b, u + 1 / n), mid(...b, u)], odd, true);
    }
    for (let k = 0; k <= n; k++) {
      const u = (k + (r % 2) * 0.5) / n;
      if (u < 0.98) c.line(mid(...a, u), mid(...b, u), joint);
    }
    c.line(a[0], a[1], joint);
  }
}

/** Fire made of squares, in a frame from (x0, y0) to (x1, y1): columns that stand higher and lower. */
export function blocks(c: Cel, q: Place, [x0, y0, x1, y1]: readonly [number, number, number, number], tick: number, near = true): void {
  const w = (x1 - x0) / 4;
  const box = (x: number, a: number, b: number, col: Shade) => c.poly([q(x, b), q(x + w, b), q(x + w, a), q(x, a)], col, true);
  for (let i = 0; i < 4; i++) {
    const h = (y1 - y0) * (0.62 + 0.36 * Math.sin((tick * 0.8 + i * 2.1) * 1.3));
    box(x0 + i * w, y0, y0 + h, near ? 'hot' : 'firewallEmber');
    box(x0 + i * w, y0, y0 + h * 0.6, near ? 'yellow' : 'hot');
    if (near) box(x0 + i * w, y0, y0 + h * 0.24, 'white');
  }
}

/** The slit and what looks out of it. Open: the visor is up, and the whole front is fire. */
export function fireFace(c: Cel, h: Place, look: Look, tick: number, open: boolean): void {
  const quad = (x0: number, y0: number, x1: number, y1: number, col: Shade, clip = true) => c.poly([h(x0, y1), h(x1, y1), h(x1, y0), h(x0, y0)], col, clip);
  const out = look === 'out';
  if (open) {
    // The visor, thrown up over the brow.
    c.poly([h(-3, 9), h(1, 18), h(14, 17), h(17.4, 11), h(13, 8)], 'firewallIron');
    c.shade({ mid: 'firewallIron', light: 'firewallIronLight', dark: 'firewallIronDark', line: 'base' }, 2);
    for (const x of [4, 8, 12]) c.line(h(x, 15), h(x, 11), 'base');
    c.stamp('base');
    c.poly([h(-3, 8), h(12.4, 8), h(14, 2), h(13.4, -6), h(10.6, -10.4), h(0, -10.4), h(-4, -5)], out ? 'base' : 'hotDark');
    if (!out) blocks(c, h, [-3, -10, 13.6, 7.4], tick);
  } else {
    // The frame round the slit, then the slit.
    quad(-3.4, -1.4, 15, 6.6, 'firewallIronLight', false);
    c.shade({ mid: 'firewallIronLight', dark: 'firewallIron', line: 'firewallIronDark' }, 1);
    const tall = look === 'shout' ? 1.2 : look === 'grit' ? -0.9 : 0;
    quad(-2.2, -0.2 - Math.max(0, tall), 14.6, 5.4 + tall, 'base');
    if (!out) quad(-1.4, 0 - Math.max(0, tall), 13.8, look === 'down' ? 1.4 : 2.2, look === 'hurt' ? 'hotDark' : look === 'grit' || look === 'shout' ? 'hot' : 'firewallEmber');
  }
  eyes(c, h, look, open);
  c.stamp(open ? 'base' : 'firewallIronDark');
  if (open) return;
  // Breathing holes under the slit; they glow when it shouts.
  const breath: Shade = look === 'shout' ? 'yellow' : look === 'grit' ? 'hot' : 'base';
  const long = look === 'shout' ? 9.6 : 7.4;
  for (const x of [1, 4.4, 7.8, 11]) quad(x, -long, x + 1.7, -3.4, breath, false);
  c.stamp();
}

function eyes(c: Cel, h: Place, look: Look, open: boolean): void {
  // Two lights: the near one, and the far one, narrower.
  const y = open ? 1.6 : 2.6;
  const col: Shade = open ? 'base' : 'yellow';
  for (const [x, w] of [[3.4, 1], [10.4, 0.76]] as const) {
    if (look === 'out') {
      c.line(h(x - 2, y + 2), h(x + 2, y - 2), 'firewallEmber', true, 1);
      c.line(h(x - 2, y - 2), h(x + 2, y + 2), 'firewallEmber', true, 1);
    } else if (look === 'hurt') {
      const s = x < 6 ? 1 : -1;
      c.line(h(x - 2.4 * s, y + 2), h(x + 1.8 * s, y), col, true, open ? 2 : 1);
      c.line(h(x - 2.4 * s, y - 2), h(x + 1.8 * s, y), col, true, open ? 2 : 1);
    } else if (look === 'smile') {
      c.line(h(x - 2.6 * w, y - 1.4), h(x, y + 1.6), col, true, 2);
      c.line(h(x, y + 1.6), h(x + 2.6 * w, y - 1.4), col, true, 2);
    } else {
      const [t, slant] = look === 'shout' ? [3.2, 1.4] : look === 'grit' ? [1.6, 1.4] : look === 'focus' ? [2, 1.4] : look === 'down' ? [0.8, -0.6] : [2, 0];
      const drop = look === 'down' ? 1.6 : 0;
      c.poly([h(x - 2.6 * w, y + t + slant * 0.5 - drop), h(x + 2.4 * w, y + t - slant - drop), h(x + 2.4 * w, y - t * 0.7 - drop), h(x - 2.6 * w, y - t * 0.7 - drop)], col, true);
      if (!open) c.dot(h(x, y - drop), 'white', true, 2, 1);
    }
  }
  if (open && look !== 'out') {
    // The mouth of the fire: a jagged gap.
    if (look === 'shout' || look === 'grit') c.poly([h(2, -4.6), h(5, -5.6), h(8, -4.6), h(11.6, -5.6), h(11, -9), h(3, -9)], 'base', true);
    else c.line(h(4, -6), h(10, -6), 'base', true, 1);
  }
}
