'use client';

import { useEffect, useRef, useState } from 'react';
import { ART_H, MAX_W, MIN_W } from './art';

/** Below this width the menu and the thumb controls go under the picture instead of over it, unless a phone lies on its side. */
const TALL = 690;
/** The bar with the buttons under the picture. */
export const BAR_H = 36;
/** What two thumbs need under the picture, and the row of buttons between. */
const THUMBS = 292;
/** The row of buttons under the picture of a phone, and the whole menu below it. */
const TOOLS = 53;
const MENU = 376;

/** The largest picture that fits, with whole screen pixels for each art pixel. */
function fit(w: number, h: number) {
  for (let k = Math.floor(h / ART_H); k >= 1; k--) {
    const wide = Math.floor(w / k);
    if (wide >= MIN_W) return { w: Math.min(MAX_W, wide - (wide % 2)), k };
  }
  // A tiny window: smaller than it should be is still better than cut off.
  return { w: MIN_W, k: Math.max(0.5, Math.min(w / MIN_W, h / ART_H)) };
}

/** Measures the room the game has and says how the picture, the bar and the controls share it. */
export function useView(touch: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 320, k: 2, dpr: 1, tall: false, small: false, bar: true, roomy: true });
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const size = () => {
      const [W, H] = [el.clientWidth, el.clientHeight];
      if (!W || !H) return; // minimised
      const dpr = window.devicePixelRatio || 1;
      const tall = W < TALL && (H > W || !touch);
      const room = tall ? Math.max(120, H - (touch ? THUMBS : BAR_H)) : H;
      const { w, k } = fit(W * dpr, room * dpr);
      const bar = !tall && !touch && H - (ART_H * k) / dpr >= BAR_H;
      const high = (ART_H * k) / dpr;
      // Little room for the menu: under the picture on a phone with its browser bars showing, or over a low picture.
      const small = tall ? touch && H - high - TOOLS < MENU : W < TALL || high < 260;
      const roomy = W >= 960;
      setView((v) => (v.w === w && v.k === k && v.dpr === dpr && v.tall === tall && v.small === small && v.bar === bar && v.roomy === roomy ? v : { w, k, dpr, tall, small, bar, roomy }));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    window.addEventListener('resize', size);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', size);
    };
  }, [touch]);
  /** CSS pixels per art pixel. */
  const u = view.k / view.dpr;
  return { root, view, u, css: { width: view.w * u, height: ART_H * u } };
}
export type Look = ReturnType<typeof useView>;
