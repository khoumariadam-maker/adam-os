'use client';

import React from 'react';
import type { Button } from '@/lib/games/fight';
import { Icon, type Shape } from './icons';
import { TEXT, type Text } from './text';
import { keyLabel, type Keys } from './useKeys';

/** A key of the visitor's own keyboard. */
export const Cap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 bg-panel2 text-text border border-slate font-mono text-[12px] leading-none whitespace-nowrap shadow-[inset_1px_1px_0_rgb(var(--c-hilite)),inset_-1px_-1px_0_rgb(var(--c-shade)),0_2px_0_rgb(var(--c-shade))]">{children}</kbd>
);

/** Whose buttons to show, and how: the letters of the keyboard, or the pictures on the thumb buttons. */
export interface Hand { ui: Text; keys: Keys; layout: ReadonlyMap<string, string> | null; touch: boolean }

export const capLabel = (code: string, ui: Text, layout: ReadonlyMap<string, string> | null) => {
  if (code === 'Space') return ui.keyMouse.space;
  if (code === 'ShiftLeft') return `${ui.keyMouse.shift} (${ui.keyMouse.left})`;
  if (code === 'ShiftRight') return `${ui.keyMouse.shift} (${ui.keyMouse.right})`;
  return keyLabel(code, layout);
};

/** One button, as the visitor sees it. Always spoken by its own name, not by its letter. */
export const Btn: React.FC<{ of: Button; hand: Hand }> = ({ of, hand: { ui, keys, layout, touch } }) => {
  if (!touch) return <Cap>{capLabel(keys[of][0], ui, layout)}</Cap>;
  const arrow = ({ up: '↑', charge: '↓', left: '←', right: '→' } as Partial<Record<Button, string>>)[of];
  return (
    <span className={`inline-flex items-center justify-center w-[26px] h-[26px] border border-slate ${of === 'light' ? 'bg-spidey text-onAccent' : 'bg-panel2 text-text'}`}>
      {arrow ? <span className="font-mono text-[15px] leading-none">{arrow}</span> : <Icon of={of as Shape} />}
    </span>
  );
};

/** How a move is written down: one letter per press, "D+S" for two at once, "L/H" for either, "H*" for holding it. */
const LETTERS: Record<string, Button> = { L: 'light', H: 'heavy', S: 'shot', X: 'super', B: 'block', D: 'charge', U: 'up', '>': 'dash' };

/** A move's buttons, in the order they are pressed. */
export const Combo: React.FC<{ of: string; hand: Hand }> = ({ of, hand }) => {
  const { ui } = hand;
  // An Arabic page is read from the right, and so are these. Small arrows leave no doubt about it.
  const rtl = ui === TEXT.ar;
  const named: Partial<Record<Button, string>> = { charge: ui.down, up: ui.buttons.jump };
  const say = (b: Button) => named[b] ?? ui.buttons[b as keyof Text['buttons']];
  const steps = of.split(' ').map((s) => ({ held: s.endsWith('*'), or: s.includes('/'), both: s.replace('*', '').split(/[+/]/).map((c) => LETTERS[c]) }));
  return (
    <span className="inline-flex items-center">
      <span className="sr-only">{steps.map((s) => s.both.map(say).join(s.or ? ` ${ui.keyMouse.or} ` : ' + ') + (s.held ? ` (${ui.hold})` : '')).join(rtl ? `، ${ui.then} ` : ', ')}</span>
      <span aria-hidden="true" dir={rtl ? 'rtl' : 'ltr'} className={`inline-flex flex-wrap items-center ${rtl ? 'gap-0.5' : 'gap-1'}`}>
        {steps.map((s, i) => (
          <span key={i} className="inline-flex items-center gap-0.5">
            {rtl && i > 0 && <span className="text-[12px] leading-none">‹</span>}
            {s.both.map((b, k) => (
              <React.Fragment key={b}>
                {k > 0 && !s.or && <span className="text-[12px]">+</span>}
                <Btn of={b} hand={hand} />
              </React.Fragment>
            ))}
            {s.held && <span dir="auto" className="text-[12px] ps-0.5">{ui.hold}</span>}
          </span>
        ))}
      </span>
    </span>
  );
};
