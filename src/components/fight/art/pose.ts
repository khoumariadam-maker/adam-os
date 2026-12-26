// How a fighter stands. A pose says where the hips, hands and feet are and how the body leans; the
// joints between (elbows, knees) are worked out. Points are in the engine's own units, x forward and
// y up from the floor under him, so a fist can be put exactly where its hit box is.

import { FOOT_X, FOOT_Y, type Pt } from './cel';
import type { Shade } from './palette';

export type V = readonly [number, number];
export type HandShape = 'fist' | 'open' | 'flat' | 'grip' | 'point';
export type Look = 'calm' | 'focus' | 'grit' | 'shout' | 'hurt' | 'out' | 'smile' | 'down';

/** The trace a fast limb leaves. An arc is thickest at its end; a streak is a dart from a to b. `back`: behind him, for kicks. */
export type Smear =
  | { kind: 'arc'; at: V; r: number; from: number; to: number; w: number; c: Shade; core?: Shade; back?: boolean; flat?: number }
  | { kind: 'streak'; a: V; b: V; w: number; c: Shade; core?: Shade; back?: boolean };

export interface Pose {
  hip: V;
  /** Degrees the back leans forward. */
  lean: number;
  /** -1..1: 1 brings the near shoulder to the front (a cross), -1 turns it away. */
  twist: number;
  /** Head: moved forward and up from the neck, and nodded down (degrees). */
  head: readonly [number, number, number];
  /** Hands: near and far. */
  nh: V;
  fh: V;
  /** Elbow: 1 hangs down and back, -1 points up. */
  nb: number;
  fb: number;
  ns: HandShape;
  fs: HandShape;
  /** Feet: the middle of the sole. Angle: toes up (degrees). */
  nf: V;
  ff: V;
  na: number;
  fa: number;
  /** Knee: 1 bends forward, -1 back. */
  nk: number;
  fk: number;
  look: Look;
  /** The whole figure turned round its hips, degrees, forwards. */
  rot: number;
  /** The far arm in front of the chest; the near arm behind it. */
  farOver?: boolean;
  nearUnder?: boolean;
  /** The near arm under the chin, not across the face. */
  chin?: boolean;
  /** How far the loose parts (hem, hair, hood, blocks) are blown back, and up. */
  wind: V;
  /** Its own meaning for each fighter: tool in hand, countdown, how open the chest is... */
  prop: number;
  smear?: readonly Smear[];
}

const mid = (a: number, b: number, u: number) => a + (b - a) * u;
const midV = (a: V, b: V, u: number): V => [mid(a[0], b[0], u), mid(a[1], b[1], u)];

/** Between two poses. What can't be halfway (a fist, a face) changes in the middle. */
export function blend(a: Pose, b: Pose, u: number): Pose {
  const k = u < 0.5 ? a : b;
  return {
    hip: midV(a.hip, b.hip, u), lean: mid(a.lean, b.lean, u), twist: mid(a.twist, b.twist, u),
    head: [mid(a.head[0], b.head[0], u), mid(a.head[1], b.head[1], u), mid(a.head[2], b.head[2], u)],
    nh: midV(a.nh, b.nh, u), fh: midV(a.fh, b.fh, u), nb: k.nb, fb: k.fb, ns: k.ns, fs: k.fs,
    nf: midV(a.nf, b.nf, u), ff: midV(a.ff, b.ff, u), na: mid(a.na, b.na, u), fa: mid(a.fa, b.fa, u), nk: k.nk, fk: k.fk,
    look: k.look, rot: mid(a.rot, b.rot, u), farOver: k.farOver, nearUnder: k.nearUnder, chin: k.chin, wind: midV(a.wind, b.wind, u), prop: k.prop,
  };
}

/** The lengths of a body. */
export interface Frame {
  thigh: number;
  shin: number;
  upper: number;
  fore: number;
  /** Hips to neck, and from the neck to the middle of the head. */
  back: number;
  neck: number;
  /** Half the width of the shoulders and of the hips, as seen from this side. */
  shoulder: number;
  pelvis: number;
  /** How far under the neck the arms begin, and how high the ankle is. */
  drop: number;
  ankle: number;
  /** How big the head is drawn. */
  skull: number;
}

export interface Joints {
  /** Turns a point (forward, up) of the chest, the head or the whole figure into a place in the cell. */
  chest(u: number, v: number): Pt;
  skull(u: number, v: number): Pt;
  body(x: number, y: number): Pt;
  /** Which way he looks: 1 right, -1 left. For ovals that lean. */
  face: 1 | -1;
  /** The angles of chest and head in the cell, radians. */
  chestTurn: number;
  skullTurn: number;
  nSho: Pt; nElb: Pt; nHand: Pt;
  fSho: Pt; fElb: Pt; fHand: Pt;
  nHip: Pt; nKnee: Pt; nFoot: Pt;
  fHip: Pt; fKnee: Pt; fFoot: Pt;
  /** The angle of each shoe, radians, in the cell; and of each forearm. */
  nToe: number;
  fToe: number;
}

const RAD = Math.PI / 180;

/** The joint between a and b for bones of length p and q. Too far: the bones stretch a little, then the end comes closer. */
function bend(a: V, b: V, p: number, q: number, side: number): { joint: V; end: V } {
  let [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  let d = Math.hypot(dx, dy) || 0.001;
  const long = Math.min(1.16, Math.max(1, d / (p + q)));
  [p, q] = [p * long, q * long];
  const reach = Math.min(d, p + q - 0.01);
  [dx, dy] = [(dx / d) * reach, (dy / d) * reach];
  d = Math.max(reach, Math.abs(p - q) + 0.01);
  const along = (p * p - q * q + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, p * p - along * along)) * side;
  const [ux, uy] = [dx / d, dy / d];
  return { joint: [a[0] + ux * along + uy * off, a[1] + uy * along - ux * off], end: [a[0] + dx, a[1] + dy] };
}

export function solve(p: Pose, f: Frame, face: 1 | -1): Joints {
  const spin = -p.rot * RAD;
  const [cs, sn] = [Math.cos(spin), Math.sin(spin)];
  const body = (x: number, y: number): Pt => {
    const [dx, dy] = [x - p.hip[0], y - p.hip[1]];
    return [FOOT_X + face * (p.hip[0] + dx * cs - dy * sn), FOOT_Y - (p.hip[1] + dx * sn + dy * cs)];
  };
  const lean = p.lean * RAD;
  const [cl, sl] = [Math.cos(lean), Math.sin(lean)];
  const chestV = (u: number, v: number): V => [p.hip[0] + u * cl + v * sl, p.hip[1] - u * sl + v * cl];
  const nod = p.head[2] * RAD;
  const [ch, sh] = [Math.cos(nod), Math.sin(nod)];
  const neck = chestV(0, f.back);
  const skullAt: V = [neck[0] + sl * f.neck * 0.7 + p.head[0], neck[1] + f.neck + p.head[1]];
  const k = f.skull;
  const skullV = (u: number, v: number): V => [skullAt[0] + (u * ch + v * sh) * k, skullAt[1] + (v * ch - u * sh) * k];

  // Seen a little from the front: the near shoulder is behind the far one until he turns.
  const nSho = chestV(-f.shoulder * 0.62 + p.twist * f.shoulder * 0.9, f.back - f.drop);
  const fSho = chestV(f.shoulder * 0.62 - p.twist * f.shoulder * 0.9, f.back - f.drop + 0.5);
  const near = bend(nSho, p.nh, f.upper, f.fore, p.nb);
  const far = bend(fSho, p.fh, f.upper, f.fore, p.fb);
  const nHip: V = [p.hip[0] - f.pelvis * 0.6 + p.twist * f.pelvis * 0.4, p.hip[1]];
  const fHip: V = [p.hip[0] + f.pelvis * 0.6 - p.twist * f.pelvis * 0.4, p.hip[1] + 0.5];
  const ankle = (foot: V, deg: number): V => [foot[0] - Math.sin(deg * RAD) * f.ankle - 1.5 * Math.cos(deg * RAD), foot[1] + Math.cos(deg * RAD) * f.ankle - 1.5 * Math.sin(deg * RAD)];
  const nLeg = bend(nHip, ankle(p.nf, p.na), f.thigh, f.shin, -p.nk);
  const fLeg = bend(fHip, ankle(p.ff, p.fa), f.thigh, f.shin, -p.fk);
  const at = (v: V) => body(v[0], v[1]);
  return {
    chest: (u, v) => at(chestV(u, v)), skull: (u, v) => at(skullV(u, v)), body, face,
    chestTurn: face * (lean + p.rot * RAD), skullTurn: face * (nod + p.rot * RAD),
    nSho: at(nSho), nElb: at(near.joint), nHand: at(near.end), fSho: at(fSho), fElb: at(far.joint), fHand: at(far.end),
    nHip: at(nHip), nKnee: at(nLeg.joint), nFoot: at(nLeg.end), fHip: at(fHip), fKnee: at(fLeg.joint), fFoot: at(fLeg.end),
    nToe: face * (p.rot - p.na) * RAD, fToe: face * (p.rot - p.fa) * RAD,
  };
}
