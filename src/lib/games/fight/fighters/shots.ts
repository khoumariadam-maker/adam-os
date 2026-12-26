// Everything that flies, runs or shines. Widths and heights are centred on the shot.
import type { ShotKind, ShotSpec } from '../types';
import { hit } from './parts';

export const SHOTS: Record<ShotKind, ShotSpec> = {
  /** Solder Shot: straight, quick, honest. */
  solder: { kind: 'solder', w: 14, h: 12, speed: 4.6, life: 70, hits: 1, clash: true, hit: hit('shot', 58) },
  /** Sticky Packet: hurts little, but whoever wears it walks at half speed. */
  packet: { kind: 'packet', w: 12, h: 12, speed: 5.4, life: 56, hits: 1, clash: true, hit: hit('shot', 36, { slow: { to: 0.55, for: 100 } }) },
  /** Reset Pulse: slow and tall. Something to walk behind; jump over it early. */
  ring: { kind: 'ring', w: 18, h: 50, speed: 2.7, life: 110, hits: 1, clash: true, hit: hit('shot', 76, { stun: 26, blockStun: 18, push: 3.2, guard: 18, stop: 7 }) },
  /** Dangling Pointer: bends up and down towards the opponent. */
  pointer: { kind: 'pointer', w: 14, h: 14, speed: 3.8, life: 86, hits: 1, homing: 1.1, clash: true, hit: hit('shot', 50) },
  /** One wave of Adam's super. Two hits each, a little push so the next wave finds him. */
  eruption: { kind: 'eruption', w: 40, h: 92, speed: 5.6, life: 44, delay: 3, hits: 2, every: 4, ground: true, clash: false, hit: hit('super', 70, { lift: 2.6, push: 1.6, guard: 8 }) },
  /** Pixel Spider's super thread. Its stun is long enough for the whole dance to start. */
  thread: { kind: 'thread', w: 22, h: 10, speed: 8.4, life: 28, hits: 1, clash: false, hit: hit('super', 60, { stun: 60, push: 0, guard: 14, stop: 8 }) },
  /** Watchdog's beam: hangs on his chest, 236 px long after 10 steps. */
  beam: { kind: 'beam', w: 236, h: 36, speed: 0, life: 48, hits: 7, every: 6, attached: true, grow: 10, clash: false, hit: hit('super', 62, { push: 1.4, guard: 7 }) },
  /** The slice that opens Kernel Panic. */
  slice: { kind: 'slice', w: 30, h: 46, speed: 9, life: 18, hits: 1, clash: false, hit: hit('super', 70, { stun: 56, push: 0, guard: 14, stop: 8 }) },
};
