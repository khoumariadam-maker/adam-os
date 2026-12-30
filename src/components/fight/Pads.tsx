'use client';

import React, { useEffect } from 'react';
import { RULES, type Button, type Fighter, type World } from '@/lib/games/fight';
import { memo } from './hud-lines';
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
const IDS = COLUMNS.flatMap((c) => c.keys);

/** What a button does right now, when that isn't what is written on it. */
function doing(id: PadId, f: Fighter): keyof Text['pads'] | null {
  if (id === 'super') return f.form ? 'final' : null;
  if (id === 'dash') {
    const helpless = f.combo.hits > 0 && (f.state === 'hurt' || f.state === 'launched' || f.state === 'splat');
    if (helpless) return f.escapeWait <= 0 && f.charge >= RULES.ESCAPE_COST[f.form ? 1 : 0] ? 'escape' : null;
    return f.chaseLeft > 0 && f.chases < RULES.CHASES[f.form ? 1 : 0] ? 'chase' : null;
  }
  // The stick is down: these three are other moves.
  if (!f.pad.charge || f.y > 0) return id === 'shot' && f.pad.charge ? 'special' : null;
  return ({ light: 'sweep', heavy: 'launch', shot: 'special' } as Partial<Record<PadId, keyof Text['pads']>>)[id] ?? null;
}
/** Is there charge for it? null: it costs nothing. */
function paid(id: PadId, f: Fighter): boolean | null {
  const form = f.form ? 1 : 0;
  if (id === 'super') return f.charge >= RULES.COST[f.form ? 'final' : 'super'][form];
  return id === 'shot' ? f.charge >= RULES.COST[f.pad.charge ? 'special' : 'shot'][form] : null;
}

const Arrow: React.FC<{ className: string; d: string }> = ({ className, d }) => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" fill="currentColor" className={`absolute ${className}`}><path d={d} /></svg>
);

/** The controls of a phone. Over the picture (`over`) they let a little of it shine through. */
export const Pads: React.FC<{ fight: Fight; ui: Text; px: string; over: boolean; calm: boolean; /** Upright, although the whole screen is his. */ turn?: boolean }> = ({ fight, ui, px, over, calm, turn }) => {
  const { watch, hear, hands, world } = fight;
  const { stickZone, padZone, base, knob, stickHandlers, padHandlers } = useTouch(hands, () => world.current?.fighters[0].state === 'fly');

  // What each button does now, whether there is charge for it, and how full the super is. Written by hand, with every picture.
  useEffect(() => {
    const zone = padZone.current;
    if (!zone) return;
    const els = IDS.map((id) => zone.querySelector<HTMLElement>(`[data-pad="${id}"]`)!);
    const write = memo();
    const look = (w: World) => {
      const f = w.fighters[0];
      const push = !!w.struggle;
      IDS.forEach((id, i) => {
        const el = els[i];
        const other = push && id !== 'super' ? null : doing(id, f);
        write(id, other ?? '', () => {
          el.querySelector('span')!.textContent = other ? ui.pads[other] : ui.buttons[id];
          el.dataset.other = other ?? '';
        });
        const ok = paid(id, f);
        if (ok !== null) write(`${id} ready`, String(ok), () => (el.dataset.ready = String(ok)));
        if (id !== 'block' && id !== 'dash') write(`${id} push`, String(push), () => (el.dataset.push = String(push)));
      });
      const cost = f.form ? RULES.COST.final[1] : RULES.COST.super[0];
      const full = Math.round(Math.min(1, f.charge / cost) * 20) / 20;
      write('fill', full, () => (zone.querySelector<HTMLElement>('[data-fill]')!.style.transform = `scaleX(${full})`));
    };
    if (world.current) look(world.current);
    return watch(look);
  }, [watch, world, padZone, ui]);

  useEffect(
    () =>
      hear((e) => {
        if (calm || typeof navigator.vibrate !== 'function') return;
        if (e.type === 'hit' && e.kind !== 'light' && e.kind !== 'shot') navigator.vibrate(e.side === 0 ? 18 : 34);
        else if (e.type === 'guardbreak' || e.type === 'ko' || e.type === 'form' || (e.type === 'wall' && e.level >= RULES.WALL_LEVELS)) navigator.vibrate(60);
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
        {!over && <p dir="auto" className="absolute top-2 left-3 w-[calc(100vw-108px)] [@media(min-height:740px)]:w-[calc(100vw-24px)] text-[12px] leading-4 text-textDim pointer-events-none">{ui.touchTips[0]}{turn && <span className="block pt-1 text-text">{ui.turn}</span>}</p>}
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
                onMouseDown={(e) => e.preventDefault()}
                // The finger itself is handled above; this is for a keyboard or a screen reader.
                onClick={(e) => e.detail === 0 && hands.tap(0, id as Button, 6)}
                className={`${id === 'light' ? 'win9x-button-spidey' : 'win9x-button'} ${size} ${see} ${px} relative overflow-hidden text-[11px] leading-none flex flex-col items-center justify-center gap-1.5
                  data-[on=true]:translate-x-px data-[on=true]:translate-y-px data-[on=true]:brightness-125 data-[on=true]:opacity-100 data-[on=true]:shadow-[inset_-1px_-1px_0_rgb(var(--c-hilite)),inset_1px_1px_0_rgb(var(--c-shade))]
                  data-[push=true]:border-[#ffe55c] data-[push=true]:outline data-[push=true]:outline-2 data-[push=true]:outline-[#ffe55c] ${calm ? '' : 'data-[push=true]:animate-[fight-push_0.5s_steps(4,end)_infinite]'}
                  data-[ready=false]:text-textDim data-[ready=false]:[&>svg]:opacity-40
                  ${id === 'dash' ? 'data-[other=chase]:bg-[#ffe55c] data-[other=chase]:text-[#0b0b10] data-[other=escape]:bg-[#ffe55c] data-[other=escape]:text-[#0b0b10]' : ''}
                  ${id === 'super' ? 'data-[ready=true]:bg-[#ffe55c] data-[ready=true]:text-[#0b0b10]' : 'data-[ready=true]:text-green'}`}
              >
                <Icon of={id as Shape} size={24} />
                <span>{ui.buttons[id]}</span>
                {id === 'super' && <i aria-hidden="true" data-fill="" className="absolute inset-x-0.5 bottom-0.5 h-1 bg-[#ffe55c]" style={{ transformOrigin: 'left', transform: 'scaleX(0)' }} />}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
