// On a phone a box at the bottom of the screen would hide the mascot, so he stands on it instead.
// Mark the box (one that doesn't move) with data-ledge and call moveLedge() when it comes or goes.

const EVENT = 'adam_os:ledge';

/** The top edge of that box, or null when there is none. */
export const ledgeTop = (): number | null => document.querySelector('[data-ledge]')?.getBoundingClientRect().top ?? null;

/** The top edge of the taskbar or tab bar he walks on. Measured, because a phone's own idea of its height can be off. */
export const floorTop = (): number | null => {
  const r = document.querySelector('[data-floor]')?.getBoundingClientRect();
  return r && r.height > 0 ? r.top : null;
};

export const moveLedge = () => {
  window.dispatchEvent(new Event(EVENT));
};

export function onLedge(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

/** The floor he needs beside the window of Fight.exe to watch from there, in px. With less he stays away. */
export const RINGSIDE = 110;
