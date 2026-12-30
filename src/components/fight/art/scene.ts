// One picture of the fight, back to front.

import { ROSTER, RULES, SHOTS, type Fighter, type World } from '@/lib/games/fight';
import { picture, type Ctx } from '../../threadline/kit';
import { drawAura, power } from './aura';
import { drawBolts } from './bolts';
import { boostBehind, boostFront, drawWave, hushed } from './boost';
import { CAST, changed, glowOf, isTwin } from './cast';
import { drawBand, drawFinal, drawLines } from './cutin';
import { sx, sy, type Around, type View } from './fx';
import { drawImpact } from './impact';
import { drawKnot } from './knot';
import { drawBits, drawBursts, drawGhosts, drawPrints, drawWires } from './loose';
import { C } from './palette';
import { kept } from './pics';
import { drawCracks, drawStones } from './rocks';
import type { Show } from './show';
import { drawShot } from './shots';
import { drawRush, drawStreaks } from './sky';
import { put, spriteOf, type Tint } from './sprites';
import { drawFront, drawShadow, drawStage, lightFloor } from './stage';

/** The picture's height in art pixels, and the widths it can have. */
export const ART_H = 216;
export const MIN_W = 288;
export const MAX_W = 480;

/** The stage steps back: one flat layer of the base colour. (A pattern of dark pixels would beat against the dithered skies when the camera moves.) */
const SHADE = [0, 0.42, 0.62, 0.8] as const;
function darken(g: Ctx, w: number, level: number): void {
  if (level <= 0) return;
  g.globalAlpha = SHADE[Math.min(3, level)];
  g.fillStyle = C.base;
  g.fillRect(0, -8, w, ART_H + 16);
  g.globalAlpha = 1;
}

/** What the effects need to know about a fighter. */
function aroundOf(w: World, s: Show, v: View, f: Fighter, calm: boolean): Around {
  const intro = w.phase === 'intro' ? w.t : -1;
  // While the cut-in is up he gathers himself; the move itself has not begun.
  const gathers = w.flash && w.flash.kind !== 'overclock' && w.flash.side === f.side && f.y === 0;
  const sprite = spriteOf(gathers ? { ...f, state: 'charge', move: null, t: s.band?.t ?? 0 } : f, intro, isTwin(w, f.side));
  let x = sx(v, f.x + s.tuck[f.side]);
  let y = sy(v, f.y);
  if (!calm) {
    // A shiver while he can't move, and while it all gathers in him.
    if (w.stop > 0 && (f.state === 'hurt' || f.state === 'launched' || f.state === 'blockstun' || f.state === 'splat')) x += w.stop % 4 < 2 ? 1 : -1;
    else if (f.state === 'strain' || (f.state === 'overclock' && f.t > 26 && f.t < RULES.FORM_AT && !hushed(f, calm))) x += s.t % 4 < 2 ? 1 : 0;
    // Nobody hangs still in the air.
    if (f.state === 'fly' && w.stop === 0) y += Math.round(Math.sin((s.t + f.side * 23) * 0.105) * 2);
  }
  return { f, w, s, v, x, y, t: calm ? 0 : s.t, calm, glow: glowOf(w, f.side), power: power(f, calm), sprite };
}

function drawFighter(g: Ctx, a: Around): void {
  const { f, s, w, x, y, calm, sprite } = a;
  if (hushed(f, calm)) {
    // The silence: only his edge.
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(g, sprite, x + dx, y + dy, a.glow[0]);
    put(g, sprite, x, y, 'base');
    return;
  }
  const ghost = ROSTER[f.id].dash.ghost || (f.form && ROSTER[f.id].form.ghost);
  let tint: Tint = 'plain';
  if (f.state === 'chase') {
    if (f.t >= 3 && f.t < 8) return;
    tint = f.t < 2 || f.t > 9 ? 'gone1' : 'gone3';
  } else if (ghost && (f.state === 'dash' || f.state === 'backdash')) {
    if (f.t >= 3 && f.t < 9) return;
    if (f.t < 12) tint = f.t < 2 || f.t > 10 ? 'gone1' : 'gone3';
  } else if (f.id === 'null' && f.state === 'attack' && f.move === 'lunge' && !f.form && f.t >= 4 && f.t < 14) {
    if (f.t >= 6 && f.t < 11) return;
    tint = f.t < 6 ? 'gone2' : f.t < 12 ? 'gone3' : 'gone1';
  } else if (f.id === 'null' && f.state === 'down' && f.hp <= 0 && f.t > 40) tint = f.t > 90 ? 'gone3' : f.t > 65 ? 'gone2' : 'gone1';
  else if (w.flash?.kind === 'overclock' && f.state !== 'overclock' && !calm) tint = 'panel2';
  // He is only a shape in the light at first.
  else if (f.state === 'overclock' && !calm && f.t >= RULES.FORM_AT && f.t < RULES.FORM_AT + 7) tint = 'base';
  else if (s.struck[f.side] > s.t) tint = 'white';
  else if (f.state === 'overclock' && !changed(f)) tint = !calm && s.t % 24 < 8 ? 'lit1' : 'lit0';
  else if (f.state === 'charge' && f.t > 10 && !f.form) tint = calm || s.t % 16 < 8 ? 'lit0' : 'plain';
  const lit = !tint.startsWith('gone') && tint !== 'panel2' && tint !== 'base';
  if (lit) drawAura(g, a, false);
  if (f.state === 'overclock') CAST[f.id].fx.rise?.(g, a, false);
  put(g, sprite, x, y, tint);
  if (lit) drawAura(g, a, true);
  if (f.state === 'overclock') CAST[f.id].fx.rise?.(g, a, true);
}

/** In the middle of a super or a final. */
const inSuper = (f: Fighter) => f.state === 'attack' && (f.move === 'super' || f.move === 'final');

/** Where the picture is copied to before it is enlarged. */
const second = () => kept('second', () => [picture(MAX_W, ART_H, () => {})])[0];

export function drawScene(g: Ctx, w: World, s: Show, viewW: number, calm: boolean): void {
  g.imageSmoothingEnabled = false;
  const cam = Math.round(s.camX - viewW / 2);
  const [dx, dy] = calm ? [0, 0] : [s.shakeX, s.shakeY];
  const v: View = { stage: w.opts.stage ?? 'board', left: Math.max(0, Math.min(RULES.STAGE_W - viewW, cam + dx)), up: Math.round(s.camY), w: viewW };
  const around = [aroundOf(w, s, v, w.fighters[0], calm), aroundOf(w, s, v, w.fighters[1], calm)] as const;
  if (s.impact && !calm) return drawImpact(g, s, v, ART_H, around);

  g.save();
  g.fillStyle = C.sky;
  g.fillRect(0, 0, viewW, ART_H);
  g.translate(0, dy);
  backdrop(g, w, s, v, calm, around);
  const quiet = around.find((x) => hushed(x.f, calm));
  if (quiet) {
    drawFighter(g, quiet);
    boostFront(g, quiet);
  } else foreground(g, w, s, v, calm, around);
  g.restore();
  enlarge(g, s, v);

  const big = w.flash;
  if (s.band && big && big.kind !== 'overclock') {
    const f = w.fighters[s.band.side];
    const looks = s.band.side === 0 ? 1 : -1;
    if (s.band.final) drawFinal(g, viewW, s.band.id, looks, s.band.t, calm, isTwin(w, f.side));
    else drawBand(g, viewW, s.band.id, looks, s.band.t, calm, isTwin(w, f.side), f.form);
  }
  if (s.flash.left > 0 && !calm) {
    g.globalAlpha = 0.6;
    g.fillStyle = C[s.flash.c];
    g.fillRect(0, 0, viewW, ART_H);
    g.globalAlpha = 1;
  }
}

/** The stage and everything on its floor. */
function backdrop(g: Ctx, w: World, s: Show, v: View, calm: boolean, around: readonly [Around, Around]): void {
  if (around.some((x) => hushed(x.f, calm))) {
    g.fillStyle = C.base;
    g.fillRect(0, -8, v.w, ART_H + 16);
    return;
  }
  drawStage(g, v, s.t, calm, { walls: w.walls, craters: s.craters });
  const big = w.flash?.kind !== 'overclock' ? w.flash : null;
  const ko = !calm && s.ko && s.ko.t < RULES.KO_FREEZE ? s.ko : null;
  if (big || ko) {
    const f = w.fighters[ko ? 1 - ko.side : big!.side];
    drawLines(g, v.w, (ko ? ko.x : f.x) - v.left, sy(v, ko ? ko.y : f.y + 42), glowOf(w, f.side), s.t, calm);
  } else darken(g, v.w, Math.round(s.dim));
  // Light on the floor stays bright however dark the rest is.
  floorLights(g, w, s, v);
  drawCracks(g, s.cracks, v);
  if (!calm) drawRush(g, v, s);
  for (const x of around) if (inSuper(x.f)) CAST[x.f.id].fx.under?.(g, x);
  drawPrints(g, s, v);
  for (const f of w.fighters) if (f.state !== 'down') drawShadow(g, v, f.x + s.tuck[f.side], f.y, 0);
}

function foreground(g: Ctx, w: World, s: Show, v: View, calm: boolean, around: readonly [Around, Around]): void {
  const [a, b] = w.fighters;
  for (const x of around) if (x.f.state === 'overclock') boostBehind(g, x);
  for (const x of s.waves) drawWave(g, v, x.x, x.t, x.c);
  drawBursts(g, s, v, true);
  drawStreaks(g, v, s);
  drawStones(g, s.stones, v, false);
  drawGhosts(g, s, v);
  drawWires(g, s, v);
  // Whoever attacks stands in front.
  const front = (b.state === 'attack' && a.state !== 'attack') || b.state === 'overclock' ? around[1] : around[0];
  const back = front === around[0] ? around[1] : around[0];
  const theirs = (x: Around) => {
    for (const p of w.shots) if (!SHOTS[p.kind].attached && p.owner === x.f.side) drawShot(g, p, x);
  };
  drawFighter(g, back);
  theirs(back);
  drawFighter(g, front);
  theirs(front);
  // Beams over both: the light covers the hand it comes from and whoever it hits.
  for (const p of s.fades) drawShot(g, { ...p.shot, t: SHOTS[p.shot.kind].life - 6 + Math.min(5, p.t) }, around[p.shot.owner]);
  for (const p of w.shots) if (SHOTS[p.kind].attached) drawShot(g, p, around[p.owner]);
  drawKnot(g, w, v, s.t, calm);
  drawStones(g, s.stones, v, true);
  drawBolts(g, v, s);
  drawBursts(g, s, v, false);
  drawBits(g, s, v);
  for (const x of around) if (x.f.state === 'overclock') boostFront(g, x);
  drawFront(g, v, s.t, calm, { walls: w.walls, craters: s.craters });
  for (const x of around) if (inSuper(x.f)) CAST[x.f.id].fx.over?.(g, x);
}

/** The camera leans in: a piece of the finished picture, half again or twice as large, without smoothing. */
function enlarge(g: Ctx, s: Show, v: View): void {
  const { z, x, y } = s.lens;
  if (z === 1) return;
  const [w, h] = [Math.round(v.w / z), Math.round(ART_H / z)];
  const left = Math.max(0, Math.min(v.w - w, sx(v, x) - (w >> 1)));
  // His feet a little above the lower edge.
  const top = Math.max(0, Math.min(ART_H - h, sy(v, y) + 15 - h));
  const to = second().getContext('2d');
  if (!to) return;
  to.imageSmoothingEnabled = false;
  to.drawImage(g.canvas, left, top, w, h, 0, 0, w, h);
  g.drawImage(second(), 0, 0, w, h, 0, 0, w * z, h * z);
}

/** The floor answers to feet, blows, charge and beams. */
function floorLights(g: Ctx, w: World, s: Show, v: View): void {
  for (const f of w.fighters) {
    const glow = glowOf(w, f.side);
    const wide = f.y > 60 ? 0 : f.state === 'overclock' ? 70 : f.form || f.state === 'charge' ? 52 : 0;
    if (wide) lightFloor(g, v, f.x - wide, f.x + wide, glow[0]);
    else if (f.y < 6) lightFloor(g, v, f.x - 22, f.x + 22, 'trackLit');
  }
  for (const p of w.shots) if (SHOTS[p.kind].attached && !p.gone && p.y < 90) {
    const n = w.struggle && SHOTS[p.kind].struggle ? Math.abs(w.struggle.at - p.x) : p.w;
    lightFloor(g, v, p.face > 0 ? p.x : p.x - n, p.face > 0 ? p.x + n : p.x, glowOf(w, p.owner)[0]);
  }
  for (const p of s.pulses) {
    const r = p.t * 6;
    if (r > p.reach) continue;
    const wide = 16 + r * 0.1;
    lightFloor(g, v, p.x + r - wide, p.x + r, p.c);
    lightFloor(g, v, p.x - r, p.x - r + wide, p.c);
  }
}
