'use client';

import React from 'react';
import { asset } from '@/lib/asset';
import { FRAME_SCALE, type AnimMeta, type AnimName } from './anims';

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
  onEnd?: () => void;
  // Strip failed to load: show the single still image instead.
  fallbackSrc?: string;
}

// One CSS keyframe per strip length; shared by every animation with that many frames.
const keyframeName = (frames: number, size: number, loop: boolean) => `msp-${frames}-${size}-${loop ? 'l' : 'o'}`;

export const spriteKeyframes = (lengths: Array<{ frames: number; loop: boolean }>, size: number) => {
  const seen = new Set<string>();
  return lengths
    .filter(({ frames, loop }) => {
      const name = keyframeName(frames, size, loop);
      return frames > 1 && !seen.has(name) && seen.add(name);
    })
    .map(({ frames, loop }) => {
      // Loops step through all frames and wrap. One-shots use jump-none, which stops on both ends:
      // N steps over N-1 frame widths, so every stop is a whole frame and the last one holds.
      const end = (loop ? frames : frames - 1) * size * FRAME_SCALE;
      return `@keyframes ${keyframeName(frames, size, loop)}{from{background-position:0 0}to{background-position:-${end}px 0}}`;
    })
    .join('');
};

// Plays one horizontal strip with CSS steps(). `size` is the 64px character box on screen: 128px on
// a desktop (every art pixel is 2x2) and 64px on a phone (1:1). The frame is larger than the box and
// hangs over its edges, so big moves need no extra layout room; only the box takes the pointer.
export const SpiderSprite: React.FC<SpiderSpriteProps> = ({ anim, meta, size, frame, src, flip, paused, playId = 0, onEnd, fallbackSrc }) => {
  const { frames, fps, loop } = meta;
  const full = size * FRAME_SCALE;
  const inset = (size - full) / 2;
  const animated = frames > 1 && !paused && frame === undefined;
  const style: React.CSSProperties = fallbackSrc
    ? { inset: 0, backgroundImage: `url(${fallbackSrc})`, backgroundSize: '100% 100%' }
    : {
        left: inset,
        top: inset,
        width: full,
        height: full,
        backgroundImage: `url(${src ?? asset(`/mascot/v3/${anim}.png`)})`,
        backgroundSize: `${frames * full}px ${full}px`,
        backgroundPosition: `${-(frame ?? 0) * full}px 0`,
        animation: animated
          ? `${keyframeName(frames, size, loop)} ${frames / fps}s ${loop ? `steps(${frames})` : `steps(${frames}, jump-none)`} ${
              loop ? 'infinite' : '1 forwards'
            }`
          : 'none',
      };

  return (
    <div aria-hidden="true" className="relative" style={{ width: size, height: size, transform: flip ? 'scaleX(-1)' : undefined }}>
      <div
        key={`${anim}-${playId}`}
        data-anim={anim}
        onAnimationEnd={onEnd}
        className="absolute pointer-events-none pixel-art bg-no-repeat"
        style={style}
      />
    </div>
  );
};
