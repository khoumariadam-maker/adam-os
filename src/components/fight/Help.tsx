'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PixelIcon } from '@/components/PixelIcon';
import type { Button } from '@/lib/games/fight';
import { Icon, type Shape } from './icons';
import type { Text } from './text';
import { keyLabel, LEFT, RIGHT, SOLO, type Keys } from './useKeys';
import { useLayoutMap } from './useLayoutMap';

interface HelpProps {
  ui: Text;
  px: string;
  ar: boolean;
  touch: boolean;
  onClose: () => void;
}

export const Cap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 bg-panel2 text-text border border-slate font-mono text-[12px] leading-none whitespace-nowrap shadow-[inset_1px_1px_0_rgb(var(--c-hilite)),inset_-1px_-1px_0_rgb(var(--c-shade)),0_2px_0_rgb(var(--c-shade))]">{children}</kbd>
);

/** The same rows for everybody: moving first, then hitting, then the big ones. */
const ROWS: Array<{ name: keyof Text['buttons']; pads: Button[] }> = [
  { name: 'move', pads: ['left', 'right'] }, { name: 'jump', pads: ['up'] }, { name: 'light', pads: ['light'] }, { name: 'heavy', pads: ['heavy'] },
  { name: 'block', pads: ['block'] }, { name: 'dash', pads: ['dash'] }, { name: 'charge', pads: ['charge'] }, { name: 'shot', pads: ['shot'] }, { name: 'super', pads: ['super'] },
];
const THUMB: Array<Shape & keyof Text['buttons']> = ['shot', 'super', 'dash', 'block', 'light', 'heavy'];

/** How to play, in a dialog of its own. The keys show what is printed on the visitor's keyboard. */
export const Help: React.FC<HelpProps> = ({ ui, px, ar, touch, onClose }) => {
  const box = useRef<HTMLDivElement>(null);
  const layout = useLayoutMap();
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>('[data-ok]')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        return close.current();
      }
      if (e.key !== 'Tab' || !box.current) return;
      const stops = Array.from(box.current.querySelectorAll<HTMLElement>('button, [tabindex="0"]'));
      const [first, last] = [stops[0], stops[stops.length - 1]];
      const at = document.activeElement;
      if (!box.current.contains(at) || at === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, []);

  const label = (code: string) => {
    if (code === 'Space') return ui.keyMouse.space;
    if (code === 'ShiftLeft') return `${ui.keyMouse.shift} (${ui.keyMouse.left})`;
    if (code === 'ShiftRight') return `${ui.keyMouse.shift} (${ui.keyMouse.right})`;
    return keyLabel(code, layout);
  };
  const cell = (keys: Keys, pads: Button[], more?: React.ReactNode) => {
    // "A D or ← →": every way to do it, in the order of the pads.
    const ways = keys[pads[0]].map((_, i) => pads.map((p) => keys[p][i]));
    return (
      <span dir="ltr" className="inline-flex flex-wrap items-center gap-1">
        {ways.map((codes, i) => (
          <React.Fragment key={codes[0]}>
            {i > 0 && <span className="text-[12px] px-0.5">{ui.keyMouse.or}</span>}
            {codes.map((c) => <Cap key={c}>{label(c)}</Cap>)}
          </React.Fragment>
        ))}
        {more}
      </span>
    );
  };
  const head = `${px} ${ar ? 'text-[13px] font-bold' : 'text-[11px]'} text-lavender`;

  return createPortal(
    <div data-overlay-open="true" className="fixed inset-0 z-[900] bg-black/50 flex items-center justify-center p-2" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="fight-help" className="win9x-box-raised bg-panel text-textDim font-body w-full max-w-[720px] max-h-full flex flex-col">
        <header className="title-bar-active px-2 py-1 flex items-center justify-between gap-2 shrink-0">
          <h2 id="fight-help" className={`${px} text-[12px]`}>{ui.helpTitle}</h2>
          <button type="button" onClick={onClose} aria-label={ui.close} title={ui.close} className={`win9x-button flex items-center justify-center text-text ${touch ? 'w-11 h-11' : 'w-6 h-5'}`}>
            <PixelIcon name="close" />
          </button>
        </header>
        <div tabIndex={0} className="overflow-y-auto overscroll-contain p-4 space-y-4">
          {touch ? (
            <section className="space-y-3">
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
            <h3 className={`${head} mb-1.5`}>{ui.helpTips}</h3>
            <ul className="space-y-1 text-[13px] leading-5 list-[square] ps-5">
              {ui.tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </section>
        </div>
        <footer className="shrink-0 p-3 pt-0 flex justify-end">
          <button type="button" data-ok="" onClick={onClose} className={`win9x-button-spidey px-8 ${touch ? 'min-h-11' : 'min-h-8'} ${px} text-[12px]`}>{ui.close}</button>
        </footer>
      </div>
    </div>,
    document.body
  );
};
