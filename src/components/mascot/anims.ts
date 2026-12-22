// Pixel Spider animation catalogue.
// Strips live in public/mascot/v3/<name>.png and are drawn by scripts/mascot/build.py together with
// anims.json. The art is real 64px pixel art: a frame is 96x96, the 64px character box plus 16px of
// room on every side for raised arms, hearts and jumps. Strips that wear an accessory are in
// public/mascot/v3/<outfit>/ (see skins.ts).

export type AnimName =
  | 'idle'
  | 'blink'
  | 'look-left'
  | 'look-right'
  | 'walk'
  | 'hop'
  | 'dance'
  | 'wave'
  | 'typing'
  | 'sleep'
  | 'love'
  | 'dizzy'
  | 'surprised'
  | 'annoyed'
  | 'dangle'
  | 'fall'
  | 'land'
  | 'celebrate'
  | 'loading'
  | 'run'
  | 'climb'
  | 'sit'
  | 'stretch'
  | 'yawn'
  | 'scratch'
  | 'shoot-web'
  | 'thumbs-up'
  | 'laugh'
  | 'shrug'
  | 'kick'
  | 'sneeze'
  | 'backflip'
  | 'spin'
  | 'hang'
  | 'cool'
  | 'cry'
  | 'facepalm'
  | 'flex'
  | 'solder'
  | 'tea'
  | 'juggle'
  | 'robot'
  | 'meditate'
  | 'skate'
  | 'swing'
  | 'tumble'
  | 'talk'
  | 'basketball'
  | 'cat'
  | 'drone'
  | 'power-up'
  | 'overclock'
  | 'hammock';

export interface AnimMeta {
  frames: number;
  fps: number;
  loop: boolean;
  /** Size of a frame when a scene needs more than 96x96: wider on both sides, taller on top. */
  w?: number;
  h?: number;
  /** The frames that repeat (first, last + 1); what comes before and after plays once. */
  from?: number;
  to?: number;
}

export const ANIM_NAMES: AnimName[] = [
  'idle', 'blink', 'look-left', 'look-right', 'walk', 'hop', 'dance', 'wave', 'typing', 'sleep',
  'love', 'dizzy', 'surprised', 'annoyed', 'dangle', 'fall', 'land', 'celebrate', 'loading',
  'run', 'climb', 'sit', 'stretch', 'yawn', 'scratch', 'shoot-web', 'thumbs-up', 'laugh', 'shrug', 'kick', 'sneeze',
  'backflip', 'spin', 'hang', 'cool', 'cry', 'facepalm', 'flex', 'solder', 'tea', 'juggle', 'robot', 'meditate', 'skate', 'swing', 'tumble', 'talk',
  'basketball', 'cat', 'drone', 'power-up', 'hammock', 'overclock',
];

// What he needs to move about; loaded first. The emotes follow once the page has settled.
export const CORE_ANIMS: AnimName[] = [
  'idle', 'blink', 'look-left', 'look-right', 'walk', 'run', 'hop', 'swing', 'climb', 'dangle', 'fall', 'land', 'loading', 'wave', 'celebrate',
];

// Long scenes: fetched the first time somebody asks for one.
export const ON_DEMAND: ReadonlySet<AnimName> = new Set<AnimName>(['basketball', 'cat', 'drone', 'power-up', 'hammock', 'overclock']);

// Mirrors public/mascot/v3/anims.json; the component loads that file and falls back to this copy.
export const DEFAULT_ANIMS: Record<AnimName, AnimMeta> = {
  idle: { frames: 40, fps: 10, loop: true },
  blink: { frames: 5, fps: 20, loop: false },
  'look-left': { frames: 16, fps: 10, loop: true },
  'look-right': { frames: 16, fps: 10, loop: true },
  walk: { frames: 8, fps: 12, loop: true },
  hop: { frames: 9, fps: 16, loop: false },
  dance: { frames: 62, fps: 14, loop: true, from: 4, to: 52 },
  wave: { frames: 23, fps: 14, loop: true, from: 5, to: 17 },
  typing: { frames: 40, fps: 14, loop: true, from: 11, to: 27 },
  sleep: { frames: 52, fps: 8, loop: true, from: 16, to: 40 },
  love: { frames: 37, fps: 12, loop: true, from: 7, to: 23 },
  dizzy: { frames: 31, fps: 12, loop: true, from: 6, to: 18 },
  surprised: { frames: 21, fps: 16, loop: false },
  annoyed: { frames: 26, fps: 12, loop: true, from: 5, to: 17 },
  dangle: { frames: 12, fps: 12, loop: true },
  swing: { frames: 36, fps: 8, loop: true },
  talk: { frames: 24, fps: 12, loop: true },
  tumble: { frames: 8, fps: 18, loop: true },
  fall: { frames: 6, fps: 14, loop: true },
  land: { frames: 6, fps: 20, loop: false },
  celebrate: { frames: 29, fps: 16, loop: true, from: 5, to: 17 },
  loading: { frames: 16, fps: 12, loop: true },
  run: { frames: 8, fps: 16, loop: true },
  climb: { frames: 8, fps: 14, loop: true },
  sit: { frames: 42, fps: 10, loop: true, from: 8, to: 32 },
  stretch: { frames: 20, fps: 12, loop: false },
  yawn: { frames: 20, fps: 12, loop: false },
  scratch: { frames: 19, fps: 12, loop: true, from: 4, to: 12 },
  'shoot-web': { frames: 20, fps: 18, loop: false },
  'thumbs-up': { frames: 26, fps: 14, loop: false },
  laugh: { frames: 27, fps: 14, loop: true, from: 7, to: 15 },
  shrug: { frames: 12, fps: 14, loop: false },
  kick: { frames: 28, fps: 16, loop: false, w: 128, h: 96 },
  sneeze: { frames: 18, fps: 14, loop: false },
  backflip: { frames: 26, fps: 20, loop: false },
  spin: { frames: 27, fps: 14, loop: true, from: 5, to: 13 },
  hang: { frames: 16, fps: 8, loop: true },
  cool: { frames: 39, fps: 14, loop: false },
  cry: { frames: 34, fps: 12, loop: true, from: 8, to: 20 },
  facepalm: { frames: 27, fps: 12, loop: false },
  flex: { frames: 34, fps: 14, loop: true, from: 6, to: 22 },
  solder: { frames: 43, fps: 12, loop: true, from: 9, to: 25 },
  tea: { frames: 52, fps: 10, loop: true, from: 8, to: 40 },
  juggle: { frames: 53, fps: 18, loop: true, from: 15, to: 33 },
  robot: { frames: 48, fps: 12, loop: true, from: 6, to: 30 },
  meditate: { frames: 57, fps: 10, loop: true, from: 17, to: 41 },
  skate: { frames: 12, fps: 14, loop: true },
  basketball: { frames: 72, fps: 15, loop: true, w: 136, h: 128, from: 14, to: 38 },
  cat: { frames: 86, fps: 12, loop: true, w: 112, h: 112, from: 30, to: 54 },
  drone: { frames: 78, fps: 14, loop: true, w: 128, h: 128, from: 20, to: 52 },
  'power-up': { frames: 78, fps: 15, loop: true, w: 128, h: 112, from: 10, to: 34 },
  overclock: { frames: 78, fps: 14, loop: true, w: 128, h: 144, from: 42, to: 62 },
  hammock: { frames: 62, fps: 12, loop: true, w: 160, h: 112, from: 26, to: 50 },
};

// Animations whose art faces right; the player mirrors them to face left.
export const DIRECTIONAL_ANIMS: ReadonlySet<AnimName> = new Set<AnimName>([
  'walk', 'run', 'shoot-web', 'kick', 'skate', 'climb', 'dangle', 'swing', 'tumble', 'backflip', 'basketball', 'cat', 'drone',
]);

// Moods other parts of the OS can ask for through MascotContext (setFrame / react).
// The first eight are the original names; the rest map 1:1 onto new animations.
export type SpiderFrame =
  | 'idle'
  | 'blink'
  | 'loading'
  | 'celebrating'
  | 'sleeping'
  | 'typing'
  | 'waving'
  | 'swinging'
  | 'dance'
  | 'love'
  | 'dizzy'
  | 'annoyed'
  | 'surprised'
  | 'cry'
  | 'cool'
  | 'flex'
  | 'facepalm'
  | 'solder';

export const MOOD_TO_ANIM: Record<SpiderFrame, AnimName> = {
  idle: 'idle',
  blink: 'blink',
  loading: 'loading',
  celebrating: 'celebrate',
  sleeping: 'sleep',
  typing: 'typing',
  waving: 'wave',
  swinging: 'dangle',
  dance: 'dance',
  love: 'love',
  dizzy: 'dizzy',
  annoyed: 'annoyed',
  surprised: 'surprised',
  cry: 'cry',
  cool: 'cool',
  flex: 'flex',
  facepalm: 'facepalm',
  solder: 'solder',
};

export const isAnimMeta = (v: unknown): v is AnimMeta => {
  if (!v || typeof v !== 'object') return false;
  const m = v as Record<string, unknown>;
  return typeof m.frames === 'number' && m.frames >= 1 && typeof m.fps === 'number' && m.fps > 0 && typeof m.loop === 'boolean';
};

/** Where a frame sits around the character box, in pixels, when the box is `size` wide on screen. */
export const frameBox = ({ w = 96, h = 96 }: Pick<AnimMeta, 'w' | 'h'>, size: number) => {
  const k = size / 64;
  // Centred on him from side to side; 16px of room under the box and the rest above it.
  return { width: w * k, height: h * k, left: (-(w - 64) / 2) * k, top: -(h - 80) * k };
};

/**
 * How long a move takes when about `ms` was asked for. Moves with a start and an end repeat their
 * middle a whole number of times, so he always gets back to standing instead of being cut off.
 */
export const playPlan = ({ frames, fps, from, to }: AnimMeta, ms: number): { ms: number; loops?: number } => {
  if (from === undefined || to === undefined) return { ms };
  const once = ((frames - (to - from)) / fps) * 1000;
  const lap = ((to - from) / fps) * 1000;
  const loops = Math.max(1, Math.round((ms - once) / lap));
  return { ms: once + loops * lap, loops };
};

// Where things are inside the 64px character box (fractions, so they scale with the display size).
export const SPRITE_GEOMETRY = {
  headTop: 2 / 64, // top of the hair
  feet: 59 / 64, // bottom of the soles
  centerX: 0.5,
  gripX: 49 / 64, // the hand that holds the thread (climb, dangle, swing), facing right
  gripY: 25 / 64,
};

// The `swing` strip is not played: the frame is picked from his real speed, so he leans like a
// pendulum with every pixel still on the grid. Mirrors SWING_ANGLES and SWING_KICKS in moves.py.
export const SWING = { max: 32, step: 8, kicks: 4 };

/** Frame of the swing strip for an angle in degrees (positive = feet to the left) and a leg-kick tick. */
export const swingFrame = (deg: number, tick: number): number =>
  Math.round((Math.max(-SWING.max, Math.min(SWING.max, deg)) + SWING.max) / SWING.step) * SWING.kicks + (tick % SWING.kicks);
