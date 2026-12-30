// The picture of Fight.exe. Everything is drawn in code: no image files. The rest of the game only uses what
// is exported here.

import type { FighterId, StageId } from '@/lib/games/fight';
import { CAST, glowFor } from './cast';
import { CELL_W } from './cel';
import { eyesOf, face, lineJob, paint } from './cutin';
import type { Glow } from './fx';
import { age, dust, kept, ripple, shield, star } from './pics';
import { crackJobs, rockJob } from './rocks';
import { close, flatRing, glint, hoop, spray } from './sparks';
import { breathe, keep, LOADING, nextFrame, PLAYING, ready } from './sprites';
import { layerJobs, light } from './stage';

export { follow } from './follow';
export { BAND, FINAL_BAND } from './cutin';
export { ART_H, drawScene, MAX_W, MIN_W } from './scene';
export { FLASH_GAP, MAX_SHAKE, newShow, type Show } from './show';
export { FLOOR } from './fx';
export { digitsPath } from './glyphs';
export { drawStageThumb, THUMB } from './stage';

const always = () => true;
/** Paints a list of small pictures, a few milliseconds at a time: one after the other while a fight waits for them, or
 * (`slowly`) a little with every picture on the screen while one is on. What is there already costs nothing. */
async function paintAll(jobs: ReadonlyArray<() => void>, slowly = false, goes: () => boolean = always): Promise<void> {
  for (let i = 0; i < jobs.length; ) {
    await (slowly ? nextFrame() : breathe());
    if (!goes()) return;
    const until = performance.now() + (slowly ? PLAYING : LOADING);
    do jobs[i++](); while (i < jobs.length && performance.now() < until);
  }
}

/** The pictures of his blows in one of his lights. */
const blows = (stage: StageId, [main, bright, dark]: Glow): Array<() => void> => {
  const second = bright === 'white' ? 'yellow' : bright;
  return [
    ...[1, 2, 3].flatMap((n) => [() => void star(18, 7, main, second, n), () => void star(31, 9, main, second, n), () => void star(25, 7, main, second, n)]),
    ...(['flat', 'rise', 'up', 'down'] as const).flatMap((way) => [() => void spray(way, true, main, second), () => void spray(way, false, main, second)]),
    () => void ripple(main, 'white'), () => void flatRing(main, dark), () => void flatRing(main, 'white'), () => void hoop(main, 'white'), () => void hoop(main, dark),
    () => void star(64, 12, main, 'white', 4), () => void light(stage, main), () => void glint(main), () => void close(main), ...crackJobs(main),
  ];
};
/** What every fight needs, whoever is in it. */
const COMMON: Array<() => void> = [
  lineJob, () => void dust('slate', 'silk'), () => void shield('slate', 'silk', false), () => void shield('slate', 'silk', true),
  () => void star(31, 9, 'slate', 'white', 2), () => void star(31, 9, 'slate', 'white', 3), () => void ripple('slate', 'white'), () => void flatRing('slate', 'white'), () => void glint('slate'),
];
/** What comes later, if at all. */
const RARE: Array<() => void> = [
  () => void shield('yellow', 'warn', true), () => void hoop('yellow', 'white'), () => void glint('yellow'),
  () => void star(31, 9, 'red', 'yellow', 5), () => void ripple('red', 'white'), () => void star(44, 11, 'red', 'yellow', 9),
  () => void star(31, 9, 'lavender', 'white', 3), () => void star(44, 11, 'lavender', 'white', 9), () => void ripple('lavender', 'white'),
];

/** Only the latest call goes on painting. */
let turn = 0;
/** Paints the pictures of a fight before they are needed, a few milliseconds at a time. Resolves when the opening seconds
 * are ready; the other sides, the rare moves and the forms follow, a little with every picture, while the fight is on. */
export async function prepare(fighters: readonly FighterId[], stage: StageId = 'board'): Promise<void> {
  if (typeof document === 'undefined') return;
  const mine = ++turn;
  const goes = () => mine === turn;
  keep(fighters);
  age();
  await paintAll([...layerJobs(stage), rockJob(stage)]);
  await paintAll(COMMON);
  const all = Array.from(fighters.entries());
  const twin = (i: number) => i === 1 && fighters[0] === fighters[1];
  for (const [i, id] of all) await paintAll([...blows(stage, glowFor(id, twin(i))), ...CAST[id].fx.jobs]);
  // The side each starts on first.
  for (const [i, id] of all) await ready(id, i ? -1 : 1, false, 'first', true, goes);
  void (async () => {
    await paintAll(RARE, true, goes);
    for (const [i, id] of all) await paintAll([() => void face(id, i ? -1 : 1, twin(i)), () => void face(id, i ? -1 : 1, twin(i), true)], true, goes);
    for (const [i, id] of all) await ready(id, i ? 1 : -1, false, 'first', false, goes);
    for (const [i, id] of all) await ready(id, i ? -1 : 1, false, 'all', false, goes);
    for (const [i, id] of all) await paintAll(blows(stage, glowFor(id, twin(i), true)), true, goes);
    for (const [i, id] of all) await ready(id, i ? -1 : 1, true, 'first', false, goes);
    for (const [form, back] of [[false, true], [true, true], [true, false]] as const) for (const [i, id] of all) await ready(id, (i ? -1 : 1) * (back ? -1 : 1) as 1 | -1, form, 'all', false, goes);
  })();
}
/** For checks: what the kept drawings cost. */
export { kept as memory } from './sprites';
export { picBytes } from './pics';

/** A fighter's head and shoulders for the select screen, 48 x 48 art pixels. Better than turning the picture round in
 * the page: light and numbers stay as they should. */
export function drawPortrait(g: CanvasRenderingContext2D, id: FighterId, side: 1 | -1 = 1, twin = false): void {
  const p = kept(`portrait${id}${side}${twin}`, () => [paint(id, { look: id === 'null' || id === 'spider' ? 'calm' : 'focus' }, side, twin)])[0];
  const [x, y] = eyesOf(id);
  g.imageSmoothingEnabled = false;
  g.drawImage(p, side > 0 ? x - 28 : CELL_W - x - 20, y - (id === 'watchdog' ? 18 : 24), 48, 48, 0, 0, 48, 48);
}
