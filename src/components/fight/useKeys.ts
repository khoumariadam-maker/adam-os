'use client';

import { useEffect, useRef } from 'react';
import { FIGHTER_IDS, type Button, type Side } from '@/lib/games/fight';
import { playUi } from './sound';
import type { Fight } from './useFight';

/** Keys are read by their place on the keyboard (`e.code`), so AZERTY and Arabic layouts work too. */
export type Keys = Record<Button, string[]>;
export const SOLO: Keys = {
  left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], charge: ['KeyS', 'ArrowDown'],
  light: ['KeyJ'], heavy: ['KeyK'], block: ['KeyL'], shot: ['KeyU'], super: ['KeyI'], dash: ['Space'],
};
export const LEFT: Keys = {
  left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], charge: ['KeyS'],
  light: ['KeyF'], heavy: ['KeyG'], block: ['KeyH'], shot: ['KeyR'], super: ['KeyT'], dash: ['ShiftLeft'],
};
export const RIGHT: Keys = {
  left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], charge: ['ArrowDown'],
  light: ['KeyK'], heavy: ['KeyL'], block: ['Semicolon'], shot: ['KeyI'], super: ['KeyO'], dash: ['ShiftRight', 'Slash'],
};

const table = (...sets: Array<[Side, Keys]>) =>
  new Map(sets.flatMap(([side, keys]) => (Object.keys(keys) as Button[]).flatMap((b) => keys[b].map((code): [string, [Side, Button]] => [code, [side, b]]))));
const ALONE = table([0, SOLO]);
const TOGETHER = table([0, LEFT], [1, RIGHT]);

/** Faces in one row of the menu. */
const ROW = 4;

/** After a fight, keys still being hammered must not press the button that just appeared. A pause was his own idea. */
const DEAF_MS = { result: 650, done: 650, paused: 200, menu: 0, playing: 0 };

interface Options {
  fight: Fight;
  front: boolean;
  /** The help dialog is open: it has its own keys. */
  busy: boolean;
  full: boolean;
  toggleFull: () => void;
  leave: () => void;
  mute: () => void;
  /** The main button of the menu or the result. */
  start: () => void;
  rtl: boolean;
}

export function useKeys(o: Options) {
  const now = useRef(o);
  now.current = o;
  const { screen } = o.fight;
  const since = useRef(0);
  useEffect(() => {
    since.current = performance.now();
  }, [screen]);

  useEffect(() => {
    if (!o.front) return;
    const swallowed = new Set<string>();
    const down = (e: KeyboardEvent) => {
      const { fight, busy, full, toggleFull, leave, mute, start, rtl } = now.current;
      const { hands } = fight;
      const at = e.target instanceof Element ? e.target : document.body;
      if (busy || at.closest('input, textarea, select, [contenteditable="true"]')) return;
      // Something of the desktop lies on top (the command palette): the keys belong to it. The full-screen game itself says so too.
      if (Array.from(document.querySelectorAll('[data-overlay-open="true"]')).some((el) => !el.querySelector('[data-fight]'))) return;
      const playing = fight.screen === 'playing';
      if (e.ctrlKey || e.metaKey || e.altKey) {
        // The desktop's own shortcuts still work, and the fight waits for them.
        hands.clear();
        if (playing && !['Control', 'Meta', 'Alt', 'AltGraph'].includes(e.key)) fight.pause();
        return;
      }

      if (e.code === 'Escape') {
        if (playing) fight.pause();
        else if (fight.screen === 'paused' && !full) fight.resume();
        else if ((fight.screen === 'result' || fight.screen === 'done') && !full) fight.toMenu();
        else if (!full) return; // the menu: the window closes, like every other one
        if (full) leave();
        e.preventDefault();
        return;
      }

      if (playing) {
        const what = (fight.bout.friend ? TOGETHER : ALONE).get(e.code);
        if (what) hands.press(e.code, ...what);
        else if (e.repeat) return;
        else if (e.code === 'KeyP') fight.pause();
        else if (e.code === 'KeyM') mute();
        else if (e.code === 'KeyF') toggleFull();
        else return;
        e.preventDefault();
        return;
      }

      const press = e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter';
      if (press && (e.repeat || performance.now() - since.current < DEAF_MS[fight.screen])) {
        swallowed.add(e.code);
        e.preventDefault();
        return;
      }
      swallowed.delete(e.code);
      if (e.repeat) return;
      const step = ({ ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -ROW, ArrowDown: ROW } as Record<string, number>)[e.code] ?? 0;
      if (press) {
        if (at.closest('button, a')) return;
        start();
      } else if (step && fight.screen === 'menu') {
        // The arrows walk over the faces, also over those of the other side once the focus is there.
        const face = at.closest<HTMLElement>('[data-pick]');
        const who = face?.closest('[data-side="1"]') ? 'foe' : 'me';
        const n = FIGHTER_IDS.length;
        const id = FIGHTER_IDS[(FIGHTER_IDS.indexOf(fight.save[who]) + step + n) % n];
        playUi('move');
        fight.change({ [who]: id });
        face?.parentElement?.querySelector<HTMLElement>(`[data-pick="${id}"]`)?.focus({ preventScroll: true });
      } else if (e.code === 'KeyP' && fight.screen === 'paused') fight.resume();
      else if (e.code === 'KeyM') mute();
      else if (e.code === 'KeyF') toggleFull();
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const { hands } = now.current.fight;
      hands.release(e.code);
      // A Mac doesn't say that a key was let go while Cmd is down.
      if (e.key === 'Meta') hands.clear();
      // Buttons answer to Space when it comes up.
      if (swallowed.delete(e.code)) e.preventDefault();
    };
    const blur = () => now.current.fight.hands.clear();
    // Before anyone else: the window closes on Escape, and a focused button answers to Space.
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up, true);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up, true);
      window.removeEventListener('blur', blur);
    };
  }, [o.front]);
}

const PLAIN: Record<string, string> = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Semicolon: ';', Slash: '/' };
/** What is printed on a key. `layout` comes from the browser where it can tell (AZERTY has a Q where others have an A). */
export const keyLabel = (code: string, layout: ReadonlyMap<string, string> | null): string => {
  if (code.startsWith('Arrow')) return PLAIN[code];
  const real = layout?.get(code);
  if (real && /^[a-z;:,.!/?*%$^)=-]$/i.test(real)) return real.toUpperCase();
  return PLAIN[code] ?? code.replace('Key', '');
};
