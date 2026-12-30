// What a fighter brings besides his body: his light, the stuff his aura is made of, what he throws, and what his
// supers do to the picture. One file per fighter (fx-adam.ts, ...), all in this shape. The shared part of every effect
// (sparks, shake, dust, the power-up scene) is in follow.ts and scene.ts.

import type { FightEvent, Fighter, Shot, StageId, World } from '@/lib/games/fight';
import type { Ctx } from '../../threadline/kit';
import type { Shade, Swap } from './palette';
import type { Show } from './show';
import type { Sprite } from './sprites';

/** His light: main, bright, dark. */
export type Glow = readonly [Shade, Shade, Shade];

/** The floor line on the screen while the camera is down. */
export const FLOOR = 184;
/** The piece of the stage in the picture: its left edge, how far the camera has climbed, and its width. */
export interface View { stage: StageId; left: number; up: number; w: number }
/** From a place on the stage (y: height above the floor) to a place in the picture. Always go through these two. */
export const sx = (v: View, x: number) => Math.round(x - v.left);
export const sy = (v: View, y: number) => Math.round(FLOOR + v.up - y);

/** A fighter to draw something round. */
export interface Around {
  f: Fighter;
  w: World;
  s: Show;
  v: View;
  /** His feet in the picture. */
  x: number;
  y: number;
  /** Steps, for movement. Stands still when `calm`. */
  t: number;
  calm: boolean;
  /** The colours he has now: his own, his second ones, or those of the form. */
  glow: Glow;
  /** 1 to 3 while he charges, 3 to 4 in the power-up scene, 4 in the form. */
  power: number;
  sprite: Sprite;
}

export interface Fx {
  glow: Glow;
  /** Brighter, and not simply the same again. */
  formGlow: Glow;
  /** Where his eyes are when he stands guard: forward and up from his feet. For the cut-in and the portrait. */
  eyes: readonly [number, number];
  /** The same in the form, if it holds its head elsewhere. */
  formEyes?: readonly [number, number];
  /** What lights up on his body while he charges, in two beats. */
  lit: readonly [Swap, Swap];
  /** What he wears when he meets himself. Hair and skin stay as they are. */
  twin: Swap;
  /** The aura, in its own stuff. Called twice: behind him (`front` false), then in front. */
  aura: (g: Ctx, a: Around, front: boolean) => void;
  /** How each of his shots looks, by kind. x, y: its middle in the picture (a beam: its near end). */
  shots: Record<string, (g: Ctx, s: Shot, x: number, y: number, a: Around) => void>;
  /** Pictures to paint ahead of time, small pieces at a time. */
  jobs: ReadonlyArray<() => void>;
  /** His own answer to something he did or that happened to him, after the shared one. */
  react?: (s: Show, w: World, e: FightEvent, f: Fighter, calm: boolean, viewW: number) => void;
  /** Every step, for trails and loose bits. */
  live?: (s: Show, w: World, f: Fighter, calm: boolean) => void;
  /** Behind both fighters, over the stage, and in front of everything: only while he does a super or a final. */
  under?: (g: Ctx, a: Around) => void;
  over?: (g: Ctx, a: Around) => void;
  /** The power-up scene, in his own way: a.f.t is its step (he changes at RULES.FORM_AT). Called behind him, then in front, after the aura. */
  rise?: (g: Ctx, a: Around, front: boolean) => void;
}
