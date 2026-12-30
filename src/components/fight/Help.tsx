'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PixelIcon } from '@/components/PixelIcon';
import type { FighterId } from '@/lib/games/fight';
import type { Hand } from './Caps';
import { Controls } from './Controls';
import { MoveList } from './MoveList';

export type HelpTab = 'keys' | 'moves';
const TABS: HelpTab[] = ['keys', 'moves'];

interface HelpProps {
  hand: Hand;
  px: string;
  ar: boolean;
  /** The tab it opens on, and whose moves it shows first. */
  tab: HelpTab;
  who: FighterId;
  onClose: () => void;
}

/** How to play, in a dialog of its own: the controls, and what everyone can do. The keys show what is printed on the visitor's keyboard. */
export const Help: React.FC<HelpProps> = ({ hand, px, ar, tab: first, who: playing, onClose }) => {
  const { ui, touch } = hand;
  const [tab, setTab] = useState(first);
  const [who, setWho] = useState(playing);
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        return close.current();
      }
      if (e.key !== 'Tab' || !box.current) return;
      const stops = Array.from(box.current.querySelectorAll<HTMLElement>('button:not([tabindex="-1"]), [tabindex="0"]'));
      const [start, end] = [stops[0], stops[stops.length - 1]];
      const at = document.activeElement;
      if (!box.current.contains(at) || at === (e.shiftKey ? start : end)) {
        e.preventDefault();
        (e.shiftKey ? end : start).focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    // In braces: new browsers return a promise here, and React would take it for the clean-up.
    body.current?.scrollTo(0, 0);
  }, [tab]);

  /** Left and right walk over the tabs, as in every other program. */
  const walk = (e: React.KeyboardEvent) => {
    const to = e.key === 'Home' ? TABS[0] : e.key === 'End' ? TABS[1] : e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? TABS[1 - TABS.indexOf(tab)] : null;
    if (!to) return;
    e.preventDefault();
    setTab(to);
    box.current?.querySelector<HTMLElement>(`#fight-tab-${to}`)?.focus();
  };

  return createPortal(
    <div data-overlay-open="true" className="fixed inset-0 z-[900] bg-black/50 flex items-center justify-center p-2" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="fight-help" className="win9x-box-raised bg-panel text-textDim font-body w-full max-w-[780px] h-[min(100%,680px)] flex flex-col">
        <header className="title-bar-active px-2 py-1 flex items-center justify-between gap-2 shrink-0">
          <h2 id="fight-help" className={`${px} text-[12px]`}>{ui.helpTitle}</h2>
          <button type="button" onClick={onClose} aria-label={ui.close} title={ui.close} className={`win9x-button flex items-center justify-center text-text ${touch ? 'w-11 h-11' : 'w-6 h-5'}`}>
            <PixelIcon name="close" />
          </button>
        </header>
        <div role="tablist" aria-labelledby="fight-help" onKeyDown={walk} className="shrink-0 flex items-end px-3 pt-2 border-b border-slate">
          {TABS.map((id) => (
            <button
              key={id}
              id={`fight-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={id === tab}
              aria-controls="fight-tab-body"
              tabIndex={id === tab ? 0 : -1}
              onClick={() => setTab(id)}
              className={`${px} ${ar ? 'text-[13px] font-bold' : 'text-[12px]'} px-4 border border-b-0 border-slate focus-visible:relative focus-visible:z-10 ${touch ? 'min-h-11' : 'min-h-8'} ${id === tab ? 'bg-spidey text-onAccent' : 'bg-panel2 text-text'}`}
            >
              {id === 'keys' ? ui.help : ui.moveList}
            </button>
          ))}
        </div>
        <div ref={body} id="fight-tab-body" role="tabpanel" aria-labelledby={`fight-tab-${tab}`} tabIndex={0} className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 focus-visible:outline-offset-[-2px]">
          {tab === 'keys' ? <Controls {...{ hand, px, ar }} /> : <MoveList {...{ who, hand, px, ar }} onWho={setWho} />}
        </div>
      </div>
    </div>,
    document.body
  );
};
