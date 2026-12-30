'use client';

import React from 'react';
import type { Button } from '@/lib/games/fight';
import { Cap, capLabel, Combo, type Hand } from './Caps';
import { Icon, type Shape } from './icons';
import type { ButtonName, Text, TrickId } from './text';
import { LEFT, RIGHT, SOLO, type Keys } from './useKeys';

/** The same rows for everybody: moving first, then hitting, then the big ones. */
const ROWS: Array<{ name: ButtonName; pads: Button[] }> = [
  { name: 'move', pads: ['left', 'right'] }, { name: 'jump', pads: ['up'] }, { name: 'light', pads: ['light'] }, { name: 'heavy', pads: ['heavy'] },
  { name: 'block', pads: ['block'] }, { name: 'dash', pads: ['dash'] }, { name: 'charge', pads: ['charge'] }, { name: 'shot', pads: ['shot'] }, { name: 'super', pads: ['super'] },
];
const THUMB: Array<Shape & ButtonName> = ['shot', 'super', 'dash', 'block', 'light', 'heavy'];
/** What no button says about itself, and how it is done (letters: see Caps.tsx). */
const TRICKS: Array<[TrickId, string]> = [['over', 'D*'], ['fly', 'U U'], ['perfect', 'B'], ['chase', '>'], ['escape', '>'], ['struggle', 'L/H/S']];

const Thumbs: React.FC<{ ui: Text }> = ({ ui }) => (
  <section className="space-y-2">
    <div dir="ltr" className="theme-dark win9x-box-recessed !bg-base p-3 flex items-center justify-between gap-3 text-text">
      <div className="relative w-[136px] h-[136px] shrink-0">
        <div className="absolute inset-0 m-auto w-[64px] h-[64px] rounded-full border-2 border-slate bg-panel2"><div className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-spidey border-2 border-slate" /></div>
        <span className="absolute inset-x-0 top-1 text-center text-[12px]">{ui.buttons.jump}</span>
        <span className="absolute inset-x-0 bottom-1 text-center text-[12px]">{ui.buttons.charge}</span>
        <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[18px]" aria-hidden="true">←</span>
        <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[18px]" aria-hidden="true">→</span>
      </div>
      <ul className="grid grid-cols-3 gap-1.5 flex-1 max-w-[200px]">
        {THUMB.map((id) => (
          <li key={id} className={`border border-slate ${id === 'light' ? 'bg-spidey' : 'bg-panel2'} flex flex-col items-center justify-center gap-1 py-2 text-[12px] leading-none`}>
            <Icon of={id} size={24} />
            {ui.buttons[id]}
          </li>
        ))}
      </ul>
    </div>
    {ui.touchTips.map((t) => <p key={t} className="text-[13px] leading-5">{t}</p>)}
  </section>
);

/** The first tab of the help dialog: every button, and what can be done with them that no button tells. */
export const Controls: React.FC<{ hand: Hand; px: string; ar: boolean }> = ({ hand, px, ar }) => {
  const { ui, layout, touch } = hand;
  const label = (code: string) => capLabel(code, ui, layout);
  const cell = (keys: Keys, pads: Button[], more?: React.ReactNode) => {
    // "A D or ← →": every way to do it, in the order of the pads.
    const ways = keys[pads[0]].map((_, i) => pads.map((p) => keys[p][i]));
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        {ways.map((codes, i) => (
          <React.Fragment key={codes[0]}>
            {i > 0 && <span className="text-[12px] px-0.5">{ui.keyMouse.or}</span>}
            {/* Left and right stay where they are on the keyboard. */}
            <span dir="ltr" className="inline-flex gap-1">{codes.map((c) => <Cap key={c}>{label(c)}</Cap>)}</span>
          </React.Fragment>
        ))}
        {more}
      </span>
    );
  };
  const head = `${px} ${ar ? 'text-[13px] font-bold' : 'text-[11px]'} text-lavender`;
  return (
    <div className="space-y-4">
      {touch ? (
        <Thumbs ui={ui} />
      ) : (
        <table className="w-full text-[13px] border-separate border-spacing-y-1">
          <thead>
            <tr className="text-start">
              <th scope="col" className={`text-start pb-1 ${head}`}><span className="sr-only">{ui.action}</span></th>
              <th scope="col" className={`text-start pb-1 ${head}`}>{ui.onePlayer}</th>
              <th scope="col" className={`text-start pb-1 ${head}`}>{ui.player(1)}</th>
              <th scope="col" className={`text-start pb-1 ${head}`}>{ui.player(2)}</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(({ name, pads }) => (
              <tr key={name}>
                <th scope="row" className="text-start font-normal text-text pe-3">{ui.buttons[name]}</th>
                <td className="pe-3">{cell(SOLO, pads, name === 'dash' && <span className="text-[12px]">{ui.keyMouse.or} <Cap>{label(SOLO.right[0])}</Cap> {ui.keyMouse.twice}</span>)}</td>
                <td className="pe-3">{cell(LEFT, pads)}</td>
                <td>{cell(RIGHT, pads)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!touch && (
        <p className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] border-t border-slate pt-3">
          {([['P', ui.pause], ['F', `${ui.full} (${ui.onePlayer})`], ['M', ui.mute]] as const).map(([k, what]) => (
            <span key={k} className="inline-flex items-center gap-1.5"><Cap>{layout?.get(`Key${k}`)?.match(/^[a-z]$/i)?.[0].toUpperCase() ?? k}</Cap> {what}</span>
          ))}
        </p>
      )}
      <section>
        <h3 className={`${head} mb-1`}>{ui.helpTips}</h3>
        <ul>
          {TRICKS.map(([id, keys]) => (
            <li key={id} data-trick={id} className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-3 items-start py-1.5 border-t border-slate/40 first:border-t-0">
              <span className="flex items-center min-h-6"><Combo of={keys} hand={hand} /></span>
              <span className="text-[13px] leading-5"><b className="text-text font-semibold">{ui.tricks[id].name}.</b> {ui.tricks[id].how}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
