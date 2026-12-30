'use client';

import React from 'react';
import type { FighterId, Skill } from '@/lib/games/fight';
import { Faces, Ladder, Places, Switch } from './Pickers';
import { placesOf, RUNGS, SKILLS, type Mode } from './save';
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
  /** Not much height: only faces, buttons and names. Everything fits without scrolling. */
  short: boolean;
  onFight: () => void;
  /** The keys, when there is no bar under the picture that shows them. */
  hints?: React.ReactNode;
}

/** Choose who fights whom, and where. One press on Fight, without choosing anything, is always enough. */
export const Menu: React.FC<MenuProps> = ({ fight, ui, px, ar, tall, touch, short, onFight, hints }) => {
  const { save, change, bout } = fight;
  const versus = save.mode === 'versus';
  const friendly = versus && save.friend && !touch;
  const foe = bout.ids[1];
  const at = save.rung[save.me];
  const place = versus ? (save.place === 'random' ? ui.random : ui.stages[save.place]) : ui.stages[placesOf(save.me)[at]];
  const words = `${px} ${ar ? 'text-[13px] font-bold' : 'text-[11px]'}`;
  const dir = ar ? 'rtl' : 'ltr';

  // ------------------------------------------------------------------ the pieces, the same in every layout
  const who = (side: 0 | 1, bare = false) => (
    <p className="leading-5 min-w-0 truncate">
      <span className={bare ? 'sr-only' : 'text-[12px] text-lavender'}>{friendly ? ui.player(side + 1) : side ? ui.opponent : ui.you}: </span>
      <span className={`${words} text-text`}>{ui.names[side ? foe : save.me]}</span>
    </p>
  );
  const form = (id: FighterId) => <p className="text-[12px] leading-4 text-lavender">{ui.formOf(ui.forms[id])}</p>;
  const about = (id: FighterId, lines: string) => <p className={`text-[12px] leading-4 text-textDim ${lines}`}>{ui.about[id]}</p>;
  const pick = (side: 0 | 1) => (
    <Faces label={friendly ? ui.player(side + 1) : side ? ui.opponent : ui.you} value={side ? save.foe : save.me} onPick={(id) => change(side ? { foe: id } : { me: id })} ui={ui} touch={touch} tone={side ? 'red' : 'yellow'} cols={4} mirror={side === 1} cleared={side ? undefined : save.cleared} />
  );
  const step = <span className={`${words} text-text whitespace-nowrap`}>{ui.ladderStep(at + 1, RUNGS)}</span>;
  const rungs = (places: boolean) => <Ladder {...{ ui, px, ar, places }} me={save.me} at={at} short={touch && short} />;
  const where = (
    <p className={`text-[12px] leading-4 ${versus ? 'truncate' : 'line-clamp-2'}`}>
      <span className="text-lavender">{ui.stage}: </span>
      <span className="text-text">{place}</span>
      {!versus && at === RUNGS - 1 && <span className="text-textDim">. {ui.rival(foe)}: {ui.rivalNote(foe)}</span>}
    </p>
  );
  const places = <Places value={save.place} onPick={(p) => change({ place: p })} ui={ui} touch={touch} />;
  const modes = <Switch<Mode> label={ui.mode} value={save.mode} options={[['ladder', ui.ladder], ['versus', ui.versus]]} onPick={(mode) => change({ mode })} px={px} touch={touch} />;
  const skills = friendly ? null : <Switch<Skill> label={ui.skill} value={save.skill} options={SKILLS.map((s) => [s, ui[s]])} onPick={(skill) => change({ skill })} px={px} touch={touch} />;
  const rival = !touch && versus && <Switch<'cpu' | 'friend'> label={ui.opponent} value={save.friend ? 'friend' : 'cpu'} options={[['cpu', ui.cpu], ['friend', ui.friend]]} onPick={(v) => change({ friend: v === 'friend' })} px={px} touch={touch} uneven />;
  const go = (
    <button type="button" data-main="" onClick={onFight} className={`win9x-button-spidey w-full ${px} ${ar ? 'font-bold text-[20px]' : 'text-[18px]'} ${tall && !short ? 'min-h-14' : 'min-h-12'} hover:brightness-125`}>
      {ui.fight}
    </button>
  );

  // ------------------------------------------------------------------ under the picture: a phone held upright
  if (tall)
    return (
      <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${short ? 'pt-0.5 gap-1' : 'px-1 pt-1.5 gap-2'} flex flex-col bg-panel text-textDim`}>
        <div className="grid grid-cols-2 gap-x-2">
          <section className="min-w-0">
            {!short && <div className="px-1">{who(0)}</div>}
            {pick(0)}
            {versus && !short && <div className="px-1 pt-0.5">{form(save.me)}</div>}
          </section>
          {versus ? (
            <section data-side="1" className="min-w-0">
              {!short && <div className="px-1">{who(1)}</div>}
              {pick(1)}
              {!short && <div className="px-1 pt-0.5">{form(foe)}</div>}
            </section>
          ) : (
            <section className="min-w-0 space-y-0.5 overflow-hidden pe-1">
              {short && who(0, true)}
              {!short && form(save.me)}
              {about(save.me, short ? 'line-clamp-4' : 'line-clamp-5')}
            </section>
          )}
        </div>
        <div className="flex gap-2 px-1">
          <div className="flex-[2]">{modes}</div>
          {skills && <div className="flex-[3]">{skills}</div>}
        </div>
        {rival && <div className="px-1">{rival}</div>}
        {versus ? (
          <section className="space-y-0.5 px-1">
            {!short && where}
            {places}
          </section>
        ) : (
          <section data-side="1" className="space-y-1.5 px-1">
            {short ? (
              <div className="flex items-center gap-3">
                <div className="w-[236px] shrink-0 pt-1">{rungs(false)}</div>
                <div className="min-w-0 text-end">
                  {step}
                  {who(1, true)}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-2">
                  {who(1)}
                  {step}
                </div>
                {rungs(true)}
                {where}
              </>
            )}
          </section>
        )}
        {hints && <div className="text-[12px] px-1">{hints}</div>}
        <div className={`mt-auto sticky bottom-0 bg-panel px-1 ${short ? 'pb-1' : 'pt-1 pb-2'}`}>{go}</div>
      </div>
    );

  // ------------------------------------------------------------------ over the picture: a window, or a phone on its side
  const slim = touch || short;
  return (
    // Player 1 stands on the left in every language, so his side of the menu does too.
    <div dir="ltr" className="win9x-box-raised bg-panel text-textDim w-full max-w-[1100px] mx-auto">
      <div className={`grid gap-x-4 ${slim ? 'grid-cols-[minmax(176px,1fr)_minmax(140px,220px)_minmax(220px,1fr)] px-2 py-2' : 'grid-cols-[minmax(228px,1fr)_minmax(150px,250px)_minmax(228px,1fr)] px-3 py-3'}`}>
        <section dir={dir} className="flex flex-col gap-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            {who(0)}
            {!slim && <span className="shrink-0">{form(save.me)}</span>}
          </div>
          {pick(0)}
          {slim ? <div className="truncate px-0.5">{form(save.me)}</div> : <div className="px-0.5">{about(save.me, 'min-h-8 line-clamp-2')}</div>}
        </section>
        <div dir={dir} className="flex flex-col justify-between gap-2 min-w-0">
          {modes}
          {rival}
          {skills}
          {go}
        </div>
        <section data-side="1" dir={dir} className="flex flex-col gap-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            {who(1)}
            {versus ? null : step}
          </div>
          {versus ? pick(1) : <div className="pt-1">{rungs(true)}</div>}
          {versus && <div data-places="">{places}</div>}
          {!(versus && slim) && where}
          {!versus && !slim && about(foe, 'line-clamp-1')}
        </section>
      </div>
      {hints && <div dir={dir} className="border-t border-slate px-3 py-1 flex justify-center text-[12px]">{hints}</div>}
    </div>
  );
};
