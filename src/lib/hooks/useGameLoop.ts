'use client';

import { useEffect, useRef } from 'react';

/**
 * Fixed-step loop: `step` runs at an exact rate whatever the screen's refresh rate, `draw` once per
 * frame. Stops while `running` is false and while the tab is hidden.
 */
export function useGameLoop(running: boolean, dt: number, step: () => void, draw: () => void) {
  const cb = useRef({ step, draw });
  cb.current = { step, draw };
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let owed = 0;
    const frame = (now: number) => {
      // Never catch up more than a tenth of a second (a hidden tab, a slow phone).
      owed += Math.min(0.1, (now - last) / 1000);
      last = now;
      while (owed >= dt) {
        cb.current.step();
        owed -= dt;
      }
      cb.current.draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running, dt]);
}
