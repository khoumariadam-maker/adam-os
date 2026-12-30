'use client';

import React from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { FIGHTER_IDS, STAGE_IDS, type FighterId } from '@/lib/games/fight';
import { Icon } from './icons';
import { ladderOf, PLACES, placesOf, RUNGS, type Place, type Save } from './save';
import { playUi } from './sound';
import { PlacePic, Portrait } from './Sprite';
import type { Text } from './text';

/** The frames stay dark in both themes, like the game. What is chosen: yellow on the left side, red on the right one. */
const FRAME = 'bg-[#1f1f2e] border-2 overflow-hidden';
const CHOSEN = { yellow: 'border-[#ffe55c] shadow-[0_0_0_2px_#0b0b10]', red: 'border-[#ff3a66] shadow-[0_0_0_2px_#0b0b10]' };
type Tone = keyof typeof CHOSEN;

/** A row of buttons of which one is down. */
export function Switch<T extends string>({ label, value, options, onPick, px, touch, uneven }: { label: string; value: T; options: Array<[T, string]>; onPick: (v: T) => void; px: string; touch: boolean; /** As wide as their words, not all the same. */ uneven?: boolean }) {
  return (
    <div role="group" aria-label={label} className="flex w-full">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => {
            playUi('move');
            onPick(id);
          }}
          className={`${id === value ? 'win9x-button-spidey' : 'win9x-button'} ${touch ? 'min-h-11' : 'min-h-7'} ${uneven ? 'flex-auto whitespace-nowrap' : 'flex-1'} px-1.5 ${px} text-[11px] leading-tight focus-visible:relative focus-visible:z-10`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

interface FacesProps {
  label: string;
  value: FighterId;
  onPick: (id: FighterId) => void;
  ui: Text;
  touch: boolean;
  tone: Tone;
  cols: 4 | 8;
  mirror?: boolean;
  /** Who has finished the ladder gets a star. */
  cleared?: Save['cleared'];
  /** Another name than `pick`, where it isn't the choice for the next fight. */
  name?: 'moves';
}

/** The eight fighters. The picture stays whole pixels; a narrow cell cuts it off at the sides. */
export const Faces: React.FC<FacesProps> = ({ label, value, onPick, ui, touch, tone, cols, mirror, cleared, name }) => (
  <div role="group" aria-label={label} className={`grid ${cols === 8 ? 'grid-cols-4 sm:grid-cols-8' : 'grid-cols-4'}`}>
    {FIGHTER_IDS.map((id) => {
      const on = id === value;
      const hard = cleared?.[id];
      return (
        <button
          key={id}
          type="button"
          {...(name ? {} : { 'data-pick': id })}
          aria-pressed={on}
          aria-label={hard ? ui.cleared(id, ui[hard]) : ui.names[id]}
          title={ui.names[id]}
          onClick={() => {
            playUi('pick');
            onPick(id);
          }}
          className={`group relative p-0.5 min-w-0 focus-visible:z-10 ${touch ? 'h-11' : 'h-[54px]'}`}
        >
          <span className={`flex h-full ${touch ? 'items-center' : 'items-end'} justify-center ${FRAME} ${on ? CHOSEN[tone] : 'border-slate group-hover:border-hilite'}`}>
            <Portrait id={id} mirror={mirror} className={on ? '' : 'opacity-70 group-hover:opacity-100'} />
          </span>
          {hard && <PixelIcon name="star" className="absolute -top-1 -right-1 z-10" />}
        </button>
      );
    })}
  </div>
);

/** The five fights of a fighter: who, where, how far he has come, and who the rival is. */
export const Ladder: React.FC<{ me: FighterId; at: number; ui: Text; px: string; ar: boolean; /** With the places under the faces. */ places: boolean; short: boolean }> = ({ me, at, ui, px, ar, places, short }) => {
  const where = placesOf(me);
  return (
    <ol aria-label={ui.ladder} className="grid grid-cols-5 gap-1">
      {ladderOf(me).map((id, i) => {
        const rival = i === RUNGS - 1;
        const beaten = i < at;
        return (
          <li key={id} aria-current={i === at ? 'step' : undefined} aria-label={`${ui.names[id]}, ${ui.stages[where[i]]}${rival ? `, ${ui.rival(id)}` : ''}`} title={`${ui.names[id]}, ${ui.stages[where[i]]}`} className="relative min-w-0">
            <span aria-hidden="true" className={`block ${FRAME} ${i === at ? CHOSEN.red : 'border-slate'}`}>
              <span className={`flex items-center justify-center overflow-hidden ${short ? 'h-10' : 'h-12'} ${i === at ? '' : beaten ? 'opacity-40' : 'opacity-70'}`}>
                <Portrait id={id} mirror />
              </span>
              {places && <span className={`block h-7 border-t-2 border-slate ${i === at ? '' : 'opacity-70'}`}><PlacePic id={where[i]} /></span>}
            </span>
            {beaten && <PixelIcon name="check" size={32} className="absolute inset-x-0 top-1.5 mx-auto" />}
            {rival && (
              <span aria-hidden="true" className={`absolute ${places ? 'top-[36px]' : 'bottom-0'} inset-x-0 mx-auto w-max max-w-full px-1 bg-[#ff3a66] text-[#0b0b10] border border-[#0b0b10] text-center leading-4 text-[11px] ${px} ${ar ? 'font-bold' : ''}`}>{ui.rival(id)}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
};

/** Where to fight: four small pictures, and the die. */
export const Places: React.FC<{ value: Place; onPick: (p: Place) => void; ui: Text; touch: boolean }> = ({ value, onPick, ui, touch }) => (
  <div role="group" aria-label={ui.stage} className="grid grid-cols-5">
    {PLACES.map((id) => {
      const on = id === value;
      const name = id === 'random' ? ui.random : ui.stages[id];
      const real = STAGE_IDS.find((s) => s === id);
      return (
        <button
          key={id}
          type="button"
          data-stage={id}
          aria-pressed={on}
          aria-label={name}
          title={name}
          onClick={() => {
            playUi('move');
            onPick(id);
          }}
          className={`group p-0.5 min-w-0 focus-visible:relative focus-visible:z-10 ${touch ? 'h-11' : 'h-10'}`}
        >
          <span className={`flex h-full items-center justify-center ${FRAME} ${on ? CHOSEN.yellow : 'border-slate group-hover:border-hilite'}`}>
            {real ? <PlacePic id={real} className={on ? '' : 'opacity-70 group-hover:opacity-100'} /> : <Icon of="dice" size={24} className={on ? 'text-[#ffe55c]' : 'text-[#c3c6ed]'} />}
          </span>
        </button>
      );
    })}
  </div>
);
