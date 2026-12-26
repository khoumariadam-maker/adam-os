'use client';

import { useEffect, useState } from 'react';

type WithKeyboard = Navigator & { keyboard?: { getLayoutMap?: () => Promise<ReadonlyMap<string, string>> } };

/** The letters on this visitor's own keyboard, where the browser tells (Chrome and Edge do). */
export function useLayoutMap() {
  const [layout, setLayout] = useState<ReadonlyMap<string, string> | null>(null);
  useEffect(() => {
    let live = true;
    (navigator as WithKeyboard).keyboard?.getLayoutMap?.().then(
      (m) => live && setLayout(m),
      () => undefined // Not allowed here: the usual letters are shown.
    );
    return () => {
      live = false;
    };
  }, []);
  return layout;
}
