'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/** A phone held sideways. */
export const SIDEWAYS = '(orientation: landscape) and (max-height: 500px) and (pointer: coarse)';

/**
 * Lets one element fill the screen without ever being rebuilt: it lives in a host node that moves between
 * its place in the window and the page itself. (The window slides in with a transform, which would trap a
 * fixed element.) Turning a phone sideways fills the screen, turning it back returns to the window.
 * iPhones don't allow real full screen for a game, so there it covers the whole page instead.
 */
export function useFullScreen(active: boolean, onTurn: () => void) {
  const [host] = useState(() => (typeof document === 'undefined' ? null : document.createElement('div')));
  const slot = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const real = useRef(false);
  const turned = useRef(onTurn);
  turned.current = onTurn;

  useLayoutEffect(() => {
    if (!host) return;
    const at = full ? document.body : slot.current;
    if (at && host.parentNode !== at) at.appendChild(host);
    host.className = full ? 'fixed inset-0 z-[900] overscroll-none' : 'contents';
    if (full) host.dataset.overlayOpen = 'true';
    else delete host.dataset.overlayOpen;
  }, [host, full]);
  useEffect(() => () => host?.remove(), [host]);

  /** Browsers only allow this right after a tap or a turn of the phone; without it the page overlay stays. */
  const ask = useCallback(() => {
    // The whole page, not the host: toasts and the custom cursor stay visible on top of the game.
    const page = document.documentElement;
    if (document.fullscreenElement || typeof page.requestFullscreen !== 'function') return;
    page.requestFullscreen({ navigationUI: 'hide' }).then(
      () => (real.current = true),
      () => undefined
    );
  }, []);

  const enter = useCallback(() => {
    setFull(true);
    // After React has moved the host to the page.
    setTimeout(ask, 0);
  }, [ask]);
  const leave = useCallback(() => {
    setFull(false);
    real.current = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  }, []);

  useEffect(() => {
    const end = () => {
      if (document.fullscreenElement || !real.current) return;
      real.current = false;
      turned.current();
      setFull(false);
    };
    document.addEventListener('fullscreenchange', end);
    return () => document.removeEventListener('fullscreenchange', end);
  }, []);

  useEffect(() => {
    if (!active) return;
    const m = window.matchMedia(SIDEWAYS);
    const turn = () => {
      turned.current();
      if (m.matches) enter();
      else leave();
    };
    // Opened while the phone is already sideways: no tap yet, so real full screen waits for Start.
    if (m.matches) setFull(true);
    m.addEventListener('change', turn);
    return () => m.removeEventListener('change', turn);
  }, [active, enter, leave]);

  // Closing or covering the window ends full screen too.
  useEffect(() => {
    if (!active && full) leave();
  }, [active, full, leave]);

  return { host, slot, full, enter, leave, ask };
}
