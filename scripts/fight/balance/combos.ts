// The combos themselves: the CPU's own hands play a string on somebody who stands still. Which ones connect, what they do,
// and what is the hardest thing anyone can do to anyone without a super.
import { emptyPad, FIGHTER_IDS, newBrain, newMatch, ROSTER, RULES, step, think, type FighterId, type MoveId } from '../../../src/lib/games/fight';
import { STYLE } from '../../../src/lib/games/fight/cpu-style';
import { check, title } from '../engine/kit';

interface Landed { /** Share of the other one's health. */ share: number; damage: number; hits: number; moves: MoveId[]; big: boolean }
/** `route` in the letters of cpu-strings. The best combo it gave. */
export function land(id: FighterId, foe: FighterId, route: string, { form = false, corner = false, deep = false } = {}): Landed {
  const w = newMatch({ fighters: [id, foe], seed: 1, noClock: true });
  while (w.phase !== 'fight') step(w, [emptyPad(), emptyPad()]);
  const [me, him] = w.fighters;
  me.x = corner ? RULES.STAGE_W - 90 : 250;
  him.x = corner ? RULES.STAGE_W - 30 : 310;
  me.charge = 100;
  him.charge = 0;
  me.form = form;
  // A final is measured on someone who survives it.
  if (deep) him.hp = 5000;
  const b = newBrain(0, 'hard', 1);
  Object.assign(b.hands, { drop: 0, chase: 0, big: 0, escape: 0, push: 0, late: [10, 10] });
  b.vow = false;
  think(b, w);
  Object.assign(b.plan, { kind: 'string', route, i: 0, stage: 0, t: 0, goal: 1, left: 999 });
  const out: Landed = { share: 0, damage: 0, hits: 0, moves: [], big: false };
  for (let i = 0; i < 520; i++) {
    const live = b.plan.kind === 'string' && b.plan.route[0] === route[0];
    step(w, [live || me.state === 'attack' ? think(b, w) : emptyPad(), emptyPad()]);
    for (const e of w.events) {
      if (e.type === 'swing' && e.side === 0) out.moves.push(e.move);
      if (e.type === 'hit' && e.combo > 1 && (me.move === 'super' || me.move === 'final')) out.big = true;
      if (e.type === 'combo' && e.damage > out.damage) Object.assign(out, { damage: e.damage, hits: e.hits, share: e.damage / ROSTER[foe].health });
    }
    if (!live && !him.combo.hits && me.state !== 'attack') break;
  }
  return out;
}

/** How a string is written, and the moves it should be. */
const PLAIN: Array<[string, string, number]> = [
  ['llll', 'light1 light2 light3 light4', 4], ['hhh', 'heavy heavy2 heavy3', 3], ['llh', 'light1 light2 mixA', 2], ['lllh', 'light1 light2 light3 mixB', 4],
  ['hl', 'heavy mixC', 2], ['hhl', 'heavy heavy2 mixD', 3], ['lhjllh', 'light1 launch airLight airLight2 airMix', 5], ['lhjlllh', 'light1 launch airLight airLight2 airLight3 airHeavy', 6],
];
/** The best there is: every opening with every way on. */
const OPEN = ['lll', 'llll', 'llh', 'lllh', 'hl', 'hhl', 'hhh', 'lh'];
const ON = ['jlllh', 'jllhclllh', 'clllh', '.hhh', '.hhl', '.lhjlllh', 's', 'p', 'b'];
const DUMMIES: FighterId[] = ['null', 'watchdog', 'ping'];
/** What a super or a final can be hung on, as a string of its own. */
const TO: Partial<Record<MoveId, string>> = { light2: 'll', light3: 'lll', light4: 'llll', launch: 'lh', mixA: 'llh', mixB: 'lllh', heavy: 'h', heavy2: 'hh', heavy3: 'hhh', mixC: 'hl', mixD: 'hhl' };

export function combos() {
  title('Strings and combos');
  for (const id of FIGHTER_IDS) {
    const bad: string[] = [];
    for (const [route, want, least] of PLAIN) for (const foe of FIGHTER_IDS) for (const corner of [false, true]) {
      const r = land(id, foe, route, { corner });
      if (!r.moves.join(' ').startsWith(want) || r.hits < least) bad.push(`${route} on ${foe}${corner ? ' at the wall' : ''}: ${r.hits} hits`);
    }
    check(`${id}: every string connects, on everyone`, !bad.length, bad.slice(0, 4).join('; '));
  }
  for (const id of FIGHTER_IDS) {
    let best = { share: 0, told: '' };
    for (const form of [false, true]) for (const corner of [false, true]) for (const a of OPEN) for (const z of form ? [...ON, 'cllhcllh'] : ON) for (const foe of DUMMIES) {
      const r = land(id, foe, a + z, { form, corner });
      if (r.share > best.share) best = { share: r.share, told: `${r.damage.toFixed(0)} on ${foe}${form ? ' in the form' : ''}${corner ? ' at the wall' : ''}, ${r.hits} hits: ${r.moves.join(' ')}` };
    }
    check(`${id}: no combo without a super takes more than half a bar`, best.share > 0.2 && best.share <= 0.5, `${(best.share * 100).toFixed(0)} %, ${best.told}`);
  }
  for (const id of FIGHTER_IDS) {
    const bad: string[] = [];
    let most = 0;
    for (const form of [false, true]) for (const move of STYLE[id].ends[form ? 'final' : 'super']) {
      for (const foe of ['cron', 'ping', 'firewall'] as FighterId[]) {
        const r = land(id, foe, `${TO[move]}S`, { form, deep: true });
        if (!r.big) bad.push(`${form ? 'final' : 'super'} after ${move} on ${foe}`);
        if (form) most = Math.max(most, r.damage);
      }
    }
    check(`${id}: his super and final catch him after the blows the CPU uses them on`, !bad.length, bad.join(', ') || `the hardest one does ${most.toFixed(0)}`);
  }
}
