'use client';

import React, { useEffect, useState } from 'react';
import { DEFAULT_ANIMS, type AnimName } from './anims';
import { SpiderSprite } from './SpiderSprite';
import { skinStrip } from './recolour';

/** One animation in any skin, loading (and recolouring) its strip on demand. */
export const SkinSprite: React.FC<{ skin: string; anim: AnimName; size: number; paused?: boolean; playId?: number }> = ({
  skin,
  anim,
  size,
  paused,
  playId,
}) => {
  const [strip, setStrip] = useState<{ key: string; anim: AnimName; src: string } | null>(null);
  useEffect(() => {
    let live = true;
    skinStrip(skin, anim).then(
      (src) => live && setStrip({ key: `${skin}/${anim}`, anim, src }),
      () => undefined
    );
    return () => {
      live = false;
    };
  }, [skin, anim]);

  // The previous strip stays up until the next one is ready, so nothing flickers.
  if (!strip) return <div aria-hidden="true" style={{ width: size, height: size }} />;
  return <SpiderSprite anim={strip.anim} meta={DEFAULT_ANIMS[strip.anim]} src={strip.src} size={size} paused={paused} playId={playId} />;
};

/** A single still frame of a strip (thumbnails). */
export const SkinStill: React.FC<{ skin: string; anim: AnimName; frame?: number; size: number; className?: string }> = ({
  skin,
  anim,
  frame = 0,
  size,
  className = '',
}) => {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let live = true;
    skinStrip(skin, anim).then((u) => live && setSrc(u), () => undefined);
    return () => {
      live = false;
    };
  }, [skin, anim]);
  return (
    <span
      aria-hidden="true"
      className={`block ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage: src && `url(${src})`,
        backgroundSize: `${DEFAULT_ANIMS[anim].frames * size}px ${size}px`,
        backgroundPosition: `${-frame * size}px 0`,
        backgroundRepeat: 'no-repeat',
      }}
    />
  );
};
