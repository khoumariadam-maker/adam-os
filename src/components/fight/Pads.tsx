'use client';

import React, { useEffect } from 'react';
import { RULES, type Button } from '@/lib/games/fight';
import { Icon, type Shape } from './icons';
import type { Text } from './text';
import type { Fight } from './useFight';
import { STICK_R, useTouch } from './useTouch';

type PadId = 'light' | 'heavy' | 'block' | 'dash' | 'shot' | 'super';
/** Three columns that climb to the right, the way a thumb swings. Light lies in the middle, under the thumb at rest. */
const COLUMNS: Array<{ lift: number; keys: [PadId, PadId] }> = [
  { lift: 0, keys: ['shot', 'block'] },
  { lift: 14, keys: ['super', 'light'] },
  { lift: 36, keys: ['dash', 'heavy'] },
];
const COST: Partial<Record<PadId, number>> = { shot: RULES.SHOT_COST, super: RULES.SUPER_COST };

const Arrow: React.FC<{ className: string; d: string }> = ({ className, d }) => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" fill="currentColor" className={`absolute ${className}`}><path d={d} /></svg>
);

/** The controls of a phone. Over the picture (`over`) they let a little of it shine through. */
export const Pads: React.FC<{ fight: Fight; ui: Text; px: string; over: boolean; calm: boolean }> = ({ fight, ui, px, over, calm }) => {
  const { stickZone, padZone, base, knob, stickHandlers, padHandlers } = useTouch(fight.hands);
  const { watch, hear, hands } = fight;

  // Shot and Super light up when there is charge for them.
  useEffect(() => {
    let was = '';
    return watch((w) => {
      const charge = w.fighters[0].charge;
      const now = `${charge >= RULES.SHOT_COST} ${charge >= RULES.SUPER_COST}`;
      if (now === was) return;
      was = now;
      padZone.current?.querySelectorAll<HTMLElement>('[data-cost]').forEach((el) => (el.dataset.ready = String(charge >= Number(el.dataset.cost))));
    });
  }, [watch, padZone]);

  useEffect(
    () =>
      hear((e) => {
        if (calm || typeof navigator.vibrate !== 'function') return;
        if (e.type === 'hit' && e.kind !== 'light' && e.kind !== 'shot') navigator.vibrate(e.side === 0 ? 18 : 34);
        else if (e.type === 'guardbreak' || e.type === 'ko') navigator.vibrate(60);
      }),
    [hear, calm]
  );

  const size = over ? 'w-[60px] h-[60px]' : 'w-[clamp(56px,18vw,76px)] h-[clamp(56px,18vw,76px)]';
  const see = over ? 'opacity-80' : '';
  return (
    <div dir="ltr" className={`flex select-none ${over ? 'absolute inset-x-0 bottom-0 h-[64%] justify-between pointer-events-none z-10' : 'flex-1 min-h-0'}`} style={{ touchAction: 'none', WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}>
      <div
        ref={stickZone}
        data-stick=""
        role="group"
        aria-label={ui.buttons.move}
        {...stickHandlers}
        className={`relative pointer-events-auto ${over ? 'w-[42%] h-full' : 'flex-1 min-w-0'}`}
        style={{ touchAction: 'none' }}
      >
        {!over && <p dir="auto" className="absolute top-2 left-3 w-[calc(100vw-108px)] text-[12px] leading-4 text-textDim pointer-events-none">{ui.touchTips[0]}</p>}
        <div
          ref={base}
          className={`absolute rounded-full border-2 border-slate bg-panel2 text-lavender shadow-[inset_2px_2px_0_rgb(var(--c-shade)),inset_-2px_-2px_0_rgb(var(--c-hilite))] ${see}`}
          style={{ width: STICK_R * 2 + 36, height: STICK_R * 2 + 36, left: over ? 'max(20px, env(safe-area-inset-left))' : '50%', bottom: over ? 'max(16px, env(safe-area-inset-bottom))' : 64, marginLeft: over ? 0 : -(STICK_R + 18) }}
        >
          <Arrow className="left-1/2 top-1 -translate-x-1/2" d="M3 1h1v1h1v1h1v1H1V3h1V2h1z" />
          <Arrow className="left-1/2 bottom-1 -translate-x-1/2" d="M1 3h5v1H5v1H4v1H3V5H2V4H1z" />
          <Arrow className="top-1/2 left-1 -translate-y-1/2" d="M3 1h1v5H3V5H2V4H1V3h1V2h1z" />
          <Arrow className="top-1/2 right-1 -translate-y-1/2" d="M3 1h1v1h1v1h1v1H5v1H4v1H3z" />
          <div ref={knob} className="absolute inset-0 m-auto w-[60px] h-[60px] rounded-full bg-spidey border-2 border-slate shadow-[inset_2px_2px_0_rgb(var(--c-hilite)),inset_-2px_-2px_0_rgb(var(--c-shade))]" />
        </div>
      </div>
      <div
        ref={padZone}
        {...padHandlers}
        className={`relative flex items-end gap-2 pointer-events-auto ${over ? 'p-4 self-end' : 'pb-10 pr-2'}`}
        style={{ touchAction: 'none', ...(over ? { paddingRight: 'max(16px, env(safe-area-inset-right))', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' } : {}) }}
      >
        {COLUMNS.map(({ lift, keys }) => (
          <div key={keys[0]} className="flex flex-col gap-2" style={{ paddingBottom: lift }}>
            {keys.map((id) => (
              <button
                key={id}
                type="button"
                data-pad={id}
                data-on="false"
                {...(COST[id] ? { 'data-cost': COST[id], 'data-ready': 'false' } : {})}
                onMouseDown={(e) => e.preventDefault()}
                // The finger itself is handled above; this is for a keyboard or a screen reader.
                onClick={(e) => e.detail === 0 && hands.tap(0, id as Button, 6)}
                className={`${id === 'light' ? 'win9x-button-spidey' : 'win9x-button'} ${size} ${see} ${px} text-[11px] leading-none flex flex-col items-center justify-center gap-1.5
                  data-[on=true]:translate-x-px data-[on=true]:translate-y-px data-[on=true]:brightness-125 data-[on=true]:opacity-100 data-[on=true]:shadow-[inset_-1px_-1px_0_rgb(var(--c-hilite)),inset_1px_1px_0_rgb(var(--c-shade))]
                  data-[ready=false]:text-textDim data-[ready=false]:[&>svg]:opacity-40 ${id === 'super' ? 'data-[ready=true]:bg-[#ffe55c] data-[ready=true]:text-[#0b0b10]' : 'data-[ready=true]:text-green'}`}
              >
                <Icon of={id as Shape} size={24} />
                <span>{ui.buttons[id]}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
