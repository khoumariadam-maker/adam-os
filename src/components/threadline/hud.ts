// Hearts, the Overclock meter, what he is carrying and the boss's strength: drawn in the game's own pixels.

import { bossLife, GIFT_TIME, legAt, progress, SKILLS, type World } from '@/lib/games/threadline';
import { box, INK, line, type Ctx, type Pic } from './kit';
import { inked, stamp, type Things } from './things';

export interface Hud {
  heart: Pic;
  empty: Pic;
  bolt: Pic;
  spider: Pic;
}
const HEART = ['.##...##.', '#PP#.####', '#P#######', '#########', '.#######.', '..#####..', '...###...', '....#....'];
export const hud = (): Hud => ({
  heart: inked(13, 12, (g) => stamp(g, HEART, 2, 2, { '#': '#ff3a66', P: '#ffd0da' })),
  empty: inked(13, 12, (g) => stamp(g, HEART, 2, 2, { '#': '#343974', P: '#343974' })),
  bolt: inked(11, 14, (g) => stamp(g, ['....##', '...##.', '..##..', '.####.', '...##.', '..##..', '.##...', '.#....'], 2, 3, { '#': '#ffe55c' })),
  spider: inked(11, 9, (g) => stamp(g, ['#.###.#', '.#####.', '#######', '.#####.', '#.#.#.#'], 2, 2, { '#': '#c3c6ed' })),
});

function bar(g: Ctx, x: number, y: number, w: number, h: number, fill: number, colours: [string, string, string]) {
  box(g, x - 1, y, w + 2, h, INK);
  box(g, x, y - 1, w, h + 2, INK);
  box(g, x, y, w, h, '#1e214a');
  const full = Math.round(w * Math.max(0, Math.min(1, fill)));
  box(g, x, y, full, h, colours[1]);
  box(g, x, y, full, 1, colours[0]);
  box(g, x, y + h - 1, full, 1, colours[2]);
}

export function drawHud(g: Ctx, h: Hud, t: Things, w: World, viewW: number, shown: { bossLife: number }, calm: boolean) {
  // Hearts: the ones he can lose, and any extra he found.
  const slots = Math.max(SKILLS[w.skill].hearts, w.hearts);
  const throb = !calm && w.hearts === 1 && slots > 1 && Math.floor(w.time * 4) % 2 ? 1 : 0;
  for (let i = 0; i < slots; i++) g.drawImage(i < w.hearts ? h.heart : h.empty, 4 + i * 12, 4 - (i < w.hearts ? throb : 0));
  let x = 8 + slots * 12;
  const small = (kind: 'shield' | 'magnet' | 'gloves', left: number) => {
    g.drawImage(t.gifts[kind][0], 6, 7, 11, 11, x, 4, 11, 11);
    if (left < 1) box(g, x, 16, Math.max(1, Math.round(11 * left)), 1, '#ffffff');
    x += 14;
  };
  if (w.shield) small('shield', 1);
  if (w.magnet > 0) small('magnet', w.magnet / GIFT_TIME.magnet);
  if (w.gloves > 0) small('gloves', w.gloves / GIFT_TIME.gloves);

  // The Overclock meter, under the hearts.
  const ready = w.meter >= 1 && w.over <= 0;
  const hot = ready && !calm && Math.floor(w.time * 3) % 2;
  g.drawImage(h.bolt, 3, 17);
  bar(g, 15, 21, 52, 5, w.meter, w.over > 0 || hot ? ['#ffffff', '#fff6b8', '#ffe55c'] : ['#fff6b8', '#ffe55c', '#c9a227']);

  if (w.mode !== 'story') return;
  // Top middle; on a phone held upright the buttons sit there, so it goes under the meter.
  const narrow = viewW < 330;
  const wide = narrow ? 90 : 110;
  const left = narrow ? 15 : Math.round(viewW / 2 - wide / 2) + 26;
  const top = narrow ? 28 : 0;
  if (w.boss) {
    shown.bossLife += (bossLife(w.boss) - shown.bossLife) * 0.12;
    bar(g, left, top + 6, wide, 7, shown.bossLife, ['#ffd0da', '#ff3a66', '#a01c40']);
    for (const k of [1 / 3, 2 / 3]) box(g, left + Math.round(wide * k), top + 5, 1, 9, INK);
    return;
  }
  shown.bossLife = 1;
  if (w.won) return;
  // How far to the boss.
  const u = progress(w);
  bar(g, left, top + 8, wide, 3, u, ['#a3aaff', '#4d58ff', '#212cf4']);
  g.drawImage(h.spider, left + Math.round(wide * u) - 5, top + 5);
  const end = left + wide + 3;
  box(g, end, top + 4, 11, 11, INK);
  box(g, end + 1, top + 5, 9, 9, '#ff3a66');
  line(g, end + 3, top + 7, end + 4, top + 8, '#ffffff');
  line(g, end + 7, top + 7, end + 6, top + 8, '#ffffff');
  box(g, end + 3, top + 10, 5, 2, legAt(w, w.x) % 2 ? '#ffffff' : '#ffe55c');
}

