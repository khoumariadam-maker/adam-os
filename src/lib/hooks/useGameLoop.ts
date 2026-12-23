'use client';

import { useEffect, useRef } from 'react';

/**
 * Fixed-step loop: `step` runs at an exact rate whatever the screen's refresh rate, `draw` once per
 * frame. A phone with a fast screen (90 or 120 Hz) that can't keep up draws every other frame instead of
 * dropping some at random. Stops while `running` is false and while the tab is hidden.
 */
export function useGameLoop(running: boolean, dt: number, step: () => void, draw: () => void) {
  const cb = useRef({ step, draw });
  cb.current = { step, draw };
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let owed = 0;
    // Smoothed, in ms: the time between two frames of the screen, and the time the game needs for one.
    let gap = 16;
    let cost = 0;
    let skipped = false;
    const frame = (now: number) => {
      const began = performance.now();
      gap += (Math.min(50, now - last) - gap) * 0.05;
      // Never catch up more than a tenth of a second (a hidden tab, a slow phone).
      owed += Math.min(0.1, (now - last) / 1000);
      last = now;
      while (owed >= dt) {
        cb.current.step();
        owed -= dt;
      }
      skipped = !skipped && gap < 12.5 && cost > gap * 0.4;
      if (!skipped) {
        cb.current.draw();
        cost += (performance.now() - began - cost) * 0.05;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running, dt]);
}
