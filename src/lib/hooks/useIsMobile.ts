'use client';

import { useEffect, useState } from 'react';

export const MOBILE_BREAKPOINT = 768;

// Phone layout: narrow screens, plus phones held sideways (touch screen with a short viewport),
// which are wider than the breakpoint but far too short for draggable desktop windows.
export const PHONE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px), (pointer: coarse) and (max-height: 500px)`;

export const isPhoneViewport = (): boolean =>
  typeof window !== 'undefined' &&
  (typeof window.matchMedia === 'function' ? window.matchMedia(PHONE_QUERY).matches : window.innerWidth < MOBILE_BREAKPOINT);

export const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState<boolean>(isPhoneViewport);

  useEffect(() => {
    const check = () => setIsMobile(isPhoneViewport());
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  return isMobile;
};
