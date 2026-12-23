// Draws the boss: its strips come from scripts/mascot/bosses.py, the arms that shoot out are drawn here.

import { asset } from '@/lib/asset';
import { beatTime, isOpen, jabOut, SKILLS, warning, wrapped, type Boss, type BossKind, type World } from '@/lib/games/threadline';
import { TAILS, type Ammo } from './ammo';
import { box, hash, INK, line, loadSheet, picture, type Ctx, type Pic, type Sheet } from './kit';

type Move = 'idle' | 'windup' | 'strike' | 'tired' | 'hit' | 'bound' | 'webbing' | 'down';
export const BOSS_W = 176;
export const BOSS_H = 160;
/** The middle of its body in a frame. */
const MIDDLE = { x: 88, y: 93 };
interface Strip {
  frames: number;
  fps: number;
  /** Once here, it repeats from this frame. */
  from?: number;
}
type Strips = Record<Exclude<Move, 'webbing'>, Strip>;
const strips = (idle: number, down: Strip = { frames: 13, fps: 9 }): Strips => ({
  idle: { frames: 8, fps: idle, from: 0 }, windup: { frames: 8, fps: 14, from: 4 }, strike: { frames: 4, fps: 16, from: 0 }, tired: { frames: 8, fps: 9, from: 0 },
  hit: { frames: 3, fps: 14 }, bound: { frames: 4, fps: 12, from: 0 }, down,
});
/** Mirrors scripts/mascot/bosses.py; `npm run test:games` compares it with the pictures. */
export const BOSS_STRIPS: Record<BossKind, Strips> = {
  kraken: {
    idle: { frames: 16, fps: 10, from: 0 }, windup: { frames: 11, fps: 14, from: 5 }, strike: { frames: 6, fps: 16 }, tired: { frames: 14, fps: 10, from: 0 },
    hit: { frames: 4, fps: 16 }, bound: { frames: 8, fps: 12, from: 0 }, down: { frames: 18, fps: 9 },
  },
  wasp: strips(16),
  turbine: strips(14),
  surge: strips(14),
  // Wrapped up, it goes on kicking.
  bug: strips(16, { frames: 13, fps: 7, from: 9 }),
};
/** Bands of webbing, laid over any of them. */
const BANDS = 6;
export type BossSprites = Partial<Record<Move, Sheet>> & { kind?: BossKind };

export const BOSS_NAMES: Record<BossKind, { en: string; ar: string }> = {
  kraken: { en: 'Cable Kraken', ar: 'كراكن الكابلات' },
  wasp: { en: 'Solder Wasp', ar: 'دبور اللحام' },
  turbine: { en: 'Turbine', ar: 'التوربين' },
  surge: { en: 'Surge', ar: 'البرق' },
  bug: { en: 'Bug', ar: 'الخلل' },
};

/** Fetches one boss, only when its level is about to start. */
export function loadBoss(kind: BossKind, done: () => void): BossSprites {
  const out: BossSprites = { kind };
  const fetchOne = (m: Move, file: string) =>
    loadSheet(asset(`/mascot/bosses/${file}.png`)).then(
      (sheet) => {
        out[m] = sheet;
        done();
      },
      () => undefined
    );
  (Object.keys(BOSS_STRIPS[kind]) as Array<keyof Strips>).forEach((m) => fetchOne(m, `${kind}-${m}`));
  fetchOne('webbing', 'kraken-webbing');
  return out;
}

function pose(w: World, b: Boss, calm: boolean): { move: keyof Strips; frame: number } {
  const set = BOSS_STRIPS[b.kind];
  const at = (move: keyof Strips, age: number) => {
    const { frames, fps, from } = set[move];
    const f = Math.floor(age * fps);
    return { move, frame: f < frames ? f : from === undefined ? frames - 1 : from + ((f - from) % (frames - from)) };
  };
  const still = (move: keyof Strips) => ({ move, frame: set[move].from ?? 0 });
  if (b.state === 'down') return calm ? { move: 'down', frame: b.t > 0.8 ? set.down.frames - 1 : 0 } : at('down', b.t);
  if (b.state === 'bound') return b.struck < 0.25 ? at('hit', b.struck) : calm ? still('bound') : at('bound', w.time);
  if (b.struck < 0.22 || b.state === 'stun') return at('hit', Math.min(b.struck, 0.2));
  if (b.state === 'open') return calm ? still('tired') : at('tired', b.t);
  // The attack that is furthest along decides.
  const t = Math.max(-9, b.dive ? b.dive.t : -9, ...b.jabs.map((j) => j.t), b.windup > 0 ? -b.windup : -9, b.salvo ? b.salvo.done * b.salvo.every : -9);
  if (t >= 0) return calm ? still('strike') : at('strike', t);
  if (t > -9) return calm ? still('windup') : at('windup', Math.max(0, t + warning(w, b)));
  return calm ? still('idle') : at('idle', w.time);
}

/** The cable of an arm, as a strip to lay between body and plug, and its plug. */
export const armPics = (): { cable: Pic; tip: Pic } => ({
  cable: picture(16, 11, (g) => {
    ['#03020a', '#a01c40', '#ff8fb1', '#ff3a66', '#ff3a66', '#ff3a66', '#ff3a66', '#a01c40', '#a01c40', '#5a1028', '#03020a'].forEach((c, y) => box(g, 0, y, 16, 1, c));
    box(g, 9, 2, 5, 1, '#ff3a66');
  }),
  tip: picture(24, 19, (g) => {
    box(g, 1, 0, 23, 19, INK);
    box(g, 0, 2, 24, 15, INK);
    box(g, 2, 2, 21, 15, '#b8e8ff');
    box(g, 2, 2, 21, 2, '#ffffff');
    box(g, 2, 14, 21, 3, '#9aa0bb');
    box(g, 1, 4, 9, 10, '#8a5a12');
    for (let k = 0; k < 3; k++) box(g, 1, 5 + k * 3, 9, 2, '#ffe55c');
    box(g, 18, 4, 6, 11, '#ff3a66');
    box(g, 18, 4, 6, 1, '#ff8fb1');
  }),
});

export type ArmPics = ReturnType<typeof armPics>;

/** Where something will strike: a dashed lane that fills up, and a sign at his end of it. */
function lane(g: Ctx, y: number, left: number, right: number, u: number, time: number, calm: boolean, half = 9) {
  const run = calm ? 0 : Math.floor(time * 40) % 10;
  for (let x = right - run; x > left; x -= 10) box(g, x - 6, y, Math.min(6, x - left), 1, '#ff3a66');
  const full = Math.round((right - left) * u);
  for (const d of [-half, half]) box(g, right - full, y + d, full, 1, '#ff8fb1');
  const x = left + 9;
  box(g, x - 4, y - 8, 9, 17, INK);
  box(g, x - 3, y - 7, 7, 15, calm || Math.floor(time * 6) % 2 ? '#ff3a66' : '#a01c40');
  box(g, x - 1, y - 5, 3, 7, '#ffffff');
  box(g, x - 1, y + 4, 3, 2, '#ffffff');
}

/** Lightning along one height: it holds a shape for a moment, then jumps to the next. */
function bolt(g: Ctx, y: number, from: number, out: number, time: number, colours: [string, string, string], calm: boolean) {
  const beat = calm ? 0 : Math.floor(time * 14);
  const end = from - (from + 40) * out;
  let [px, py] = [from, y];
  for (let i = 1; px > end; i++) {
    const x = Math.max(end, px - 7 - Math.floor(hash(i * 5 + beat * 31 + y) * 9));
    const ny = y + Math.round((hash(i * 11 + beat * 17 + y * 3) - 0.5) * 13);
    for (const [d, c] of [[-3, colours[0]], [3, colours[0]], [-2, colours[1]], [2, colours[1]], [-1, colours[1]], [1, colours[1]], [0, colours[2]]] as const) line(g, px, py + d, x, ny + d, c);
    // Now and then a branch.
    if (hash(i * 3 + beat * 7) > 0.72) line(g, x, ny, x - 9, ny + (hash(i + beat) > 0.5 ? 9 : -9), colours[1]);
    [px, py] = [x, ny];
  }
}

const art = (n: number) => Math.round(n / 1.5);

/** Wind: streaks across the whole picture. */
export function drawWind(g: Ctx, w: World, viewW: number, H: number, calm: boolean) {
  const left = w.boss?.wind ?? 0;
  if (left <= 0) return;
  for (let i = 0; i < 16; i++) {
    const speed = 260 + hash(i) * 240;
    const x = viewW - (((calm ? 0 : w.time * speed) + hash(i * 7) * viewW) % (viewW + 60)) + 20;
    const y = 24 + Math.floor(hash(i * 3 + 1) * (H - 50));
    box(g, x, y, 14 + Math.floor(hash(i * 5) * 22), 1, i % 3 ? '#8fd8ff' : '#ffffff');
    if (i % 4 === 0) box(g, x - 6, y + 5, 2, 2, '#ffffff');
  }
}

export interface BossLook {
  sprites: BossSprites;
  arms: ArmPics;
  ammo: Ammo;
  parcel: Pic;
}

export function drawBoss(g: Ctx, w: World, b: Boss, cam: number, viewW: number, { sprites, arms, ammo, parcel }: BossLook, calm: boolean) {
  const x = art(b.x) - cam;
  const y = art(b.y);
  const warn = warning(w, b);
  for (const j of b.jabs) if (j.t < 0 && j.t > -warn) lane(g, art(j.y), 0, Math.min(viewW, x - 20), 1 + j.t / warn, w.time, calm);
  if (b.dive && b.dive.t < 0) lane(g, art(b.dive.y), 0, Math.min(viewW, x - 20), 1 + b.dive.t / warn, w.time, calm, 20);

  // A pulse behind it when webs will stick.
  if (isOpen(w, b)) {
    const r = calm ? 46 : 40 + Math.round(((w.time * 1.5) % 1) * 16);
    for (let a = 0; a < 48; a++) if (a % 4 < 2) box(g, x + Math.cos((a / 48) * Math.PI * 2) * r, y + Math.sin((a / 48) * Math.PI * 2) * r, 2, 2, '#72ffb4');
  }

  const { move, frame } = pose(w, b, calm);
  const sheet = sprites.kind === b.kind ? sprites[move] : undefined;
  const [left, top] = [x - MIDDLE.x, y - MIDDLE.y];
  if (!calm && b.dive && b.dive.t > 0 && sheet) {
    // It leaves two of itself behind as it comes.
    for (const k of [2, 1]) {
      g.globalAlpha = 0.18 * (3 - k);
      g.drawImage(sheet, frame * BOSS_W, 0, BOSS_W, BOSS_H, left + k * 22, top, BOSS_W, BOSS_H);
    }
    g.globalAlpha = 1;
  }
  if (sheet) g.drawImage(sheet, frame * BOSS_W, 0, BOSS_W, BOSS_H, left, top, BOSS_W, BOSS_H);
  else if (b.state !== 'down') box(g, x - 30, y - 30, 60, 60, '#a01c40');
  const bands = Math.ceil(wrapped(b) * BANDS);
  if (bands && b.state !== 'bound' && b.state !== 'down' && sprites.webbing) g.drawImage(sprites.webbing, (bands - 1) * BOSS_W, 0, BOSS_W, BOSS_H, left, top, BOSS_W, BOSS_H);

  for (const j of b.jabs) {
    const out = jabOut(j);
    if (out <= 0) continue;
    const jy = art(j.y);
    if (b.kind !== 'kraken') {
      bolt(g, jy, viewW + 4, j.t < 0.1 ? j.t * 10 : 1, w.time, b.kind === 'bug' ? ['#a01c40', '#ff3a66', '#ffffff'] : ['#212cf4', '#8fd8ff', '#ffffff'], calm);
      continue;
    }
    const from = x - 16;
    const tip = Math.round(from - out * (from + 40));
    // Out of the body, a bend, then straight along the lane.
    const bend = Math.max(tip + 24, from - 26);
    for (let cx = tip + 22; cx < bend; cx += 16) g.drawImage(arms.cable, 0, 0, Math.min(16, bend - cx), 11, cx, jy - 5, Math.min(16, bend - cx), 11);
    for (let cx = bend; cx <= from; cx++) {
      const u = (cx - bend) / Math.max(1, from - bend);
      const cy = jy + (y + 6 - jy) * u * u * (3 - 2 * u);
      g.drawImage(arms.cable, cx % 16 < 0 ? 0 : cx % 16, 0, 1, 11, cx, Math.round(cy) - 5, 1, 11);
    }
    g.drawImage(arms.tip, tip, jy - 9);
  }
  for (const p of b.thrown) {
    const [px, py] = [art(p.x) - cam, art(p.y)];
    if (px < -20 || px > viewW + 20) continue;
    if (p.wrapped) g.drawImage(parcel, px - 11, py - 12);
    else {
      const [near, far] = TAILS[p.kind];
      if (!calm) for (let k = 1; k < 4; k++) box(g, px - art(p.vx) * 0.03 * k - 1, py - art(p.vy) * 0.02 * k - 1, 3 - Math.floor(k / 2), 3 - Math.floor(k / 2), k < 2 ? near : far);
      const pic = ammo[p.kind][calm ? 0 : Math.floor(Math.abs(p.spin) * (p.kind === 'bug' ? 1.8 : 1)) % 4];
      g.drawImage(pic, px - Math.floor(pic.width / 2), py - Math.floor(pic.height / 2));
      // Ice that one web has cracked.
      if (p.kind === 'ice' && p.hp < 2) line(g, px - 5, py - 3, px + 4, py + 3, INK);
    }
  }
  return { x, y };
}

/** The ring that closes in on the beat. With reduced motion, a bar with a mark on it instead. */
export function drawBeat(g: Ctx, w: World, b: Boss, x: number, y: number, viewW: number, calm: boolean) {
  const { window } = SKILLS[w.skill];
  const ring = beatTime(w, b);
  const t = Math.max(0, b.ring.t);
  const now = Math.abs(b.ring.t - ring) <= window;
  const slipped = b.ring.missed < 0.35;
  const colour = slipped ? '#ff3a66' : now ? '#72ffb4' : '#ffffff';
  if (calm) {
    const wide = 90;
    const at = x - 45;
    const top = y + 44;
    box(g, at - 2, top - 2, wide + 4, 10, INK);
    box(g, at, top, wide, 6, '#1e214a');
    const k = wide / (ring + window + 0.1);
    box(g, at + (ring - window) * k, top, window * 2 * k, 6, '#2faa6c');
    if (b.ring.t > 0) box(g, at + t * k - 1, top - 1, 3, 8, colour);
    return;
  }
  const circle = (r: number, c: string, thick: number) => {
    const n = Math.max(24, Math.round(r * 5));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      box(g, x + Math.cos(a) * r - thick / 2, y + Math.sin(a) * r - thick / 2, thick, thick, c);
    }
  };
  circle(30, INK, 5);
  circle(30, now ? '#72ffb4' : '#c3c6ed', 3);
  if (b.ring.t > 0) {
    const r = 30 + Math.max(-3, (1 - t / ring) * Math.max(30, Math.min(52, viewW - x - 32)));
    circle(r, INK, 4);
    circle(r, colour, 2);
  }
}
