'use client';

import React from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import type { HelpTab } from './Help';
import { PlacePic, Portrait } from './Sprite';
import { placesOf, RUNGS, scoreOf } from './save';
import type { Text } from './text';
import type { Fight } from './useFight';

interface PanelProps {
  fight: Fight;
  ui: Text;
  px: string;
  ar: boolean;
  tall: boolean;
  touch: boolean;
  /** A low phone: everything a little closer together, so the button is on the screen. */
  short: boolean;
  /** Goes on with the fight, starts the next one, or tries again. */
  onMain: () => void;
  /** The same two once more. */
  onAgain: () => void;
  onHelp: (tab: HelpTab) => void;
  /** The small buttons, when there is no other place for them. */
  tools?: React.ReactNode;
  /** Over the picture: how far from the bottom. */
  bottom?: number;
}

/** What the main button does on each screen: also what Space and Enter do. */
export const mainAction = (fight: Fight): 'resume' | 'next' | 'again' | 'play' =>
  fight.screen === 'paused' ? 'resume' : fight.screen === 'menu' || fight.screen === 'done' ? 'play' : fight.bout.mode === 'ladder' && fight.winner === 0 ? 'next' : 'again';

const FRAME = 'bg-[#1f1f2e] border-2 shrink-0';
const DIGITS = { fontFamily: 'var(--font-pixel), monospace' };

/** A small dialog over the arena: paused, the result, the end of the ladder. */
export const Panel: React.FC<PanelProps> = ({ fight, ui, px, ar, tall, touch, short, onMain, onAgain, onHelp, tools, bottom }) => {
  const { screen, bout, winner, toMenu, ladder } = fight;
  const main = mainAction(fight);
  const ladderFight = bout.mode === 'ladder';
  const bold = ar ? 'font-bold' : '';
  const title = screen === 'paused' ? ui.paused : screen === 'done' ? ui.ladderDone : ui.wins(bout.ids[winner]);
  const label = main === 'resume' ? ui.resume : main === 'next' ? ui.next : screen === 'done' ? ui.again : ladderFight ? ui.retry : ui.rematch;
  // Four in a row, also on a narrow phone.
  const button = `win9x-button ${tall ? 'px-3' : 'px-4'} ${touch ? 'min-h-11' : 'min-h-9'} ${px} text-[12px]`;
  const place = { ui, px, ar, fight, short };

  return (
    <div
      className={tall ? `flex-1 min-h-0 overflow-y-auto flex bg-panel ${short ? 'p-1' : 'p-2'}` : 'absolute inset-x-0 max-h-full px-3 flex justify-center z-20 overflow-y-auto'}
      style={tall ? undefined : { bottom }}
    >
      <section aria-label={title} className={`win9x-box-raised bg-panel text-textDim w-full m-auto ${screen === 'paused' && !tools ? 'max-w-[460px]' : 'max-w-[640px]'}`}>
        {/* A low phone has no room for a bar that repeats what is above and below it. */}
        <div className={`${short && screen === 'result' ? 'sr-only' : 'title-bar-active'} px-2 py-1 flex items-center justify-between gap-2 ${px} ${bold} text-[12px]`}>
          <h3>{title}</h3>
          {ladderFight && screen !== 'done' && <span>{ui.ladderStep(bout.rung + 1, ladder.length)}</span>}
        </div>
        <div className={`flex flex-col items-stretch ${short ? 'p-2 gap-2' : 'p-3 gap-3'}`}>
          {screen === 'done' && <Ending {...place} />}
          {screen === 'result' && <Result {...place} />}
          <div className="flex flex-wrap justify-center items-center gap-2">
            <button type="button" data-main="" onClick={onMain} className={`win9x-button-spidey ${tall ? 'px-5' : 'px-6'} ${touch ? 'min-h-11' : 'min-h-9'} ${px} ${bold} text-[13px]`}>
              {label}
            </button>
            {main === 'next' && (
              <button type="button" onClick={onAgain} className={button}>
                {ui.rematch}
              </button>
            )}
            {screen === 'paused' && !tools && (
              <>
                <button type="button" onClick={() => onHelp('keys')} className={button}>{ui.help}</button>
                <button type="button" onClick={() => onHelp('moves')} className={button}>{ui.moveList}</button>
              </>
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

interface PartProps { fight: Fight; ui: Text; px: string; ar: boolean; short: boolean }

/** Who won and what they have to say, the numbers of both, and who is next on the ladder. */
const Result: React.FC<PartProps> = ({ fight, ui, px, ar, short }) => {
  const { bout, winner, world, tally, save } = fight;
  const wins = scoreOf(world.current);
  const { combo, damage } = tally.current;
  const mine = winner === 0;
  const who = bout.ids[winner];
  const bold = ar ? 'font-bold' : '';
  // The seed picks the line, so it stays the same while this is on the screen.
  const line = ui.lines[who][(world.current?.opts.seed ?? 0) % 2];
  const verdict = bout.friend ? ui.player(winner + 1) : mine ? ui.youWin : ui.youLose;
  const rows: Array<[string, readonly number[], string?]> = [[ui.rounds, wins], [ui.longest, combo], [ui.dealt, damage.map(Math.round)]];
  const at = save.rung[save.me];
  const cell = short ? 'leading-[18px]' : 'py-0.5';
  const next = bout.mode === 'ladder' && mine && !bout.friend ? { id: fight.ladder[at], place: placesOf(bout.ids[0])[at] } : null;
  return (
    <div className={`grid ${short ? 'gap-2' : 'gap-3'} sm:grid-cols-2 items-center`}>
      <div className="flex items-center gap-3 min-w-0">
        <span dir="ltr" className={`${FRAME} ${winner ? 'border-[#ff3a66]' : 'border-[#ffe55c]'}`}><Portrait id={who} mirror={winner === 1} twin={winner === 1 && bout.ids[0] === bout.ids[1]} /></span>
        <div className="min-w-0 space-y-0.5">
          <p className={`${px} ${bold} text-[20px] leading-tight ${bout.friend || mine ? 'text-text' : 'text-red'}`}>{verdict}</p>
          <p className="text-[13px] leading-5">{ar ? `«${line}»` : `“${line}”`}</p>
        </div>
      </div>
      {/* The left side of the picture stays on the left. */}
      <table dir="ltr" className="win9x-box-recessed w-full text-[12px] text-textDim">
        <thead className="sr-only">
          <tr><td /> {bout.ids.map((id, s) => <th key={s} scope="col">{bout.friend ? ui.player(s + 1) : ui.names[id]}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(([name, [a, b]]) => (
            <tr key={name}>
              <td className={`${cell} ps-3 text-start text-text text-[14px] w-[72px]`} style={DIGITS}>{a}</td>
              <th scope="row" dir="auto" className="font-normal text-center">{name}</th>
              <td className={`${cell} pe-3 text-end text-text text-[14px] w-[72px]`} style={DIGITS}>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {next && (
        <div className="sm:col-span-2 flex items-center gap-2 border-t border-slate/40 pt-2">
          {!short && <span className={`${FRAME} border-slate`}><Portrait id={next.id} mirror size={32} /></span>}
          {!short && <span className={`${FRAME} border-slate w-16 h-9 overflow-hidden`}><PlacePic id={next.place} /></span>}
          <p className="text-[13px] leading-5 min-w-0">
            <span className="text-lavender">{ui.upNext}: </span>
            <b className="text-text font-semibold">{ui.names[next.id]}</b>. {ui.stages[next.place]}.
            {at === RUNGS - 1 && <> {ui.rival(next.id)}: {ui.rivalNote(next.id)}</>}
          </p>
        </div>
      )}
    </div>
  );
};

/** The end of a ladder: the one who is left, the five who aren't, and how it goes on for him. */
const Ending: React.FC<PartProps> = ({ fight, ui, px, ar, short }) => {
  const { bout, ladder, climbed } = fight;
  const me = bout.ids[0];
  return (
    <div className={`flex flex-col items-center text-center ${short ? 'gap-1.5' : 'gap-3'}`}>
      <div dir="ltr" className={`flex flex-wrap items-end justify-center gap-2 ${short ? 'pt-1' : 'pt-2'}`}>
        <span className={`relative ${FRAME} border-[#ffe55c]`}>
          <Portrait id={me} size={short ? 48 : 96} />
          <PixelIcon name="trophy" size={32} className="absolute -top-3 -left-4" />
        </span>
        <span className="flex gap-1">
          {ladder.map((id) => (
            <span key={id} title={ui.names[id]} className={`${FRAME} border-slate grayscale opacity-60 w-11 overflow-hidden flex justify-center`}>
              <Portrait id={id} mirror />
            </span>
          ))}
        </span>
      </div>
      <p className={`text-text max-w-[520px] ${short ? 'leading-5' : 'leading-6'} ${ar ? 'text-[15px]' : 'text-[14px]'}`}>{ui.endings[me]}</p>
      <p className={`${px} text-[12px] text-lavender`}>{ui.cleared(me, ui[climbed])}</p>
    </div>
  );
};
