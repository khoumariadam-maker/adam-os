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
  // Which plain strips can really be drawn. One that is still on its way would leave an empty spot.
  const loaded = useRef(new Set<AnimName>());
  const wanted = useRef<AnimName | null>(null);

  useEffect(() => {
    let live = true;
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    const fetchPlain = (n: AnimName, tries = 3) => {
      if (loaded.current.has(n)) return;
      const img = new Image();
      img.onload = () => {
        loaded.current.add(n);
        if (live && (wanted.current === n || n === 'idle')) bump((v) => v + 1);
      };
      // A bad connection: try again in a moment.
      img.onerror = () => {
        if (live && tries > 1) timers.push(setTimeout(() => fetchPlain(n, tries - 1), 4000));
      };
      img.src = plain(n);
    };
    if (skin === 'classic') {
      setReady(null);
      CORE_ANIMS.forEach((n) => fetchPlain(n));
      // The emotes wait until the page has settled.
      timers.push(setTimeout(() => LATER.forEach((n) => fetchPlain(n)), 6000));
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
        if (!live) return;
        if (!urls.idle) {
          // The outfit didn't arrive: better him in his usual jacket than nobody.
          fetchPlain('idle');
          return;
        }
        setReady({ skin, urls });
        await load(LATER);
        if (live) bump((v) => v + 1);
      })().catch(() => undefined);
    }
    return () => {
      live = false;
      timers.forEach(clearTimeout);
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
      loaded.current.add(a);
    },
    [ready]
  );

  return {
    ensure,
    url: (a) => (ready ? (ready.urls[a] ?? ready.urls.idle ?? plain(a)) : plain(a)),
    has: (a) => {
      if (ready) return !!ready.urls[a];
      if (loaded.current.has(a)) return true;
      wanted.current = a;
      return false;
    },
  };
}
