'use client';

import { useEffect, useRef, useState } from 'react';
import { ART_H, stageSize } from './scene';

/** Full screen shows more of the world to the sides, up to this many art pixels. */
const WIDEST = 640;

/** The picture in art pixels, and how many screen pixels each one gets. */
export function useView(full: boolean, touch: boolean) {
  // What has to fit around the picture: on a phone the title, the thumb buttons and the tab bar.
  const around = touch ? 322 : 236;
  const stage = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 427, k: 1, dpr: 1 });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const size = () => {
      const dpr = window.devicePixelRatio || 1;
      const { w, k } = full ? stageSize(el.clientWidth, el.clientHeight, dpr, WIDEST) : stageSize(el.clientWidth - 8, Math.max(240, window.innerHeight - around), dpr);
      setView((v) => (v.w === w && v.k === k && v.dpr === dpr ? v : { w, k, dpr }));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    window.addEventListener('resize', size);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', size);
    };
  }, [full, around]);
  return { stage, view, css: { width: (view.w * view.k) / view.dpr, height: (ART_H * view.k) / view.dpr } };
}
