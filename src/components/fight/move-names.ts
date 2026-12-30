// Which move a hit belongs to. A blow says so itself; something that flew, burned or fell has to be traced back.

import { MOVE_IDS, ROSTER, SHOTS, type FightEvent, type FighterId, type MoveId, type ShotKind, type World } from '@/lib/games/fight';

/** The moves whose name is called as they land. The rest are punches: nobody announces a punch. */
const CALLED = new Set<MoveId>(['mixA', 'mixB', 'mixC', 'mixD', 'special', 'beam', 'super', 'final']);
/** In this order they win when two moves throw the same thing. */
const ORDER: MoveId[] = ['shot', ...MOVE_IDS.filter((m) => m !== 'shot')];

const traced = new Map<FighterId, Map<ShotKind, MoveId>>();
function shotsOf(id: FighterId): Map<ShotKind, MoveId> {
  const known = traced.get(id);
  if (known) return known;
  const map = new Map<ShotKind, MoveId>();
  for (const m of ORDER)
    for (const spec of [ROSTER[id].moves[m], ROSTER[id].form.moves[m]])
      for (const s of spec?.spawn ?? []) for (let k: ShotKind | undefined = s.shot; k && !map.has(k); k = SHOTS[k]?.then) map.set(k, m);
  traced.set(id, map);
  return map;
}

/** The move behind a hit, if its name should be called. */
export function namedMove(e: Extract<FightEvent, { type: 'hit' }>, w: World): MoveId | null {
  const f = w.fighters[e.side];
  const m = e.shot ? shotsOf(f.id).get(e.shot) : f.move;
  return m && CALLED.has(m) ? m : null;
}
