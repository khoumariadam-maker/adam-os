// What Baud brings: sound, drawn as the wave it is, and a great deal of cable. The parts are next door: fx-baud-wave (what
// all of it is made of), -aura, -shots and -big.

import type { Fx } from './fx';
import { baudAura, baudRise } from './fx-baud-aura';
import { band, baudOver, baudUnder, bigJobs, hangup, last } from './fx-baud-big';
import { BAUD_SHOTS } from './fx-baud-shots';
import { handset } from './fx-baud-wave';
import { glowOf } from './cast';
import { dust, ripple } from './pics';
import { bit, burst, flash, pulse, rnd, rock } from './show';

export const BAUD_FX: Fx = {
  glow: ['lavender', 'white', 'lavenderDark'],
  formGlow: ['lavender', 'white', 'cobaltDark'],
  eyes: [9, 65],
  lit: [
    { baudCord: 'lavender', warn: 'yellow', baudCoatLight: 'baudCoat' },
    { baudCord: 'white', lavender: 'white', warn: 'white', baudCoat: 'baudCoatLight', baudCoatDark: 'baudCoat' },
  ],
  // Bottle green, and a cable of brass.
  twin: {
    baudCoat: 'greenDark', baudCoatLight: 'chipDim', baudCoatDark: 'chipDark', baudCoatDeep: 'boardLight',
    lavender: 'yellow', lavenderDark: 'yellowDark', baudCord: 'warnDark', cobaltPale: 'warn', spidey: 'warnDark', cobaltDark: 'yellowDark',
  },
  aura: baudAura,
  rise: baudRise,
  shots: { ...BAUD_SHOTS, 'baud:hangup': hangup, 'baud:band': band, 'baud:burst': last },
  jobs: [() => void handset(1.25, false), () => void handset(1.25, true), () => void handset(1.6, false), () => void handset(1.6, true), ...bigJobs],
  under: baudUnder,
  over: baudOver,
  react: (s, w, e, f, calm) => {
    if (e.type !== 'hit' || e.side !== f.side) return;
    const glow = glowOf(w, f.side);
    // The receiver on the hook.
    if (e.shot === 'baud:hangup') {
      rock(s, 6, calm);
      flash(s, 'white', 2, calm);
      pulse(s, e.x, glow[0], 460);
      for (const d of [1, -1]) burst(s, dust('slate', 'silk'), e.x + d * 60, 8, 4, d < 0);
    }
    if (e.shot === 'baud:burst') {
      rock(s, 6, calm);
      flash(s, glow[0], 2, calm);
    }
    if (e.shot === 'baud:rings' || f.move === 'smash') burst(s, ripple(glow[0], 'white'), e.x, e.y, 3, false, true);
  },
  live: (s, w, f, calm) => {
    if (calm || w.stop > 0) return;
    const glow = glowOf(w, f.side);
    // In the air she sits on what the cable hums into the floor.
    if (f.state === 'fly' && s.t % 3 === 0) bit(s, f.x + rnd(16, -16), f.y + 2, rnd(0.5, -0.5) - f.vx * 0.3, -rnd(2, 0.9), 13, 2, 'white', glow[0], 0);
    // The receiver, round and round over her head: it whistles higher and higher.
    if (f.state === 'attack' && f.move === 'smash' && f.t > 6 && f.t < 38) {
      const a = f.t * (0.24 + f.t * 0.006);
      bit(s, f.x + Math.cos(a) * 40, f.y + 98 + Math.sin(a) * 9, -Math.sin(a) * 1.4, 0.2, 12, f.t > 22 ? 3 : 2, 'white', glow[0], 0);
    }
  },
};
