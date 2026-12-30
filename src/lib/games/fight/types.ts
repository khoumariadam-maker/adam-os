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
  ROUND_TIME: 90 * 60,
  /** Highest anyone goes: his feet. The camera climbs with them. */
  CEILING: 150,
  /** The higher one is never more than this above the lower one, so both stay in the picture, heads and feet. */
  MAX_RISE: 100,
  WINS: 2,
  MAX_ROUNDS: 3,
  CHARGE_MAX: 100,
  GUARD_MAX: 100,
  /** What a move takes from the meter: first number as himself, second in his form, where the meter is the clock. */
  COST: { shot: [20, 8], special: [25, 10], beam: [40, 16], super: [100, 100], final: [40, 40] } as Record<PaidMove, readonly [number, number]>,
  /** Steps of holding charge with a full meter before the Overclock starts: the change into his form. */
  OVERCLOCK_HOLD: 30,
  /** The power-up scene. The picture stands still for the other one. */
  OVERCLOCK_BURST: 96,
  /** The step of that scene at which he comes out of the light, changed. The `form` event. */
  FORM_AT: 58,
  /** Steps a full meter lasts in the form. Holding charge slows the clock to a third. */
  FORM_TIME: 1200,
  /** After a form: so long the meter fills at half the speed. */
  FORM_REST: 480,
  SUPER_FREEZE: 42,
  FINAL_FREEZE: 72,
  /** Steps in the air on his own power, per jump. */
  FLY_TIME: 170,
  /** Two beams that meet: longest struggle, and the presses per second that holding a button is worth. */
  STRUGGLE_TIME: 240,
  STRUGGLE_HOLD: 4,
  /** Leaving a combo by vanishing: what it costs (in the form the second), and the steps until he can again. */
  ESCAPE_COST: [35, 15] as readonly [number, number],
  ESCAPE_WAIT: 300,
  /** Steps after a throwing hit in which a dash goes after him, and how often in one combo (in the form the second). */
  CHASE_WINDOW: 40,
  CHASES: [1, 2] as readonly [number, number],
  /** How often a wall takes a body before it breaks. */
  WALL_LEVELS: 3,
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

export type FighterId = 'adam' | 'spider' | 'watchdog' | 'null' | 'baud' | 'ping' | 'firewall' | 'cron';
export const FIGHTER_IDS: FighterId[] = ['adam', 'spider', 'watchdog', 'null', 'baud', 'ping', 'firewall', 'cron'];
export type Side = 0 | 1;

/** Where they fight. The rules are the same everywhere. */
export type StageId = 'board' | 'cloud' | 'scrap' | 'psu';
export const STAGE_IDS: StageId[] = ['board', 'cloud', 'scrap', 'psu'];

/** x, y is the corner nearest to him and to the floor. */
export interface Box { x: number; y: number; w: number; h: number }

/**
 * light, heavy: he stays on his feet. launch: up. spike: down into the floor. blast: flat across the stage, into the wall if
 * it is near. trip: off his feet, onto his back. shot, beam, super: what it says; `lift` and `push` decide the rest.
 */
export type HitKind = 'light' | 'heavy' | 'launch' | 'spike' | 'blast' | 'trip' | 'shot' | 'beam' | 'super';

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
  /** Pulls him towards the attacker instead: he ends up this far in front of him. */
  pull?: number;
}

/** A part of a move that hurts: steps `from` to `to` (both included), counted from the start of the move. */
export interface ActiveHit extends Hit {
  from: number;
  to: number;
  box: Box;
  /** 'self' (default): the box hangs on the attacker. 'target': on the opponent, wherever he is (Null's slices). */
  at?: 'self' | 'target';
}

/**
 * The 26 moves. The buttons are the same for everyone (L light, H heavy, S shot; "down" is the charge direction):
 *   light1-4   L L L L          heavy, heavy2, heavy3   H H H        smash      hold H
 *   launch     L H, or down+H   mixA  L L H             mixB  L L L H
 *   mixC       H L              mixD  H H L             sweep  down+L
 *   lunge      dash L           ram   dash H
 *   airLight, 2, 3   L L L in the air     airHeavy   H in the air, also after 1 or 3 lights: down    airMix   L L H in the air: away
 *   shot       S                special   down+S        beam   hold S
 *   super      full meter       final     super in the form
 */
export type MoveId =
  | 'light1' | 'light2' | 'light3' | 'light4' | 'heavy' | 'heavy2' | 'heavy3' | 'smash'
  | 'launch' | 'mixA' | 'mixB' | 'mixC' | 'mixD' | 'sweep' | 'lunge' | 'ram'
  | 'airLight' | 'airLight2' | 'airLight3' | 'airHeavy' | 'airMix'
  | 'shot' | 'special' | 'beam' | 'super' | 'final';
export const MOVE_IDS: MoveId[] = [
  'light1', 'light2', 'light3', 'light4', 'heavy', 'heavy2', 'heavy3', 'smash', 'launch', 'mixA', 'mixB', 'mixC', 'mixD', 'sweep', 'lunge', 'ram',
  'airLight', 'airLight2', 'airLight3', 'airHeavy', 'airMix', 'shot', 'special', 'beam', 'super', 'final',
];
export type PaidMove = 'shot' | 'special' | 'beam' | 'super' | 'final';
export const AIR_MOVES: MoveId[] = ['airLight', 'airLight2', 'airLight3', 'airHeavy', 'airMix'];

/** Something a move does to its own body at step `at`. */
export interface Motion {
  at: number;
  /** New speed, forward and up. Left out: unchanged. */
  vx?: number;
  vy?: number;
  /** Jumps to a place relative to the opponent (supers and Null's lunge): this far behind him or in front of him, and this high. */
  warp?: { to: 'behind' | 'front'; gap: number; y?: number };
}

/** Where a string can go: from step `from` on, this button plays that move. 'touch': only after a hit or a block; 'hit': only after a hit. */
export interface Link { press: 'light' | 'heavy'; to: MoveId; from: number; need: 'none' | 'touch' | 'hit' }

export interface MoveSpec {
  id: MoveId;
  /** Whole length in steps. Before the first hit: wind-up; after the last: recovery. */
  total: number;
  /** Several entries: each one can land once. */
  hits: ActiveHit[];
  motion?: Motion[];
  /** Things that leave him: shots, eruptions, beams. `from: 'foe'`: x and y are counted from the opponent's feet, not from his own. */
  spawn?: Array<{ at: number; shot: ShotKind; x: number; y: number; from?: 'self' | 'foe' }>;
  /** The strings. Filled in by `table()` in fighters/parts.ts, the same for everyone. */
  next?: Link[];
  /** After it landed (or was blocked), from this step on, these can follow at once. */
  cancel?: { from: number; into: Array<PaidMove | 'jump' | 'dash'> };
  /** The button is still held at step `at`: it turns into this one, which starts at its own step 0. */
  hold?: { at: number; into: MoveId };
  /** Steps in which nothing can touch him. */
  safe?: { from: number; to: number };
  /** Steps in which he takes hits (half the damage) without stopping, and how many. */
  armour?: { from: number; to: number; hits: number };
  /** Steps in which a blow that would land does nothing, and he answers with this move instead. */
  catch?: { from: number; to: number; into: MoveId };
  /** Keeps him in the air while the move runs (air supers, warps). Shots, specials and beams always do. */
  float?: boolean;
  /** Supers only: the hits from `from` on only come if one of the earlier ones touched (hit, not blocked). */
  follow?: { from: number; whiffTotal: number };
}

/** Whose it is, then its name: 'adam:solder'. Each fighter's file lists his own. */
export type ShotKind = `${FighterId}:${string}`;
/** What it is like, for sparks and sound: a bolt flies, a wave runs along the floor, a beam hangs on him, a trap waits,
 * a blade cuts, rain falls. */
export type ShotSort = 'bolt' | 'wave' | 'beam' | 'trap' | 'blade' | 'rain';

export interface ShotSpec {
  kind: ShotKind;
  sort: ShotSort;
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
  /** A beam that locks with another beam. Everyone's `beam` is one; supers aren't. */
  struggle?: boolean;
  /** Turns back to its owner after this many steps and can hit once more on the way; he catches it. */
  returns?: number;
  /** Where it goes when its time is over, instead of just ending (a trap that goes off, a shot that bursts). */
  then?: ShotKind;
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
  /** What changes after the Overclock. */
  form: {
    /** Times his speed, his damage, and the damage he takes. */
    speed: number;
    power: number;
    armour: number;
    /** Every hit gives back this share of its damage as health. */
    heal: number;
    /** Dashes like `dash.ghost` in the form. */
    ghost?: boolean;
    /** These moves are others in the form. The rest stay. */
    moves: Partial<Record<MoveId, MoveSpec>>;
  };
}

// ------------------------------------------------------------------ the fight (state)

export type State =
  | 'idle' | 'walk' | 'back'
  | 'crouch' // the few steps before a jump
  | 'air' | 'land'
  | 'fly' // in the air on his own power: every direction, as long as `wings` last
  | 'dash' | 'backdash' // also in the air, and while flying in every direction
  | 'chase' // gone after someone he sent flying; comes out in the air next to him
  | 'attack' // `move` says which one
  | 'strain' // his beam is locked with the other one's
  | 'block' | 'blockstun' // also in the air while flying
  | 'hurt' // standing
  | 'launched' // in the air, can't act; `pain` says how he flies
  | 'splat' // stuck to a wall for a moment
  | 'down' | 'rise'
  | 'broken' // guard broken, staggering
  | 'charge' | 'overclock' // the power-up scene; afterwards `form` is true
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
  /** Changed. `charge` is his clock then: at 0 he changes back, as soon as he isn't in the middle of a move. */
  form: boolean;
  /** Steps after a form in which the meter fills at half the speed. */
  rest: number;
  /** Steps the charge button has been held with a full meter. */
  overHold: number;
  /** Steps of flying left; full again on the floor. */
  wings: number;
  /** How often he has gone after the other one in this combo, and the steps left in which he can. */
  chases: number;
  chaseLeft: number;
  /** Steps until he can vanish out of a combo again. */
  escapeWait: number;
  /** The last blow he took: what it was, and whether it hit him low. For the picture. */
  pain: { kind: HitKind; low: boolean };
  /** Hits his armour has taken in this move. */
  soaked: number;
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
  /** On its way back to its owner. */
  back?: boolean;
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
  /** Hit the floor. `hard`: driven into it, which leaves a crater. */
  | { type: 'bounce'; side: Side; x: number; y: number; hard: boolean }
  /** A body went into the wall on that side of the stage. `level`: 1 cracks, 2 more, 3 it breaks. `side` is the body. */
  | { type: 'wall'; side: Side; wall: Side; level: number; x: number; y: number }
  /** Took a blow without stopping; caught one and answers. `side` is the one who did. */
  | { type: 'armour' | 'catch'; side: Side; x: number; y: number }
  | { type: 'fly'; side: Side; x: number; y: number }
  /** Vanished here and came out there: after the other one, or out of a combo. */
  | { type: 'chase' | 'escape'; side: Side; fromX: number; fromY: number; x: number; y: number }
  /** Two beams lock; a press that counted; how it ended (null: both are thrown back). */
  | { type: 'struggle'; x: number; y: number }
  | { type: 'mash'; side: Side }
  | { type: 'struggleEnd'; winner: Side | null; x: number; y: number }
  | { type: 'shoot'; side: Side; shot: ShotKind; x: number; y: number }
  | { type: 'clash'; x: number; y: number }
  | { type: 'fizzle'; shot: ShotKind; x: number; y: number }
  | { type: 'warp'; side: Side; fromX: number; fromY: number; x: number; y: number }
  | { type: 'charge'; side: Side } // starts charging
  | { type: 'full'; side: Side } // the meter is full
  | { type: 'empty'; side: Side } // pressed shot or super without enough charge
  | { type: 'overclock'; side: Side; x: number; y: number } // the power-up scene begins
  | { type: 'form'; side: Side; x: number; y: number } // and he comes out of it, changed
  | { type: 'cooldown'; side: Side } // he changes back
  | { type: 'super' | 'final'; side: Side; x: number; y: number } // the flash begins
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
  /** The flash of a super or the power-up scene: whose it is and the steps left. Everything but the effects stands still. */
  flash: { side: Side; kind: 'super' | 'final' | 'overclock'; left: number } | null;
  /** Two beams locked. `at` is where they meet; `lead` goes from -1 (side 1 has won) to 1 (side 0 has won). */
  struggle: { t: number; at: number; y: number; lead: number } | null;
  /** How often each wall of the stage, left and right, has taken a body this round: 0 to 3. */
  walls: [number, number];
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
  /** Only for the picture. Left out: the board. */
  stage?: StageId;
  /** Charge at the start of the first round, if not the usual (the last fight of the ladder starts with a full meter). */
  charge?: [number, number];
  /** For bots and practice: no clock. */
  noClock?: boolean;
}

export type Skill = 'easy' | 'normal' | 'hard';
