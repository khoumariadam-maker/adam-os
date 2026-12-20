// The first-visit tour: shown once, then available again from Ctrl+K and the terminal (`tour`).

import { readStorage, writeStorage } from './storage';

export const TOUR_KEY = 'adam_os_tour_v1';
const START_EVENT = 'adam:start-tour';

export const tourSeen = (): boolean => readStorage(TOUR_KEY) !== null;
export const markTourSeen = (): void => writeStorage(TOUR_KEY, 'done');

// The tour is its own chunk; a request made before it has loaded waits here.
let pending = false;

/** Starts the tour now (skips the "New here?" offer). */
export const startTour = (): void => {
  pending = true;
  window.dispatchEvent(new Event(START_EVENT));
};

/** Calls `cb` for every start request, including one made before the tour mounted. */
export const onStartTour = (cb: () => void): (() => void) => {
  const run = () => {
    pending = false;
    cb();
  };
  if (pending) run();
  window.addEventListener(START_EVENT, run);
  return () => window.removeEventListener(START_EVENT, run);
};
