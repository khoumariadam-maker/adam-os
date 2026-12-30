'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PixelIcon } from './PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { SPIDER_LINES } from './mascot/lines';
import type { TrophyEvent } from '@/lib/trophies';

/** Announces a trophy where Pixel Spider can't: on phones (he hides behind windows) or when he is switched off. */
export const TrophyToast: React.FC = () => {
  const { lang } = useLanguage();
  const [won, setWon] = useState<TrophyEvent | null>(null);
  const [page, setPage] = useState<HTMLElement | null>(null);
  useEffect(() => setPage(document.body), []);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const onWin = (e: Event) => {
      setWon((e as CustomEvent<TrophyEvent>).detail);
      clearTimeout(t);
      t = setTimeout(() => setWon(null), 5000);
    };
    window.addEventListener('adam:trophy', onWin);
    return () => {
      window.removeEventListener('adam:trophy', onWin);
      clearTimeout(t);
    };
  }, []);
  if (!page) return null;
  // On the page itself, not in the desktop, and just above a game that fills the screen (900): that is where trophies are won.
  return createPortal(
    <div role="status" className="fixed inset-x-3 top-3 z-[910] flex justify-center pointer-events-none">
      {won && (
        <p className={`win9x-box-raised px-4 py-3 text-[12px] text-text flex items-center gap-2 ${lang === 'ar' ? 'font-body' : 'font-pixel'}`}>
          <PixelIcon name="trophy" /> {(won.skin ? SPIDER_LINES[lang].trophySkin : SPIDER_LINES[lang].trophy)(won.name[lang])}
        </p>
      )}
    </div>,
    page
  );
};
