'use client';

import React from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { FIGHTER_IDS, type FighterId, type Skill } from '@/lib/games/fight';
import { ladderOf, SKILLS, type Mode } from './save';
import { playUi } from './sound';
import { Portrait } from './Sprite';
import type { Text } from './text';
import type { Fight } from './useFight';

interface MenuProps {
  fight: Fight;
  ui: Text;
  px: string;
  ar: boolean;
  /** Under the picture (a phone held upright) instead of over it. */
  tall: boolean;
  touch: boolean;
  /** A narrow phone: smaller faces. */
  small: boolean;
  /** Not much height: names go beside the faces upright, faces stand in two rows sideways. Everything fits without scrolling. */
  short: boolean;
  onFight: () => void;
  /** The keys, when there is no bar under the picture that shows them. */
  hints?: React.ReactNode;
}

/** A row of buttons of which one is down. */
function Switch<T extends string>({ label, value, options, onPick, px, touch, wide }: { label: string; value: T; options: Array<[T, string]>; onPick: (v: T) => void; px: string; touch: boolean; wide?: boolean }) {
  return (
    <div role="group" aria-label={label} className={`flex ${wide ? 'w-full' : ''}`}>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => {
            playUi('move');
            onPick(id);
          }}
          className={`${id === value ? 'win9x-button-spidey' : 'win9x-button'} ${touch ? 'min-h-11' : 'min-h-7'} ${wide ? 'flex-1' : ''} px-1.5 ${px} text-[11px] leading-tight focus-visible:z-10`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** Choose who fights whom. One press on Fight, without choosing anything, is always enough. */
export const Menu: React.FC<MenuProps> = ({ fight, ui, px, ar, tall, touch, small, short, onFight, hints }) => {
  const tight = small || short;
  const { save, change, bout } = fight;
  const versus = save.mode === 'versus';
  const friendly = versus && save.friend && !touch;
  const rows = !tall && short ? 'flex-wrap' : '';
  const beside = tall && short;
  const rungs = ladderOf(save.me);
  const at = save.rung[save.me];
  const face = tall && touch && !tight ? 56 : 48;
  const words = `${px} ${ar ? 'text-[13px] font-bold' : 'text-[11px]'}`;

  const pick = (side: 0 | 1) => {
    const mine = side ? save.foe : save.me;
    return (
      <div role="group" aria-label={friendly ? ui.player(side + 1) : side ? ui.opponent : ui.you} className={`flex gap-1.5 ${rows}`}>
        {FIGHTER_IDS.map((id: FighterId) => {
          const hard = save.cleared[id];
          return (
            <button
              key={id}
              type="button"
              data-pick={id}
              aria-pressed={id === mine}
              aria-label={!side && hard ? ui.cleared(ui.names[id], ui[hard]) : ui.names[id]}
              title={ui.names[id]}
              onClick={() => {
                playUi('pick');
                change(side ? { foe: id } : { me: id });
              }}
              className={`relative p-0.5 border-2 bg-[#1f1f2e] focus-visible:z-10 ${id === mine ? 'border-[#ffe55c] outline outline-2 outline-[#ffe55c]' : 'border-slate hover:border-hilite'}`}
            >
              <span className={`block ${id === mine ? '' : 'opacity-70'}`}>
                <Portrait id={id} size={face} mirror={side === 1} />
              </span>
              {!side && hard && <PixelIcon name="star" className="absolute -top-1.5 -right-1.5" />}
            </button>
          );
        })}
      </div>
    );
  };

  const who = (side: 0 | 1) => {
    const id = side ? bout.ids[1] : save.me;
    return (
      <p className="leading-tight min-w-0">
        <span className={rows ? 'sr-only' : `text-[12px] text-lavender ${beside ? 'block' : ''}`}>{friendly ? ui.player(side + 1) : side ? ui.opponent : ui.you}: </span>
        <span className={`${words} text-text`}>{ui.names[id]}</span>
      </p>
    );
  };
  const about = (side: 0 | 1) => {
    const id = side ? bout.ids[1] : save.me;
    return <p className="text-[12px] leading-4 text-textDim min-h-8 line-clamp-3">{ui.about[id]}</p>;
  };

  const ladder = (
    <ol aria-label={ui.ladder} className={`flex gap-1.5 ${rows}`}>
      {rungs.map((id, i) => (
        <li key={id} aria-current={i === at ? 'step' : undefined} aria-label={ui.names[id]} className={`relative p-0.5 border-2 bg-[#1f1f2e] ${i === at ? 'border-red' : 'border-slate'}`}>
          <span className={`block ${i === at ? '' : i < at ? 'opacity-40' : 'opacity-70'}`}>
            <Portrait id={id} size={face} mirror />
          </span>
          {i < at && <PixelIcon name="check" size={32} className="absolute inset-0 m-auto" />}
        </li>
      ))}
    </ol>
  );

  const modes = <Switch<Mode> label={ui.mode} value={save.mode} options={[['ladder', ui.ladder], ['versus', ui.versus]]} onPick={(mode) => change({ mode })} px={px} touch={touch} wide />;
  const skills = friendly ? null : <Switch<Skill> label={ui.skill} value={save.skill} options={SKILLS.map((s) => [s, ui[s]])} onPick={(skill) => change({ skill })} px={px} touch={touch} wide />;
  const rival = !touch && <Switch<'cpu' | 'friend'> label={ui.opponent} value={save.friend ? 'friend' : 'cpu'} options={[['cpu', ui.cpu], ['friend', ui.friend]]} onPick={(v) => change({ friend: v === 'friend' })} px={px} touch={touch} />;
  const go = (
    <button type="button" data-main="" onClick={onFight} className={`win9x-button-spidey w-full ${px} ${ar ? 'font-bold text-[20px]' : 'text-[18px]'} ${tall ? 'min-h-14' : 'min-h-12'} hover:brightness-125`}>
      {ui.fight}
    </button>
  );
  const step = <span className={`${words} text-text ${tall && short ? '' : 'whitespace-nowrap'}`}>{ui.ladderStep(at + 1, rungs.length)}</span>;

  if (tall)
    return (
      <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 ${beside ? 'pt-1 gap-1' : tight ? 'pt-1.5 gap-1.5' : 'pt-2 gap-2.5'} flex flex-col bg-panel text-textDim`}>
        {beside ? (
          <section className="flex items-center gap-2">
            {pick(0)}
            {who(0)}
          </section>
        ) : (
          <section className="space-y-1.5">
            {who(0)}
            {pick(0)}
            {about(0)}
          </section>
        )}
        <div className="flex gap-2">
          <div className="flex-[2]">{modes}</div>
          {skills && <div className="flex-[3]">{skills}</div>}
        </div>
        {beside ? (
          <section data-side="1" className="flex items-center gap-2">
            {versus ? pick(1) : ladder}
            {who(1)}
            {versus ? null : <span className="ms-auto text-end">{step}</span>}
          </section>
        ) : (
          <section data-side="1" className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              {who(1)}
              {versus ? null : step}
            </div>
            {versus && rival}
            {versus ? pick(1) : ladder}
          </section>
        )}
        {hints && <div className="text-[12px]">{hints}</div>}
        <div className={`mt-auto sticky bottom-0 bg-panel ${beside ? 'pt-1 pb-1.5' : 'pt-2 pb-2'}`}>{go}</div>
      </div>
    );

  return (
    // Player 1 stands on the left in every language, so his side of the menu does too.
    <div dir="ltr" className="win9x-box-raised bg-panel text-textDim w-full max-w-[1100px] mx-auto">
      <div className={`grid gap-3 px-3 py-3 ${rows ? 'grid-cols-[118px_minmax(0,1fr)_118px]' : 'grid-cols-[minmax(242px,1fr)_minmax(150px,250px)_minmax(242px,1fr)]'}`}>
        <section dir={ar ? 'rtl' : 'ltr'} className="flex flex-col gap-1.5 min-w-0">
          {who(0)}
          {pick(0)}
          {!rows && about(0)}
        </section>
        <div dir={ar ? 'rtl' : 'ltr'} className="flex flex-col justify-between gap-2 min-w-0">
          {modes}
          {rows && versus && rival}
          {skills}
          {go}
        </div>
        <section data-side="1" dir={ar ? 'rtl' : 'ltr'} className="flex flex-col gap-1.5 min-w-0">
          <div className={`flex items-baseline justify-between gap-2 ${rows}`}>
            {who(1)}
            {versus || rows ? null : step}
          </div>
          {versus ? pick(1) : ladder}
          {!rows && (versus && rival ? rival : about(1))}
        </section>
      </div>
      {hints && <div dir={ar ? 'rtl' : 'ltr'} className="border-t border-slate px-3 py-1 flex justify-center text-[12px]">{hints}</div>}
    </div>
  );
};
