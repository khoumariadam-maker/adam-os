'use client';

import React, { useRef } from 'react';
import { RULES, type Side } from '@/lib/games/fight';
import { BAND, digitsPath } from './art';
import { Cap, capLabel, type Hand } from './Caps';
import { Portrait } from './Sprite';
import type { Text } from './text';
import type { Fight } from './useFight';
import { SIDES, useHud } from './useHud';
import { LEFT, RIGHT, SOLO, type Keys } from './useKeys';

const INK = '2px 0 0 #0b0b10, -2px 0 0 #0b0b10, 0 2px 0 #0b0b10, 0 -2px 0 #0b0b10, 2px 2px 0 #0b0b10, -2px -2px 0 #0b0b10, 2px -2px 0 #0b0b10, -2px 2px 0 #0b0b10';
/** Digits stay pixel digits on an Arabic page. */
const DIGITS = { fontFamily: 'var(--font-pixel), monospace' };

interface HudProps {
  fight: Fight;
  ui: Text;
  px: string;
  ar: boolean;
  calm: boolean;
  touch: boolean;
  layout: Hand['layout'];
  /** CSS pixels per art pixel, and the picture's size: they decide all the others. */
  u: number;
  width: number;
  high: number;
}

/** Health, guard, charge, clock, the announcer and the struggle. Player 1 is on the left in every language. What moves is moved by useHud. */
export const Hud: React.FC<HudProps> = ({ fight, ui, px, ar, calm, touch, layout, u, width, high }) => {
  const { bout } = fight;
  const root = useRef<HTMLDivElement>(null);
  const big = width >= 620;
  // Two people, or the same fighter twice: a small tag over each head says who is who.
  const tagged = bout.friend || bout.ids[0] === bout.ids[1];
  // Under the bars.
  const under = big ? 116 : 82;
  useHud({ fight, root, ui, calm, u, width, high, big, tagged, thumbs: touch && big });

  const wordy = { textShadow: INK, visibility: 'hidden' as const, fontWeight: ar ? 700 : undefined };
  const size = (n: number, least: number, most: number) => Math.round(Math.max(least, Math.min(most, n)));
  const h = { hp: size(u * 6, 11, 18), charge: size(u * 3.4, 7, 10), guard: size(u * 1.6, 4, 5) };
  const small = ar ? 'text-[12px] font-bold' : big ? 'text-[12px]' : 'text-[11px]';

  return (
    <div ref={root} dir="ltr" className="absolute inset-0 pointer-events-none overflow-hidden text-text">
      <div className={`absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start ${big ? 'gap-3 p-3' : 'gap-1.5 p-1.5'}`}>
        {SIDES.map((s) => (
          <div key={s} className={`min-w-0 flex gap-2 ${s ? 'flex-row-reverse order-3' : 'order-1'}`}>
            {big && (
              <div className="bg-panel2 border-2 border-slate shrink-0 self-start">
                <Portrait id={bout.ids[s]} mirror={s === 1} twin={s === 1 && bout.ids[0] === bout.ids[1]} />
              </div>
            )}
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className={`flex items-center gap-2 leading-none ${s ? 'flex-row-reverse' : ''}`}>
                <span className={`${px} truncate ${ar ? 'text-[13px] font-bold leading-4' : big ? 'text-[12px]' : 'text-[11px]'}`} style={{ textShadow: INK }} dir="auto">
                  {ui.names[bout.ids[s]]}
                </span>
                <span data-hud={`pips-${s}`} role="img" className={`flex gap-1 ${s ? 'mr-auto flex-row-reverse' : 'ml-auto'}`}>
                  {Array.from({ length: RULES.WINS }, (_, i) => (
                    <i key={i} data-on="false" className="block w-2.5 h-2.5 border-2 border-base bg-slate/40 outline outline-1 outline-slate data-[on=true]:bg-yellow data-[on=true]:outline-yellow" />
                  ))}
                </span>
              </div>
              <Bar name={`hp-${s}`} label={`${ui.health}, ${ui.names[bout.ids[s]]}`} side={s} height={h.hp}
                fill="[&>i]:data-[tone=good]:bg-green [&>i]:data-[tone=worn]:bg-yellow [&>i]:data-[tone=low]:bg-red" ghost />
              <Bar name={`charge-${s}`} label={`${ui.charge}, ${ui.names[bout.ids[s]]}`} side={s} height={h.charge} cells={RULES.CHARGE_MAX / RULES.COST.shot[0]}
                fill={`[&>i]:data-[tone=part]:bg-lavender [&>i]:data-[tone=rest]:bg-slate [&>i]:data-[tone=full]:bg-yellow [&>i]:data-[tone=over]:bg-red [&>i]:data-[dim=true]:opacity-50 data-[tone=full]:border-yellow data-[tone=over]:border-red [&>s]:data-[tone=over]:hidden ${calm ? '' : '[&>b]:data-[tone=full]:animate-[fight-shine_1.4s_steps(12)_infinite]'}`} />
              {/* The guard, towards the clock; beside it the name of his form while it lasts. */}
              <div className={`flex items-start gap-2 ${s ? '' : 'flex-row-reverse'}`} style={{ height: 12 }}>
                <Bar name={`guard-${s}`} label={`${ui.guard}, ${ui.names[bout.ids[s]]}`} side={s} height={h.guard} thin={big ? 'w-1/2' : 'w-1/3'} fill="[&>i]:data-[tone=good]:bg-slate [&>i]:data-[tone=low]:bg-red" />
                <span data-hud={`form-${s}`} aria-hidden="true" dir="auto" className={`flex-1 whitespace-nowrap text-red data-[dim=true]:text-lavender leading-none pt-0.5 ${px} ${small} ${s ? 'text-right' : 'text-left'}`} style={{ textShadow: INK }} />
              </div>
              <div data-hud={`words-${s}`} className={`flex flex-col gap-1 pt-0.5 ${s ? 'items-end text-right' : 'items-start text-left'}`}>
                <p data-call={s} dir="auto" className={`${px} leading-tight whitespace-nowrap`} style={{ ...wordy, minHeight: '1.25em', transformOrigin: s ? 'right' : 'left', fontSize: size(u * 6, 13, 18) }} />
                <p data-hud={`combo-${s}`} dir="auto" className={`${px} leading-tight whitespace-pre-line`} style={{ ...wordy, transformOrigin: s ? 'right' : 'left', fontSize: size(u * 9, 15, 26) }} />
              </div>
            </div>
          </div>
        ))}
        <div className="order-2 bg-base border-2 border-slate text-center self-start" style={{ minWidth: big ? 52 : 36 }}>
          <span data-hud="clock" role="timer" aria-label={ui.time} className="sr-only">
            {RULES.ROUND_TIME / 60}
          </span>
          {/* Drawn, because the 8 of the pixel font looks like its 0. */}
          <svg data-hud="digits" aria-hidden="true" viewBox="0 0 7 5" width={big ? 28 : 21} height={big ? 20 : 15} shapeRendering="crispEdges" className={`block mx-auto data-[low=true]:text-red ${big ? 'my-2.5' : 'my-2'}`}>
            <path fill="currentColor" d={digitsPath(RULES.ROUND_TIME / 60)} />
          </svg>
        </div>
      </div>

      {tagged &&
        SIDES.map((s) => (
          <span key={s} data-hud={`tag-${s}`} aria-hidden="true" className="absolute left-0 top-0">
            <b className={`absolute -translate-x-1/2 -translate-y-full px-1 py-0.5 border-2 border-base text-[12px] leading-none text-base ${s ? 'bg-red' : 'bg-yellow'}`} style={DIGITS}>
              {s + 1}
            </b>
          </span>
        ))}

      <div aria-hidden="true" className={`absolute inset-x-0 flex flex-col items-center px-2 text-center ${ar ? 'leading-tight' : 'leading-none gap-2'}`} style={{ top: `max(29%, ${under}px)` }}>
        <p data-hud="caller" dir="auto" className={px} style={{ ...wordy, fontSize: size(u * 17, 24, 56) }} />
        <p data-hud="under" dir="auto" className={px} style={{ ...wordy, fontSize: size(u * 10, 16, 32) }} />
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 flex items-end justify-center px-2 text-center leading-none" style={{ top: BAND.top * u, height: (BAND.high - 4) * u }}>
        <p data-hud="move" dir="auto" className={px} style={{ ...wordy, fontSize: size(u * 10, 16, 32) }} />
      </div>
      <Struggle {...{ ui, px, ar, calm, touch, layout }} friend={bout.friend} top={`max(24%, ${under - 6}px)`} font={size(u * 10, 18, 32)} />
      <p data-hud="count" aria-hidden="true" className="absolute inset-x-0 top-[38%] text-center leading-none" style={{ ...wordy, ...DIGITS, fontSize: size(u * 26, 40, 84) }} />
      <p data-hud="status" role="status" className="sr-only" dir="auto" />
    </div>
  );
};

/** Two beams have locked: who is ahead, and what to press. Yellow pushes from the left, red from the right. */
const Struggle: React.FC<{ ui: Text; px: string; ar: boolean; calm: boolean; touch: boolean; layout: Hand['layout']; friend: boolean; top: string; font: number }> = ({ ui, px, ar, calm, touch, layout, friend, top, font }) => {
  const caps = (keys: Keys) => <span className="flex gap-1">{(['light', 'heavy', 'shot'] as const).map((b) => <Cap key={b}>{capLabel(keys[b][0], ui, layout)}</Cap>)}</span>;
  return (
    <div data-struggle="" data-lead="even" role="meter" aria-label={ui.struggle} aria-valuemin={0} aria-valuemax={100} aria-valuenow={50} className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-center" style={{ top, visibility: 'hidden', width: 'clamp(196px, 44%, 340px)' }}>
      {/* On a phone there is one line of room above the heads: it says what to do. */}
      <p dir="auto" className={`${px} leading-none whitespace-nowrap text-yellow ${calm ? '' : 'animate-[fight-push_0.5s_steps(4,end)_infinite]'}`} style={{ textShadow: INK, fontSize: touch ? 14 : font, fontWeight: ar ? 700 : undefined }}>{touch ? ui.pushHow : ui.push}</p>
      <div className="relative w-full h-4 border-2 border-text bg-red outline outline-2 outline-base">
        <i data-hud="lead" className="absolute inset-0 block bg-yellow" style={{ transformOrigin: 'left', transform: 'scaleX(0.5)' }} />
        <span className="absolute inset-y-0 left-1/2 w-px -ml-px bg-base" />
        <b data-hud="notch" className="absolute -inset-y-1.5 block w-1.5 -ml-1 bg-text outline outline-2 outline-base" style={{ left: '50%' }} />
      </div>
      {touch ? null : friend ? (
        <div className="w-full flex justify-between">{caps(LEFT)}{caps(RIGHT)}</div>
      ) : (
        caps(SOLO)
      )}
      <p data-hud="ahead" dir="auto" className={`${px} text-[12px] leading-4 ${touch ? 'bg-base px-1.5 empty:hidden' : ''}`} style={{ textShadow: INK, fontWeight: ar ? 700 : undefined }} />
    </div>
  );
};

/** A bar that empties away from the clock. The first child is what moves. */
const Bar: React.FC<{ name: string; label: string; side: Side; height: number; fill: string; ghost?: boolean; cells?: number; thin?: string }> = ({ name, label, side, height, fill, ghost, cells, thin }) => {
  const grow = { transformOrigin: side ? 'left' : 'right' };
  return (
    <div
      data-bar={name}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={100}
      className={`relative overflow-hidden bg-base box-content ${thin ? `border border-slate shrink-0 ${thin}` : 'border-2 border-slate self-stretch'} ${fill}`}
      style={{ height }}
    >
      <i className="absolute inset-0 block z-[1]" style={grow}>
        {!thin && <span className="absolute inset-x-0 top-0 block bg-white/40" style={{ height: 2 }} />}
      </i>
      {ghost && <u data-hud={`ghost-${side}`} className="absolute inset-0 block bg-text" style={grow} />}
      {/* What a shot costs. In the form it is a clock, and has no cells. */}
      {cells && Array.from({ length: cells - 1 }, (_, i) => <s key={i} className="absolute inset-y-0 z-[3] w-px bg-base" style={{ left: `${((i + 1) * 100) / cells}%`, marginLeft: -1 }} />)}
      {cells && <b className="absolute inset-y-0 z-[2] block w-1/5 -left-1/4 bg-white/60" />}
    </div>
  );
};
