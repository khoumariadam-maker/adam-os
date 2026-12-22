// Hearts, the Overclock meter and everything he can pick up.

import { BODY, SKILLS, VIEW, type Gift, type World } from './world';

export const MAX_HEARTS = 4;
export const OVER_TIME = 8;
export const GIFT_TIME = { magnet: 9, gloves: 9 };

export function charge(w: World, amount: number) {
  if (w.over > 0 || w.meter >= 1) return;
  w.meter = Math.min(1, w.meter + amount);
  if (w.meter >= 1) w.events.push('charged');
}

/** One more thing done well in a row: worth points, and it feeds the meter. */
export function flair(w: World, points: number, power: number) {
  w.combo++;
  w.comboLeft = 4;
  w.style += points * Math.min(5, w.combo);
  charge(w, power);
}

export function overclock(w: World) {
  if (w.meter < 1 || w.over > 0) return;
  w.over = OVER_TIME;
  w.vx = Math.max(w.vx, 300);
  w.vy = Math.min(w.vy, -200);
  w.events.push('overclock');
}

/** Something hit him. Gives back false when it didn't count. */
export function hurt(w: World, by: NonNullable<World['dead']>): boolean {
  if (w.dead) return false;
  const fell = by === 'fall';
  if (!fell && (w.safe > 0 || w.over > 0)) return false;
  // A beaten boss is beaten: nothing on the way out can take that back.
  const done = w.boss?.state === 'down';
  if (!fell && done) return false;
  w.combo = 0;
  if (fell && (w.over > 0 || done)) w.events.push('save');
  else if (w.shield) {
    w.shield = false;
    w.events.push('shield');
  } else {
    w.hearts--;
    if (w.hearts <= 0) {
      w.dead = by;
      w.events.push('dead');
      return true;
    }
    w.events.push('hurt');
    if (fell) w.events.push('save');
  }
  w.rope = null;
  w.safe = 1.6;
  // Up and onward: the run never stops, and he can pass whatever he hit.
  w.vx = fell ? Math.max(w.vx * 0.6, 230) : 190;
  w.vy = fell ? -640 : -360;
  if (fell) w.y = VIEW.h - 4;
  return true;
}

export function collect(w: World, dt: number) {
  const pull = w.over > 0 ? 170 : w.magnet > 0 ? 140 : 0;
  for (const b of w.bits) {
    if (b.taken) continue;
    const [dx, dy] = [w.x - b.x, w.y - b.y];
    if (pull && Math.hypot(dx, dy) < pull) {
      const k = Math.min(1, dt * 11);
      b.x += dx * k;
      b.y += dy * k;
    }
    if (Math.abs(b.x - w.x) < 24 && Math.abs(b.y - w.y) < 26) {
      b.taken = true;
      w.bitsTaken++;
      if (w.comboLeft > 0) w.comboLeft = Math.max(w.comboLeft, 2.5);
      charge(w, 0.022);
      w.events.push('bit');
    }
  }
  for (const r of w.rings) {
    if (r.taken || Math.hypot(r.x - w.x, r.y - w.y) > 34) continue;
    r.taken = true;
    const v = Math.hypot(w.vx, w.vy) || 1;
    w.vx += (Math.abs(w.vx) / v) * 130 + 40;
    w.vy += (w.vy / v) * 60 - 60;
    flair(w, 3, 0.07);
    w.events.push('ring');
  }
  for (const g of w.gifts) if (!g.taken && Math.hypot(g.x - w.x, g.y - w.y) < BODY + 18) take(w, g);
}

export function take(w: World, g: Gift) {
  g.taken = true;
  if (g.kind === 'heart') w.hearts = Math.min(Math.max(MAX_HEARTS, SKILLS[w.skill].hearts), w.hearts + 1);
  else if (g.kind === 'shield') w.shield = true;
  else w[g.kind] = GIFT_TIME[g.kind];
  w.events.push('gift');
}
