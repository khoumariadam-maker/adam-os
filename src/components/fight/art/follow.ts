// The picture's own memory of the fight, one step at a time: what happened (react.ts), what goes on (live.ts), and the camera.

import { RULES, type Fighter, type World } from '@/lib/games/fight';
import { boost } from './boost';
import { camera, focus, outside } from './camera';
import { CAST } from './cast';
import { rollOn, strain } from './knot';
import { live, liveShots } from './live';
import { react } from './react';
import { advance, flash, type Show } from './show';

export { camera } from './camera';

/** Half of a body that lies or flies: this much room it needs to the edge of the stage. */
const LYING = 47;
function tuckIn(s: Show, f: Fighter): void {
  // Whoever goes through a broken wall is let go.
  const flat = !outside(f) && (f.state === 'launched' || f.state === 'down');
  const want = flat ? Math.max(LYING, Math.min(RULES.STAGE_W - LYING, f.x)) - f.x : 0;
  s.tuck[f.side] += Math.max(-2, Math.min(2, want - s.tuck[f.side]));
}

const busy = (f: Fighter) => f.state === 'attack' && (f.move === 'super' || f.move === 'final');
/** How far the stage steps back behind what matters now, 0 to 3. */
function darkness(s: Show, w: World): number {
  if (w.flash?.kind === 'overclock') return w.fighters[w.flash.side].t < RULES.FORM_AT + 14 ? 3 : 2;
  if (s.ko && s.ko.t < RULES.KO_FREEZE + RULES.KO_SLOW) return 2;
  if (w.struggle || w.flash || w.fighters.some(busy)) return 2;
  return s.rush.left > 4 ? 1 : 0;
}

export function follow(s: Show, w: World, calm: boolean, viewW: number): void {
  advance(s);
  for (const e of w.events) {
    react(s, w, e, calm, viewW);
    if ('side' in e) CAST[w.fighters[e.side].id].fx.react?.(s, w, e, w.fighters[e.side], calm, viewW);
  }
  for (const f of w.fighters) {
    live(s, w, f, calm);
    CAST[f.id].fx.live?.(s, w, f, calm);
    tuckIn(s, f);
    if (f.state === 'overclock' && w.stop === 0) boost(s, w, f, calm);
  }
  liveShots(s, w, calm);
  if (w.struggle) strain(s, w, calm);
  if (s.roll) rollOn(s, w, calm);
  if (s.band) {
    s.band.t++;
    if (!w.flash || w.flash.kind === 'overclock') s.band = null;
  }
  // The slow fall is over: one last light, and the picture goes back to its place under it.
  if (s.ko?.t === RULES.KO_FREEZE + 40) flash(s, 'lavender', 3, calm);
  const dark = darkness(s, w);
  s.dim = calm ? dark : s.dim + Math.max(-0.2, Math.min(0.34, dark - s.dim));
  focus(s, w, calm);
  camera(s, w, viewW, w.phase === 'intro' && w.t < 2);
}
