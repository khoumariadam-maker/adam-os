'use client';

import React from 'react';
import { asset } from '@/lib/asset';
import { frameBox, type AnimMeta, type AnimName } from './anims';

interface SpiderSpriteProps {
  anim: AnimName;
  meta: AnimMeta;
  size: number;
  /** Show this one frame instead of playing. */
  frame?: number;
  /** Strip image; defaults to the original look. */
  src?: string;
  flip?: boolean;
  paused?: boolean;
  // Bumping this restarts a one-shot animation (e.g. a second hop).
  playId?: number;
  /** For moves with a start and an end: how often the middle repeats before the end plays (default: forever). */
  loops?: number;
  /** Play only the end (he was in the endless middle and has to get up). */
  ending?: boolean;
  onEnd?: () => void;
  // Strip failed to load: show the single still image instead.
  fallbackSrc?: string;
}

// A run of frames that plays with one CSS animation. A plain move is one run; a move with a start, a
// middle and an end is three, one after the other.
interface Run {
  from: number;
  to: number;
  times: number | 'infinite';
}

const runsOf = ({ frames, loop, from, to }: AnimMeta, loops?: number, ending = false): Run[] => {
  if (from === undefined || to === undefined) return [{ from: 0, to: frames, times: loop ? 'infinite' : 1 }];
  if (ending && to < frames) return [{ from: to, to: frames, times: 1 }];
  const middle: Run = { from, to, times: loops ?? 'infinite' };
  const start: Run[] = from > 0 ? [{ from: 0, to: from, times: 1 }] : [];
  return loops && to < frames ? [...start, middle, { from: to, to: frames, times: 1 }] : [...start, middle];
};

// One CSS keyframe per run length and width; shared by every move with the same numbers.
const keyframeName = (r: Pick<Run, 'from' | 'to'>, width: number) => `msp-${r.from}-${r.to}-${width}`;

export const spriteKeyframes = (metas: AnimMeta[], size: number) => {
  const seen = new Set<string>();
  return metas
    .flatMap((m) => {
      const { width } = frameBox(m, size);
      return runsOf(m, 1).map((r) => {
        const name = keyframeName(r, width);
        if (r.to - r.from < 2 || seen.has(name)) return '';
        seen.add(name);
        // `jump-none` steps stop on both ends, so every stop is a whole frame and the last one holds.
        return `@keyframes ${name}{from{background-position:${-r.from * width}px 0}to{background-position:${-(r.to - 1) * width}px 0}}`;
      });
    })
    .join('');
};

const animationOf = (meta: AnimMeta, width: number, loops?: number, ending?: boolean) => {
  let at = 0;
  return runsOf(meta, loops, ending)
    .map((r) => {
      const n = r.to - r.from;
      const secs = n / meta.fps;
      const css = `${keyframeName(r, width)} ${secs}s steps(${n}, jump-none) ${at}s ${r.times} forwards`;
      at += r.times === 'infinite' ? 0 : secs * r.times;
      return css;
    })
    .join(', ');
};

// Plays one horizontal strip with CSS steps(). `size` is the 64px character box on screen: 128px on
// a desktop (every art pixel is 2x2) and 64px on a phone (1:1). The frame is larger than the box and
// hangs over its edges, so big moves need no extra layout room; only the box takes the pointer.
export const SpiderSprite: React.FC<SpiderSpriteProps> = ({ anim, meta, size, frame, src, flip, paused, playId = 0, loops, ending, onEnd, fallbackSrc }) => {
  const box = frameBox(meta, size);
  const animated = meta.frames > 1 && !paused && frame === undefined;
  const style: React.CSSProperties = fallbackSrc
    ? { inset: 0, backgroundImage: `url(${fallbackSrc})`, backgroundSize: '100% 100%' }
    : {
        ...box,
        backgroundImage: `url(${src ?? asset(`/mascot/v3/${anim}.png`)})`,
        backgroundSize: `${meta.frames * box.width}px ${box.height}px`,
        // Standing still (reduced motion) shows the middle of a scene, not him about to start.
        backgroundPosition: `${-(frame ?? meta.from ?? 0) * box.width}px 0`,
        animation: animated ? animationOf(meta, box.width, loops, ending) : 'none',
      };

  return (
    <div aria-hidden="true" className="relative" style={{ width: size, height: size, transform: flip ? 'scaleX(-1)' : undefined }}>
      <div
        key={`${anim}-${playId}${ending ? '-end' : ''}`}
        data-anim={anim}
        onAnimationEnd={onEnd}
        className="absolute pointer-events-none pixel-art bg-no-repeat"
        style={style}
      />
    </div>
  );
};
