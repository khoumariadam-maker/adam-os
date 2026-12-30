// The numbers of the eight fighters on their own: is every move a sane one, before anyone plays with it?
import { FIGHTER_IDS, MOVE_IDS, ROSTER, SHOTS, specFor, type FighterId, type MoveSpec } from '../../../src/lib/games/fight';
import { check, title } from '../engine/kit';

const far = (m: MoveSpec) => Math.max(0, ...m.hits.filter((h) => h.at !== 'target').map((h) => h.box.x + h.box.w));
const lastDanger = (m: MoveSpec) => Math.max(0, ...m.hits.map((h) => h.to), ...(m.spawn ?? []).map((s) => s.at));

function wrongIn(id: FighterId, form: boolean): string[] {
  const wrong: string[] = [];
  const need = (ok: boolean, what: string) => { if (!ok) wrong.push(`${form ? 'form, ' : ''}${what}`); };
  for (const mid of MOVE_IDS) {
    const m = specFor(id, form, mid);
    if (!m) { need(false, `${mid} is missing`); continue; }
    const say = (what: string) => `${mid}: ${what}`;
    need(m.id === mid, say('wrong id'));
    need(m.hits.length + (m.spawn?.length ?? 0) > 0, say('hurts nobody'));
    for (const h of m.hits) {
      need(h.from >= 3 && h.to >= h.from && h.to < m.total, say(`hit ${h.from}-${h.to} is outside the move`));
      need(h.box.w > 0 && h.box.h > 0, say('box'));
      need(h.damage > 0 && Number.isInteger(h.damage), say(`damage ${h.damage}`));
      need(h.stun > h.blockStun && h.blockStun > 0, say('a block should cost less time than a hit'));
      if (h.at === 'target') need(!!m.follow && h.from >= m.follow.from, say('hits at the target must follow a touch'));
    }
    for (const x of m.motion ?? []) need(x.at >= 0 && x.at < m.total, say(`motion at ${x.at}`));
    for (const s of m.spawn ?? []) need(s.at < m.total && !!SHOTS[s.shot], say(`spawn at ${s.at}`));
    if (m.cancel) need(m.cancel.from < m.total && m.cancel.from >= Math.min(m.hits[0]?.from ?? 999, m.spawn?.[0].at ?? 999), say('cancel starts before the hit'));
    for (const l of m.next ?? []) need(l.from < m.total && l.from >= (m.hits[0]?.from ?? 0), say('string goes on before the hit'));
    if (m.follow) need(m.follow.whiffTotal < m.total && m.follow.whiffTotal > m.follow.from, say('follow'));
    if (mid !== 'super' && mid !== 'final') need(m.total - lastDanger(m) >= 6, say(`only ${m.total - lastDanger(m)} steps of recovery`));
  }
  return wrong;
}

export function data() {
  title('The data');
  for (const id of FIGHTER_IDS) {
    const f = ROSTER[id];
    const wrong = [...wrongIn(id, false), ...wrongIn(id, true)];
    const start = (m: 'light1' | 'heavy') => f.moves[m].hits[0].from;
    if (start('light1') < 4 || start('light1') > 6) wrong.push(`light1 starts in ${start('light1')} steps`);
    if (start('heavy') < 10 || start('heavy') > 16) wrong.push(`heavy starts in ${start('heavy')} steps`);
    if (far(f.moves.heavy) <= far(f.moves.light1)) wrong.push('heavy should reach further than light1');
    if (f.health < 850 || f.health > 1200) wrong.push(`${f.health} health`);
    check(`${id}: the data is sound`, !wrong.length, wrong.join('; ') || `${f.health} health, light1 in ${start('light1')} steps and ${far(f.moves.light1)} px, heavy in ${start('heavy')} and ${far(f.moves.heavy)}`);
  }
}
