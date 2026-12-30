// What Pixel Spider brings: packets, windows, and the thread he hangs everything on. The parts are next door:
// fx-spider-aura, -shots, -big, and the thread all of them are made of.

import { picture } from '../../threadline/kit';
import { glowOf } from './cast';
import type { Fx, Glow } from './fx';
import { auraJobs, spiderAura, spiderRise } from './fx-spider-aura';
import { bigJobs, forgetPasses, notePass, spiderOver, spiderUnder } from './fx-spider-big';
import { packet, shotJobs, SPIDER_SHOTS } from './fx-spider-shots';
import { open, windows } from './fx-spider-thread';
import { kept, star } from './pics';
import { bit, burst, pulse, rnd, rock, wire } from './show';

const GLOW: Glow = ['cobaltPale', 'white', 'cobaltDark'];
const WEB: Glow = ['lavender', 'white', 'spidey'];

/** The window of Pop-Up: opens under them, shoots up, and is closed again. */
const popup = (glow: Glow) => kept(`popup${glow[0]}`, () => [0.2, 0.5, 0.7, 1, 1, 1, 1, 0.5, 0.2].map((u, i) => picture(80, 92, (g) => {
  const lift = [0, 0, 6, 16, 22, 25, 26, 27, 27][i];
  open(g, windows(glow, 74, 54)[1], 40, 60 - lift, u);
})));

export const SPIDER_FX: Fx = {
  glow: GLOW,
  formGlow: WEB,
  eyes: [9, 55],
  lit: [
    { web: 'cobaltPale', webDark: 'spidey', seam: 'cobaltPale', accDark: 'spidey', eyeShade: 'cobaltPale', spiderSuitLight: 'cobaltPale', spiderCapeLight: 'lavender' },
    { web: 'lavender', webDark: 'cobaltPale', seam: 'lavender', accDark: 'cobaltPale', eyeShade: 'lavender', spiderSuitLight: 'lavender', spiderCapeLight: 'white', spiderCape: 'web' },
  ],
  twin: {
    hood: 'rain', hoodMid: 'rainMid', hoodDark: 'rainDark', web: 'mint', webDark: 'greenDark', accDark: 'greenDark', spidey: 'greenDark', cobaltPale: 'green', cobaltDark: 'greenDark', lavender: 'mint',
    spiderCape: 'greenDark', spiderCapeLight: 'mint', spiderCapeDark: 'chipDark', spiderSuit: 'chipDark', spiderSuitLight: 'greenDark', spiderGlow: 'green',
  },
  aura: spiderAura,
  rise: spiderRise,
  shots: SPIDER_SHOTS,
  jobs: [packet, () => popup(GLOW), ...auraJobs(WEB), ...shotJobs(WEB), ...bigJobs(WEB)],
  under: spiderUnder,
  over: spiderOver,
  react: (s, w, e, f, calm) => {
    if (e.type === 'super' && e.side === f.side) forgetPasses(s, f.side);
    if (e.type === 'warp' && e.side === f.side) {
      if (f.move === 'super') notePass(s, e);
      return;
    }
    if (e.type !== 'hit' || e.side !== f.side) return;
    const o = w.fighters[1 - f.side];
    if (e.shot === 'spider:trip' || e.shot === 'spider:mesh') {
      // It winds itself round both ankles.
      for (let i = 0; i < 4; i++) wire(s, o.x - 17, o.y + 4 + i * 6, o.x + 17, o.y + 8 + ((i * 11) % 22), i % 2 ? 'white' : glowOf(w, f.side)[0], 54);
    }
    if (f.move === 'final' && f.t >= 102) {
      rock(s, 6, calm);
      pulse(s, e.x, glowOf(w, f.side)[0], 420);
      burst(s, star(64, 13, glowOf(w, f.side)[0], 'white', 4), e.x, e.y, 3);
    }
    if (f.move === 'smash') for (let i = 0; i < 16; i++) bit(s, e.x, e.y, f.face * rnd(5, -1), rnd(4, -1), 26, 3, 'white', 'cobaltPale', 0.16, true);
  },
  live: (s, w, f, calm) => {
    if (w.stop > 0) return;
    const glow = glowOf(w, f.side);
    if (f.state === 'attack') {
      if (f.move === 'mixC' && f.t === 9) burst(s, popup(glow), f.x + f.face * 38, f.y + 42, 2, false, true);
      // Drag and Drop: the thread stays on whoever it caught until the slam.
      if (f.move === 'mixD' && f.touched !== 'no' && f.t >= 10 && f.t < 27) {
        const o = w.fighters[1 - f.side];
        wire(s, f.x + f.face * 30, f.y + 42, o.x, o.y + 40, f.t % 2 ? 'white' : glow[0], 2);
      }
    }
    if (calm) return;
    if (f.state === 'fly' && s.t % 2 === 0) {
      // Under the window he rides; as Webmaster only threads that come off the cape.
      if (f.form) bit(s, f.x - f.face * rnd(30, 10), f.y + rnd(34, 6), -f.vx * 0.2 + rnd(0.4, -0.4), -rnd(0.6), 18, 2, 'lavender', 'spidey', 0);
      else bit(s, f.x - f.face * rnd(26, -10), f.y + 4, -f.vx * 0.3 + rnd(0.5, -0.5), -rnd(1.6, 0.6), 12, 2, 'white', glow[0], 0);
    }
    // 404: thread flies to the fist from all sides.
    if (f.state === 'attack' && f.move === 'smash' && f.t < 27) {
      const [a, r] = [rnd(6.28), 22 + rnd(16)];
      const [x, y] = [f.x - f.face * 28, f.y + 42];
      wire(s, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * 8, y + Math.sin(a) * 8, s.t % 2 ? 'white' : glow[0], 4);
    }
  },
};
