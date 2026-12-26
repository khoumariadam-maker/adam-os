// One picture of the fight, back to front.

import { ROSTER, RULES, type Fighter, type World } from '@/lib/games/fight';
import { box, line, picture, type Ctx } from '../../threadline/kit';
import { drawAura, drawWave } from './aura';
import { BURST_AT } from './book';
import { glowOf, isTwin } from './cast';
import { drawBand, drawLines } from './cutin';
import { glyphs } from './glyphs';
import { C } from './palette';
import { kept } from './pics';
import type { Burst, Panel, Show } from './show';
import { drawShot } from './shots';
import { put, spriteOf, type Tint } from './sprites';
import { drawShadow, drawStage, FLOOR, lightFloor } from './stage';

/** The picture's height in art pixels, and the widths it can have. */
export const ART_H = 216;
export const MIN_W = 288;
export const MAX_W = 480;

/** Every other pixel dark: how the stage steps back without see-through colours. */
export const veil = () => kept('veil', () => {
  const tile = picture(48, 24, (g) => {
    g.fillStyle = C.base;
    for (let y = 0; y < 24; y++) for (let x = y % 2; x < 48; x += 2) g.fillRect(x, y, 1, 1);
  });
  return [picture(MAX_W, ART_H, (g) => {
    for (let y = 0; y < ART_H; y += 24) for (let x = 0; x < MAX_W; x += 48) g.drawImage(tile, x, y);
  })];
})[0];

const drawBurst = (g: Ctx, b: Burst, left: number) => {
  const p = b.pics[Math.min(b.pics.length - 1, Math.floor(b.t / b.pace))];
  const [x, y] = [Math.round(b.x - left - p.width / 2), Math.round(FLOOR - b.y - p.height / 2)];
  if (!b.flip) return void g.drawImage(p, x, y);
  g.save();
  g.translate(x + p.width, y);
  g.scale(-1, 1);
  g.drawImage(p, 0, 0);
  g.restore();
};

function drawPanel(g: Ctx, p: Panel, left: number): void {
  // Opens in four steps, like a window on a slow machine; falls away at the end.
  const open = Math.min(1, p.t / 4);
  const drop = Math.max(0, p.t - p.life + 12) ** 2 * 0.9;
  const h = Math.round(27 * open);
  const [x, y] = [Math.round(p.x - left), Math.round(FLOOR - 24 - p.y + (27 - h) / 2 + drop)];
  box(g, x - 1, y - 1, p.w + 2, h + 2, C.base);
  box(g, x, y, p.w, h, C.red);
  box(g, x + 1, y + 1, p.w - 2, h - 2, C.hotDark);
  if (open < 1) return;
  box(g, x + 1, y + 1, p.w - 2, 7, C.red);
  box(g, x + p.w - 8, y + 2, 5, 5, C.base);
  g.fillStyle = C.white;
  glyphs('*', (i, j) => g.fillRect(x + p.w - 7 + i, y + 2 + j, 1, 1));
  glyphs(p.text[0], (i, j) => g.fillRect(x + 4 + i, y + 10 + j, 1, 1));
  g.fillStyle = C.lavender;
  glyphs(p.text[1], (i, j) => g.fillRect(x + 4 + i, y + 18 + j, 1, 1));
}

function drawFighter(g: Ctx, f: Fighter, w: World, s: Show, left: number, calm: boolean): void {
  const intro = w.phase === 'intro' ? w.t : -1;
  // While the cut-in is up he gathers himself; the move itself has not begun.
  const gathers = w.flash?.kind === 'super' && w.flash.side === f.side && f.y === 0;
  const sprite = spriteOf(gathers ? { ...f, state: 'charge', move: null, t: s.band?.t ?? 0 } : f, intro, isTwin(w, f.side));
  const glow = glowOf(w, f.side);
  let [x, y] = [Math.round(f.x + s.tuck[f.side] - left), Math.round(FLOOR - f.y)];
  // A shiver while he can't move.
  if (!calm && w.stop > 0 && (f.state === 'hurt' || f.state === 'launched' || f.state === 'blockstun')) x += w.stop % 4 < 2 ? 1 : -1;
  const ghost = ROSTER[f.id].dash.ghost;
  let tint: Tint = 'plain';
  if (ghost && (f.state === 'dash' || f.state === 'backdash')) {
    if (f.t >= 3 && f.t < 9) return;
    if (f.t < 12) tint = f.t < 2 || f.t > 10 ? 'gone1' : 'gone3';
  } else if (ghost && f.state === 'attack' && f.move === 'lunge' && f.t >= 4 && f.t < 14) {
    if (f.t >= 6 && f.t < 11) return;
    tint = f.t < 6 ? 'gone2' : f.t < 12 ? 'gone3' : 'gone1';
  } else if (ghost && f.state === 'down' && f.hp <= 0 && f.t > 40) tint = f.t > 90 ? 'gone3' : f.t > 65 ? 'gone2' : 'gone1';
  else if (s.struck[f.side] > s.t) tint = 'white';
  else if (f.over > 0 || (f.state === 'overclock' && f.t >= BURST_AT)) tint = !calm && s.t % 24 < 8 ? 'lit1' : 'lit0';
  else if (f.state === 'overclock' || (f.state === 'charge' && f.t > 10)) tint = calm || s.t % 16 < 8 ? 'lit0' : 'plain';
  const whole = !tint.startsWith('gone');
  if (whole) drawAura(g, f, glow, sprite, x, y, s.t, calm, false);
  put(g, sprite, x, y, tint);
  if (whole) drawAura(g, f, glow, sprite, x, y, s.t, calm, true);
}

export function drawScene(g: Ctx, w: World, s: Show, viewW: number, calm: boolean): void {
  g.imageSmoothingEnabled = false;
  const cam = Math.round(s.camX - viewW / 2);
  const [sx, sy] = calm ? [0, 0] : [s.shakeX, s.shakeY];
  const left = Math.max(0, Math.min(RULES.STAGE_W - viewW, cam + sx));
  const [a, b] = w.fighters;
  g.save();
  g.fillStyle = C.sky;
  g.fillRect(0, 0, viewW, ART_H);
  g.translate(0, sy);

  const ko = s.ko && s.ko.t < 16 ? s.ko : null;
  const big = w.flash ?? null;
  drawStage(g, left, viewW, s.t, calm);
  floorLights(g, w, s, left);
  if (big?.kind === 'super' || ko) {
    const f = ko ? w.fighters[1 - ko.side] : w.fighters[big!.side];
    drawLines(g, viewW, (ko ? ko.x : f.x) - left, FLOOR - (ko ? ko.y : f.y + 42), glowOf(w, f.side), s.t, calm);
  } else if (big || (s.ko && s.ko.t < 40) || w.fighters.some((f) => f.state === 'attack' && f.move === 'super')) g.drawImage(veil(), 0, 0, viewW, ART_H, 0, 0, viewW, ART_H);

  for (const v of s.waves) drawWave(g, v.x - left, v.t, v.c, viewW);
  for (const p of s.panels) drawPanel(g, p, left);
  for (const f of w.fighters) if (f.state !== 'down') drawShadow(g, f.x + s.tuck[f.side] - left, f.y, 0);
  for (const v of s.bursts) if (v.under) drawBurst(g, v, left);
  for (const v of s.ghosts) put(g, v.sprite, Math.round(v.x - left), Math.round(FLOOR - v.y), v.t < v.life * 0.45 ? v.tint : `${v.tint}~`);
  for (const v of s.wires) {
    const [x1, y1] = [v.x1 - left, FLOOR - v.y1];
    // A thread is reeled in; a cut just stands there.
    const u = v.c === 'red' ? 0 : (v.t / v.life) ** 2;
    const [x0, y0] = [v.x0 - left + (v.x1 - v.x0) * u, FLOOR - v.y0 - (v.y1 - v.y0) * u];
    const thick = v.c === 'red' ? Math.max(1, 5 - Math.abs(v.t - 3)) : 1;
    for (let k = 0; k < thick; k++) line(g, x0, y0 + k, x1, y1 + k, k === thick >> 1 ? C.white : C[v.c]);
  }
  // Whoever attacks stands in front.
  const front = b.state === 'attack' && a.state !== 'attack' ? b : a;
  const back = front === a ? b : a;
  for (const v of w.shots) if (v.kind === 'beam') drawShot(g, v, w, left, s.t, calm);
  drawFighter(g, back, w, s, left, calm);
  for (const v of w.shots) if (v.kind !== 'beam' && v.owner === back.side) drawShot(g, v, w, left, s.t, calm);
  tied(g, front, back, left);
  drawFighter(g, front, w, s, left, calm);
  for (const v of w.shots) if (v.kind !== 'beam' && v.owner === front.side) drawShot(g, v, w, left, s.t, calm);
  for (const v of s.bursts) if (!v.under) drawBurst(g, v, left);
  bits(g, s, left);
  g.restore();
  if (s.band && big?.kind === 'super') drawBand(g, viewW, s.band.id, s.band.side === 0 ? 1 : -1, s.band.t, calm, isTwin(w, s.band.side));
  if (s.flash.left > 0 && !calm) {
    g.globalAlpha = 0.6;
    g.fillStyle = C[s.flash.c];
    g.fillRect(0, 0, viewW, ART_H);
    g.globalAlpha = 1;
  }
}

/** Pixel Spider's super: once the thread has caught, it stays tight until he lets himself be pulled along it. */
function tied(g: Ctx, f: Fighter, foe: Fighter, left: number): void {
  const m = ROSTER[f.id].moves.super;
  if (f.id !== 'spider' || f.state !== 'attack' || f.move !== 'super' || f.touched !== 'hit' || !m.follow || f.t >= m.follow.from + 1) return;
  const [x0, y0, x1, y1] = [f.x + f.face * 24 - left, FLOOR - f.y - 48, foe.x - left, FLOOR - foe.y - 40];
  line(g, x0, y0 - 1, x1, y1 - 1, C.white);
  line(g, x0, y0, x1, y1, C.lavender);
  line(g, x0, y0 + 1, x1, y1 + 1, C.cobaltPale);
}

/** The traces answer to feet, blows and Overclock. */
function floorLights(g: Ctx, w: World, s: Show, left: number): void {
  for (const f of w.fighters) {
    const glow = glowOf(w, f.side);
    if (f.over > 0 || f.state === 'charge' || f.state === 'overclock') lightFloor(g, left, f.x - 52, f.x + 52, glow[0]);
    else if (f.y < 6) lightFloor(g, left, f.x - 22, f.x + 22, 'trackLit');
  }
  for (const p of s.pulses) {
    const r = p.t * 6;
    if (r > p.reach) continue;
    const wide = 16 + r * 0.1;
    lightFloor(g, left, p.x + r - wide, p.x + r, p.c);
    lightFloor(g, left, p.x - r, p.x - r + wide, p.c);
  }
}

function bits(g: Ctx, s: Show, left: number): void {
  for (const p of s.bits) {
    if (p.t >= p.life) continue;
    const [x, y] = [Math.round(p.x - left), Math.round(FLOOR - p.y)];
    const old = p.t / p.life;
    g.fillStyle = C[old < 0.45 ? p.a : p.b];
    if (p.digit >= 0) {
      glyphs(p.digit ? '1' : '0', (i, j) => g.fillRect(x + i, y + j - 5, 1, 1));
      continue;
    }
    const r = old > 0.75 ? Math.max(1, p.size - 1) : p.size;
    g.fillRect(x - (r >> 1), y - r, r, r);
  }
}
