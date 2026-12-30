'use client';

import React, { useEffect, useState } from 'react';
import { RULES, type Button, type Fighter, type World } from '@/lib/games/fight';
import { Btn, type Hand } from './Caps';
import type { HintId } from './text';
import type { Fight } from './useFight';

/** Most useful first: each has its moment, and nobody is told what he is doing already. */
const ORDER: HintId[] = ['over', 'chase', 'fly', 'charge', 'shot'];
const NOW: Record<HintId, (f: Fighter) => boolean> = {
  over: (f) => f.charge >= RULES.CHARGE_MAX && !f.form && f.rest <= 0,
  fly: (f) => f.state === 'air',
  charge: (f) => f.charge < RULES.CHARGE_MAX / 2 && !f.form && f.y === 0,
  shot: (f) => f.charge >= RULES.COST.shot[f.form ? 1 : 0] && (f.state === 'idle' || f.state === 'walk'),
  chase: (f) => f.chaseLeft > 0,
};
const DONE: Record<HintId, (f: Fighter) => boolean> = {
  over: (f) => f.state === 'overclock' || f.form || f.move === 'super',
  fly: (f) => f.state === 'fly',
  charge: (f) => f.state === 'charge' && f.t > 30,
  shot: (f) => f.move === 'shot' || f.move === 'special' || f.move === 'beam',
  chase: (f) => f.state === 'chase',
};
/** What it says is no longer true. */
const LATE: Partial<Record<HintId, (f: Fighter) => boolean>> = {
  over: (f) => f.charge < RULES.CHARGE_MAX,
  charge: (f) => f.charge >= RULES.CHARGE_MAX,
};
/** Steps: how long one stays, the quiet between two, and before the first. */
const STAY = 420;
const QUIET = 360;

/** Five short lines for a newcomer, one at a time, each once ever. Doing it takes the line away. */
export const Coach: React.FC<{ fight: Fight; hand: Hand; wait: number; className: string; onShow: (up: boolean) => void }> = ({ fight, hand, wait, className, onShow }) => {
  const { watch, told, bout, save, world } = fight;
  const [hint, setHint] = useState<HintId | null>(null);
  const idle = bout.friend;

  useEffect(() => {
    // Asked once per fight: a hint that is up right now counts as told already.
    const open = new Set(ORDER.filter((h) => !save.told.includes(h)));
    if (idle || !open.size) return;
    let now: HintId | null = null;
    let end = 0;
    let quiet = world.current ? Math.max(wait, world.current.time + 60) : wait;
    const show = (h: HintId | null) => {
      now = h;
      setHint(h);
    };
    const look = (w: World) => {
      const f = w.fighters[0];
      if (now && (w.phase !== 'fight' || w.time > end || DONE[now](f) || LATE[now]?.(f))) {
        quiet = w.time + QUIET;
        show(null);
      }
      if (w.phase !== 'fight' || !open.size) return;
      // He found it by himself: no need to mention it.
      open.forEach((h) => {
        if (!DONE[h](f)) return;
        open.delete(h);
        told(h);
      });
      if (now || w.flash || w.struggle || w.time < quiet) return;
      const next = ORDER.find((h) => open.has(h) && NOW[h](f));
      if (!next) return;
      open.delete(next);
      told(next);
      end = w.time + STAY;
      show(next);
    };
    return watch(look);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, idle, wait, bout]);

  useEffect(() => {
    onShow(!!hint);
    return () => onShow(false);
  }, [hint, onShow]);

  const { ui, touch } = hand;
  /** Words and, at the odd places, the keys between them. */
  const parts = hint ? (touch ? ui.touchHints : ui.hints)[hint].split(/\{(\w+)\}/) : [];
  return (
    <div role="status" className={`pointer-events-none flex justify-center ${className}`}>
      {hint && (
        <p data-hint={hint} dir="auto" className="win9x-box-raised bg-panel text-text text-[13px] leading-5 px-3 py-1.5 inline-flex flex-wrap items-center justify-center gap-x-1.5 text-center">
          {parts.map((part, i) => (i % 2 ? <Btn key={i} of={part as Button} hand={hand} /> : part.trim() && <span key={i}>{part.trim()}</span>))}
        </p>
      )}
    </div>
  );
};
