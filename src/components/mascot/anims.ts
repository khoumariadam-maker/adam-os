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
  | 'talk';

export interface AnimMeta {
  frames: number;
  fps: number;
  loop: boolean;
}

export const ANIM_NAMES: AnimName[] = [
  'idle', 'blink', 'look-left', 'look-right', 'walk', 'hop', 'dance', 'wave', 'typing', 'sleep',
  'love', 'dizzy', 'surprised', 'annoyed', 'dangle', 'fall', 'land', 'celebrate', 'loading',
  'run', 'climb', 'sit', 'stretch', 'yawn', 'scratch', 'shoot-web', 'thumbs-up', 'laugh', 'shrug', 'kick', 'sneeze',
  'backflip', 'spin', 'hang', 'cool', 'cry', 'facepalm', 'flex', 'solder', 'tea', 'juggle', 'robot', 'meditate', 'skate', 'swing', 'tumble', 'talk',
];

// What he needs to move about; loaded first. The emotes follow once the page has settled.
export const CORE_ANIMS: AnimName[] = [
  'idle', 'blink', 'look-left', 'look-right', 'walk', 'run', 'hop', 'swing', 'climb', 'dangle', 'fall', 'land', 'loading', 'wave', 'celebrate',
];

// Mirrors public/mascot/v3/anims.json; the component loads that file and falls back to this copy.
export const DEFAULT_ANIMS: Record<AnimName, AnimMeta> = {
  idle: { frames: 40, fps: 10, loop: true },
  blink: { frames: 5, fps: 20, loop: false },
  'look-left': { frames: 16, fps: 10, loop: true },
  'look-right': { frames: 16, fps: 10, loop: true },
  walk: { frames: 8, fps: 12, loop: true },
  hop: { frames: 9, fps: 16, loop: false },
  dance: { frames: 16, fps: 14, loop: true },
  wave: { frames: 12, fps: 14, loop: true },
  typing: { frames: 16, fps: 14, loop: true },
  sleep: { frames: 24, fps: 8, loop: true },
  love: { frames: 16, fps: 12, loop: true },
  dizzy: { frames: 12, fps: 12, loop: true },
  surprised: { frames: 10, fps: 16, loop: false },
  annoyed: { frames: 12, fps: 12, loop: true },
  dangle: { frames: 12, fps: 12, loop: true },
  swing: { frames: 36, fps: 8, loop: true },
  talk: { frames: 24, fps: 12, loop: true },
  tumble: { frames: 8, fps: 18, loop: true },
  fall: { frames: 6, fps: 14, loop: true },
  land: { frames: 6, fps: 20, loop: false },
  celebrate: { frames: 12, fps: 16, loop: true },
  loading: { frames: 16, fps: 12, loop: true },
  run: { frames: 8, fps: 16, loop: true },
  climb: { frames: 8, fps: 14, loop: true },
  sit: { frames: 24, fps: 10, loop: true },
  stretch: { frames: 20, fps: 12, loop: false },
  yawn: { frames: 20, fps: 12, loop: false },
  scratch: { frames: 8, fps: 12, loop: true },
  'shoot-web': { frames: 14, fps: 18, loop: false },
  'thumbs-up': { frames: 14, fps: 14, loop: false },
  laugh: { frames: 8, fps: 14, loop: true },
  shrug: { frames: 12, fps: 14, loop: false },
  kick: { frames: 16, fps: 16, loop: false },
  sneeze: { frames: 18, fps: 14, loop: false },
  backflip: { frames: 14, fps: 20, loop: false },
  spin: { frames: 8, fps: 14, loop: true },
  hang: { frames: 16, fps: 8, loop: true },
  cool: { frames: 20, fps: 14, loop: false },
  cry: { frames: 12, fps: 12, loop: true },
  facepalm: { frames: 16, fps: 12, loop: false },
  flex: { frames: 16, fps: 14, loop: true },
  solder: { frames: 16, fps: 12, loop: true },
  tea: { frames: 32, fps: 10, loop: true },
  juggle: { frames: 18, fps: 18, loop: true },
  robot: { frames: 24, fps: 12, loop: true },
  meditate: { frames: 24, fps: 10, loop: true },
  skate: { frames: 12, fps: 14, loop: true },
};

// Animations whose art faces right; the player mirrors them to face left.
export const DIRECTIONAL_ANIMS: ReadonlySet<AnimName> = new Set<AnimName>([
  'walk', 'run', 'shoot-web', 'kick', 'skate', 'climb', 'dangle', 'swing', 'tumble', 'backflip',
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

/** A frame is this much bigger than the character box it is centred on. */
export const FRAME_SCALE = 96 / 64;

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
