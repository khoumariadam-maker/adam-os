// How far and how fast every move is, worked out from the fighters' own data, so the CPU stays right when the
// numbers are tuned.
import { ROSTER, SHOTS } from './roster';
import { RULES, type FighterId, type MoveId, type MoveSpec } from './types';

export interface Reach {
  /** First and last step it can hurt, and its whole length. */
  first: number;
  last: number;
  total: number;
  /** Centre to centre: how close the other one has to be, standing, for it to touch him. */
  far: number;
  /** The heights it covers, from his own feet. */
  low: number;
  high: number;
}

/** How far a move carries his body forward up to step `at`. */
function carried(m: MoveSpec, at: number, start: number): number {
  let vx = start;
  let x = 0;
  for (let i = 0; i < at; i++) {
    for (const go of m.motion ?? []) if (go.at === i && go.vx !== undefined) vx = go.vx;
    x += vx;
  }
  return x;
}

function measure(id: FighterId, m: MoveSpec): Reach {
  const width = ROSTER[id].hurt.w / 2;
  const speed = m.id === 'lunge' ? ROSTER[id].dash.speed : 0;
  const out: Reach = { first: 99, last: 0, total: m.total, far: 0, low: 200, high: 0 };
  for (const h of m.hits) {
    if (h.at === 'target') continue;
    out.first = Math.min(out.first, h.from);
    out.last = Math.max(out.last, h.to);
    out.far = Math.max(out.far, h.box.x + h.box.w + width - 4 + carried(m, h.from, speed));
    out.low = Math.min(out.low, h.box.y);
    out.high = Math.max(out.high, h.box.y + h.box.h);
  }
  for (const s of m.spawn ?? []) {
    const shot = SHOTS[s.shot];
    out.first = Math.min(out.first, s.at + (shot.delay ?? 0));
    out.last = Math.max(out.last, s.at);
    out.far = Math.max(out.far, s.x + (shot.attached ? shot.w : shot.speed * shot.life));
    out.low = Math.min(out.low, s.y - shot.h / 2);
    out.high = Math.max(out.high, s.y + shot.h / 2);
  }
  // A move that jumps to the other one reaches him anywhere.
  if (m.hits.length && m.motion?.some((go) => go.warp && go.at <= m.hits[0].from)) out.far = RULES.MAX_GAP;
  if (out.first === 99) out.first = Math.round(m.total / 3);
  return out;
}

const known: Partial<Record<FighterId, Partial<Record<MoveId, Reach>>>> = {};
export function reach(id: FighterId, move: MoveId): Reach {
  const mine = (known[id] ??= {});
  return (mine[move] ??= measure(id, ROSTER[id].moves[move]));
}
