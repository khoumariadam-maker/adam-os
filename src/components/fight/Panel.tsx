'use client';

import React from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { Portrait } from './Sprite';
import { scoreOf } from './save';
import type { Text } from './text';
import type { Fight } from './useFight';

interface PanelProps {
  fight: Fight;
  ui: Text;
  px: string;
  ar: boolean;
  tall: boolean;
  touch: boolean;
  /** Goes on with the fight, starts the next one, or tries again. */
  onMain: () => void;
  /** The same two once more. */
  onAgain: () => void;
  onHelp: () => void;
  /** The small buttons, when there is no other place for them. */
  tools?: React.ReactNode;
  /** Over the picture: how far from the bottom. */
  bottom?: number;
}

/** What the main button does on each screen: also what Space and Enter do. */
export const mainAction = (fight: Fight): 'resume' | 'next' | 'again' | 'play' =>
  fight.screen === 'paused' ? 'resume' : fight.screen === 'menu' || fight.screen === 'done' ? 'play' : fight.bout.mode === 'ladder' && fight.winner === 0 ? 'next' : 'again';

/** A small dialog over the arena: paused, the result, the end of the ladder. */
export const Panel: React.FC<PanelProps> = ({ fight, ui, px, ar, tall, touch, onMain, onAgain, onHelp, tools, bottom }) => {
  const { screen, bout, winner, world, toMenu, ladder, climbed } = fight;
  const names = bout.ids.map((id) => ui.names[id]);
  const wins = scoreOf(world.current);
  const main = mainAction(fight);
  const ladderFight = bout.mode === 'ladder';
  const mine = winner === 0;
  const bold = ar ? 'font-bold' : '';

  const title = screen === 'paused' ? ui.paused : screen === 'done' ? ui.ladderDone : ui.wins(names[winner]);
  const label = main === 'resume' ? ui.resume : main === 'next' ? ui.next : screen === 'done' ? ui.again : ladderFight ? ui.retry : ui.rematch;
  const button = `win9x-button px-4 ${touch ? 'min-h-11' : 'min-h-9'} ${px} text-[12px]`;

  return (
    <div
      className={tall ? 'flex-1 min-h-0 overflow-y-auto p-3 flex items-center justify-center bg-panel' : 'absolute inset-x-0 px-4 flex justify-center z-20'}
      style={tall ? undefined : { bottom }}
    >
      <section aria-label={title} className={`win9x-box-raised bg-panel text-textDim w-full ${screen === 'done' ? 'max-w-[460px]' : tools ? 'max-w-[560px]' : 'max-w-[400px]'}`}>
        <h3 className={`title-bar-active px-2 py-1 ${px} ${bold} text-[12px]`}>{title}</h3>
        <div className="p-3 flex flex-col items-center gap-3 text-center">
          {screen === 'done' && (
            <>
              <div dir="ltr" className="flex items-end gap-2">
                <span className="relative p-0.5 border-2 border-[#ffe55c] bg-[#1f1f2e]">
                  <Portrait id={bout.ids[0]} size={96} />
                  <PixelIcon name="trophy" size={32} className="absolute -top-3 -right-4" />
                </span>
                {ladder.map((id) => (
                  <span key={id} className="p-0.5 border-2 border-slate bg-[#1f1f2e] grayscale opacity-60 ml-1">
                    <Portrait id={id} mirror />
                  </span>
                ))}
              </div>
              <p className="text-[14px] text-text">{ui.ladderDoneText(names[0])}</p>
              <p className="text-[12px]">{ui.cleared(names[0], ui[climbed])}</p>
            </>
          )}
          {screen === 'result' && (
            <div className="flex items-center gap-4">
              <p className={`${px} ${bold} text-[20px] leading-tight ${bout.friend || mine ? 'text-text' : 'text-red'}`}>{bout.friend ? ui.player(winner + 1) : mine ? ui.youWin : ui.youLose}</p>
              <p dir="ltr" aria-label={`${ui.rounds}: ${wins[0]} – ${wins[1]}`} className="win9x-box-recessed px-3 py-1 text-[18px] text-text" style={{ fontFamily: 'var(--font-pixel), monospace' }}>
                {wins[0]} – {wins[1]}
              </p>
              {ladderFight && <p className="text-[12px]">{ui.ladderStep(bout.rung + 1, ladder.length)}</p>}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" data-main="" onClick={onMain} className={`win9x-button-spidey px-6 ${touch ? 'min-h-11' : 'min-h-9'} ${px} ${bold} text-[13px]`}>
              {label}
            </button>
            {main === 'next' && (
              <button type="button" onClick={onAgain} className={button}>
                {ui.rematch}
              </button>
            )}
            {screen === 'paused' && !tools && (
              <button type="button" onClick={onHelp} className={button}>
                {ui.help}
              </button>
            )}
            <button type="button" onClick={toMenu} className={button}>
              {ui.menu}
            </button>
            {tools}
          </div>
        </div>
      </section>
    </div>
  );
};
