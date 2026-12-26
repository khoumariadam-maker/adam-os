// Fight.exe: the contract between the rules, the fighters, the CPU, the picture, the sound and the screen.
// Units: art pixels and steps (60 per second). x grows to the right, y is the height above the floor (0 = standing).
// Boxes belong to a fighter: x is forward (the way he faces), y is up from his feet.

export const STEP = 1 / 60;

export const RULES = {
  /** The stage goes from 0 to STAGE_W; fighters stay WALL away from both ends. */
  STAGE_W: 560,
  WALL: 30,
  /** The two are never further apart than this (centre to centre), so the narrowest screen shows both. */
  MAX_GAP: 228,
  ROUND_TIME: 60 * 60,
  WINS: 2,
  MAX_ROUNDS: 3,
  CHARGE_MAX: 100,
  GUARD_MAX: 100,
  SHOT_COST: 20,
  SUPER_COST: 100,
  OVERCLOCK_COST: 100,
  /** Steps of holding charge with a full meter before Overclock starts. */
  OVERCLOCK_HOLD: 36,
  OVERCLOCK_TIME: 480,
  /** The burst: how long it takes, and how much of it the picture stands still for the other one. */
  OVERCLOCK_BURST: 54,
  SUPER_FREEZE: 42,
  PERFECT_WINDOW: 7,
  BUFFER: 9,
  BROKEN_TIME: 70,
  INTRO: 110,
  KO_FREEZE: 14,
  KO_SLOW: 60,
  /** From the KO (or time up) to the next round or the result. */
  ROUND_END: 190,
} as const;

// ------------------------------------------------------------------ input

export type Button = 'left' | 'right' | 'up' | 'charge' | 'light' | 'heavy' | 'block' | 'dash' | 'shot' | 'super';
/** What is held right now, in screen directions. The engine finds the presses itself. */
export type Pad = Record<Button, boolean>;
export const BUTTONS: Button[] = ['left', 'right', 'up', 'charge', 'light', 'heavy', 'block', 'dash', 'shot', 'super'];
export const emptyPad = (): Pad => ({ left: false, right: false, up: false, charge: false, light: false, heavy: false, block: false, dash: false, shot: false, super: false });

// ------------------------------------------------------------------ fighters and moves (data)

export type FighterId = 'adam' | 'spider' | 'watchdog' | 'null';
export const FIGHTER_IDS: FighterId[] = ['adam', 'spider', 'watchdog', 'null'];
export type Side = 0 | 1;

/** x, y is the corner nearest to him and to the floor. */
export interface Box { x: number; y: number; w: number; h: number }

export type HitKind = 'light' | 'heavy' | 'launch' | 'spike' | 'shot' | 'super';

export interface Hit {
  kind: HitKind;
  damage: number;
  /** Steps the other one can't act after a hit, and after blocking it. */
  stun: number;
  blockStun: number;
  /** Speed given to the other one, away from the attacker, in px per step. */
  push: number;
  /** Upward speed in px per step; more than 0 takes him off his feet, less than 0 drives him down (spike). */
  lift: number;
  /** How much guard a block costs. */
  guard: number;
  /** Hitstop, in steps. */
  stop: number;
  /** Slows whoever is hit to this share of his speed for this many steps. */
  slow?: { to: number; for: number };
}

/** A part of a move that hurts: steps `from` to `to` (both included), counted from the start of the move. */
export interface ActiveHit extends Hit {
  from: number;
  to: number;
  box: Box;
  /** 'self' (default): the box hangs on the attacker. 'target': on the opponent, wherever he is (Null's slices). */
  at?: 'self' | 'target';
}

export type MoveId = 'light1' | 'light2' | 'light3' | 'heavy' | 'launch' | 'lunge' | 'airLight' | 'airHeavy' | 'shot' | 'super';
export const MOVE_IDS: MoveId[] = ['light1', 'light2', 'light3', 'heavy', 'launch', 'lunge', 'airLight', 'airHeavy', 'shot', 'super'];

/** Something a move does to its own body at step `at`. */
export interface Motion {
  at: number;
  /** New speed, forward and up. Left out: unchanged. */
  vx?: number;
  vy?: number;
  /** Jumps to a place relative to the opponent (supers and Null's lunge): this far behind him or in front of him, and this high. */
  warp?: { to: 'behind' | 'front'; gap: number; y?: number };
}

export interface MoveSpec {
  id: MoveId;
  /** Whole length in steps. Before the first hit: wind-up; after the last: recovery. */
  total: number;
  /** Several entries: each one can land once. */
  hits: ActiveHit[];
  motion?: Motion[];
  /** Things that leave him: shots, eruptions, beams. */
  spawn?: Array<{ at: number; shot: ShotKind; x: number; y: number }>;
  /** After it landed (or was blocked), from this step on, these can follow at once. 'jump' and 'dash' too. */
  cancel?: { from: number; into: Array<MoveId | 'jump' | 'dash'> };
  /** The chain: pressing the same button again plays this next, hit or miss. */
  chain?: { from: number; next: MoveId };
  /** Steps in which nothing can touch him. */
  safe?: { from: number; to: number };
  /** Keeps him in the air while the move runs (air supers, warps). */
  float?: boolean;
  /** Super only: the hits from `from` on only come if one of the earlier ones touched (hit, not blocked). */
  follow?: { from: number; whiffTotal: number };
}

export type ShotKind = 'solder' | 'packet' | 'ring' | 'pointer' | 'eruption' | 'thread' | 'beam' | 'slice';

export interface ShotSpec {
  kind: ShotKind;
  /** Centred on the shot. */
  w: number;
  h: number;
  speed: number;
  /** Upward speed at the start and how fast it falls (px per step, per step²). */
  rise?: number;
  gravity?: number;
  life: number;
  /** Steps before it can hurt (an eruption glows first). */
  delay?: number;
  hit: Hit;
  /** How many times it can hit, and the steps between. */
  hits: number;
  every?: number;
  /** Turns towards the opponent by up to this many px per step of vertical speed. */
  homing?: number;
  /** Moves with its owner and ends when he is hit (a beam). x and y are its near end then, and `w` is its full reach. */
  attached?: boolean;
  /** Steps a beam needs to reach its full width. */
  grow?: number;
  /** Runs along the floor. */
  ground?: boolean;
  /** Can be cancelled by another shot. Supers can't. */
  clash: boolean;
}

export interface FighterSpec {
  id: FighterId;
  health: number;
  /** px per step. */
  walk: number;
  back: number;
  jump: number;
  /** Added to the speed downwards, per step. */
  gravity: number;
  airDrift: number;
  dash: { speed: number; time: number; back: number; backTime: number; /** Null: nothing touches him in a dash, and he vanishes. */ ghost?: boolean };
  /** Charge per step while charging, and the share of the usual gain on hits. */
  chargeRate: number;
  guardRate: number;
  /** Less than 1: takes less damage. */
  armour: number;
  /** Where he can be hit, standing. Lying down he can't be hit. */
  hurt: Box;
  hurtAir: Box;
  /** Half of the width nobody can walk through. */
  body: number;
  moves: Record<MoveId, MoveSpec>;
}

// ------------------------------------------------------------------ the fight (state)

export type State =
  | 'idle' | 'walk' | 'back'
  | 'crouch' // the few steps before a jump
  | 'air' | 'land'
  | 'dash' | 'backdash'
  | 'attack' // `move` says which one
  | 'block' | 'blockstun'
  | 'hurt' // standing
  | 'launched' // in the air, can't act
  | 'down' | 'rise'
  | 'broken' // guard broken, staggering
  | 'charge' | 'overclock' // the burst itself; the mode afterwards is `over` > 0
  | 'win' | 'lose';

export interface Fighter {
  side: Side;
  id: FighterId;
  state: State;
  /** Steps in this state (of this move). Doesn't count during hitstop. */
  t: number;
  move: MoveId | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 1 looks right, -1 left. */
  face: 1 | -1;
  hp: number;
  /** What the pale part of the bar shows: follows `hp` down after a combo. */
  hpGhost: number;
  charge: number;
  guard: number;
  /** Steps of Overclock left, and whether it was used this round. */
  over: number;
  overUsed: boolean;
  /** Steps the charge button has been held with a full meter. */
  overHold: number;
  /** Steps left of being unable to act (hurt, blockstun, broken). */
  stun: number;
  /** Steps nothing can touch him; shots only during `shotSafe`. */
  safe: number;
  shotSafe: number;
  slow: { to: number; left: number };
  airDash: boolean;
  /** Bits of `move.hits` that already landed, and whether anything landed or was blocked. */
  landed: number;
  touched: 'no' | 'hit' | 'block';
  /** The combo he is suffering: hits, damage, and how often he was juggled. */
  combo: { hits: number; damage: number; juggle: number; /** Engine only: a spike was part of it, and whether it bounced him. */ spike?: 'hit' | 'bounce' };
  /** Steps since block was pressed. */
  blockAge: number;
  /** The last pad, and for each button how many steps ago it was pressed (large = long ago). */
  pad: Pad;
  pressed: Record<Button, number>;
  /** Double tap for a dash: the last direction tapped and how long ago. */
  tap: { dir: -1 | 0 | 1; age: number };
  wins: number;
  /** Engine only: driven down by a spike, so he bounces off the floor once. */
  spiked?: boolean;
  /** Engine only: speed that slides him back after hitting someone who stands in a corner. Fades by itself. */
  shove?: number;
}

export interface Shot {
  id: number;
  kind: ShotKind;
  owner: Side;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  t: number;
  hitsLeft: number;
  /** Steps until it can hit again. */
  rest: number;
  /** Its current size (a beam grows). */
  w: number;
  h: number;
  /** Set when it is over: hit, clashed, or ran out. It leaves the list a step later. */
  gone: 'hit' | 'clash' | 'end' | null;
}

export type Phase = 'intro' | 'fight' | 'ko' | 'timeup' | 'over';

export type FightEvent =
  | { type: 'round'; round: number; sudden: boolean }
  | { type: 'fight' }
  | { type: 'jump' | 'land' | 'airdash' | 'dash' | 'backdash'; side: Side; x: number; y: number }
  /** An attack begins. */
  | { type: 'swing'; side: Side; move: MoveId; x: number; y: number }
  /** `side` is the one who hit; x, y is where the two boxes meet; `damage` is after all scaling. */
  | { type: 'hit'; side: Side; kind: HitKind; x: number; y: number; damage: number; combo: number; stop: number; shot: ShotKind | null }
  /** For the next four `side` is the one who blocked. */
  | { type: 'block'; side: Side; x: number; y: number; kind: HitKind }
  | { type: 'perfect'; side: Side; x: number; y: number }
  | { type: 'guardbreak'; side: Side; x: number; y: number }
  | { type: 'bounce'; side: Side; x: number; y: number } // hit the floor
  | { type: 'shoot'; side: Side; shot: ShotKind; x: number; y: number }
  | { type: 'clash'; x: number; y: number }
  | { type: 'fizzle'; shot: ShotKind; x: number; y: number }
  | { type: 'warp'; side: Side; fromX: number; fromY: number; x: number; y: number }
  | { type: 'charge'; side: Side } // starts charging
  | { type: 'full'; side: Side } // the meter is full
  | { type: 'empty'; side: Side } // pressed shot or super without enough charge
  | { type: 'overclock'; side: Side; x: number; y: number } // the burst begins
  | { type: 'cooldown'; side: Side } // Overclock ran out
  | { type: 'super'; side: Side; x: number; y: number } // the flash begins
  | { type: 'combo'; side: Side; hits: number; damage: number } // a combo of 2 or more just ended; side = who made it
  | { type: 'ko'; side: Side; x: number; y: number } // side = who fell
  | { type: 'timeup' }
  /** winner null: a draw. */
  | { type: 'roundEnd'; winner: Side | null }
  | { type: 'matchEnd'; winner: Side };

export interface World {
  fighters: [Fighter, Fighter];
  shots: Shot[];
  phase: Phase;
  /** Steps in this phase, and in the whole match (never stops, not even in hitstop). */
  t: number;
  time: number;
  /** Steps left on the round clock. */
  clock: number;
  round: number;
  sudden: boolean;
  /** Everything stands still for this many steps (hitstop). */
  stop: number;
  /** The super flash or the burst: whose it is and the steps left. Everything but the effects stands still. */
  flash: { side: Side; kind: 'super' | 'overclock'; left: number } | null;
  /** Steps left at a third of the speed (after a KO). */
  slow: number;
  winner: Side | null;
  /** What happened in the last step. Emptied at the start of each one. */
  events: FightEvent[];
  seed: number;
  rng: number;
  nextId: number;
  opts: MatchOptions;
}

export interface MatchOptions {
  fighters: [FighterId, FighterId];
  seed: number;
  /** For bots and practice: no clock. */
  noClock?: boolean;
}

export type Skill = 'easy' | 'normal' | 'hard';
