'use client';

import React, { useEffect, useRef } from 'react';
import type { FighterId } from '@/lib/games/fight';
import { drawPortrait, prepare } from './art';

/** A fighter's head, 48 x 48 art pixels. `mirror` looks left; it is drawn that way, so Watchdog's number still reads. `twin` wears his second colours. The frame round it is dark in both themes, like the game. */
export const Portrait: React.FC<{ id: FighterId; size?: number; mirror?: boolean; twin?: boolean; className?: string }> = ({ id, size = 48, mirror, twin, className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const paint = () => {
      const g = live && ref.current?.getContext('2d');
      if (!g) return;
      g.clearRect(0, 0, 48, 48);
      drawPortrait(g, id, mirror ? -1 : 1, twin);
    };
    paint();
    // Whatever wasn't painted yet is there a moment later.
    prepare([id]).then(paint, () => undefined);
    return () => {
      live = false;
    };
  }, [id, mirror, twin]);
  return (
    <canvas
      ref={ref}
      width={48}
      height={48}
      aria-hidden="true"
      className={`block shrink-0 pixel-art ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
