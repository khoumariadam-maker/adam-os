'use client';

import React, { useEffect, useRef } from 'react';
import type { FighterId, StageId } from '@/lib/games/fight';
import { drawPortrait, drawStageThumb, THUMB } from './art';

/** Pictures that have been painted once are there at once. The first time they come one per turn of the page, so opening
 * the menu with its eight faces and four places never stalls it. */
const seen = new Set<string>();
const line: Array<() => void> = [];
const next = () => {
  line.shift()?.();
  if (line.length) setTimeout(next, 0);
};
const queue = (name: string, job: () => void) => {
  if (seen.has(name)) return job();
  line.push(() => {
    seen.add(name);
    job();
  });
  if (line.length === 1) setTimeout(next, 0);
};

/** A small canvas that is painted once, when its turn comes. */
const Pic: React.FC<{ name: string; w: number; h: number; draw: (g: CanvasRenderingContext2D) => void; className: string; style?: React.CSSProperties }> = ({ name, w, h, draw, className, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    queue(name, () => {
      const g = live && ref.current?.getContext('2d');
      if (!g) return;
      g.clearRect(0, 0, w, h);
      draw(g);
    });
    return () => {
      live = false;
    };
    // The name says everything about the picture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, w, h]);
  return <canvas ref={ref} width={w} height={h} aria-hidden="true" className={className} style={style} />;
};

/** A fighter's head, 48 x 48 art pixels. `mirror` looks left; it is drawn that way, so Watchdog's number still reads. `twin` wears his second colours. The frame round it is dark in both themes, like the game. */
export const Portrait: React.FC<{ id: FighterId; size?: number; mirror?: boolean; twin?: boolean; className?: string }> = ({ id, size = 48, mirror, twin, className = '' }) => (
  <Pic name={`${id}${!!mirror}${!!twin}`} w={48} h={48} draw={(g) => drawPortrait(g, id, mirror ? -1 : 1, twin)} className={`block shrink-0 pixel-art ${className}`} style={{ width: size, height: size }} />
);

/** A place, small. It fills its frame; the frame decides how much of it shows. */
export const PlacePic: React.FC<{ id: StageId; className?: string }> = ({ id, className = '' }) => (
  <Pic name={`place ${id}`} w={THUMB.w} h={THUMB.h} draw={(g) => drawStageThumb(g, id)} className={`block w-full h-full object-cover ${className}`} />
);
