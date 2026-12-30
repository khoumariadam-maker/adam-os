'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { Button } from '@/lib/games/fight';
import type { Hands } from './hands';

/** How far the stick goes, and how far a thumb may wander before it means something. CSS pixels. */
export const STICK_R = 44;
const DEAD = 13;
/** A push that is over this fast is a flick, and two touches this close together are a double tap. */
const FLICK_MS = 170;
const DOUBLE_MS = 260;
/** A thumb that slides off a button still counts this far away from it. */
const SLACK = 16;
/** How far up the stick is a jump. Up again needs no way back to the middle: letting go by this much is enough. */
const UP = 20;
const EASE = 10;

type Stick = {
  id: number; ox: number; oy: number; x: number; y: number; fromX: number; fromY: number; at: number;
  /** The turning point of the last way up or down (the finger, not the knob), and whether up is held. */
  turn: number; up: boolean;
};
const DIRS: Button[] = ['left', 'right', 'up', 'charge'];

const hold = (e: React.PointerEvent) => {
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
    // A finger that is already gone.
  }
};

/** The stick under the left thumb and the buttons under the right one. Any number of fingers at once. While he flies, every
 * direction counts the same. */
export function useTouch(hands: Hands, isFlying: () => boolean) {
  const flying = useRef(isFlying);
  flying.current = isFlying;
  const stickZone = useRef<HTMLDivElement>(null);
  const padZone = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);

  const all = useMemo(() => {
    let stick: Stick | null = null;
    let lastTap = -1e9;
    const fingers = new Map<number, Button>();

    // ---------------------------------------------------------------- the stick
    const place = () => {
      if (!base.current || !knob.current || !stickZone.current) return;
      base.current.dataset.on = String(!!stick);
      if (!stick) {
        base.current.style.transform = knob.current.style.transform = '';
        return;
      }
      // At rest the base sits in its corner; under a thumb it comes to the thumb.
      const zone = stickZone.current.getBoundingClientRect();
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = base.current;
      base.current.style.transform = `translate(${stick.ox - zone.left - offsetLeft - offsetWidth / 2}px, ${stick.oy - zone.top - offsetTop - offsetHeight / 2}px)`;
      knob.current.style.transform = `translate(${stick.x - stick.ox}px, ${stick.y - stick.oy}px)`;
    };
    /** Up, and up again: a short dip of the thumb lets go of it, the next push is a new press. In flight it is a direction. */
    const lift = (s: Stick, y: number) => {
      const high = s.y - s.oy < -UP;
      if (flying.current()) {
        s.up = high;
        s.turn = y;
      } else if (s.up) {
        s.turn = Math.min(s.turn, y);
        if (high && y - s.turn < EASE) return;
        s.up = false;
        s.turn = y;
      } else {
        s.turn = Math.max(s.turn, y);
        if (!high || s.turn - y < EASE) return;
        s.up = true;
        s.turn = y;
      }
    };
    const steer = () => {
      const dx = stick ? stick.x - stick.ox : 0;
      const dy = stick ? stick.y - stick.oy : 0;
      const air = flying.current();
      const want: Partial<Record<Button, boolean>> = {
        left: dx < -DEAD && -dx > Math.abs(dy) * 0.4,
        right: dx > DEAD && dx > Math.abs(dy) * 0.4,
        // Well above the horizontal: walking never jumps by accident.
        up: !!stick?.up && -dy > Math.abs(dx) * (air ? 0.4 : 0.7),
        charge: dy > UP && dy > Math.abs(dx) * (air ? 0.4 : 1.1),
      };
      for (const d of DIRS) {
        if (want[d]) hands.press(`stick ${d}`, 0, d);
        else hands.release(`stick ${d}`);
      }
    };
    const drop = () => {
      stick = null;
      steer();
      place();
    };
    const stickHandlers = {
      onPointerDown: (e: React.PointerEvent) => {
        alone(e);
        if (stick || e.button > 0) return;
        e.preventDefault();
        hold(e);
        const r = e.currentTarget.getBoundingClientRect();
        // Near an edge the base can't be centred under the thumb; that alone is no direction.
        const ox = Math.max(r.left + STICK_R, Math.min(r.right - STICK_R, e.clientX));
        const oy = Math.max(r.top + STICK_R, Math.min(r.bottom - STICK_R, e.clientY));
        stick = { id: e.pointerId, ox, oy, x: ox, y: oy, fromX: e.clientX, fromY: e.clientY, at: e.timeStamp, turn: oy, up: false };
        place();
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (stick?.id !== e.pointerId) return;
        const dx = e.clientX - stick.ox;
        const dy = e.clientY - stick.oy;
        const pull = Math.min(1, STICK_R / Math.max(1, Math.hypot(dx, dy)));
        stick.x = stick.ox + dx * pull;
        stick.y = stick.oy + dy * pull;
        lift(stick, e.clientY);
        steer();
        place();
      },
      onPointerUp: (e: React.PointerEvent) => {
        if (stick?.id !== e.pointerId) return;
        const dx = e.clientX - stick.fromX;
        const dy = e.clientY - stick.fromY;
        const quick = e.timeStamp - stick.at < FLICK_MS;
        drop();
        if (!quick) return;
        if (flying.current() && Math.hypot(dx, dy) > 24) {
          // A dash in the air goes where the flick went, up and down too.
          if (Math.abs(dx) > Math.abs(dy) * 0.4) hands.tap(0, dx < 0 ? 'left' : 'right', 4);
          if (Math.abs(dy) > Math.abs(dx) * 0.4) hands.tap(0, dy < 0 ? 'up' : 'charge', 4);
          hands.tap(0, 'dash', 4);
        } else if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          hands.tap(0, dx < 0 ? 'left' : 'right', 4);
          hands.tap(0, 'dash', 4);
        } else if (Math.hypot(dx, dy) < 12) {
          if (e.timeStamp - lastTap < DOUBLE_MS) hands.tap(0, 'dash', 4);
          lastTap = e.timeStamp;
        }
      },
      onPointerCancel: (e: React.PointerEvent) => stick?.id === e.pointerId && drop(),
      onLostPointerCapture: (e: React.PointerEvent) => stick?.id === e.pointerId && drop(),
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };

    // ---------------------------------------------------------------- the buttons
    const buttons = () => Array.from(padZone.current?.querySelectorAll<HTMLElement>('[data-pad]') ?? []);
    /** The button under a finger, or the nearest one within reach. One that is held (`kept`) stays held until the finger is
     * well out of it: a thumb that waits for a beam trembles. */
    const under = (x: number, y: number, kept?: Button): Button | null => {
      let best: Button | null = null;
      let near = SLACK;
      for (const el of buttons()) {
        const r = el.getBoundingClientRect();
        const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (d < SLACK && el.dataset.pad === kept) return kept!;
        if (d >= near) continue;
        near = d;
        best = el.dataset.pad as Button;
      }
      return best;
    };
    const set = (id: number, to: Button | null) => {
      const was = fingers.get(id) ?? null;
      if (was === to) return;
      hands.release(`finger ${id}`);
      if (to) {
        fingers.set(id, to);
        hands.press(`finger ${id}`, 0, to);
      } else fingers.delete(id);
      const on = new Set(fingers.values());
      buttons().forEach((el) => (el.dataset.on = String(on.has(el.dataset.pad as Button))));
    };
    /** The first finger on the glass: no other one can still be there, whatever the browser forgot to say. */
    const alone = (e: React.PointerEvent) => {
      if (!e.isPrimary || e.pointerType !== 'touch') return;
      if (stick) drop();
      Array.from(fingers.keys()).forEach((id) => set(id, null));
    };
    const padHandlers = {
      onPointerDown: (e: React.PointerEvent) => {
        alone(e);
        const b = under(e.clientX, e.clientY);
        if (!b || e.button > 0) return;
        e.preventDefault();
        hold(e);
        set(e.pointerId, b);
      },
      // From one button onto the next without lifting the thumb. Between two of them the last one stays down.
      onPointerMove: (e: React.PointerEvent) => {
        if (!fingers.has(e.pointerId)) return;
        const b = under(e.clientX, e.clientY, fingers.get(e.pointerId));
        if (b) set(e.pointerId, b);
      },
      onPointerUp: (e: React.PointerEvent) => set(e.pointerId, null),
      onPointerCancel: (e: React.PointerEvent) => set(e.pointerId, null),
      onLostPointerCapture: (e: React.PointerEvent) => set(e.pointerId, null),
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };
    return { stickHandlers, padHandlers };
  }, [hands]);

  useEffect(() => {
    // Without this an iPhone zooms on a double tap and shows its magnifier on a long press.
    const still = (e: TouchEvent) => e.cancelable && e.preventDefault();
    const zones = [stickZone.current, padZone.current];
    zones.forEach((z) => z?.addEventListener('touchstart', still, { passive: false }));
    return () => zones.forEach((z) => z?.removeEventListener('touchstart', still));
  }, []);

  return { stickZone, padZone, base, knob, ...all };
}
