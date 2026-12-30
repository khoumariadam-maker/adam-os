// What Adam brings: solder, current, and the traces that light up round him. The parts are next door: fx-adam-aura,
// -shots, -big, and the arcs all of them are made of.

import { glowOf } from './cast';
import type { Fx, Glow } from './fx';
import { adamAura, adamRise, poleJob } from './fx-adam-aura';
import { adamOver, adamUnder, bigJobs } from './fx-adam-big';
import { ADAM_SHOTS, blaze, eruption, puddle, solder, swell } from './fx-adam-shots';
import { bit, burst, pulse, rnd, rock } from './show';
import { star } from './pics';

const GLOW: Glow = ['green', 'white', 'greenDark'];
/** `chip` is the same green under another name, so that his double can have two yellows. */
const ROOT: Glow = ['adamPale', 'white', 'chip'];

export const ADAM_FX: Fx = {
  glow: GLOW,
  formGlow: ROOT,
  eyes: [7, 64],
  lit: [
    { trace: 'green', traceDim: 'green', chipDark: 'chipDim', gloveLight: 'chipDim', adamCopperLight: 'yellow' },
    { trace: 'white', traceDim: 'green', chipDark: 'chip', chip: 'white', gloveLight: 'chip', adamCopperLight: 'white', adamCopper: 'hot' },
  ],
  twin: {
    jacket: 'redCoat', jacketLight: 'redCoatLight', jacketDark: 'redCoatDark', jacketDeep: 'redCoatDeep', trace: 'yellow', traceDim: 'warn',
    chip: 'warnLight', chipDim: 'warnDark', chipDark: 'warnDark', green: 'yellow', greenDark: 'yellowDark',
    adamPale: 'yellow', adamRig: 'panel2', adamRigLight: 'warn', adamCopper: 'steel', adamCopperDark: 'steelDark', adamCopperLight: 'steelLight',
  },
  aura: adamAura,
  rise: adamRise,
  shots: ADAM_SHOTS,
  jobs: [solder, () => eruption(GLOW), () => eruption(ROOT), () => swell(GLOW), () => puddle(false), () => puddle(true), blaze, poleJob(GLOW), ...bigJobs.map((job) => () => job(ROOT))],
  under: adamUnder,
  over: adamOver,
  react: (s, w, e, f, calm) => {
    // The switch of Mains Voltage, and the glove of Hard Fault when it finds the floor or somebody.
    if (e.type === 'hit' && e.side === f.side && f.move === 'final' && f.t >= 102) {
      rock(s, 6, calm);
      pulse(s, e.x, glowOf(w, f.side)[0], 420);
    }
    if (e.type === 'hit' && e.side === f.side && f.move === 'smash') burst(s, star(40, 10, 'hot', 'yellow', 6), e.x, e.y, 3);
  },
  live: (s, w, f, calm) => {
    if (calm || w.stop > 0) return;
    const glow = glowOf(w, f.side);
    // He stays up on what the glove (as Root: both gauntlets and his soles) pushes down.
    if (f.state === 'fly' && s.t % 2 === 0) bit(s, f.x - f.face * (f.form ? rnd(12, -12) : 12), f.y + (f.form ? 6 : 20), rnd(0.8, -0.8) - f.vx * 0.3, -rnd(2.6, 1.2), 12, rnd(1) > 0.5 ? 3 : 2, 'white', glow[0], 0);
    // What Hard Fault is loaded with, all of it into the glove.
    if (f.state === 'attack' && f.move === 'smash' && f.t < 28) {
      const [a, r] = [rnd(6.28), 20 + rnd(16)];
      bit(s, f.x - f.face * 38 + Math.cos(a) * r, f.y + 36 + Math.sin(a) * r, (-Math.cos(a) * r) / 9, (-Math.sin(a) * r) / 9, 9, f.t > 14 ? 3 : 2, 'white', glow[0], 0);
    }
    // Cold Joint sprays solder that is grey before it lands.
    if (f.state === 'attack' && f.move === 'mixC' && f.t >= 9 && f.t < 13) bit(s, f.x + f.face * 50, f.y + 16, f.face * rnd(2.4, 0.4), rnd(2.8, 0.6), 26, 2 + (f.t % 2), 'hot', 'slate', 0.2, true);
  },
};
