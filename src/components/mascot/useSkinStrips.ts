'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { ANIM_NAMES, CORE_ANIMS, ON_DEMAND, type AnimName } from './anims';

type Urls = Partial<Record<AnimName, string>>;

const LATER = ANIM_NAMES.filter((n) => !CORE_ANIMS.includes(n) && !ON_DEMAND.has(n));

const plain = (a: AnimName) => asset(`/mascot/v3/${a}.png`);

/**
 * Strip URLs for the current skin. The original look is served straight from the files; other skins
 * load recolour.ts on demand. Until a new skin's basic moves are ready the old one stays on.
 */
export function useSkinStrips(skin: string): {
  url: (a: AnimName) => string;
  has: (a: AnimName) => boolean;
  /** Fetches a scene that isn't loaded up front; resolves when it can be shown (or can't be had). */
  ensure: (a: AnimName) => Promise<void>;
} {
  const [ready, setReady] = useState<{ skin: string; urls: Urls } | null>(null);
  const [, bump] = useState(0);
  const missing = useRef<Urls>({});

  useEffect(() => {
    let live = true;
    let idle: ReturnType<typeof setTimeout>;
    if (skin === 'classic') {
      setReady(null);
      const load = (names: readonly AnimName[]) =>
        names.forEach((n) => {
          const img = new Image();
          img.onerror = () => {
            missing.current[n] = '1';
            if (live) bump((v) => v + 1);
          };
          img.src = plain(n);
        });
      load(CORE_ANIMS);
      // The emotes wait until the page has settled.
      idle = setTimeout(() => load(LATER), 6000);
    } else {
      (async () => {
        const { skinStrip } = await import('./recolour');
        const urls: Urls = {};
        const load = (names: readonly AnimName[]) =>
          Promise.all(
            names.map((n) =>
              skinStrip(skin, n).then(
                (u) => (urls[n] = u),
                () => undefined
              )
            )
          );
        await load(CORE_ANIMS);
        if (!live || !urls.idle) return;
        setReady({ skin, urls });
        await load(LATER);
        if (live) bump((v) => v + 1);
      })().catch(() => undefined);
    }
    return () => {
      live = false;
      clearTimeout(idle);
    };
  }, [skin]);

  const ensure = useCallback(
    async (a: AnimName) => {
      if (!ON_DEMAND.has(a)) return;
      if (ready) {
        if (ready.urls[a]) return;
        const { skinStrip } = await import('./recolour');
        ready.urls[a] = await skinStrip(ready.skin, a);
        return;
      }
      const img = new Image();
      img.src = plain(a);
      await img.decode();
    },
    [ready]
  );

  return {
    ensure,
    url: (a) => (ready ? (ready.urls[a] ?? ready.urls.idle ?? plain(a)) : plain(a)),
    has: (a) => (ready ? !!ready.urls[a] : !missing.current[a]),
  };
}
