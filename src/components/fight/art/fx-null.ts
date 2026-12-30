// What Null brings besides its body: blocks that rise and fail, the ring of addresses, and its own answer to what happens.

import type { Fighter } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import type { Around, Fx } from './fx';
import { addresses, cube, b, dollJobs, dump, hash, panelWidth, SECOND } from './fx-null-kit';
import { crash, over, ring, under } from './fx-null-big';
import { NULL_SHOTS, pointer, slice } from './fx-null-shots';
import { bit, ghost, pulse, rnd, rock, stone } from './show';

/** Blocks come up out of the floor, stack themselves for a moment, slip, and are gone. */
function failing(g: Ctx, a: Around, front: boolean): void {
  const { x, y, t, power: p, glow, calm } = a;
  const LIFE = 64 - p * 4;
  const n = 3 + p * 3;
  for (let i = 0; i < n; i++) {
    if ((i % 3 === 0) !== front) continue;
    const now = t + i * 23;
    const own = Math.floor(now / LIFE) * 17 + i * 5;
    const u = calm ? 0.2 + hash(i) * 0.4 : (now % LIFE) / LIFE;
    const side = i % 2 ? 1 : -1;
    const wide = 14 + hash(own) * (12 + p * 7);
    // Up in steps, never smoothly; then sideways all at once, and down.
    const step = Math.floor(Math.min(u, 0.7) * 10) / 10;
    const lost = Math.max(0, u - 0.72);
    const [bx, by] = [x + side * wide + (lost ? side * 9 : 0), y - 4 - step * (52 + p * 17) - hash(own + 1) * 12 + lost * lost * 900];
    if (by > y + 6) continue;
    const s = (3 + hash(own + 2) * (3 + p * 1.6)) * (lost ? 0.8 : 1);
    cube(g, bx, by, s, lost ? glow[2] : i % 3 === 1 ? glow[0] : i % 2 ? 'clothDark' : 'clothDeep', i % 3 === 1 ? 'white' : glow[0]);
    // Where it was, a little of it is left.
    if (!lost && step > 0.15) b(g, bx - 1, by + s + 3, 2, 3 + p, glow[2]);
  }
  // Every now and then a whole line of the picture beside him is wrong.
  if (!calm && p > 1 && !front) for (let i = 0; i < p; i++) {
    const k = (t + i * 19) % 41;
    if (k > 3) continue;
    const high = 8 + hash(Math.floor((t + i * 19) / 41) + i * 7) * 72;
    b(g, x - 30 - p * 5, y - high, 60 + p * 10, 2, i % 2 ? glow[0] : 'clothLight');
  }
}

const at = (f: Fighter, move: string, t: number) => f.state === 'attack' && f.move === move && f.t === t;

export const NULL_FX: Fx = {
  glow: ['red', 'white', 'redDark'],
  formGlow: ['red', 'white', 'nullBrick'],
  eyes: [12, 67],
  lit: [{ clothDark: 'redDark', blood: 'red' }, { clothDark: 'blood', blood: 'white', clothDeep: 'redDark' }],
  twin: SECOND,
  aura(g, a, front) {
    failing(g, a, front);
    // While he fights it is out of the way.
    if (a.f.form && !['overclock', 'down', 'attack', 'strain', 'hurt', 'launched', 'splat'].includes(a.f.state)) ring(g, a, 60, front);
  },
  shots: NULL_SHOTS,
  jobs: [pointer, () => void pointer(true), slice, () => void dump('nullDust'), () => void dump('red'), () => void dump('redDark'), () => void addresses('red'), () => void panelWidth(0, 'red'), ...dollJobs],
  under,
  over,
  rise: crash,
  live(s, w, f, calm) {
    if (w.stop > 0 || w.flash) return;
    const ahead = (d: number) => f.x + f.face * d;
    const was = s.last[f.side];
    const c = f.form ? 'nullBrick' : 'clothDark';
    // He leaves himself behind on every side he hits from.
    if (!calm && was && (at(f, 'mixB', 13) || at(f, 'mixB', 22) || (!f.form && at(f, 'heavy3', 7)) || (f.form && (at(f, 'light4', 13) || at(f, 'light4', 21))) || at(f, 'lunge', f.form ? 3 : 5))) ghost(s, was, f.x, f.y, c, 22);
    // Under the board: the floor lifts where he goes.
    if (f.state === 'attack' && f.move === 'ram' && f.t > 7 && f.t < 20) {
      if (f.t % 2 === 0) for (const d of [-8, 8]) bit(s, f.x + d + rnd(5, -5), 2, rnd(1, -1), rnd(3.4, 1.6), 16 + rnd(8), 2 + (f.t % 3), 'red', 'clothDark', 0.2, true);
      if (f.t === 18) {
        for (let i = 0; i < 7; i++) stone(s, f.x + rnd(16, -16), 4, rnd(2.6, -2.6), rnd(7, 3), (i % 3) as 0 | 1 | 2);
        pulse(s, f.x, 'red', 180);
        rock(s, 4, calm);
      }
    }
    // The stack comes down, brick by brick.
    if (at(f, 'smash', 32)) {
      for (let i = 0; i < 26; i++) bit(s, ahead(30 + rnd(48)), rnd(34, 4), f.face * rnd(4.4, -1), rnd(6, 1), 30 + rnd(20), 3 + (i % 5), i % 3 ? 'clothDeep' : 'red', i % 3 ? 'clothDark' : 'white', 0.22, true);
      s.craters.push({ x: ahead(48), t: s.t, big: false });
      if (s.craters.length > 6) s.craters.shift();
      pulse(s, ahead(48), 'red', 220);
      rock(s, 6, calm);
    }
    if (at(f, 'mixD', 15)) pulse(s, ahead(44), 'red', 120);
  },
  react(s, w, e, f, calm) {
    if (e.type === 'hit' && f.state === 'attack' && (e.kind === 'blast' || e.kind === 'spike' || e.kind === 'heavy' || e.kind === 'launch')) {
      // What he hits loses a few blocks too.
      for (let i = 0; i < 8; i++) bit(s, e.x + rnd(8, -8), e.y + rnd(12, -12), f.face * rnd(3, -0.4), rnd(2.6, -0.8), 18 + rnd(16), 3 + (i % 4), i % 3 ? 'red' : 'white', 'clothDark', 0.12, true);
    } else if (e.type === 'cooldown') for (let i = 0; i < 24; i++) bit(s, f.x + rnd(40, -40), f.y + rnd(90, 6), 0, rnd(0.4, -0.4), 20 + rnd(20), 3 + (i % 4), i % 3 ? 'clothDark' : 'red', 'clothDeep', 0.16, true);
    else if (e.type === 'form') rock(s, 5, calm);
  },
};
