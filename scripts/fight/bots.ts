// Stand-ins for people who play Fight.exe badly, to measure the CPU against.
import { emptyPad, type Pad, type Side, type World } from '../../src/lib/games/fight';
import { seeded } from '../../src/lib/games/random';

export type Bot = (w: World) => Pad;

/** Walks in and hits whatever button is nearest: mostly light, sometimes heavy, now and then something else. */
export function masher(side: Side, seed: number): Bot {
  const rnd = seeded(seed * 31 + 7);
  let held: 'light' | 'heavy' | null = null;
  let left = 0;
  let walk = true;
  let walkLeft = 0;
  return (w) => {
    const p = emptyPad();
    const me = w.fighters[side];
    const him = w.fighters[side ? 0 : 1];
    if (--walkLeft <= 0) {
      walk = rnd() < 0.8;
      walkLeft = 20 + rnd() * 40;
    }
    if (walk) p[him.x > me.x ? 'right' : 'left'] = true;
    if (--left <= 0) {
      held = held ? null : rnd() < 0.7 ? 'light' : 'heavy';
      left = held ? 3 + rnd() * 3 : 4 + rnd() * 7;
    }
    if (held) p[held] = true;
    return p;
  };
}

/** Holds forward and presses light, over and over: somebody's first minute with the game. */
export function jabber(side: Side, seed: number): Bot {
  const rnd = seeded(seed * 17 + 3);
  let left = 0;
  let down = false;
  return (w) => {
    const p = emptyPad();
    p[w.fighters[side ? 0 : 1].x > w.fighters[side].x ? 'right' : 'left'] = true;
    if (--left <= 0) {
      down = !down;
      left = down ? 4 : 5 + rnd() * 6;
    }
    p.light = down;
    return p;
  };
}

/** Knows the buttons but has slow eyes: blocks what he saw 24 steps ago, half of the time, shoots from afar, uses the super when it is full. */
export function beginner(side: Side, seed: number): Bot {
  const rnd = seeded(seed * 13 + 11);
  const past: string[] = [];
  let doing: 'in' | 'hit' | 'block' | 'shoot' | 'charge' | 'super' = 'in';
  let left = 0;
  let judged = false;
  return (w) => {
    const p = emptyPad();
    const me = w.fighters[side];
    const him = w.fighters[side ? 0 : 1];
    const gap = Math.abs(me.x - him.x);
    past.push(him.state);
    const saw = past.length > 24 ? past.shift() : 'idle';
    const to = him.x > me.x ? 'right' : 'left';
    if (saw !== 'attack') judged = false;
    else if (!judged) {
      judged = true;
      if (gap < 80 && rnd() < 0.5) [doing, left] = ['block', 26];
    }
    if (--left <= 0) {
      const r = rnd();
      if (gap < 55) [doing, left] = r < 0.75 ? ['hit', 24 + rnd() * 26] : ['block', 24];
      else if (me.charge >= 100 && gap < 150 && r < 0.4) [doing, left] = ['super', 12];
      else if (gap > 120 && r < 0.35) [doing, left] = me.charge >= 20 && r < 0.2 ? ['shoot', 20] : ['charge', 60];
      else [doing, left] = ['in', 24];
    }
    if (doing === 'in') p[to] = true;
    if (doing === 'block') p.block = true;
    if (doing === 'charge') p.charge = true;
    const beat = Math.floor(left) % 12 < 5;
    if (doing === 'hit') p[left < 9 ? 'heavy' : 'light'] = beat;
    if (doing === 'shoot') p.shot = beat;
    if (doing === 'super') p.super = beat;
    return p;
  };
}

/** A beginner who loves the beam, and hammers two buttons in turn, `rate` presses a second, when it locks with another one. */
export function beamer(side: Side, seed: number, rate: number): Bot {
  const base = beginner(side, seed);
  let hold = 0;
  let wait = 0;
  let k = 0;
  return (w) => {
    const me = w.fighters[side];
    const him = w.fighters[side ? 0 : 1];
    const usual = base(w);
    k++;
    if (me.state === 'strain') {
      const p = emptyPad();
      const every = 60 / rate;
      if (k % every < every / 2) p[Math.floor(k / every) % 2 ? 'light' : 'heavy'] = true;
      return p;
    }
    if (hold > 0) {
      hold--;
      const p = emptyPad();
      p.shot = true;
      return p;
    }
    const free = me.state === 'idle' || me.state === 'walk' || me.state === 'back';
    if (--wait < 0 && free && Math.abs(me.x - him.x) > 110 && me.charge >= 40) {
      hold = 30;
      wait = 60;
    }
    return usual;
  };
}
