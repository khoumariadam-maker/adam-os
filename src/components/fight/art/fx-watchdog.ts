// What Watchdog brings besides its body: its light, its steam, and its own answer to what happens.

import type { Fighter } from '@/lib/games/fight';
import { picture } from '../../threadline/kit';
import type { Fx } from './fx';
import { steamAndSparks } from './fx-watchdog-aura';
import { resetOver, resetUnder, unleash } from './fx-watchdog-big';
import { chain, jaw, puff } from './fx-watchdog-kit';
import { ring, trap, WATCHDOG_SHOTS } from './fx-watchdog-shots';
import { kept, shape } from './pics';
import { bit, burst, pulse, rnd, rock, stone, type Show } from './show';

/** A bark you can see: three square brackets that open up and run ahead. */
const bark = () => kept('wd-bark', () => [0, 1, 2, 3, 4].map((k) => picture(64, 88, (g) => {
  for (let i = 0; i < 3; i++) {
    const [x, h] = [4 + i * 10 + k * 7, 8 + i * 9 + k * 5];
    const w = Math.max(1, 5 - k);
    if (k > 2 && i === 0) continue;
    const arc = (d: number) => [[x - d, 44 - h - d], [x + 7 + d, 44 - h * 0.62 - d], [x + 11 + d, 44], [x + 7 + d, 44 + h * 0.62 + d], [x - d, 44 + h + d]] as const;
    const inner = (d: number) => [[x - w + d, 44 + h - 3], [x + 7 - w, 44 + h * 0.6 - 2], [x + 10 - w, 44], [x + 7 - w, 44 - h * 0.6 + 2], [x - w + d, 44 - h + 3]] as const;
    shape(g, [...arc(1.6), ...inner(-1)], 'base');
    shape(g, [...arc(0), ...inner(0)], i === 2 ? 'white' : i ? 'yellow' : 'warn');
  }
})));

/** Steam that is blown out, once. */
const vent = (s: Show, x: number, y: number, n: number, wide: number) => {
  for (let i = 0; i < n; i++) burst(s, puff(), x + rnd(wide, -wide), y + rnd(8, -2), 3 + (i % 2), i % 2 > 0, i % 3 === 0);
};
const at = (f: Fighter, move: string, t: number) => f.state === 'attack' && f.move === move && f.t === t;

export const WATCHDOG_FX: Fx = {
  glow: ['yellow', 'white', 'yellowDark'],
  formGlow: ['yellow', 'watchdogCore', 'watchdogEmber'],
  eyes: [9, 67],
  lit: [{ joint: 'yellowDark', jointLight: 'warn', warnDark: 'warn' }, { joint: 'warnDark', jointLight: 'yellow', warnDark: 'yellow', warn: 'white' }],
  twin: {
    metal: 'steel', metalLight: 'steelLight', metalFar: 'steelFar', metalDark: 'steelDark', metalDeep: 'steelDeep', hull: 'steelDark', yellow: 'green', warn: 'mint', warnLight: 'green', warnDark: 'greenDark', yellowDark: 'greenDark',
    watchdogEmber: 'mint', watchdogScorch: 'greenDark', watchdogCore: 'white', hot: 'green', hotDark: 'greenDark',
  },
  aura: steamAndSparks,
  shots: WATCHDOG_SHOTS,
  jobs: [puff, jaw, trap, bark, () => void ring(), () => void ring(true), () => void picture(20, 20, (g) => chain(g, 0, 0, 20, 20))],
  under: resetUnder,
  over: resetOver,
  rise: unleash,
  live(s, w, f, calm) {
    if (w.stop > 0 || w.flash) return;
    const ahead = (d: number) => f.x + f.face * d;
    for (const t of [11, 19, 27]) if (at(f, 'mixA', t)) burst(s, bark(), ahead(52), f.y + 56, 3, f.face < 0);
    // Where a foot or two fists come down, the board gives way.
    const slams: Array<[string, number, number, number]> = [['mixD', 18, 44, 7], ['smash', f.form ? 28 : 34, 60, 12], ['sweep', 10, 40, 2]];
    for (const [move, t, x, n] of slams) if (at(f, move, t)) {
      for (let i = 0; i < n; i++) stone(s, ahead(x) + rnd(14, -14), 4, rnd(3.4, -3.4), rnd(6.4, 2.6), (i % 3) as 0 | 1 | 2);
      vent(s, ahead(x), 6, Math.ceil(n / 2), 22);
      if (n > 5) {
        s.craters.push({ x: ahead(x), t: s.t, big: move === 'smash' });
        if (s.craters.length > 6) s.craters.shift();
        pulse(s, ahead(x), 'yellow', 220);
        rock(s, n > 9 ? 6 : 4, calm);
      }
    }
    // The pistons blow off behind the elbow.
    if (at(f, 'heavy3', f.form ? 17 : 20) || at(f, 'light4', f.form ? 9 : 13) || at(f, 'smash', 20)) vent(s, ahead(-24), f.y + 44, 3, 8);
    if (at(f, 'beam', 12) || at(f, 'special', 16)) vent(s, ahead(-14), f.y + 58, 2, 8);
    if ((f.move === 'ram' && f.state === 'attack' && f.t > 10 && f.t < 34) || (f.state === 'fly' && s.t % 9 === 0)) if (s.t % 3 === 0) burst(s, puff(), ahead(-34 + rnd(6)), f.y + rnd(40, 14), 3, false, true);
  },
  react(s, w, e, f) {
    if (e.type === 'hit' && f.state === 'attack' && (e.kind === 'blast' || e.kind === 'spike' || e.kind === 'heavy')) {
      // Shavings: metal on whatever it was.
      for (let i = 0; i < 7; i++) bit(s, e.x, e.y, f.face * rnd(5, 1), rnd(4.4, -0.6), 20 + rnd(14), i % 3 ? 1 : 2, 'white', 'warn', 0.2, true);
    } else if (e.type === 'form') vent(s, f.x, 30, 8, 46);
    else if (e.type === 'cooldown') vent(s, f.x, 50, 5, 20);
    else if (e.type === 'armour') vent(s, f.x - f.face * 12, f.y + 60, 2, 8);
  },
};
