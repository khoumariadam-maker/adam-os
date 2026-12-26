// The picture of Fight.exe. Everything is drawn in code: no image files. The rest of the game only uses what
// is exported here.

import type { FighterId } from '@/lib/games/fight';
import { glowFor } from './cast';
import { CELL_W } from './cel';
import { EYES, face, lineJob, paint } from './cutin';
import { dust, kept, ripple, shield, star } from './pics';
import { shotJobs } from './shots';
import { veil } from './scene';
import { breathe, ready } from './sprites';
import { layerJobs, light } from './stage';

export { follow } from './follow';
export { BAND } from './cutin';
export { ART_H, drawScene, MAX_W, MIN_W } from './scene';
export { FLASH_GAP, MAX_SHAKE, newShow, type Show } from './show';
export { FLOOR } from './stage';

const painted = new Set<string>();
/** Paints a list of small pictures, one per turn of the page, and only the first time. */
async function paintAll(name: string, jobs: ReadonlyArray<() => void>): Promise<void> {
  if (painted.has(name)) return;
  painted.add(name);
  for (const job of jobs) {
    await breathe();
    job();
  }
}

/** Paints sprites a few at a time before they are needed, so a fight never stutters. Resolves when done. */
export async function prepare(fighters: readonly FighterId[]): Promise<void> {
  if (typeof document === 'undefined') return;
  await paintAll('all', [...layerJobs, ...shotJobs, lineJob, veil, () => dust('slate', 'silk'), () => shield('slate', 'silk', false), () => shield('slate', 'silk', true)]);
  for (const [i, id] of Array.from(fighters.entries())) {
    const twin = i === 1 && fighters[0] === id;
    const [main] = glowFor(id, twin);
    const jobs = [1, 2, 3].flatMap((n) => [() => star(18, 7, main, 'yellow', n), () => star(31, 9, main, 'yellow', n)]);
    await paintAll(id + twin, [...jobs, () => ripple(main, 'white'), () => star(64, 12, main, 'white', 4), () => light(main)]);
    await paintAll(`${id}${i}${twin}`, [() => face(id, i ? -1 : 1, twin)]);
  }
  // The side each starts on first; the other one follows while the fight is on.
  for (const [i, id] of Array.from(fighters.entries())) await ready(id, i ? -1 : 1);
  fighters.forEach((id, i) => void ready(id, i ? 1 : -1));
}

/** A fighter's head and shoulders for the select screen, 48 x 48 art pixels. Better than turning the picture round in
 * the page: light and numbers stay as they should. */
export function drawPortrait(g: CanvasRenderingContext2D, id: FighterId, side: 1 | -1 = 1, twin = false): void {
  const p = kept(`portrait${id}${side}${twin}`, () => [paint(id, { look: id === 'null' || id === 'spider' ? 'calm' : 'focus' }, side, twin)])[0];
  const [x, y] = EYES[id];
  g.imageSmoothingEnabled = false;
  g.drawImage(p, side > 0 ? x - 28 : CELL_W - x - 20, y - (id === 'watchdog' ? 18 : 24), 48, 48, 0, 0, 48, 48);
}
