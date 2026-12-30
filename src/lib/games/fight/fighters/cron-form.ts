// The Leap Second: what Cron does differently while his hat is lit. Everything big comes twice: once from him, once from
// the copy that is a moment late.
import type { FighterSpec } from '../types';
import { move, reach, strike } from './parts';

export const cronForm: FighterSpec['form'] = {
  speed: 1.28, power: 1.06, armour: 0.92, heal: 0.06, ghost: true,
  moves: {
    light4: move('light4', {
      total: 48, motion: [{ at: 0, vx: 1 }, { at: 7, vx: 3.6 }, { at: 16, vx: 1.4 }, { at: 24, vx: 0 }],
      hits: [strike('heavy', 10, 13, reach(-10, 84, 26, 60), 28, { stun: 32, push: 0.8, stop: 6 }), strike('blast', 20, 24, reach(-10, 72, 8, 108), 50, { push: 8.6 })],
      cancel: { from: 26, into: ['dash', 'super'] },
    }),
    heavy3: move('heavy3', {
      total: 56, motion: [{ at: 0, vx: 0 }, { at: 11, vx: 5 }, { at: 21, vx: 0 }],
      hits: [strike('heavy', 16, 21, reach(-50, 80, -4, 118), 76, { stun: 50, push: 1, stop: 12, guard: 24 })],
      spawn: [{ at: 20, shot: 'cron:echo', x: 0, y: 46, from: 'foe' }], cancel: { from: 26, into: ['dash', 'super'] },
    }),
    shot: move('shot', {
      total: 32, hits: [], motion: [{ at: 0, vx: 0 }], cancel: { from: 16, into: ['super'] },
      spawn: [{ at: 12, shot: 'cron:tock1', x: 42, y: 60 }, { at: 12, shot: 'cron:tock2', x: 46, y: 50 }, { at: 12, shot: 'cron:tock3', x: 42, y: 42 }],
    }),
    // Not one appointment but three: where he stands, and on both sides of it.
    special: move('special', {
      total: 34, hits: [], motion: [{ at: 0, vx: 0 }],
      spawn: [{ at: 11, shot: 'cron:job', x: 0, y: 48, from: 'foe' }, { at: 19, shot: 'cron:job', x: 56, y: 48, from: 'foe' }, { at: 27, shot: 'cron:job', x: -56, y: 48, from: 'foe' }],
    }),
    beam: move('beam', { total: 88, hits: [], motion: [{ at: 0, vx: 0 }], spawn: [{ at: 16, shot: 'cron:cut', x: 30, y: 48 }] }),
    mixA: move('mixA', {
      total: 54, hits: [strike('heavy', 11, 15, reach(6, 94, 30, 54), 62, { stun: 44, push: 1.2, stop: 10 })], motion: [{ at: 0, vx: 0 }, { at: 8, vx: 7 }, { at: 15, vx: 0 }],
      spawn: [{ at: 13, shot: 'cron:quarter', x: 6, y: 42, from: 'foe' }, { at: 14, shot: 'cron:late1', x: -4, y: 48, from: 'foe' }], cancel: { from: 38, into: ['dash', 'super'] },
    }),
  },
};
