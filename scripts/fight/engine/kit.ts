// What the engine checks share: a ring to put two people in, scripts that press buttons, and what was heard.
import {
  BUTTONS, emptyPad, newMatch, RULES, step,
  type Button, type Fighter, type FighterId, type FightEvent, type MatchOptions, type Pad, type Side, type World,
} from '../../../src/lib/games/fight';
import { seeded } from '../../../src/lib/games/random';

export const tally = { failed: 0 };
export const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) tally.failed++;
};
export const title = (text: string) => console.log(text);

export const NONE = emptyPad();
export const hold = (...keys: Button[]): Pad => { const p = emptyPad(); keys.forEach((k) => (p[k] = true)); return p; };
export const near = (a: number, b: number, by = 1e-6) => Math.abs(a - b) <= by;

export const place = (w: World, a: number, b: number) => { w.fighters[0].x = a; w.fighters[1].x = b; };
/** Past the intro, both in the middle, this far apart. */
export function ring(a: FighterId, b: FighterId, apart = 60, opts: Partial<MatchOptions> = {}): World {
  const w = newMatch({ fighters: [a, b], seed: 1, noClock: true, ...opts });
  while (w.phase !== 'fight') step(w, [NONE, NONE]);
  place(w, RULES.STAGE_W / 2 - apart / 2, RULES.STAGE_W / 2 + apart / 2);
  return w;
}

export type Script = (w: World, i: number) => Pad;
export const still: Script = () => NONE;
/** Presses at the given steps, three steps long each. */
export const at = (plan: Record<number, Button[]>, always: Button[] = []): Script => (_w, i) => {
  const p = hold(...always);
  for (const [t, keys] of Object.entries(plan)) if (i >= +t && i < +t + 3) keys.forEach((k) => (p[k] = true));
  return p;
};
/** Holds buttons from one step to another: [button, from, for how many steps]. */
export const keys = (...plan: Array<[Button, number, number]>): Script => (_w, i) => {
  const p = emptyPad();
  for (const [b, from, long] of plan) if (i >= from && i < from + long) p[b] = true;
  return p;
};

export type Told = FightEvent & { i: number };
/** The kind of event with this name; some share one shape. */
type Named<T, E = FightEvent> = E extends { type: infer K } ? (T extends K ? E : never) : never;
export interface Heard {
  events: Told[];
  count: (type: FightEvent['type'], side?: Side) => number;
  find: <T extends FightEvent['type']>(type: T, side?: Side) => (Named<T> & { i: number }) | undefined;
}
/** Runs `n` steps and keeps every event. Stops early when `until` says so. */
export function play(w: World, n: number, a: Script, b: Script = still, until?: (w: World, i: number) => boolean | void): Heard {
  const events: Told[] = [];
  for (let i = 0; i < n; i++) {
    step(w, [a(w, i), b(w, i)]);
    for (const e of w.events) events.push({ ...e, i });
    if (until?.(w, i)) break;
  }
  const of = (type: FightEvent['type'], side?: Side) => (e: Told) => e.type === type && (side === undefined || ('side' in e && e.side === side));
  return { events, count: (type, side) => events.filter(of(type, side)).length, find: (type, side) => events.find(of(type, side)) as never };
}
export const hits = (h: Heard) => h.events.filter((e): e is Extract<FightEvent, { type: 'hit' }> & { i: number } => e.type === 'hit');
/** The moves one side began, in order. */
export const swings = (h: Heard, side: Side = 0) => h.events.flatMap((e) => (e.type === 'swing' && e.side === side ? [e.move] : []));

/** Random hands: each button is held and let go for random times. `pull` is how much he walks towards the other one. */
export function hands(seed: number, side: Side, pull = 0.5): Script {
  const rnd = seeded(seed);
  const left = BUTTONS.map(() => 0);
  const held = BUTTONS.map(() => false);
  // Some seasons he likes some buttons more, so charging and blocking get their turn.
  let taste = BUTTONS.map(() => rnd());
  // And now and then he only holds one thing, which is how Overclock, broken guards and struggles come about.
  let only: Button | null = null;
  return (w, i) => {
    if (i % 400 === 0) taste = BUTTONS.map(() => rnd());
    if (i % 200 === 0) only = rnd() < 0.12 ? 'charge' : rnd() < 0.12 ? 'block' : rnd() < 0.1 ? 'shot' : null;
    const p = emptyPad();
    if (only) {
      p[only] = true;
      return p;
    }
    const to = w.fighters[side ? 0 : 1].x > w.fighters[side].x ? 'right' : 'left';
    BUTTONS.forEach((b, k) => {
      if (--left[k] <= 0) {
        const want = b === to ? 0.35 + pull * 0.4 : b === 'left' || b === 'right' ? 0.25 : b === 'charge' || b === 'block' ? taste[k] * 0.35 : b === 'up' ? 0.2 : 0.15 + taste[k] * 0.3;
        held[k] = rnd() < want;
        left[k] = 1 + Math.floor(rnd() * (b === 'charge' ? 90 : held[k] ? 14 : 22));
      }
      p[b] = held[k];
    });
    return p;
  };
}
export const flip = (p: Pad): Pad => ({ ...p, left: p.right, right: p.left });

/** Everything about a fighter that has to come out the same when left and right are swapped; what differs, or null. */
export function mirrored(f: Fighter, m: Fighter): string | null {
  const W = RULES.STAGE_W;
  if (f.x !== W - m.x) return `x ${f.x} / ${W - m.x}`;
  if (f.vx + m.vx !== 0) return `vx ${f.vx} / ${-m.vx}`;
  if (f.face !== -m.face) return 'face';
  for (const k of Object.keys(f) as Array<keyof Fighter>) {
    if (k === 'x' || k === 'vx' || k === 'face' || k === 'side' || k === 'pad' || k === 'pressed' || k === 'tap' || k === 'shove' || k === 'own') continue;
    if (JSON.stringify(f[k]) !== JSON.stringify(m[k])) return `${k} ${JSON.stringify(f[k])} / ${JSON.stringify(m[k])}`;
  }
  return null;
}
