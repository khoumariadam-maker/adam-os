'use client';

import React from 'react';
import { BOSSES, ZONE_M, type Mode, type Skill } from '@/lib/games/threadline';
import { ZONES } from './journey';
import { SKILL_ORDER, type Save } from './save';
import type { Text } from './text';

interface OptionsProps {
  ui: Text;
  lang: 'en' | 'ar';
  px: string;
  save: Save;
  reached: number;
  pick: (next: Partial<Save>) => void;
  /** Inside the start screen there is only room for the switches. */
  small?: boolean;
  /** Another button for the same row. */
  children?: React.ReactNode;
}

const Switch = <T extends string>({ label, value, options, onPick, px }: { label: string; value: T; options: Array<[T, string]>; onPick: (v: T) => void; px: string }) => (
  <div role="group" aria-label={label} className="flex">
    {options.map(([id, text]) => (
      <button key={id} type="button" aria-pressed={id === value} onClick={() => onPick(id)} className={`${id === value ? 'win9x-button-spidey' : 'win9x-button'} px-3 min-h-8 tap ${px} text-[11px]`}>
        {text}
      </button>
    ))}
  </div>
);

/** Mode, difficulty and how far you are. */
export const Options: React.FC<OptionsProps> = ({ ui, lang, px, save, reached, pick, small, children }) => {
  const story = save.mode === 'story';
  return (
    <div className={`flex flex-col gap-3 ${small ? 'items-center' : ''}`}>
      <div className={`flex flex-wrap gap-2 ${small ? 'justify-center' : ''}`}>
        <Switch<Mode> label={ui.mode} value={save.mode} options={[['story', ui.story], ['endless', ui.endless]]} onPick={(mode) => pick({ mode })} px={px} />
        {story && <Switch<Skill> label={ui.skill} value={save.skill} options={SKILL_ORDER.map((s) => [s, ui[s]])} onPick={(skill) => pick({ skill })} px={px} />}
        {small && story && save.open > 0 && <Switch<string> label={ui.level} value={String(save.at)} options={BOSSES.slice(0, save.open + 1).map((_, i) => [String(i), String(i + 1)])} onPick={(v) => pick({ at: Number(v) })} px={px} />}
        {children}
      </div>
      {!small && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
          <ol aria-label={story ? ui.level : ui.zones} className={`flex flex-wrap ${story ? 'gap-2' : 'gap-x-4 gap-y-1'}`}>
            {ZONES.map((z, i) => {
              const on = story ? i <= save.open : i <= reached;
              const won = story && save.beaten[i];
              const mark = <span aria-hidden="true" className={`w-2 h-2 shrink-0 ${won ? 'bg-yellow' : !on ? 'win9x-box-recessed' : story && i === save.at ? 'bg-white' : 'bg-spidey'}`} />;
              const note = !story ? (on ? '' : ui.from(i * ZONE_M)) : won ? `${ui.beaten}: ${ui[won]}` : on ? '' : ui.locked;
              if (!story)
                return (
                  <li key={z.en} data-reached={on} className={`flex items-center gap-1.5 ${on ? '' : 'text-textDim'}`}>
                    {mark}
                    {on ? z[lang] : note}
                  </li>
                );
              return (
                <li key={z.en} data-reached={on}>
                  <button type="button" disabled={!on} aria-pressed={i === save.at} onClick={() => pick({ at: i })} className={`${i === save.at ? 'win9x-button-spidey' : 'win9x-button'} flex items-center gap-1.5 px-2 min-h-8 tap text-[12px] disabled:text-textDim`}>
                    {mark}
                    {`${i + 1}. ${z[lang]}`}
                    {note && <span>({note})</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
};
