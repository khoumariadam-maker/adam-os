// Router.exe: join the pads of each net with a trace. Traces can't cross each other or run under
// the chips. Boards are generated from a seed: lay random non-crossing traces, keep only their
// ends, then shorten the layout to get the reference length the stars are measured against.

import { seeded } from './random';

export type Cell = number; // y * size + x

export interface Net {
  a: Cell;
  b: Cell;
}
export interface Board {
  id: string;
  size: number;
  nets: Net[];
  /** Cells taken by components: nothing can be routed there. */
  blocked: boolean[];
  /** Total trace length of the reference layout (steps between cells). */
  par: number;
  solution: Cell[][];
}

export const neighbours = (c: Cell, size: number): Cell[] => {
  const x = c % size;
  const y = (c - x) / size;
  const out: Cell[] = [];
  if (x > 0) out.push(c - 1);
  if (x < size - 1) out.push(c + 1);
  if (y > 0) out.push(c - size);
  if (y < size - 1) out.push(c + size);
  return out;
};

/** Shortest path from a to b through cells where `free` is true (ends always allowed). */
export function shortest(a: Cell, b: Cell, size: number, free: (c: Cell) => boolean): Cell[] | null {
  const from: Record<number, Cell> = { [a]: a };
  let edge = [a];
  while (edge.length) {
    const next: Cell[] = [];
    for (const c of edge) {
      if (c === b) {
        const path = [b];
        while (path[0] !== a) path.unshift(from[path[0]]);
        return path;
      }
      for (const n of neighbours(c, size)) {
        if (from[n] !== undefined || (n !== b && !free(n))) continue;
        from[n] = c;
        next.push(n);
      }
    }
    edge = next;
  }
  return null;
}

/** Board size and net count for a level (1-based). */
export const difficulty = (level: number) => {
  const size = Math.min(9, 5 + Math.floor((level + 1) / 4));
  return { size, nets: Math.min(8, 3 + Math.floor(level / 4)), chips: Math.min(4, Math.floor((level + 1) / 3)) };
};

function attempt(id: string, size: number, netCount: number, chips: number, rnd: () => number): Board | null {
  const cells = size * size;
  const blocked = Array.from({ length: cells }, () => false);
  for (let i = 0; i < chips; i++) {
    const w = rnd() < 0.5 ? 2 : 1;
    const h = w === 2 && rnd() < 0.6 ? 1 : 2;
    const x = 1 + Math.floor(rnd() * (size - 1 - w));
    const y = 1 + Math.floor(rnd() * (size - 1 - h));
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) blocked[(y + j) * size + x + k] = true;
  }
  const used = blocked.slice();
  const paths: Cell[][] = [];
  for (let n = 0; n < netCount; n++) {
    const open = used.map((u, c) => (u ? -1 : c)).filter((c) => c >= 0);
    if (!open.length) return null;
    const start = open[Math.floor(rnd() * open.length)];
    const path = [start];
    used[start] = true;
    const want = 3 + Math.floor(rnd() * size);
    while (path.length <= want) {
      const here = path[path.length - 1];
      // Never pass next to itself: a player would just cut the corner.
      const options = neighbours(here, size).filter((c) => !used[c] && neighbours(c, size).filter((m) => path.includes(m)).length === 1);
      if (!options.length) break;
      const c = options[Math.floor(rnd() * options.length)];
      path.push(c);
      used[c] = true;
    }
    if (path.length < 4) return null;
    paths.push(path);
  }
  // Shorten one net at a time around the others until nothing improves.
  for (let round = 0, better = true; better && round < 12; round++) {
    better = false;
    paths.forEach((p, i) => {
      const taken = new Set<Cell>();
      paths.forEach((q, j) => j !== i && q.forEach((c) => taken.add(c)));
      const s = shortest(p[0], p[p.length - 1], size, (c) => !blocked[c] && !taken.has(c));
      if (s && s.length < p.length) {
        paths[i] = s;
        better = true;
      }
    });
  }
  // Worth playing only if the nets get in each other's way: straight-line routing must collide.
  const pads = new Set<Cell>();
  paths.forEach((p) => pads.add(p[0]).add(p[p.length - 1]));
  const seen = new Set<Cell>();
  let conflicts = 0;
  for (const p of paths) {
    const s = shortest(p[0], p[p.length - 1], size, (c) => !blocked[c] && !pads.has(c));
    if (!s || s.some((c) => seen.has(c)) || s.length < p.length) conflicts++;
    s?.forEach((c) => seen.add(c));
  }
  if (conflicts < Math.min(2, netCount - 2)) return null;
  if (paths.some((p) => p.length < 3)) return null;
  return {
    id, size, blocked, solution: paths,
    nets: paths.map((p) => ({ a: p[0], b: p[p.length - 1] })),
    par: paths.reduce((s, p) => s + p.length - 1, 0),
  };
}

export function makeBoard(id: string, seed: number, level: number): Board {
  const { size, nets, chips } = difficulty(level);
  const rnd = seeded(seed);
  for (let i = 0; i < 4000; i++) {
    const b = attempt(id, size, nets, chips, rnd);
    if (b) return b;
  }
  // Unreachable in practice (scripts/games/check-games.ts builds every level); easier board if not.
  return makeBoard(id, seed + 1, Math.max(1, level - 1));
}

export const LEVELS = 24;
export const levelBoard = (n: number) => makeBoard(`level-${n}`, n * 7919 + 13, n);

/** One board a day, the same for everyone. */
export const dailyBoard = (d: Date) => {
  const key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  return makeBoard(`daily-${key}`, key, 14);
};

// ---- Playing ---------------------------------------------------------------------------------

export type Traces = Cell[][]; // one per net, from the pad where it was started

export const emptyTraces = (b: Board): Traces => b.nets.map(() => []);

export const netAtPad = (b: Board, c: Cell) => b.nets.findIndex((n) => n.a === c || n.b === c);

export const isDone = (b: Board, i: number, t: Cell[]) => {
  const n = b.nets[i];
  const last = t[t.length - 1];
  return t.length > 1 && ((t[0] === n.a && last === n.b) || (t[0] === n.b && last === n.a));
};

export const isSolved = (b: Board, t: Traces) => t.every((p, i) => isDone(b, i, p));

export const copper = (t: Traces) => t.reduce((s, p) => s + Math.max(0, p.length - 1), 0);

export const starsFor = (b: Board, length: number) => (length <= b.par ? 3 : length <= b.par * 1.15 + 1 ? 2 : 1);

/** Picks up a trace at a cell: a pad starts it again, a trace cell cuts it there. Returns the net, or -1. */
export function grab(b: Board, traces: Traces, c: Cell): { traces: Traces; net: number } {
  const pad = netAtPad(b, c);
  if (pad >= 0) return { net: pad, traces: traces.map((t, i) => (i === pad ? [c] : t)) };
  const net = traces.findIndex((t) => t.includes(c));
  if (net < 0) return { net: -1, traces };
  return { net, traces: traces.map((t, i) => (i === net ? t.slice(0, t.indexOf(c) + 1) : t)) };
}

/** Extends net `i` to a neighbouring cell. Stepping back shortens it; crossing another trace cuts that one. */
export function extend(b: Board, traces: Traces, i: number, c: Cell): Traces {
  const t = traces[i];
  const head = t[t.length - 1];
  if (head === undefined || c === head || !neighbours(head, b.size).includes(c)) return traces;
  const at = t.indexOf(c);
  if (at >= 0) return traces.map((p, j) => (j === i ? p.slice(0, at + 1) : p));
  if (isDone(b, i, t) || b.blocked[c]) return traces;
  const pad = netAtPad(b, c);
  if (pad >= 0 && pad !== i) return traces;
  return traces.map((p, j) => (j === i ? [...p, c] : p.includes(c) ? p.slice(0, p.indexOf(c)) : p));
}
