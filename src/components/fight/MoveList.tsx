'use client';

import React from 'react';
import { ROSTER, RULES, type FighterId, type MoveId, type PaidMove } from '@/lib/games/fight';
import { Combo, type Hand } from './Caps';
import { Icon } from './icons';
import { Faces } from './Pickers';
import { moveName, type Text } from './text';

/** All 26 moves and their buttons (see LETTERS in Caps.tsx), in the order they are learned. */
const GROUPS: Array<{ of: keyof Text['groups']; moves: Array<[MoveId, string, string?]> }> = [
  {
    of: 'ground',
    moves: [
      ['light1', 'L'], ['light2', 'L L'], ['light3', 'L L L'], ['light4', 'L L L L'], ['mixA', 'L L H'], ['mixB', 'L L L H'], ['launch', 'L H', 'D+H'], ['sweep', 'D+L'],
      ['heavy', 'H'], ['heavy2', 'H H'], ['heavy3', 'H H H'], ['mixC', 'H L'], ['mixD', 'H H L'], ['smash', 'H*'], ['lunge', '> L'], ['ram', '> H'],
    ],
  },
  { of: 'charge', moves: [['shot', 'S'], ['special', 'D+S'], ['beam', 'S*'], ['super', 'X'], ['final', 'X']] },
  { of: 'air', moves: [['airLight', 'L'], ['airLight2', 'L L'], ['airLight3', 'L L L'], ['airMix', 'L L H'], ['airHeavy', 'H']] },
];

const paid = (m: MoveId): m is PaidMove => m in RULES.COST;

/** Everything a fighter can do: the buttons, the name, and a line where the use isn't plain. */
export const MoveList: React.FC<{ who: FighterId; onWho: (id: FighterId) => void; hand: Hand; px: string; ar: boolean }> = ({ who, onWho, hand, px, ar }) => {
  const { ui, touch } = hand;
  const form = ui.forms[who];
  const head = `${px} ${ar ? 'text-[13px] font-bold' : 'text-[11px]'} text-lavender`;
  const mark = (label: string) => (
    <span title={label} className="inline-flex items-center justify-center w-4 h-4 bg-[#ffe55c] text-[#0b0b10] border border-[#0b0b10] shrink-0">
      <Icon of="super" />
      <span className="sr-only">{label}</span>
    </span>
  );
  const row = ([id, keys, or]: [MoveId, string, string?]) => {
    const note = ui.own[who][id] ?? ui.notes[id];
    const cost = id === 'super' ? ui.fullMeter : id === 'final' ? ui.onlyInForm : paid(id) ? ui.costs(RULES.COST[id][0]) : '';
    return (
      <li key={id} data-move={id} className="grid grid-cols-[144px_minmax(0,1fr)] gap-x-3 items-start py-1.5 border-t border-slate/40 first:border-t-0">
        <span className="flex flex-wrap items-center gap-1 min-h-6">
          <Combo of={keys} hand={hand} />
          {or && <span className="text-[12px]">{ui.keyMouse.or}</span>}
          {or && <Combo of={or} hand={hand} />}
        </span>
        <span className="text-[13px] leading-5 min-w-0">
          <span className="flex flex-wrap items-center gap-x-2">
            <b className="text-text font-semibold">{moveName(ui, who, id)}</b>
            {(id === 'final' || ROSTER[who].form.moves[id]) && mark(id === 'final' ? ui.onlyInForm : ui.inForm(form))}
            {cost && <span className="text-[12px] text-lavender">{cost}</span>}
          </span>
          {note && <span className="block text-[12px] leading-4">{note}</span>}
        </span>
      </li>
    );
  };
  const group = ({ of, moves }: (typeof GROUPS)[number]) => (
    <section key={of} aria-label={ui.groups[of]}>
      <h4 className={`${head} pb-1`}>{ui.groups[of]}</h4>
      <ul>{moves.map(row)}</ul>
    </section>
  );
  return (
    <div data-moves={who} className="space-y-3">
      <div className="max-w-[520px]"><Faces label={ui.whose} value={who} onPick={onWho} ui={ui} touch={touch} tone="yellow" cols={8} name="moves" /></div>
      <header className="space-y-1">
        <h3 className={`${px} ${ar ? 'text-[16px] font-bold' : 'text-[14px]'} text-text`}>{ui.names[who]}</h3>
        <p className="text-[13px] leading-5">{ui.about[who]}</p>
        <p className="flex items-center gap-2 text-[12px] text-lavender">{mark('')} {ui.inForm(form)}</p>
      </header>
      <div className="grid gap-x-6 gap-y-4 md:grid-cols-2 items-start">
        {group(GROUPS[0])}
        <div className="space-y-4">{GROUPS.slice(1).map(group)}</div>
      </div>
    </div>
  );
};
