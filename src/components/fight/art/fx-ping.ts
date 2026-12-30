// What Ping brings: a radar that always looks for the next address, jets on her heels, and a great many parcels. The parts are
// next door: fx-ping-gear (what all of it is made of), -aura, -shots and -big.

import type { Fighter } from '@/lib/games/fight';
import type { Fx } from './fx';
import { pingAura, pingRise } from './fx-ping-aura';
import { bigJobs, pingOver, pingUnder } from './fx-ping-big';
import { parcel, spinning } from './fx-ping-gear';
import { PING_SHOTS } from './fx-ping-shots';
import { glowOf } from './cast';
import { dust, ripple } from './pics';
import { bit, burst, flash, pulse, rnd, rock, streak, type Show } from './show';

/** Two of her blows let go of the dish without it being a shot: Loopback, once round him and home, and Air Mail, kicked out
 *  and back to her hand. It is put into the picture anew every step, also while everything stands still for a hit. */
function thrownBy(s: Show, f: Fighter): void {
  if (f.state !== 'attack') return;
  const at = (ahead: number, up: number, under: boolean) => burst(s, [spinning(f.form ? 16 : 15, f.form)[(f.t >> 1) % 8]], f.x + f.face * ahead, f.y + up, 1, f.face < 0, under);
  if (f.move === 'mixC' && f.t >= 8 && f.t < 21) {
    const round = ((f.t - 8) / 13) * Math.PI * 2;
    at(64 - Math.cos(round) * 34, 44 - Math.sin(round) * 11, round > Math.PI);
  }
  if (f.move === 'airMix' && !f.form && f.t >= 14 && f.t < 34) {
    const out = Math.sin(((f.t - 14) / 20) * Math.PI);
    at(44 + out * 44 - (f.t - 14) * 1.5, 38 + (f.t - 14) * 0.7, false);
  }
}

export const PING_FX: Fx = {
  glow: ['pingGlow', 'white', 'pingTealDark'],
  formGlow: ['pingGlow', 'white', 'pingTealDeep'],
  eyes: [6, 53],
  formEyes: [5, 59],
  lit: [
    { warn: 'yellow', pingTealDark: 'pingTeal' },
    { warn: 'white', pingTeal: 'pingTealLight', pingTealDark: 'pingTealLight', pingTealDeep: 'pingTeal' },
  ],
  // The night shift: plum and orange, with a red bag.
  twin: {
    pingTeal: 'lavenderDark', pingTealLight: 'lavender', pingTealDark: 'cobaltDark', pingTealDeep: 'maskNavy', pingGlow: 'warn', warn: 'hot', yellow: 'white', warnDark: 'webDark',
  },
  aura: pingAura,
  rise: pingRise,
  shots: PING_SHOTS,
  jobs: [
    () => void spinning(15, false), () => void spinning(16, true), () => void parcel(13, 12, false), () => void parcel(24, 21, false),
    () => void parcel(13, 12, true), () => void parcel(24, 21, true), ...bigJobs,
  ],
  under: pingUnder,
  over: pingOver,
  react: (s, w, e, f, calm) => {
    const glow = glowOf(w, f.side);
    if (e.type !== 'hit' || e.side !== f.side) return;
    if (e.shot === 'ping:crate') {
      rock(s, 6, calm);
      flash(s, 'white', 2, calm);
      pulse(s, e.x, glow[0], 420);
      for (const d of [1, -1]) burst(s, dust('slate', 'silk'), e.x + d * 46, 8, 4, d < 0);
    } else if (f.move === 'final' && !e.shot) {
      rock(s, 6, calm);
      flash(s, glow[0], 2, calm);
      pulse(s, e.x, 'white', 460);
    } else if (e.shot === 'ping:zero' || f.move === 'smash') burst(s, ripple(glow[0], 'white'), e.x, e.y, 3, false, true);
    // A parcel that arrives leaves cardboard behind.
    if (e.shot === 'ping:drop' || e.shot === 'ping:packet' || e.shot === 'ping:parcel') {
      const c = f.form ? 'pingTealLight' : 'warn';
      for (let i = 0; i < 5; i++) bit(s, e.x + rnd(8, -8), e.y, rnd(2.4, -2.4), rnd(3.4, 1), 22, 3, c, f.form ? 'pingTealDark' : 'warnDark', 0.2, true);
    }
  },
  live: (s, w, f, calm) => {
    thrownBy(s, f);
    if (calm || w.stop > 0) return;
    const glow = glowOf(w, f.side);
    const jets = f.state === 'fly' || f.state === 'dash' || f.state === 'chase' || (f.state === 'attack' && ['lunge', 'ram', 'smash', 'special', 'sweep'].includes(f.move ?? ''));
    // Out of the heels: against the way she goes, or straight down when she only hangs there.
    if (jets && s.t % 2 === 0) {
      const fast = Math.hypot(f.vx, f.vy) > 1.5;
      const [dx, dy] = fast ? [-f.vx * 0.35, -f.vy * 0.35] : [rnd(0.5, -0.5), -2.4];
      bit(s, f.x - f.face * (fast ? 24 : 4) + rnd(5, -5), f.y + (fast ? 12 : 2) + rnd(6), dx + rnd(0.5, -0.5), dy, 11, 3, 'white', glow[0], 0);
    }
    // Traceroute: every hop leaves its line in the air.
    if (f.state === 'attack' && f.move === 'special' && Math.abs(f.vx) > 6) streak(s, f.x - Math.sign(f.vx) * 12, f.y + 34, f.vx, f.vy, 30, s.t % 2 ? 'white' : glow[0], 16, s.t % 2 ? 1 : 3);
    // Smash: the jets howl before she comes.
    if (f.state === 'attack' && f.move === 'smash' && f.t > 8 && f.t < 31) bit(s, f.x - f.face * 26, f.y + 8 + rnd(7), -f.face * rnd(5, 2.4), rnd(0.8, -0.3), 13, f.t > 20 ? 4 : 2, 'white', glow[0], 0.02);
  },
};
