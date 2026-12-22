// One fixed step of the world.

import { bossCatches, BOSSES, downTime, isOpen, newBoss, stepBoss } from './bosses';
import { charge, collect, flair, hurt, OVER_TIME, overclock } from './powers';
import { BODY, build, FLOOR, forget, legAt, PX_PER_M, SKILLS, STEP, VIEW, ZONE_M, type Input, type World } from './world';

const G = 760;
const MAX_V = 600;
const REACH = 300;
const SHOT = { speed: 900, every: 0.2, life: 0.62 };
export const EMOTE_TIME = 1.1;

/** The slab a thread shot at this lean would meet. */
function spot(w: World, lean: number) {
  let y = 30;
  let x = w.x;
  let hot = false;
  for (let i = 0; i < 3; i++) {
    x = w.x + (w.y - y) * lean;
    const slab = w.slabs.find((s) => x >= s.x && x < s.x + s.w);
    if (!slab) return null;
    y = slab.y;
    hot = slab.hot;
  }
  return Math.hypot(x - w.x, y - w.y) > REACH ? null : { x, y, hot };
}

// 45° ahead first, then the nearest angles that hold.
const LEANS = [0.95, 1.2, 0.72, 1.45, 0.5];

/** Where a thread shot now would land. `hot` means nothing within reach will hold. */
export function aim(w: World): { x: number; y: number; hot: boolean } | null {
  const proof = w.gloves > 0 || w.over > 0;
  let first: ReturnType<typeof spot> = null;
  for (const lean of LEANS) {
    const at = spot(w, lean);
    if (at && (!at.hot || proof)) return { ...at, hot: false };
    first ??= at;
  }
  return first;
}

/** Radians past straight down, positive ahead. Letting go around 45° on the way up is perfect. */
export const swingAngle = (w: World) => (w.rope ? Math.atan2(w.x - w.rope.x, w.y - w.rope.y) : 0);
export const isPerfect = (w: World) => {
  const a = swingAngle(w);
  return !!w.rope && w.vy < -60 && w.vx > 120 && a > 0.5 && a < 1.02;
};

function thread(w: World, holding: boolean) {
  if (holding && !w.rope) {
    const a = aim(w);
    if (a && !a.hot) {
      w.rope = { x: a.x, y: a.y, len: Math.hypot(a.x - w.x, a.y - w.y) };
      w.events.push('attach');
    } else w.events.push('miss');
  } else if (!holding && w.rope) {
    const perfect = isPerfect(w);
    w.rope = null;
    if (w.vy < 0) w.vy -= 95; // letting go on the way up is rewarded with a little spring
    if (perfect) {
      w.vx += 70;
      w.vy -= 45;
      flair(w, 2, 0.08);
      w.events.push('perfect');
    }
    w.events.push('release');
  }
}

function move(w: World) {
  const over = w.over > 0;
  w.vy += G * STEP;
  if (w.rope) {
    // Pumping: a push along the swing, and the thread reels in.
    const speed = Math.hypot(w.vx, w.vy) || 1;
    // From a near standstill he kicks harder, so holding on always gets him going again.
    const push = w.vx > 0 ? (over ? 420 : 260) + Math.max(0, 230 - speed) * 1.6 : 0;
    w.vx += (w.vx / speed) * push * STEP;
    w.vy += (w.vy / speed) * push * STEP;
    // But never so short that a low piece of ceiling next to it would stop him.
    w.rope.len = Math.max(70, 130 - w.rope.y, w.rope.len - 40 * STEP);
  }
  const v = Math.hypot(w.vx, w.vy);
  const top = over ? MAX_V + 170 : MAX_V;
  if (v > top) {
    // Eases back to the top speed instead of hitting a wall.
    const k = Math.max(top / v, 1 - 2.5 * STEP);
    w.vx *= k;
    w.vy *= k;
  }
  w.x += w.vx * STEP;
  w.y += w.vy * STEP;

  if (w.rope) {
    const dx = w.x - w.rope.x;
    const dy = w.y - w.rope.y;
    const d = Math.hypot(dx, dy);
    if (d > w.rope.len) {
      // The thread is taut: back onto the circle, and no speed along the thread.
      const nx = dx / d;
      const ny = dy / d;
      w.x = w.rope.x + nx * w.rope.len;
      w.y = w.rope.y + ny * w.rope.len;
      const out = w.vx * nx + w.vy * ny;
      if (out > 0) {
        w.vx -= out * nx;
        w.vy -= out * ny;
      }
    }
  }
  // Ceiling: bump and slide.
  const above = w.slabs.find((s) => w.x >= s.x && w.x < s.x + s.w);
  if (above && w.y - BODY < above.y) {
    w.y = above.y + BODY;
    if (w.vy < 0) w.vy *= -0.2;
  }
}

function meet(w: World) {
  for (const k of w.keys) {
    if (w.vy > 0 && w.x > k.x - 12 && w.x < k.x + k.w + 12 && w.y + BODY > FLOOR && w.y < VIEW.h + BODY) {
      k.hit = w.time;
      w.y = FLOOR - BODY;
      w.vy = -600;
      w.vx = Math.max(w.vx, 270);
      w.rope = null;
      flair(w, 1, 0.03);
      w.events.push('bounce');
    }
  }
  for (const s of w.spikes) {
    if (s.broken) continue;
    const gap = s.top - w.y;
    if (s.x !== w.lastClose && w.x > s.x && w.x < s.x + s.w && gap > 0 && gap < 34 && !w.safe && !w.over) {
      w.lastClose = s.x;
      flair(w, 2, 0.07);
      w.events.push('close');
    }
    const cx = Math.max(s.x, Math.min(s.x + s.w, w.x));
    const cy = Math.max(s.top, w.y);
    if (Math.hypot(w.x - cx, w.y - cy) >= BODY - 3) continue;
    if (w.over > 0) {
      s.broken = true;
      w.style += 3;
      w.events.push('smash');
    } else hurt(w, 'crash');
  }
  for (const b of w.bunnies) {
    if (b.gone || b.wrapped) continue;
    b.y += Math.sin(w.time * 2.2 + b.beat) * 22 * STEP;
    if (Math.hypot(b.x - w.x, b.y - w.y) > BODY + 12) continue;
    if (w.over > 0) {
      b.gone = true;
      w.style += 2;
      w.events.push('smash');
    } else hurt(w, 'bunny');
  }
  if (w.y > VIEW.h + BODY) hurt(w, 'fall');
}

/** What a web flies at: the nearest thing worth hitting that is ahead of him. */
export function target(w: World): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let near = 430;
  const look = (o: { x: number; y: number }, bias = 0) => {
    const d = Math.hypot(o.x - w.x, o.y - w.y) + bias;
    if (o.x > w.x - 10 && d < near) {
      near = d;
      best = { x: o.x, y: o.y };
    }
  };
  w.bunnies.forEach((b) => !b.gone && !b.wrapped && look(b));
  w.gifts.forEach((g) => !g.taken && look(g, 60));
  w.boss?.thrown.forEach((p) => !p.wrapped && look(p));
  if (w.boss && isOpen(w, w.boss)) look(w.boss, 40);
  return best;
}

function shoot(w: World, asked: boolean) {
  if (asked && w.time - w.shotAt >= SHOT.every) {
    w.shotAt = w.time;
    const to = target(w);
    const a = to ? Math.atan2(to.y - w.y, to.x - w.x) : -0.12;
    for (const off of w.over > 0 ? [-0.13, 0, 0.13] : [0]) {
      w.shots.push({ x: w.x + 14, y: w.y - 6, vx: Math.cos(a + off) * SHOT.speed + Math.max(0, w.vx) * 0.6, vy: Math.sin(a + off) * SHOT.speed, life: SHOT.life, spent: 0 });
    }
    w.events.push('shoot');
  }
  for (const s of w.shots) {
    if (s.spent) {
      s.spent += STEP;
      continue;
    }
    s.life -= STEP;
    s.x += s.vx * STEP;
    s.y += s.vy * STEP;
    const near = (o: { x: number; y: number }, r: number) => Math.hypot(o.x - s.x, o.y - s.y) < r;
    const bunny = w.bunnies.find((b) => !b.gone && !b.wrapped && near(b, 26));
    if (bunny) {
      bunny.wrapped = w.time;
      s.spent = STEP;
      flair(w, 2, 0.07);
      // It leaves its bits behind, on his way.
      for (let i = 0; i < 3; i++) w.bits.push({ x: bunny.x + 26 + i * 22, y: Math.min(VIEW.h - 90, bunny.y + 14 - i * 8), taken: false });
      w.events.push('wrap');
      continue;
    }
    const gift = w.gifts.find((g) => !g.taken && near(g, 26));
    if (gift) {
      // Pulled in on the thread.
      gift.x += (w.x - gift.x) * 0.92;
      gift.y += (w.y - gift.y) * 0.92;
      s.spent = STEP;
      continue;
    }
    if (w.boss && bossCatches(w, w.boss, s.x, s.y)) s.spent = STEP;
  }
  w.shots = w.shots.filter((s) => s.life > 0 && s.spent < 0.12);
}

/** The story: a boss at the end of every level, and a gate once it is beaten. */
function tale(w: World, input: Input) {
  if (w.mode !== 'story' || w.won) return;
  const leg = legAt(w, w.x);
  if (w.gates[leg] > w.levelX && w.x > w.gates[leg]) {
    w.levelX = w.gates[leg];
    // A new level is a fresh start.
    w.hearts = Math.max(w.hearts, SKILLS[w.skill].hearts);
    w.events.push('level');
  }
  if (!w.boss && w.gates.length === leg + 1 && w.x > w.levelX + ZONE_M * PX_PER_M) {
    w.boss = newBoss(w, BOSSES[leg]);
    w.events.push('boss');
  }
  if (!w.boss) return;
  stepBoss(w, w.boss, input, STEP);
  if (w.boss.state !== 'down') return;
  const last = w.boss.kind === BOSSES[BOSSES.length - 1];
  const treat = last ? 2.2 : 1.1;
  if (w.boss.t - STEP <= treat && w.boss.t > treat) {
    // It leaves a heart and a shower of bits; the last one, a lap of honour.
    if (last) w.emote = { kind: 4, age: 0 };
    else w.gifts.push({ x: w.x + 330, y: 150, kind: 'heart', taken: false });
    for (let i = 0; i < (last ? 30 : 12); i++) w.bits.push({ x: w.x + 220 + i * 26, y: 170 - Math.sin((i / 11) * Math.PI) * 60, taken: false });
  }
  if (w.boss.t > downTime(w.boss)) {
    if (!last) {
      w.boss = null;
      w.gates.push(w.built);
    } else {
      w.won = true;
      w.events.push('won');
    }
  }
}

const cool = (n: number) => Math.max(0, n - STEP);

export function step(w: World, input: Input): World {
  w.events = [];
  if (w.dead) return w;
  w.time += STEP;
  if (w.idle) {
    if (!input.hold && !input.press) {
      input.press = input.shoot = input.power = false;
      input.emote = 0;
      return w;
    }
    // The first press lets go of the ceiling and shoots the first thread.
    w.idle = false;
    w.rope = null;
    w.vx = 250;
    w.vy = -110;
  }
  const was = w.over;
  w.over = cool(w.over);
  if (was > 0) w.meter = w.over / OVER_TIME;
  if (was > 0 && w.over === 0) {
    w.safe = Math.max(w.safe, 1);
    w.events.push('cooldown');
  }
  w.safe = cool(w.safe);
  w.magnet = cool(w.magnet);
  w.gloves = cool(w.gloves);
  w.comboLeft = cool(w.comboLeft);
  if (!w.comboLeft) w.combo = 0;
  if (w.emote && (w.emote.age += STEP) > EMOTE_TIME) w.emote = null;

  if (input.power) overclock(w);
  if (input.emote && !w.emote) {
    w.emote = { kind: input.emote, age: 0 };
    if (w.time - w.emoteAt > 2.5) charge(w, 0.05);
    w.emoteAt = w.time;
    w.events.push('emote');
  }

  if (w.boss?.state === 'bound') {
    // Hanging on with both hands: the fight is in the timing now.
    w.vx = w.vy = 0;
    w.y += (178 - w.y) * Math.min(1, STEP * 7);
  } else {
    thread(w, input.hold || input.press); // a tap shorter than a step still counts
    move(w);
    collect(w, STEP);
    meet(w);
  }
  if (!w.dead) {
    shoot(w, input.shoot && w.boss?.state !== 'bound');
    tale(w, input);
  }
  input.press = input.shoot = input.power = false;
  input.emote = 0;

  build(w, w.x + 1300);
  forget(w);
  return w;
}
