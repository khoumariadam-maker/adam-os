// What Cron brings: the ticks of a dial round him, hands that sweep over it, and seconds that drop off him like filings.

import type { Ctx } from '../../threadline/kit';
import type { Around, Fx } from './fx';
import { PAPER, UNROLL, over, rise, under, years } from './fx-cron-big';
import { b, hue, on, pointer, tick, tower } from './fx-cron-kit';
import { CRON_JOBS, CRON_SHOTS } from './fx-cron-shots';
import { ripple } from './pics';
import { bit, burst, flash, pulse, rnd, rock, wire } from './show';

/** Behind him a dial stands upright, in front of him it lies on the floor. The stronger he is, the more of its hour is lit. */
function aura(g: Ctx, a: Around, front: boolean): void {
  const { x, power: p, calm } = a;
  const t = calm ? 40 : a.t;
  const k = hue(a.sprite.twin);
  if (!front) {
    const y = a.y - 46;
    const r = 44 + p * 5;
    // Time jumps; it doesn't flow.
    const now = Math.floor(t / 5) / 60;
    const many = p > 2 ? 60 : 12;
    for (let i = 0; i < many; i++) {
      const on5 = i % (many / 12) === 0;
      const behind = (((now - i / many) % 1) + 1) % 1;
      const lit = behind < 0.12 + p * 0.12;
      if (!lit && p < 2) continue;
      tick(g, x, y, i / many, r + (behind < 0.03 ? 4 : 0), on5 ? 6 + p : 4, on5 ? 3 : 1.6, behind < 0.05 ? 'white' : lit ? k.main : k.dark);
    }
    pointer(g, x, y, now, r - 7, 2 + p * 0.6, lit(p) ? k.pale : k.main);
    if (p > 1) pointer(g, x, y, now / 12 + 0.8, r * 0.66, 3 + p * 0.6, k.main);
    if (p > 3) for (const i of [1, 2]) pointer(g, x, y, now - i * 0.034, r - 7, 3, i > 1 ? k.dark : k.main);
    return;
  }
  // The dial on the floor, only its near half, and seconds that rise from its rim and go out.
  const wide = 34 + p * 6;
  const at = (t / 60) % 1;
  for (let i = 0; i < 24; i++) {
    const turn = i / 24;
    if (Math.cos(turn * Math.PI * 2) > 0.05) continue;
    const [px, py] = on(x, a.y + 2, turn, wide, 0.2);
    const behind = (((at * 2 - turn) % 1) + 1) % 1;
    if (behind > 0.3 + p * 0.17) continue;
    const up = Math.floor((1 - behind) * (4 + p * 5));
    b(g, px - 2, py - up - 1, 4, up + 3, 'base');
    b(g, px - 1, py - up, 2, up + 1, behind < 0.12 ? 'white' : k.main);
  }
  for (let i = 0; i < 2 + p * 2; i++) {
    const life = ((t + i * 23) % 48) / 48;
    const [px] = on(x, a.y, ((i * 7) % 24) / 24 + 0.02, wide * 0.94, 0.2);
    // Up in jerks: every rung a tick.
    const high = Math.floor(life * 6) * (6 + p * 2);
    if (life < 0.8) b(g, px, a.y - 8 - high, 2, 5, life < 0.4 ? k.pale : k.main);
  }
}
const lit = (p: number) => p > 2;

export const CRON_FX: Fx = {
  glow: ['cronGlow', 'cronSteel', 'cronGlowDark'],
  formGlow: ['cronGlow', 'white', 'red'],
  eyes: [6, 65],
  lit: [
    { cronBrass: 'yellow', cronCoatLight: 'cronGlow', cronSteelDark: 'cronSteel' },
    { cronBrass: 'white', cronCoat: 'cronCoatLight', cronCoatLight: 'cronSteel', cronSteelDark: 'white', cronSteel: 'white' },
  ],
  // The other one is an older model: bottle green, with silver.
  twin: {
    cronGlow: 'mint', cronGlowDark: 'greenDark', cronCoat: 'boardEdge', cronCoatLight: 'greenDark', cronCoatDark: 'boardLight', cronCoatDeep: 'boardDark', cronBrass: 'metalLight', goldDark: 'metalDark',
    lavenderDark: 'metalDark', clothDark: 'metal', yellow: 'lens', red: 'hot', redCoat: 'hotDark',
  },
  aura, rise, under, over,
  shots: CRON_SHOTS,
  jobs: [...CRON_JOBS, () => void tower(false, false), () => void years()],
  react: (s, w, e, f, calm) => {
    const k = hue(w.fighters[0].id === w.fighters[1].id && f.side === 1);
    if (e.type === 'hit' && e.side === f.side) {
      const big = e.kind === 'blast' || e.kind === 'super' || e.kind === 'spike' || e.kind === 'launch';
      // A straight line through the place, a moment longer than the spark.
      const [dx, dy] = e.kind === 'launch' || e.kind === 'spike' ? [6, 46] : e.kind === 'blast' ? [58, 4] : [rnd(34, 20), rnd(26, -26)];
      if (e.kind !== 'light' && e.kind !== 'beam') wire(s, e.x - dx, e.y - dy, e.x + dx, e.y + dy, 'white', big ? 11 : 7);
      // Small parts: springs, pins, seconds.
      const n = e.kind === 'light' || e.kind === 'beam' ? 2 : big ? 9 : 5;
      for (let i = 0; i < n; i++) bit(s, e.x, e.y, f.face * rnd(3.6, -1), rnd(3.8, 0.4), 20 + rnd(16), 1 + Math.floor(rnd(3)), i % 3 ? k.pale : k.brass, k.dark, 0.2, true);
      if (e.kind === 'super' && f.state === 'attack' && f.t >= 130 && !(f.move === 'final' && f.t < 154)) {
        rock(s, 6, calm);
        flash(s, 'white', 2, calm);
        burst(s, ripple(k.main, 'white'), e.x, e.y, 2);
        pulse(s, e.x, k.main, 220);
      }
    } else if (e.type === 'fizzle' && (e.shot === 'cron:tick' || e.shot === 'cron:tock1' || e.shot === 'cron:tock2' || e.shot === 'cron:tock3')) {
      for (let i = 0; i < 6; i++) bit(s, e.x, e.y, rnd(2.4, -2.4), rnd(2.4, -0.6), 14 + rnd(10), 2, i % 2 ? 'red' : k.pale, k.dark, 0.1);
    }
  },
  live: (s, w, f, calm) => {
    if (f.move === 'final' && f.touched === 'hit') {
      // The paper of his final is as bright as a flash, so it counts as one while it opens and while it goes.
      if (f.t >= PAPER && f.t < 196) s.pale = s.t + 2;
      if ((f.t >= PAPER - 24 && f.t < PAPER + UNROLL) || f.t >= 180) s.lastFlash = s.t;
    }
    if (calm || w.stop > 0) return;
    const k = hue(w.fighters[0].id === w.fighters[1].id && f.side === 1);
    // In the air he sheds seconds, straight down, one after the other.
    if (f.state === 'fly' && s.t % 5 === 0) bit(s, f.x + ((s.t / 5) % 2 ? 7 : -7), f.y + 14, 0, -1.6, 18, 2, k.pale, k.main, 0.02);
    if (f.state === 'charge' && s.t % 7 === 0) bit(s, f.x - f.face * 18, f.y + 84, -f.face * rnd(1.4, 0.4), rnd(1.6, 0.6), 22, 2, k.brass, k.dark, 0.14, true);
    if (f.form && s.t % 12 === 0) bit(s, f.x - f.face * rnd(26, 6), f.y + rnd(74, 30), -f.face * 0.3, 0.7, 26, 2, 'red', k.main, -0.01);
  },
};
