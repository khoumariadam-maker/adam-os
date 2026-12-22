'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { Input } from '@/lib/games/threadline';
import type { Run } from './useRun';

/** Keys are read by their place on the keyboard, so AZERTY and Arabic layouts work too. */
const SWING = ['Space', 'ArrowUp'];
const SHOOT = ['KeyX', 'ArrowRight'];

export function useControls(run: Run, front: boolean, full: boolean, toggleFull: () => void, begin: () => void) {
  const { phase, input, pause, resume } = run;
  const running = phase === 'playing';
  const fingers = useRef(new Map<number, 'swing' | 'shoot'>());

  const act = useCallback(
    (what: 'swing' | 'shoot' | 'power' | 'emote', kind = 0) => {
      const i: Input = input.current;
      if (what === 'swing') i.hold = i.press = true;
      else if (what === 'shoot') i.shoot = true;
      else if (what === 'power') i.power = true;
      else i.emote = kind || 1 + Math.floor(Math.random() * 4);
    },
    [input]
  );
  const letGo = useCallback(() => {
    input.current.hold = false;
  }, [input]);

  useEffect(() => {
    if (!front) return;
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const onControl = (e.target as HTMLElement).closest('button, a, input, textarea, select');
      const digit = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
      if (e.code === 'KeyF' && !e.repeat && !(e.target as HTMLElement).closest('input, textarea')) toggleFull();
      else if (e.code === 'Escape' && full) {
        // The page overlay: Escape leaves full screen and keeps the game open.
        pause();
        toggleFull();
      } else if (running) {
        if (SWING.includes(e.code)) !e.repeat && act('swing');
        else if (SHOOT.includes(e.code)) !e.repeat && act('shoot');
        else if (e.code === 'KeyC') act('power');
        else if (e.code === 'KeyP') pause();
        else if (digit) act('emote', Number(digit[1]));
        else return;
      } else if (phase === 'paused' && e.code === 'KeyP') resume();
      else if (!onControl && !e.repeat && SWING.includes(e.code) && phase !== 'ending') begin();
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      if (SWING.includes(e.code)) letGo();
    };
    const mouseUp = (e: MouseEvent) => e.button === 0 && letGo();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('mouseup', mouseUp);
    window.addEventListener('blur', letGo);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('mouseup', mouseUp);
      window.removeEventListener('blur', letGo);
    };
  }, [front, running, phase, full, act, letGo, pause, resume, begin, toggleFull]);

  useEffect(() => {
    if (!running) fingers.current.clear();
  }, [running]);

  const onButton = (e: React.SyntheticEvent) => !!(e.target as HTMLElement).closest('button');
  const lift = (e: React.PointerEvent) => {
    const was = fingers.current.get(e.pointerId);
    fingers.current.delete(e.pointerId);
    if (was === 'swing' && !Array.from(fingers.current.values()).includes('swing')) letGo();
  };
  /** Two buttons on a mouse, two thumbs on a phone: right half swings, left half shoots. */
  const surface = {
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onMouseDown: (e: React.MouseEvent) => {
      if (!running || onButton(e)) return;
      if (e.button === 0) act('swing');
      else if (e.button === 2) act('shoot');
    },
    onPointerDown: (e: React.PointerEvent) => {
      if (!running || e.pointerType === 'mouse' || onButton(e)) return;
      e.preventDefault(); // no mouse events after the touch
      const r = e.currentTarget.getBoundingClientRect();
      const half = e.clientX - r.left < r.width / 2 ? 'shoot' : 'swing';
      fingers.current.set(e.pointerId, half);
      act(half);
    },
    onPointerUp: lift,
    onPointerCancel: lift,
  };
  /** The same as a button under the picture. */
  const pad = (what: 'swing' | 'shoot') => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (!running) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      fingers.current.set(e.pointerId, what);
      act(what);
    },
    onPointerUp: lift,
    onPointerCancel: lift,
  });
  /**
   * Overclock and emote. Browsers send no click for a second finger while the first one holds the thread,
   * so these answer to the touch itself; the click is for the keyboard and screen readers.
   */
  const tap = (what: 'power' | 'emote') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      act(what);
    },
    onClick: (e: React.MouseEvent) => e.detail === 0 && act(what),
  });
  return { act, surface, pad, tap };
}
export type Controls = ReturnType<typeof useControls>;
