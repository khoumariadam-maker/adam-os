// Turns what happens in the fight into what is seen: every event gets its sparks, dust, light and shake.

import { SHOTS, type FightEvent, type Side, type World } from '@/lib/games/fight';
import { glowOf } from './cast';
import { hit, puff, rubble, scatter, sparks, wallHit } from './hits';
import { burstKnot } from './knot';
import { ripple, shield, star } from './pics';
import { bit, bolt, burst, flash, ghost, pulse, rnd, rock, slam, streak, sweep, type Show } from './show';
import { close, flatRing, glint, hoop, spray } from './sparks';
import { crumbs } from './stage';

/** Craters that stay in the floor. */
const HOLES = 6;

export function react(s: Show, w: World, e: FightEvent, calm: boolean, viewW: number): void {
  const glowBy = (side: Side) => glowOf(w, side);
  switch (e.type) {
    case 'round': return sweep(s);
    case 'hit': return hit(s, w, e, calm);
    case 'wall': return wallHit(s, w, e, calm);
    case 'block': {
      const f = w.fighters[e.side];
      const heavy = e.kind !== 'light' && e.kind !== 'shot' && e.kind !== 'trip';
      const y = f.y > 0 ? f.y + 40 : Math.max(f.y + 40, 36);
      burst(s, shield('slate', 'silk', heavy), f.x + f.face * 19, y, 3);
      sparks(s, e.x, e.y, heavy ? 8 : 4, 2.6, f.face, 'white', 'slate');
      if (heavy) {
        rock(s, 2, calm);
        if (f.y <= 0) puff(s, f.x, -f.face);
      }
      break;
    }
    case 'perfect': {
      const f = w.fighters[e.side];
      const x = f.x + f.face * 18;
      burst(s, shield('yellow', 'warn', true), x + f.face, f.y + 40, 4);
      burst(s, hoop('yellow', 'white'), x + f.face * 6, f.y + 40, 3);
      burst(s, glint('yellow'), x + f.face * 4, f.y + 62, 3);
      sparks(s, e.x, e.y, 14, 4, f.face, 'white', 'yellow');
      flash(s, 'yellow', 2, calm);
      break;
    }
    case 'guardbreak': {
      const f = w.fighters[e.side];
      burst(s, star(31, 9, 'red', 'yellow', 5), e.x, e.y, 3);
      burst(s, ripple('red', 'white'), e.x, e.y, 3, false, true);
      // The shield comes down in pieces, pins and all.
      for (let i = 0; i < 20; i++) bit(s, f.x + f.face * 16, f.y + 14 + i * 3, f.face * rnd(2, -3.4), rnd(4, 0.4), 34 + rnd(16), 2 + (i % 4), i % 3 ? 'slate' : 'white', i % 4 ? 'silk' : 'red', 0.2, true);
      if (!calm) for (const d of [1, -1]) bolt(s, f.x + f.face * 18, f.y + 40, f.x + f.face * 14, f.y + 40 + d * 40, 'red', 'white', 8, 1, 7);
      rock(s, 5, calm);
      flash(s, 'red', 2, calm);
      break;
    }
    case 'land':
      s.landed[e.side] = s.t;
      puff(s, e.x, 1);
      puff(s, e.x, -1);
      break;
    case 'jump':
      puff(s, e.x, 1);
      puff(s, e.x, -1);
      break;
    case 'fly': {
      const [main, , dark] = glowBy(e.side);
      burst(s, flatRing(main, dark), e.x, e.y + 4, 2, false, true);
      if (!calm) for (const d of [-10, 0, 10]) streak(s, e.x + d, e.y + 4, 0, 1, 24, main, 10, 1);
      break;
    }
    case 'dash': case 'backdash': {
      const f = w.fighters[e.side];
      const dir = Math.sign(f.vx || f.face);
      puff(s, e.x, -dir);
      if (!calm) for (const y of [16, 40, 62]) streak(s, e.x + dir * 12, e.y + y, dir, 0, 34 + rnd(18), 'slate', 9, 1);
      break;
    }
    case 'airdash': {
      const f = w.fighters[e.side];
      const [main, , dark] = glowBy(e.side);
      const [dx, dy] = Math.hypot(f.vx, f.vy) > 0.5 ? [f.vx, f.vy] : [f.face, 0];
      if (Math.abs(dy) > Math.abs(dx)) burst(s, flatRing(main, dark), e.x, e.y + (dy > 0 ? 4 : 70), 2, false, true);
      else burst(s, hoop(main, dark), e.x, e.y + 38, 2, false, true);
      if (!calm) for (let i = 0; i < 4; i++) streak(s, e.x + rnd(12, -12), e.y + 14 + i * 16, dx, dy, 44 + rnd(30), i % 2 ? main : 'slate', 11, 1);
      break;
    }
    case 'bounce':
      if (e.hard) {
        s.craters.push({ x: e.x, t: s.t, big: false });
        if (s.craters.length > HOLES) s.craters.shift();
        // A second one in the same place makes a big one of it.
        const near = s.craters.filter((c) => Math.abs(c.x - e.x) < 16);
        if (near.length > 1) {
          near[0].big = true;
          s.craters.pop();
        }
        rubble(s, e.x, 2, 12, 0, 4, 6.4);
        burst(s, star(31, 9, 'slate', 'white', 3), e.x, 6, 3);
        burst(s, flatRing('slate', 'white'), e.x, 0, 3, false, true);
        pulse(s, e.x, 'trackLit', 200);
      } else pulse(s, e.x, 'trackLit', 70);
      puff(s, e.x, 1);
      puff(s, e.x, -1);
      sparks(s, e.x, 2, e.hard ? 14 : 6, e.hard ? 3.6 : 2.4, 0, ...crumbs(w.opts.stage ?? 'board'));
      if (e.hard) sparks(s, e.x, 2, 6, 3.6, 0, 'white', 'slate');
      rock(s, e.hard ? 5.5 : 2.4, calm);
      break;
    case 'armour': {
      // It slides off: a glint, and sparks along the plate.
      const f = w.fighters[e.side];
      burst(s, glint('slate'), e.x, e.y, 3);
      burst(s, spray('up', false, 'slate', 'textDim'), e.x, e.y, 2, f.face < 0);
      burst(s, spray('down', false, 'slate', 'textDim'), e.x, e.y, 2, f.face < 0);
      sparks(s, e.x, e.y, 8, 3.4, f.face, 'white', glowBy(e.side)[0]);
      rock(s, 2, calm);
      break;
    }
    case 'catch': {
      const f = w.fighters[e.side];
      burst(s, close(glowBy(e.side)[0]), e.x, e.y, 3);
      burst(s, glint(glowBy(e.side)[0]), f.x + f.face * 22, f.y + 52, 4);
      rock(s, 3, calm);
      break;
    }
    case 'chase': case 'escape': {
      // Gone here, there again there: a few of his own bits in both places, and the air between them.
      const [main, bright, dark] = glowBy(e.side);
      const was = s.last[e.side];
      scatter(s, e.fromX, e.fromY, main, dark, 10);
      scatter(s, e.x, e.y, main, dark, 8);
      burst(s, close(main), e.x, e.y + 40, 2);
      if (!calm && was) ghost(s, was, e.fromX, e.fromY, main, 12);
      if (!calm) for (let i = 0; i < 6; i++) streak(s, e.x, e.y + 8 + i * 13, e.x - e.fromX, e.y - e.fromY, Math.min(150, Math.hypot(e.x - e.fromX, e.y - e.fromY)), i % 2 ? main : bright, 9 + (i % 3) * 2, 1);
      if (e.type === 'escape') {
        burst(s, hoop(main, 'white'), e.fromX, e.fromY + 40, 3);
        rock(s, 3, calm);
      } else if (!calm) s.rush = { dir: e.x > e.fromX ? 1 : -1, left: 14, c: main };
      break;
    }
    case 'shoot': {
      const glow = glowBy(e.side);
      const { sort } = SHOTS[e.shot];
      if (sort === 'wave') pulse(s, e.x, glow[0], 150);
      else if (sort === 'beam') {
        rock(s, 5, calm);
        burst(s, hoop(glow[0], 'white'), e.x, e.y, 2);
        pulse(s, w.fighters[e.side].x, glow[0], 260);
        const f = w.fighters[e.side];
        if (f.y <= 0) {
          puff(s, f.x, -f.face);
          if (!calm) rubble(s, f.x - f.face * 8, 0, 3, -f.face, 3, 3, false);
        }
      } else if (sort === 'bolt' || sort === 'blade') burst(s, star(13, 6, e.shot === 'adam:solder' ? 'hot' : glow[0], 'yellow', 2), e.x, e.y, 2);
      break;
    }
    case 'clash':
      burst(s, star(31, 9, 'lavender', 'white', 3), e.x, e.y, 2);
      burst(s, ripple('lavender', 'white'), e.x, e.y, 2);
      sparks(s, e.x, e.y, 14, 3.8, 0, 'white', 'lavender');
      if (!calm) for (const d of [1, -1]) bolt(s, e.x, e.y, e.x + rnd(14, -14), e.y + d * rnd(46, 24), glowBy(d > 0 ? 0 : 1)[0], 'white', 7, 1, 6);
      rock(s, 2, calm);
      break;
    case 'struggle':
      burst(s, star(44, 11, 'lavender', 'white', 9), e.x, e.y, 3);
      burst(s, ripple('lavender', 'white'), e.x, e.y, 3);
      flash(s, 'lavender', 2, calm);
      rock(s, 5, calm);
      break;
    case 'struggleEnd': return burstKnot(s, w, e.winner, e.x, e.y, calm);
    case 'fizzle':
      if (SHOTS[e.shot].sort !== 'beam' && SHOTS[e.shot].sort !== 'wave') sparks(s, e.x, e.y, 5, 1.6, 0, 'slate', 'silk');
      break;
    case 'warp': {
      const { id } = w.fighters[e.side];
      const glow = glowBy(e.side);
      // He goes where the thread pulls him, all of him.
      if (id === 'spider') break;
      const stuff = id === 'null' ? 'cloth' : glow[2];
      scatter(s, e.fromX, e.fromY, stuff, glow[0], 16);
      scatter(s, e.x, e.y, glow[0], stuff, 16);
      break;
    }
    case 'charge':
      puff(s, w.fighters[e.side].x, 1);
      puff(s, w.fighters[e.side].x, -1);
      break;
    case 'full': {
      const f = w.fighters[e.side];
      const [main] = glowBy(e.side);
      burst(s, ripple(main, 'white'), f.x, f.y + 38, 3);
      burst(s, glint(main), f.x, f.y + 44, 3);
      rock(s, 2, calm);
      break;
    }
    case 'empty': {
      const f = w.fighters[e.side];
      for (let i = 0; i < 4; i++) bit(s, f.x + f.face * 18 + rnd(6, -6), f.y + 44, rnd(0.6, -0.6), 0.9 + rnd(0.6), 18, 2, 'slate', 'silk', 0.05);
      break;
    }
    case 'cooldown': {
      const f = w.fighters[e.side];
      const [main, , dark] = glowBy(e.side);
      scatter(s, f.x, f.y, dark, 'silk', 14);
      scatter(s, f.x, f.y, main, dark, 8);
      break;
    }
    case 'super': case 'final': {
      const side = w.flash?.side ?? e.side;
      s.band = { side, id: w.fighters[side].id, t: 0, final: e.type === 'final' };
      s.wires.length = 0;
      flash(s, 'lavender', 2, calm);
      break;
    }
    case 'ko': {
      const y = Math.max(16, e.y);
      const by = (1 - e.side) as Side;
      s.ko = { x: e.x, y, t: 0, side: e.side };
      s.lastStruck = s.t;
      if (!slam(s, e.x, y, by, 'red', calm)) flash(s, 'lavender', 3, calm);
      rock(s, 6, calm);
      burst(s, star(44, 11, 'red', 'yellow', 9), e.x, y, 5);
      burst(s, ripple('red', 'white'), e.x, y, 4, false, true);
      sparks(s, e.x, y, 26, 5.4, 0, 'white', 'red');
      break;
    }
  }
}
