// Draws one picture of the game. The canvas is exactly as many pixels as the art (240 high) and CSS
// enlarges it by a whole number, so the world and the spider share one pixel grid.

import { aim, PX_PER_M, VIEW, type World } from '@/lib/games/threadline';
import { GRIP, MIDDLE, pose, ropeAngle, STRIPS, type FlightAnim, type Show } from './actor';
import { legAt, legStart, Scenery, ZONES } from './journey';
import { box, hash, INK, line, mod, picture, type Ctx, type Pic } from './kit';
import { ceiling, coins, flag, tower } from './objects';
import type { Zone } from './zone';

/** World units per art pixel. */
export const UNIT = 1.5;
export const ART_H = VIEW.h / UNIT;
const HAND = 15; // from the gripping hand to his middle, in art pixels
const START_X = 120;

export type Sprites = Partial<Record<FlightAnim, HTMLImageElement>>;

export interface Art {
  scenery: Scenery;
  coins: Record<'0' | '1', Pic[]>;
  flags: Pic[];
  shade: Pic;
  /** One frame of him in a single colour: drawn just behind him, it is the light that catches his edge. */
  rim: Pic;
}

/** The pictures every zone shares. The zones themselves are painted by `scenery.more()`, a bit at a time. */
export const makeArt = (): Art => ({
  scenery: new Scenery(),
  rim: picture(Math.max(...Object.values(STRIPS).map((t) => t.w)), Math.max(...Object.values(STRIPS).map((t) => t.h)), () => {}),
  coins: coins(),
  flags: [0, 1, 2, 3].map(flag),
  // The ceiling's shadow on whatever is behind it.
  shade: picture(4, 10, (g) => {
    for (let y = 0; y < 10; y++) for (let x = 0; x < 4; x++) if ((x + y * 2) % 4 < 2 - y / 5) box(g, x, y, 1, 1, '#05061a');
  }),
});

const art = (world: number) => Math.round(world / UNIT);

/** The size for a stage `cssW` wide: a whole number of screen pixels per art pixel. */
export function stageSize(cssW: number, maxH: number, dpr: number): { w: number; k: number } {
  const wide = Math.max(1, cssW * dpr);
  const ideal = Math.round(wide / (cssW < 460 ? 267 : 427));
  const k = Math.max(1, Math.min(ideal, Math.floor((maxH * dpr) / ART_H)));
  return { w: Math.max(200, Math.min(480, Math.floor(wide / k))), k };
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
function places(a: Art, cam: number, viewW: number, calm: boolean) {
  const middle = cam + viewW / 2;
  const leg = legAt(middle * UNIT);
  const zone = (l: number) => a.scenery.get(l % ZONES.length);
  if (calm) return { parts: [{ zone: zone(leg), x0: 0, x1: viewW }], gate: null };
  const seam = (l: number) => Math.round(viewW / 2 + (legStart(l) / UNIT - middle) * GATE_SPEED);
  for (const l of [leg, leg + 1]) {
    const x = l > 0 ? seam(l) : -999;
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

export function drawScene(g: Ctx, a: Art, w: World, s: Show, viewW: number, sprites: Sprites, best: number, calm: boolean) {
  const H = ART_H;
  g.imageSmoothingEnabled = false;
  const jolt = s.shake > 0 ? Math.round(Math.sin(s.shake * 90) * 2 * (s.shake / 0.28)) : 0;
  const cam = art(w.x - viewW * UNIT * 0.3) + jolt;
  const seen = (x: number, wide: number) => x < viewW && x + wide > 0;

  const at = places(a, cam, viewW, calm);
  for (const p of at.parts) within(g, p.x0, p.x1, () => backdrop(g, p.zone, cam, viewW, w.time, calm));
  if (at.gate) gate(g, at.gate.x, at.parts[0].zone, at.parts[1].zone, at.gate.leg);
  // Dust, light and mist around him belong to the zone he is in.
  const here = a.scenery.get(legAt(w.x) % ZONES.length);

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
  if (best > 5) {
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
    if (!b.hot) for (let i = 0; i < wide; i += 4) g.drawImage(a.shade, 0, 0, Math.min(4, wide - i), 10, x + i, h, Math.min(4, wide - i), 10);
    g.drawImage(ceiling(b, wide, h), x, 0);
  }

  for (const t of w.spikes) {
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

  for (const p of at.parts)
    within(g, p.x0, p.x1, () => {
      for (let x = -mod(Math.round(calm ? 0 : cam * 1.1 + w.time * 6), 128); x < viewW; x += 128) g.drawImage(p.zone.haze, x, H - p.zone.haze.height);
    });

  // The ribbon behind him.
  s.trail.forEach((p, i) => {
    const next = s.trail[i + 1] ?? { x: w.x, y: w.y };
    const u = i / s.trail.length;
    if (u < 0.45 && i % 2) return; // breaks up toward the end
    line(g, art(p.x) - cam, art(p.y), art(next.x) - cam, art(next.y), u > 0.7 ? '#4d58ff' : '#2f3ac8');
    if (u > 0.55) line(g, art(p.x) - cam, art(p.y) + 1, art(next.x) - cam, art(next.y) + 1, '#212cf4');
  });

  const X = art(w.x) - cam;
  const Y = art(w.y);
  const angle = (ropeAngle(w) * Math.PI) / 180;
  const handX = Math.round(X - Math.sin(angle) * HAND);
  const handY = Math.round(Y - Math.cos(angle) * HAND);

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
  } else if (!w.dead) {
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
  if (w.dead !== 'fall') {
    const { anim, frame } = pose(w, s, calm);
    const strip = STRIPS[anim];
    const sprite = sprites[anim];
    const slide = w.dead === 'crash' && !calm ? Math.round(Math.max(0, s.deadAge - 0.28) ** 2 * 170) : 0;
    const back = w.dead === 'crash' && !calm ? Math.round(Math.max(0, s.deadAge - 0.28) * 26) : 0;
    const left = w.rope ? handX - GRIP.x : X - MIDDLE.x - back;
    const top = w.rope ? handY - GRIP.y : Y - MIDDLE.y + slide;
    if (sprite) {
      const e = a.rim.getContext('2d');
      if (e) {
        e.globalCompositeOperation = 'copy';
        e.drawImage(sprite, frame * strip.w, 0, strip.w, strip.h, 0, 0, strip.w, strip.h);
        e.globalCompositeOperation = 'source-in';
        box(e, 0, 0, a.rim.width, a.rim.height, here.rim);
        g.drawImage(a.rim, left, top - 1);
        g.drawImage(a.rim, left - 1, top);
      }
      g.drawImage(sprite, frame * strip.w, 0, strip.w, strip.h, left, top, strip.w, strip.h);
    } else box(g, X - 9, Y - 9, 18, 18, '#c3c6ed');
  }

  for (const p of s.puffs) if (p.life > 0.3 || Math.round(p.life * 40) % 2) box(g, art(p.x) - cam, art(p.y), p.life < 0.4 ? 1 : p.size, p.life < 0.4 ? 1 : p.size, p.colour);

  if (s.close > 0) {
    // "That was close": an exclamation mark over his hair.
    const y = Y - 52 - Math.round((0.6 - s.close) * 10);
    box(g, X - 2, y - 1, 5, 12, INK);
    box(g, X - 1, y, 3, 6, '#ffe55c');
    box(g, X - 1, y + 8, 3, 2, '#ffe55c');
  }
}
