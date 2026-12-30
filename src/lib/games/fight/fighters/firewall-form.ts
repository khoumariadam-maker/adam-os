// No Exceptions: what Firewall does differently with the helmet open. Everything it lets go of keeps burning.
import type { FighterSpec } from '../types';
import { move, reach, strike } from './parts';

export const firewallForm: FighterSpec['form'] = {
  speed: 1.2, power: 1.08, armour: 0.84, heal: 0.06,
  moves: {
    light4: move('light4', {
      total: 50, motion: [{ at: 0, vx: 0 }, { at: 6, vx: 3.6 }, { at: 22, vx: 0 }],
      hits: [strike('heavy', 11, 14, reach(4, 64, 14, 70), 29, { stun: 30, push: 1, stop: 7 }), strike('blast', 19, 23, reach(4, 70, 14, 84), 53, { guard: 20 })],
      spawn: [{ at: 20, shot: 'firewall:embers', x: 62, y: 8 }], cancel: { from: 25, into: ['dash', 'super'] },
    }),
    // Overhead with both arms: the floor answers in a row of pillars.
    heavy3: move('heavy3', {
      total: 60, motion: [{ at: 0, vx: 0 }, { at: 11, vx: 4 }, { at: 19, vx: 0 }], armour: { from: 3, to: 18, hits: 2 },
      hits: [strike('blast', 18, 22, reach(-4, 66, -4, 88), 97, { push: 10, guard: 30, stop: 14 })],
      spawn: [{ at: 20, shot: 'firewall:pillar', x: 56, y: 39 }], cancel: { from: 26, into: ['dash', 'super'] },
    }),
    shot: move('shot', {
      total: 38, hits: [], motion: [{ at: 0, vx: 0 }], cancel: { from: 19, into: ['super'] },
      spawn: [{ at: 13, shot: 'firewall:low', x: 46, y: 46 }, { at: 13, shot: 'firewall:mid', x: 46, y: 60 }, { at: 13, shot: 'firewall:high', x: 40, y: 72 }],
    }),
    // Holds longer, and answers with the pillars.
    special: move('special', {
      total: 58, hits: [strike('blast', 34, 38, reach(4, 66, 26, 80), 66)], motion: [{ at: 0, vx: 0 }], catch: { from: 2, to: 32, into: 'heavy3' }, cancel: { from: 40, into: ['dash', 'super'] },
    }),
    beam: move('beam', { total: 92, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 16, shot: 'firewall:blaze', x: 40, y: 54 }] }),
    smash: move('smash', {
      total: 80, hits: [strike('blast', 26, 32, reach(6, 86, 18, 74), 182, { stun: 52, blockStun: 28, push: 13, lift: 3.6, guard: 64, stop: 18 })],
      motion: [{ at: 0, vx: -0.4 }, { at: 12, vx: 0 }, { at: 23, vx: 7.4 }, { at: 31, vx: 1 }, { at: 37, vx: 0 }], armour: { from: 1, to: 28, hits: 4 },
      spawn: [{ at: 28, shot: 'firewall:embers', x: 74, y: 8 }], cancel: { from: 35, into: ['dash'] },
    }),
  },
};
