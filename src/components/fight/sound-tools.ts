// The building blocks every sound of Fight.exe is made of, and what an instrument is: each fighter has one
// (sound-adam.ts, ...), and everything he does is played on it.

import type { FighterId } from '@/lib/games/fight';
import type { Kit, Knobs, Noise, Tone, Voice } from './sound-kit';

/** A little off every time, so ten light hits don't sound like a machine. */
export const off = (f: number, by = 0.04) => f * (1 + (Math.random() * 2 - 1) * by);
/** Semitones above D3, in the key of the place. */
export const tuned = (v: Voice, semis: number) => 146.83 * v.key * 2 ** (semis / 12);

/** Struck metal: partials that don't belong together. */
export function metal(v: Voice, base: number, d: number, loud: number, at = 0) {
  [1, 1.83, 2.71].forEach((m, i) => v.tone({ type: 'triangle', f: base * m, d: d / (1 + i * 0.5), v: loud / (1 + i * 0.7), at }));
}
/** A voice of its own for what is only his, as loud as `loud` says, beside the part everybody shares. */
export function solo(k: Kit, rank: number, x: number, loud: number) {
  const v = k.voice(rank, x);
  if (!v.dying) v.level.gain.value = loud;
  return v;
}
/** The low body of a blow: you feel it more than you hear it. */
export const thump = (v: Voice, from: number, to: number, d: number, loud: number, at = 0) => v.tone({ f: [from, to], d, v: loud, at });
/** Small hard pieces that fall: `n` of them within `over` seconds, thinning out. */
export function crumbs(v: Voice, n: number, f: number, over: number, loud: number, at = 0) {
  for (let i = 0; i < n; i++) {
    const when = at + over * ((i + Math.random()) / n) ** 1.5;
    const p = off(f, 0.45);
    v.noise({ f: [p, p * 0.6], q: 2.5, d: 0.06, v: loud * 2 * off(1, 0.35) * (1.2 - i / n), at: when });
  }
}

/** A sound that lasts. `level` is what drives it, 0 to 1: how full, how fast, how much is left. */
export interface Hum { voice: Voice; set: (level: number) => void }
/** What such a sound is made of. */
export interface Drone {
  tone: Pick<Tone, 'type' | 'chop' | 'fm'> & { f: number; v: number };
  /** A second one, as a ratio to the first. */
  also?: Pick<Tone, 'type' | 'chop' | 'fm'> & { times: number; v: number };
  hiss?: Pick<Noise, 'pass' | 'q' | 'chop'> & { f: number; v: number };
  /** Its low-pass at level 0 and 1, and by how many octaves it climbs. */
  lp: readonly [number, number];
  climb: number;
}
export function drone(k: Kit, x: number, o: Drone, loud = 1, rise = 0.12): Hum {
  const voice = k.voice(Infinity, x);
  const f0 = o.tone.f * k.key;
  const parts: { at: number; k: Knobs | null }[] = [
    { at: 1, k: voice.tone({ ...o.tone, f: f0, d: Infinity, a: rise, v: o.tone.v * loud, lp: o.lp[0] }) },
  ];
  if (o.also) parts.push({ at: o.also.times, k: voice.tone({ ...o.also, f: f0 * o.also.times, d: Infinity, a: rise * 1.5, v: o.also.v * loud, lp: o.lp[0] * 2 }) });
  if (o.hiss) voice.noise({ ...o.hiss, d: Infinity, a: rise * 2, v: o.hiss.v * loud });
  return {
    voice,
    set(level) {
      const t = k.ctx.currentTime;
      const l = Math.max(0, Math.min(1, level));
      const cut = o.lp[0] * (o.lp[1] / o.lp[0]) ** l;
      parts.forEach((p, i) => {
        p.k?.osc?.frequency.setTargetAtTime(f0 * p.at * 2 ** (l * o.climb), t, 0.06);
        p.k?.filter?.frequency.setTargetAtTime(cut * (i + 1), t, 0.06);
      });
    },
  };
}

/** One fighter's instrument. Loudness: 1 is as loud as that kind of sound should be. */
export interface Instrument {
  /** His own little tune, in semitones above D, and when each note comes, in seconds. The last one rings. */
  call: readonly number[];
  beat: readonly number[];
  /** How the air sounds when he swings: pitch, how narrow, and whether it slides or jumps. */
  air: { p: number; q: number; steps?: boolean };
  /** How deep and how hard the boom is when he comes out of the light: 1 is the middle. */
  boom: { low: number; bright: number };
  /** One note. */
  note: (v: Voice, semis: number, at: number, d: number, loud: number) => void;
  /** The matter he is made of. `lift` 1: gathers and rises, -1: falls away. */
  stuff: (v: Voice, at: number, d: number, loud: number, lift: 1 | -1) => void;
  /** The smallest sound he makes: a relay, a latch, a tick. */
  click: (v: Voice, at: number, loud: number) => void;
  /** While he charges, flies, is in his form, and while his beam lives. */
  charge: Drone;
  fly: Drone;
  form: Drone;
  beam: Drone;
  /** As his shot, his special and his beam leave. `n`: the how-manyth of this move. */
  shot: (v: Voice, n: number) => void;
  special: (v: Voice, n: number) => void;
  ray: (v: Voice) => void;
  /** On top of the flash of his super (`big`: his final), and as it goes off. */
  flash: (v: Voice, time: number, big: boolean) => void;
  go: (v: Voice, big: boolean) => void;
  /** The power-up scene: his matter gathers, between the two moments, and he comes out of the light. */
  gather: (v: Voice, from: number, to: number) => void;
  open: (v: Voice) => void;
}
export type Band = Record<FighterId, Instrument>;
