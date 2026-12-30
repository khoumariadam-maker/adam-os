// Watchdog's light: steam out of every valve, and sparks where metal rubs on metal. In the form it also writes the seconds
// that are left on the display in its chest.

import type { Ctx } from '../../threadline/kit';
import { still } from './book';
import { FOOT_X, FOOT_Y } from './cel';
import type { Around } from './fx';
import { hash, steam } from './fx-watchdog-kit';
import { C, ID, type Shade } from './palette';
import { shape } from './pics';
import { WATCHDOG } from './poses-watchdog';
import { SCREEN, wildJoints } from './watchdog-form';
import { glyphs } from './glyphs';



export function steamAndSparks(g: Ctx, a: Around, front: boolean): void {
  const { x, y, t, power: p, f } = a;
  const back = -f.face;
  const wild = p >= 4 && f.y <= 0 && f.state !== 'attack';
  if (!front) {
    // Two streams that climb behind its shoulders and lean away.
    const n = 3 + p * 2;
    for (let i = 0; i < n; i++) {
      const u = ((t * (0.013 + p * 0.002) + i / n) % 1 + 1) % 1;
      const side = i % 2 ? 1 : -1;
      const from = side > 0 ? back * 24 : p > 3 ? back * 12 : -back * 17;
      steam(g, x + from + back * u * (10 + i * 2) + Math.sin(i * 2.4 + u * 5) * 4, y - 62 - u * (30 + p * 9), u);
    }
    return void sparks(g, a, 0, p + 1);
  }
  // What the feet let off runs away along the floor.
  if (f.y <= 0 && p > 1) {
    const n = p > 3 ? 4 : p * 2;
    for (let i = 0; i < n; i++) {
      const u = ((t * 0.022 + i / n) % 1 + 1) % 1;
      const side = i % 2 ? 1 : -1;
      steam(g, x + side * (26 + u * (16 + p * 8)), y + 5 - u * 5, u < 0.5 ? u * 0.5 : u);
    }
  }
  // The safety valve behind the shoulder blows off, again and again.
  if (p > 2 || wild) {
    const beat = a.calm ? 6 : t % 46;
    const side = back;
    if (beat < 15) {
      const len = Math.min(30, 8 + beat * 3.4);
      const [vx, vy] = [x + side * 22, y - 60];
      const tail = beat > 9 ? (beat - 9) * 4 : 0;
      shape(g, [[vx + side * tail, vy - 1 - tail * 0.2], [vx + side * len, vy - 9 - len * 0.3], [vx + side * (len + 3), vy - 2 - len * 0.2], [vx + side * tail, vy + 2 - tail * 0.1]], 'watchdogMist');
      shape(g, [[vx + side * tail, vy - tail * 0.2], [vx + side * len * 0.8, vy - 6 - len * 0.2], [vx + side * len * 0.8, vy - 3 - len * 0.14], [vx + side * tail, vy + 1 - tail * 0.1]], 'white');
    }
  }
  sparks(g, a, 40, p * 2);
  if (f.form || f.state === 'overclock') seconds(g, a);
}

/** Thrown up, and down again: each has its own path every time round. */
function sparks(g: Ctx, { x, y, t, glow }: Around, seed: number, n: number): void {
  const LIFE = 28;
  for (let i = 0; i < n; i++) {
    const now = t + i * 11 + seed;
    const u = now % LIFE;
    const own = Math.floor(now / LIFE) * 13 + i * 7 + seed;
    const [vx, vy] = [(hash(own) - 0.5) * 3.4, 1.2 + hash(own + 1) * 1.9];
    const at = (k: number) => [Math.round(x + (hash(own + 2) - 0.5) * 34 + vx * k), Math.round(y - 26 - hash(own + 3) * 34 - vy * k + 0.085 * k * k)] as const;
    const [sx, sy] = at(u);
    const [tx, ty] = at(Math.max(0, u - 2.4));
    g.fillStyle = C[u < 9 ? 'white' : glow[0]];
    g.fillRect(sx, sy, 2, 2);
    g.fillStyle = C[u < 9 ? glow[0] : glow[2]];
    g.fillRect(tx, ty, u < 18 ? 2 : 1, u < 18 ? 2 : 1);
  }
}

type Cells = Array<readonly [number, number, number]>;
/** For each drawing: which of its display's pixels belongs to which lamp of the two digits. Worked out once. */
const known = new Map<string, Cells | null>();
function cells(a: Around): Cells | null {
  const { sprite, f, w, s } = a;
  let list = known.get(sprite.name);
  if (list !== undefined) return list;
  const gathers = w.flash && w.flash.kind !== 'overclock' && w.flash.side === f.side && f.y === 0;
  const now = still(WATCHDOG, gathers ? { ...f, state: 'charge', move: null, t: s.band?.t ?? 0 } : f, -1, true);
  // Another drawing than the one on the screen (the entrance): dark is better than wrong.
  if (!sprite.name.includes(`${f.face}${now.key}`)) return null;
  const j = wildJoints(now.pose, f.face);
  const [o, e, up] = [j.chest(0, 0), j.chest(1, 0), j.chest(0, 1)];
  const [ax, ay, bx, by] = [e[0] - o[0], e[1] - o[1], up[0] - o[0], up[1] - o[1]];
  const det = ax * by - ay * bx;
  const { digit } = SCREEN;
  list = [];
  for (let i = 0; i < sprite.px.length; i++) {
    if (sprite.px[i] !== ID.watchdogScreen) continue;
    const [px, py] = [(i % sprite.w) + sprite.x, Math.floor(i / sprite.w) + sprite.y];
    const [dx, dy] = [px + 0.5 + FOOT_X - o[0], py + 0.5 + FOOT_Y - o[1]];
    const [u, v] = [(dx * by - dy * bx) / det, (dy * ax - dx * ay) / det];
    let col = Math.floor((u - digit.u) / digit.w);
    const row = Math.floor((digit.v - v) / digit.h);
    if (col < 0 || col > 6 || row < 0 || row > 4) continue;
    if (f.face < 0) col = 6 - col;
    list.push([px, py, row * 7 + col]);
  }
  if (known.size > 700) known.clear();
  known.set(sprite.name, list);
  return list;
}

function seconds(g: Ctx, a: Around): void {
  const list = cells(a);
  if (!list?.length) return;
  const left = Math.ceil(a.f.charge * 0.2);
  const lit = new Set<number>();
  glyphs(String(Math.min(99, left)).padStart(2, '0'), (x, y) => lit.add(y * 7 + x));
  const c: Shade = left > 5 ? a.glow[0] : !a.calm && a.t % 30 < 8 ? 'white' : 'red';
  g.fillStyle = C[c];
  for (const [x, y, cell] of list) if (lit.has(cell)) g.fillRect(a.x + x, a.y + y, 1, 1);
}
