// Draws one picture of the game. The canvas is exactly as many pixels as the art (240 high) and CSS
// enlarges it by a whole number, so the world and the spider share one pixel grid.

import { aim, FLOOR, isPerfect, legAt, PX_PER_M, START_X, VIEW, type World } from '@/lib/games/threadline';
import { GRIP, hangs, MIDDLE, pose, ropeAngle, STRIPS, type FlightAnim, type Show } from './actor';
import { ammo, type Ammo } from './ammo';
import { armPics, drawBeat, drawBoss, drawWind, type ArmPics, type BossSprites } from './boss';
import { discs, fire, outlines, type Discs } from './fire';
import { drawHud, hud, type Hud } from './hud';
import { Scenery, ZONES } from './journey';
import { box, hash, INK, line, mod, pen, picture, type Ctx, type Pic, type Sheet } from './kit';
import { ceiling, coins, flag, tower } from './objects';
import { KEY_H, KEY_W, things, type Things } from './things';
import type { Zone } from './zone';

/** World units per art pixel. */
export const UNIT = 1.5;
export const ART_H = VIEW.h / UNIT;

export type Sprites = Partial<Record<FlightAnim, Sheet>>;
/** Everything on screen that isn't the world itself. */
export interface Look {
  sprites: Sprites;
  boss: BossSprites;
  best: number;
  calm: boolean;
  /** Where he stands on screen, 0..1 from the left. Eases when a boss needs the room. */
  lead: number;
}

/** Room for the longest flame on every side of him, and how often the fire changes a second. */
const FLAMES = 240;
const FLAME_RATE = 15;
const SHADE = 128;

export interface Art {
  scenery: Scenery;
  coins: Record<'0' | '1', Pic[]>;
  flags: Pic[];
  shade: Pic;
  /** One frame of him in a single colour: drawn just behind him, it is the light that catches his edge. */
  rim: Pic;
  /** The fire around him, painted a few times and then only moved along with him. */
  flames: { pic: Pic; key: string; at: number; edges: Map<string, Pic[]> };
  things: Things;
  arms: ArmPics;
  ammo: Ammo;
  discs: Discs;
  hud: Hud;
}

/** The pictures every zone shares. The zones themselves are painted by `scenery.more()`, a bit at a time. */
export const makeArt = (): Art => ({
  scenery: new Scenery(),
  rim: picture(Math.max(...Object.values(STRIPS).map((t) => t.w)), Math.max(...Object.values(STRIPS).map((t) => t.h)), () => {}),
  flames: { pic: picture(FLAMES, FLAMES, () => {}), key: '', at: 0, edges: new Map() },
  things: things(),
  arms: armPics(),
  ammo: ammo(),
  discs: discs(),
  hud: hud(),
  coins: coins(),
  flags: [0, 1, 2, 3].map(flag),
  // The ceiling's shadow on whatever is behind it, in long pieces.
  shade: picture(SHADE, 10, (g) => {
    for (let y = 0; y < 10; y++) for (let x = 0; x < SHADE; x++) if ((x + y * 2) % 4 < 2 - y / 5) box(g, x, y, 1, 1, '#05061a');
  }),
});

const art = (world: number) => Math.round(world / UNIT);

/** The size for a stage `cssW` wide: a whole number of screen pixels per art pixel. */
export function stageSize(cssW: number, maxH: number, dpr: number, widest = 480): { w: number; k: number } {
  const wide = Math.max(1, cssW * dpr);
  // Full screen: as big as the height allows. In a window: as many art pixels as look right in that width.
  const ideal = widest > 480 ? Math.floor((maxH * dpr) / ART_H) : Math.round(wide / (cssW < 460 ? 267 : 427));
  const k = Math.max(1, Math.min(ideal, Math.floor((maxH * dpr) / ART_H)));
  return { w: Math.max(200, Math.min(widest, Math.floor(wide / k))), k };
}

function backdrop(g: Ctx, zone: Zone, cam: number, w: number, time: number, calm: boolean) {
  for (let x = 0; x < w; x += zone.sky.width) g.drawImage(zone.sky, x, 0);
  for (const { tile, speed, lights, live } of zone.layers) {
    const off = Math.round(calm ? 0 : cam * speed);
    for (let x = -mod(off, tile.width); x < w; x += tile.width) {
      g.drawImage(tile, x, 0);
      for (const l of lights) {
        if (x + l.x < 0 || x + l.x >= w) continue;
        if (!calm && l.rate && (time * l.rate + l.phase) % 1 > 0.62) continue;
        box(g, x + l.x, l.y, l.w, 1, l.colour);
      }
      live?.(g, x, calm ? 0 : time, w);
    }
  }
}

const GATE = 26;
const GATE_SPEED = 0.62; // it stands among the things in front, so it never looks like a wall to hit

/** The wall between two zones: each side catches the light of the room it faces. */
function gate(g: Ctx, x: number, from: Zone, to: Zone, leg: number) {
  box(g, x, 0, GATE, ART_H, '#0a0b1e');
  box(g, x, 0, 2, ART_H, from.edge);
  box(g, x + GATE - 2, 0, 2, ART_H, to.edge);
  box(g, x + 5, 0, 1, ART_H, '#1e214a');
  box(g, x + GATE - 6, 0, 1, ART_H, '#1e214a');
  for (let y = 66; y < ART_H; y += 28) for (const d of [8, GATE - 10]) box(g, x + d, y, 2, 2, '#343974');
  // One lamp for every zone he has reached.
  const now = leg % ZONES.length;
  for (let k = 0; k < ZONES.length; k++) box(g, x + GATE / 2 - 2, 92 + k * 9, 4, 5, k <= now ? to.edge : '#1e214a');
}

/** The scenery, and the gate if one is in view. Gives back the zones on screen with the part they fill. */
function places(a: Art, w: World, cam: number, viewW: number, calm: boolean) {
  const middle = cam + viewW / 2;
  const leg = legAt(w, middle * UNIT);
  const zone = (l: number) => a.scenery.get(l % ZONES.length);
  if (calm) return { parts: [{ zone: zone(leg), x0: 0, x1: viewW }], gate: null };
  const seam = (l: number) => Math.round(viewW / 2 + (w.gates[l] / UNIT - middle) * GATE_SPEED);
  for (const l of [leg, leg + 1]) {
    const x = l > 0 && l < w.gates.length ? seam(l) : -999;
    if (x + GATE / 2 > 0 && x - GATE / 2 < viewW)
      return { parts: [{ zone: zone(l - 1), x0: 0, x1: x }, { zone: zone(l), x0: x, x1: viewW }], gate: { x: x - GATE / 2, leg: l } };
  }
  return { parts: [{ zone: zone(leg), x0: 0, x1: viewW }], gate: null };
}

function within(g: Ctx, x0: number, x1: number, paint: () => void) {
  if (x1 <= x0) return;
  g.save();
  g.beginPath();
  g.rect(x0, 0, x1 - x0, ART_H);
  g.clip();
  paint();
  g.restore();
}

/** A thread that sags when it is slack and hums when it snaps tight. */
function thread(g: Ctx, x0: number, y0: number, x1: number, y1: number, slack: number, age: number, calm: boolean) {
  const n = 10;
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [nx, ny] = [-(y1 - y0) / len, (x1 - x0) / len];
  const hum = calm || age > 0.35 ? 0 : 3.2 * Math.exp(-age * 11) * Math.sin(age * 75);
  let [px, py] = [x0, y0];
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const swell = Math.sin(u * Math.PI);
    const x = x0 + (x1 - x0) * u + nx * hum * swell;
    const y = y0 + (y1 - y0) * u + ny * hum * swell + slack * swell;
    line(g, px + 1, py, x + 1, y, '#141a78');
    line(g, px, py, x, y, i % 3 ? '#e4e6ff' : '#ffffff');
    [px, py] = [x, y];
  }
}

/** The little web where the thread holds. */
function web(g: Ctx, x: number, y: number, age: number, calm: boolean) {
  const r = calm ? 5 : Math.min(5, 2 + Math.floor(age * 50));
  for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, 0.7], [0.8, 0.7], [0, 0.9]]) line(g, x, y, x + dx * r, y + dy * r, '#ffffff');
  if (r > 3) {
    line(g, x - 3, y + 1, x - 2, y + 3, '#c3c6ed');
    line(g, x + 3, y + 1, x + 2, y + 3, '#c3c6ed');
  }
}

export function drawScene(g: Ctx, a: Art, w: World, s: Show, viewW: number, look: Look) {
  const { sprites, best, calm } = look;
  const H = ART_H;
  const over = w.over > 0;
  g.imageSmoothingEnabled = false;
  const jolt = s.shake > 0 ? Math.round(Math.sin(s.shake * 90) * 2 * (s.shake / 0.28)) : 0;
  const cam = art(w.x - viewW * UNIT * look.lead) + jolt;
  const seen = (x: number, wide: number) => x < viewW && x + wide > 0;

  const at = places(a, w, cam, viewW, calm);
  for (const p of at.parts) within(g, p.x0, p.x1, () => backdrop(g, p.zone, cam, viewW, w.time, calm));
  if (at.gate) gate(g, at.gate.x, at.parts[0].zone, at.parts[1].zone, at.gate.leg);
  // Dust, light and mist around him belong to the zone he is in.
  const here = a.scenery.get(legAt(w, w.x) % ZONES.length);

  // Dust in the air, and streaks when he is fast.
  if (!calm) {
    for (let i = 0; i < 22; i++) {
      const depth = 0.5 + hash(i) * 0.6;
      const x = mod(hash(i + 40) * 600 - cam * depth, viewW + 20) - 10;
      const y = 50 + mod(hash(i + 80) * 180 + w.time * (3 + hash(i) * 5) + Math.sin(w.time + i) * 3, 180);
      box(g, x, y, 1, 1, here.motes[i % here.motes.length]);
    }
    const v = Math.hypot(w.vx, w.vy);
    if (v > 430 && !w.dead) {
      const n = Math.round((v - 430) / 18);
      for (let i = 0; i < n; i++) {
        const x = mod(hash(i + 7) * 700 - cam * 1.7, viewW + 60) - 30;
        const y = 50 + hash(i + 21) * 160;
        const l = 10 + hash(i) * 16;
        line(g, x, y, x + (w.vx / v) * l, y + (w.vy / v) * l, here.streaks[i % 2]);
      }
    }
  }

  // The best run so far.
  if (best > 5 && w.mode === 'endless') {
    const x = art(START_X + best * PX_PER_M) - cam;
    if (seen(x, 26)) {
      box(g, x - 1, 50, 4, H, INK);
      box(g, x, 50, 2, H, '#c3c6ed');
      box(g, x, 50, 1, H, '#ffffff');
      g.drawImage(a.flags[calm ? 0 : Math.floor(w.time * 7) % 4], x + 2, 50);
    }
  }

  for (const b of w.slabs) {
    const x = art(b.x) - cam;
    const wide = art(b.x + b.w) - art(b.x);
    if (!seen(x, wide)) continue;
    const h = art(b.y);
    if (!b.hot) for (let i = 0; i < wide; i += SHADE) g.drawImage(a.shade, 0, 0, Math.min(SHADE, wide - i), 10, x + i, h, Math.min(SHADE, wide - i), 10);
    g.drawImage(ceiling(b, wide, h), x, 0);
  }

  for (const t of w.spikes) {
    if (t.broken) continue;
    const x = art(t.x) - cam;
    const wide = art(t.w);
    if (!seen(x - 1, wide + 2)) continue;
    const y = art(t.top);
    g.drawImage(tower(t, wide, H - y), x - 1, y - 1);
    // A warning lamp on top.
    const lit = calm || (w.time * 1.4 + t.x * 0.01) % 1 < 0.6;
    const m = x + Math.floor(wide / 2);
    box(g, m - 2, y - 5, 5, 5, INK);
    box(g, m - 1, y - 4, 3, 3, lit ? '#ff3a66' : '#7a1230');
    if (lit) box(g, m - 1, y - 4, 1, 1, '#ffd0da');
  }

  w.bits.forEach((b, i) => {
    if (b.taken) return;
    const x = art(b.x) - cam - 6;
    if (!seen(x, 13)) return;
    const turn = calm ? 0 : Math.floor(w.time * 9 + i * 0.7) % 6;
    const bob = calm ? 0 : Math.round(Math.sin(w.time * 4 + i * 0.8));
    g.drawImage(a.coins[i % 2 ? '1' : '0'][turn], x, art(b.y) - 6 + bob);
  });

  for (const r of w.rings) {
    const x = art(r.x) - cam - 12;
    if (seen(x, 24)) g.drawImage(a.things.loops.back[r.taken ? 'on' : 'off'], x, art(r.y) - 26);
  }
  for (const t of w.gifts) {
    const x = art(t.x) - cam - 12;
    if (t.taken || !seen(x, 24)) continue;
    g.drawImage(a.things.gifts[t.kind][calm ? 0 : Math.floor(w.time * 3) % 2], x, art(t.y) - 12 + (calm ? 0 : Math.round(Math.sin(w.time * 3 + t.x) * 2)));
  }
  for (const b of w.bunnies) {
    const x = art(b.x) - cam;
    if (b.gone || !seen(x - 15, 30)) continue;
    if (!b.wrapped) g.drawImage(a.things.bunnies[calm ? 0 : Math.floor(w.time * 7 + b.beat) % 4], x - 15, art(b.y) - 19);
    else {
      // Wrapped: it hangs for a moment, then drops.
      const age = w.time - b.wrapped;
      const y = art(b.y) + Math.round(Math.max(0, age - 0.25) ** 2 * 260);
      if (y < H + 20) g.drawImage(a.things.parcel, x - 11 + (!calm && age < 0.25 ? (Math.floor(age * 30) % 2) * 2 - 1 : 0), y - 12);
    }
  }
  if (s.net) {
    // The safety web under a fall.
    const x = art(s.net.x) - cam;
    const dip = calm ? 0 : Math.round(10 * Math.exp(-s.net.age * 5) * Math.cos(s.net.age * 22));
    for (const d of [0, 3, 6]) for (let i = -40; i < 40; i += 4) line(g, x + i, H - 10 + d + Math.round(dip * (1 - (i / 40) ** 2)), x + i + 4, H - 10 + d + Math.round(dip * (1 - ((i + 4) / 40) ** 2)), d ? '#c3c6ed' : '#ffffff');
    for (let i = -40; i <= 40; i += 10) line(g, x + i, H - 10 + Math.round(dip * (1 - (i / 40) ** 2)), x + i * 1.2, H, '#8f95cf');
  }

  for (const p of at.parts)
    within(g, p.x0, p.x1, () => {
      for (let x = -mod(Math.round(calm ? 0 : cam * 1.1 + w.time * 6), 128); x < viewW; x += 128) g.drawImage(p.zone.haze, x, H - p.zone.haze.height);
    });

  // Keys lie on top of the mist: they are what saves you.
  for (const k of w.keys) {
    const x = art(k.x) - cam;
    if (!seen(x - 1, KEY_W + 2)) continue;
    const down = w.time - k.hit < 0.12;
    const pic = a.things.keys[k.letter][down ? 'down' : 'up'];
    g.drawImage(pic, x - 1, art(FLOOR) - 1);
    if (!calm && !down && (w.time * 1.5 + k.x * 0.01) % 1 < 0.5) box(g, x + KEY_W / 2 - 1, art(FLOOR) - 8 - Math.round((w.time * 9) % 5), 2, 2, '#ffffff');
  }

  // The ribbon behind him.
  s.trail.forEach((p, i) => {
    const next = s.trail[i + 1] ?? { x: w.x, y: w.y };
    const u = i / s.trail.length;
    if (u < 0.45 && i % 2) return; // breaks up toward the end
    line(g, art(p.x) - cam, art(p.y), art(next.x) - cam, art(next.y), over ? (u > 0.6 ? '#ffe55c' : '#e08a2c') : u > 0.7 ? '#4d58ff' : '#2f3ac8');
    if (u > 0.55) line(g, art(p.x) - cam, art(p.y) + 1, art(next.x) - cam, art(next.y) + 1, over ? '#fff6b8' : '#212cf4');
  });

  const X = art(w.x) - cam;
  const Y = art(w.y);
  const angle = (ropeAngle(w) * Math.PI) / 180;
  // Where his picture's middle is: on the thread he hangs a little behind the point that swings.
  const midX = X + Math.round(s.off.x);
  const midY = Y + Math.round(s.off.y);
  const onRope = hangs(angle);
  const handX = midX - Math.round(onRope.x);
  const handY = midY - Math.round(onRope.y);

  for (const r of s.rubble) box(g, art(r.x) - cam, art(r.y), r.size + 1, r.size + 1, r.colour);

  // The boss is behind him, its arms in front of the world.
  const bound = w.boss?.state === 'bound';
  if (w.boss) {
    drawWind(g, w, viewW, H, calm);
    drawBoss(g, w, w.boss, cam, viewW, { sprites: look.boss, arms: a.arms, ammo: a.ammo, parcel: a.things.parcel }, calm);
    // The last one goes home with him.
    if (w.boss.kind === 'bug' && w.boss.state === 'down' && w.boss.t > 1) thread(g, midX - 4, midY + 6, art(w.boss.x) - cam + 26, art(w.boss.y) - 14, 5, w.boss.t, calm);
  }
  if (w.boss && bound) {
    // One thread up to the ceiling, one to the boss.
    const by = art(w.boss.y);
    const bx = art(w.boss.x) - cam;
    thread(g, X + 10, Y - 12, X + 26, 0, 0, 9, calm);
    thread(g, X + (s.pullAge < 0.5 ? -8 : 14), Y + 4, bx - 22, by, s.pullAge < 0.4 ? 0 : 3, s.pullAge, calm);
  }
  for (const v of w.shots) {
    const [sx, sy] = [art(v.x) - cam, art(v.y)];
    if (v.spent) web(g, sx, sy, v.spent, calm);
    else {
      const speed = Math.hypot(v.vx, v.vy) || 1;
      const tail = Math.min(26, Math.hypot(sx - X, sy - Y));
      line(g, sx - (v.vx / speed) * tail, sy - (v.vy / speed) * tail + 1, sx, sy + 1, over ? '#c9a227' : '#4d58ff');
      line(g, sx - (v.vx / speed) * tail, sy - (v.vy / speed) * tail, sx, sy, over ? '#fff6b8' : '#ffffff');
      box(g, sx - 2, sy - 2, 5, 5, INK);
      box(g, sx - 1, sy - 2, 3, 5, '#ffffff');
      box(g, sx - 2, sy - 1, 5, 3, over ? '#ffe55c' : '#ffffff');
    }
  }

  if (s.loose && !calm) {
    // Springs back up to where it held.
    const u = 1 - (s.loose.age / 0.3) ** 0.7;
    const [ax, ay] = [art(s.loose.x) - cam, art(s.loose.y)];
    thread(g, ax, ay, ax + (art(s.loose.tx) - cam - ax) * u, ay + (art(s.loose.ty) - ay) * u, 0, s.loose.age, false);
    web(g, ax, ay, 1, false);
  }
  if (w.rope) {
    const [ax, ay] = [art(w.rope.x) - cam, art(w.rope.y)];
    const reach = calm ? 1 : Math.min(1, s.ropeAge / 0.06);
    const slack = Math.max(0, w.rope.len - Math.hypot(w.x - w.rope.x, w.y - w.rope.y));
    thread(g, handX, handY, handX + (ax - handX) * reach, handY + (ay - handY) * reach, Math.min(7, slack * 0.4), s.ropeAge, calm);
    if (reach === 1) web(g, ax, ay, s.ropeAge - 0.06, calm);
  } else if (!w.dead && !bound) {
    const to = aim(w);
    if (to) {
      // Where a thread would go right now.
      const [tx, ty] = [art(to.x) - cam, art(to.y)];
      const colour = to.hot ? '#ff3a66' : '#e4e6ff';
      const run = calm ? 0 : (w.time * 2) % 1;
      for (let i = 1; i < 9; i++) {
        const u = (i + run) / 9;
        if (u > 0.22) box(g, X + (tx - X) * u, Y + (ty - Y) * u, 1, 1, colour);
      }
      if (to.hot) {
        line(g, tx - 3, ty + 1, tx + 3, ty + 7, colour);
        line(g, tx + 3, ty + 1, tx - 3, ty + 7, colour);
      } else {
        box(g, tx - 4, ty, 3, 1, colour);
        box(g, tx + 2, ty, 3, 1, colour);
        box(g, tx - 4, ty, 1, 3, colour);
        box(g, tx + 4, ty, 1, 3, colour);
        box(g, tx, ty + 1, 1, 2, colour);
      }
    }
  }

  // Under the mist once he has fallen.
  // After a hit he fades in and out, three times a second at most.
  const ghost = w.safe > 0 && !over && !w.dead && (calm || Math.floor(w.time * 6) % 2 === 0);
  if (w.dead !== 'fall') {
    const { anim, frame } = pose(w, s, calm);
    const strip = STRIPS[anim];
    const sprite = sprites[anim];
    const gold = over && anim !== 'fall' && anim !== 'splat' ? sprites[`gold-${anim}`] : undefined;
    const slide = w.dead && !calm ? Math.round(Math.max(0, s.deadAge - 0.28) ** 2 * 170) : 0;
    const back = w.dead && !calm ? Math.round(Math.max(0, s.deadAge - 0.28) * 26) : 0;
    const left = w.rope ? handX - GRIP.x : bound ? X - 64 : midX - MIDDLE.x - back;
    const top = w.rope ? handY - GRIP.y : bound ? Y - 66 : midY - MIDDLE.y + slide;
    // His edge lights up at the perfect moment to let go.
    const edge = isPerfect(w) ? '#ffe55c' : here.rim;
    if (sprite) {
      const outline = (colour: string) => {
        const e = pen(a.rim);
        if (e) {
          e.globalCompositeOperation = 'copy';
          e.drawImage(sprite, frame * strip.w, 0, strip.w, strip.h, 0, 0, strip.w, strip.h);
          if (gold) {
            e.globalCompositeOperation = 'source-over';
            e.drawImage(gold, frame * strip.w, 0, strip.w, strip.h, 0, 0, strip.w, strip.h);
          }
          e.globalCompositeOperation = 'source-in';
          box(e, 0, 0, a.rim.width, a.rim.height, colour);
        }
        return (on: Ctx, dx: number, dy: number) => on.drawImage(a.rim, dx, dy);
      };
      if (over) {
        // It is the dearest thing on screen, so it is painted anew only when he moves or a beat has passed.
        const { flames } = a;
        const key = `${anim}/${frame}/${gold ? 1 : 0}`;
        const f = (flames.key !== key || w.time < flames.at || w.time - flames.at >= 1 / FLAME_RATE) && pen(flames.pic);
        // His picture's corner inside the fire's.
        const [fx, fy] = [Math.round((FLAMES - strip.w) / 2), Math.round((FLAMES - strip.h) / 2)];
        if (f) {
          flames.key = key;
          flames.at = w.time;
          f.clearRect(0, 0, FLAMES, FLAMES);
          // The same poses come round again and again: their outlines are kept.
          const edges = flames.edges.get(key) ?? outlines(strip.w, strip.h, outline);
          if (flames.edges.size >= 40) flames.edges.clear();
          flames.edges.set(key, edges);
          fire(f, a.discs, fx + midX - left, fy + midY - 2 - top, -s.wind.x / UNIT, -s.wind.y / UNIT, w.time, Math.min(1, w.over / 0.6, 0.3 + s.boot * 3), calm, edges, fx, fy);
        }
        g.drawImage(flames.pic, left - fx, top - fy);
      } else {
        const put = outline(edge);
        put(g, left, top - 1);
        put(g, left - 1, top);
        if (edge !== here.rim) {
          put(g, left + 1, top);
          put(g, left, top + 1);
        }
      }
      if (ghost) g.globalAlpha = 0.45;
      g.drawImage(sprite, frame * strip.w, 0, strip.w, strip.h, left, top, strip.w, strip.h);
      g.globalAlpha = 1;
      if (gold) g.drawImage(gold, frame * strip.w, 0, strip.w, strip.h, left, top, strip.w, strip.h);
    } else box(g, X - 9, Y - 9, 18, 18, '#c3c6ed');
  }

  if (w.shield && !w.dead) {
    // A bubble that takes one hit.
    for (let i = 0; i < 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const lit = !calm && Math.sin(t * 2 - w.time * 4) > 0.6;
      box(g, midX + Math.cos(t) * 27, midY + Math.sin(t) * 28, lit ? 2 : 1, lit ? 2 : 1, lit ? '#ffffff' : '#8fd8ff');
    }
  }
  for (const r of w.rings) {
    const x = art(r.x) - cam - 12;
    if (seen(x, 24)) g.drawImage(a.things.loops.front[r.taken ? 'on' : 'off'], x, art(r.y) - 26);
  }
  if (w.boss && bound) drawBeat(g, w, w.boss, art(w.boss.x) - cam, art(w.boss.y), viewW, calm);

  for (const v of s.waves) {
    const u = v.age / 0.45;
    const r = calm ? v.size * 0.7 : v.size * (1 - (1 - u) ** 2);
    const n = Math.max(16, Math.round(r * 3));
    for (let i = 0; i < n; i++) if (u < 0.5 || i % 2) box(g, (v.his ? midX : art(v.x) - cam) + Math.cos((i / n) * Math.PI * 2) * r, (v.his ? midY : art(v.y)) + Math.sin((i / n) * Math.PI * 2) * r, u < 0.4 ? 2 : 1, u < 0.4 ? 2 : 1, v.colour);
  }

  for (const p of s.puffs) if (p.life > 0.3 || Math.round(p.life * 40) % 2) box(g, art(p.x) - cam, art(p.y), p.life < 0.4 ? 1 : p.size, p.life < 0.4 ? 1 : p.size, p.colour);

  if (s.close > 0) {
    // "That was close": an exclamation mark over his hair.
    const y = midY - 48 - Math.round((0.6 - s.close) * 10);
    box(g, midX - 2, y - 1, 5, 12, INK);
    box(g, midX - 1, y, 3, 6, '#ffe55c');
    box(g, midX - 1, y + 8, 3, 2, '#ffe55c');
  }

  drawHud(g, a.hud, a.things, w, viewW, s, calm);
}
