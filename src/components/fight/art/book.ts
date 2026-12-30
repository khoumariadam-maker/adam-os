// The flip-book of a fighter: which drawing belongs to which step. Poses are drawn by hand (cast/…);
// this file spreads them over the times in the roster, so the arm is out on exactly the steps that hurt,
// and fills in the drawings between them at an arcade pace.

import { AIR_MOVES, MOVE_IDS, ROSTER, RULES, SHOTS, specFor, type Fighter, type FighterId, type MoveId, type MoveSpec } from '@/lib/games/fight';
import { blend, type Pose } from './pose';

/** One move: the wind-up, what each hit (or shot) looks like, and the way back to the guard. */
export interface Swing {
  wind: Pose[];
  /** First hit first. With more hits than drawings the middle ones repeat; the last belongs to the last. */
  hit: Pose[];
  rest: Pose[];
  /** A super that missed: what he does instead. */
  miss?: Pose[];
}

export interface Book {
  guard: Pose;
  /** Loops: their keys, joined in a circle. */
  idle: Pose[];
  walk: Pose[];
  back: Pose[];
  charge: Pose[];
  broken: Pose[];
  win: Pose[];
  lose: Pose[];
  /** On the way up, at the top, on the way down. */
  jump: [Pose, Pose, Pose];
  crouch: Pose;
  land: Pose;
  dash: Pose[];
  backdash: Pose[];
  block: Pose;
  blockstun: Pose;
  hurt: [Pose, Pose];
  /** The body in the air; it is turned round step by step. */
  launched: Pose;
  down: Pose;
  rise: Pose[];
  /** The power-up scene: pulled together (58 steps, it builds and builds), then let go (from there on in his form). */
  overclock: { wind: Pose[]; go: Pose[] };
  /** How he comes in at the start of a round. */
  enter: Pose[];
  /** What he does with his hands after five quiet seconds. Loops. */
  bored?: Pose[];
  /** On his own power: waiting (a loop), and leaning into each direction. */
  fly?: { hover: Pose[]; ahead: Pose; back: Pose; up: Pose; down: Pose };
  /** Hands up in the air. */
  airBlock?: Pose;
  /** After someone he sent flying: gone, and there again. */
  chase?: [Pose, Pose];
  /** Holding his beam against another one. Loops, and shakes. */
  strain?: Pose[];
  /** Hit low. `hurt` is for the head. */
  hurtLow?: [Pose, Pose];
  /** Flat through the air after a blast; two drawings that take turns. */
  blown?: [Pose, Pose];
  /** Head first into the floor. */
  spiked?: Pose;
  /** Feet swept away. */
  tripped?: Pose;
  /** Against the wall. */
  splat?: Pose;
  /** The last hit of a round while he stood: knees, then down. */
  crumple?: Pose[];
  /** A move without its own drawings borrows from `STAND_IN`; nobody finished needs that. */
  moves: Partial<Record<MoveId, Swing>>;
  /** After the Overclock. What is left out stays as it is, but at least guard, idle, walk, back, charge, fly, dash, win, the
   * moves the form changes and `final` are his form's own. */
  form?: Partial<Omit<Book, 'moves' | 'form'>> & { moves?: Partial<Record<MoveId, Swing>> };
}

/** While a move has no drawings yet. */
const STAND_IN: Partial<Record<MoveId, MoveId>> = {
  light4: 'light3', heavy2: 'heavy', heavy3: 'heavy', smash: 'heavy', mixA: 'launch', mixB: 'heavy', mixC: 'light3', mixD: 'heavy', sweep: 'light2', ram: 'lunge',
  airLight2: 'airLight', airLight3: 'airLight', airMix: 'airHeavy', special: 'shot', beam: 'shot', final: 'super',
};
export const swingOf = (b: Book, m: MoveId): Swing => b.moves[m] ?? b.moves[STAND_IN[m] ?? 'light1'] ?? b.moves.light1!;

const formed = new Map<Book, Book>();
/** His book, or the one of his form. */
export function bookOf(b: Book, form: boolean): Book {
  if (!form || !b.form) return b;
  let f = formed.get(b);
  if (!f) formed.set(b, (f = { ...b, ...b.form, moves: { ...b.moves, ...b.form.moves } }));
  return f;
}

/** One drawing: the same name always means the same picture. `tick` drives what moves by itself. */
export interface Still { key: string; pose: Pose; tick: number }

/** Steps per drawing in loops, and in attacks. */
const PACE = 5;
const QUICK = 2;
/** The smear stays this long. */
const SMEAR = 3;
/** The power-up scene lets go at this step. */
export const BURST_AT = RULES.FORM_AT;

const ease = (u: number) => u * u * (3 - 2 * u);
const at = (keys: readonly Pose[], u: number): Pose => {
  const x = Math.max(0, Math.min(1, u)) * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(x));
  if (i < 0) return keys[0];
  const f = x - i;
  return f < 0.02 ? keys[i] : f > 0.98 ? keys[i + 1] : blend(keys[i], keys[i + 1], ease(f));
};
const plain = (p: Pose): Pose => (p.smear ? { ...p, smear: undefined } : p);

function loop(name: string, keys: readonly Pose[], t: number, between: number, pace: number): Still {
  const n = keys.length * between;
  const i = Math.floor(t / pace) % n;
  const k = Math.floor(i / between);
  const u = (i % between) / between;
  return { key: name + i, pose: u ? blend(keys[k], keys[(k + 1) % keys.length], ease(u)) : keys[k], tick: i };
}

/** Through the keys once, `len` steps long, then the last one stays. */
function once(name: string, keys: readonly Pose[], t: number, len: number, pace = 4): Still {
  const q = Math.min(len, Math.floor(t / pace) * pace + pace / 2);
  return { key: name + q, pose: at(keys, q / len), tick: Math.floor(q / pace) };
}

/** When things happen in a move, first to last, and how long the arm stays out after the last of them. */
interface Beats { at: number[]; end: number }
const beats = new Map<MoveSpec, Beats>();
export function beatsOf(m: MoveSpec): Beats {
  const known = beats.get(m);
  if (known) return known;
  const all = [...m.hits.map((h) => h.from), ...(m.spawn ?? []).map((s) => s.at)].sort((a, b) => a - b);
  const list = all.filter((t, i) => i === 0 || t - all[i - 1] >= 3);
  if (!list.length) list.push(Math.round(m.total * 0.35));
  const stay = Math.max(...m.hits.map((h) => h.to + 2), ...(m.spawn ?? []).map((s) => s.at + (SHOTS[s.shot].attached ? SHOTS[s.shot].life : 8)), list[list.length - 1] + 3);
  const out = { at: list, end: Math.min(m.total - 4, stay) };
  beats.set(m, out);
  return out;
}

const hitPose = (s: Swing, i: number, n: number): Pose => {
  const h = s.hit;
  if (i === 0) return h[0];
  if (i === n - 1) return h[h.length - 1];
  return h.length <= 2 ? h[Math.min(i, h.length - 1)] : h[1 + ((i - 1) % (h.length - 2))];
};

function swing(b: Book, m: MoveSpec, f: Fighter): Still {
  const s = swingOf(b, m.id);
  const guard = f.y > 0 && m.id !== 'super' && m.id !== 'final' ? (f.wings > 0 && b.fly ? b.fly.hover[0] : b.jump[1]) : b.guard;
  const { at: when, end } = beatsOf(m);
  const t = f.t;
  const missed = !!m.follow && f.touched !== 'hit' && t >= m.follow.from;
  if (missed) {
    const from = m.follow!.from;
    return named(`${m.id}m`, once('', [plain(s.hit[0]), ...(s.miss ?? s.rest), guard], t - from, m.follow!.whiffTotal - from));
  }
  if (t < when[0]) {
    // Into the wind-up quickly, then a held breath in which he only leans a little further back: that makes the hit look fast.
    const there = Math.max(1, when[0] * 0.62);
    const q = Math.floor(t / QUICK) * QUICK;
    if (q + 1 < there) return { key: `${m.id}w${q}`, pose: at([guard, ...s.wind], (q + 1) / there), tick: q };
    const held = Math.min(3, Math.floor((t - there) / 4) + 1);
    const last = s.wind.length - 1;
    return { key: `${m.id}wh${held}`, pose: plain(blend(s.wind[last - 1] ?? guard, s.wind[last] ?? guard, 1 + held * 0.045)), tick: Math.floor(there) + held };
  }
  let i = when.length - 1;
  while (when[i] > t) i--;
  const since = t - when[i];
  const here = hitPose(s, i, when.length);
  if (t < end) {
    // A blow that looks like the one before it is held, not swung again.
    const again = i > 0 && here === hitPose(s, i - 1, when.length);
    if (since < SMEAR && !again) return { key: `${m.id}h${i}`, pose: here, tick: i * 4 };
    // Two drawings before the next blow he is already turning into it.
    const next = when[i + 1];
    if (next !== undefined && next - t <= 3 && next - when[i] >= 6) return { key: `${m.id}n${i}`, pose: plain(blend(here, hitPose(s, i + 1, when.length), 0.45)), tick: i * 4 + 2 };
    const settle = again ? 3 : Math.min(3, Math.floor((since - SMEAR) / 4));
    return { key: `${m.id}s${again ? 0 : i}.${settle}`, pose: plain(settle ? blend(here, s.rest[0] ?? guard, settle * 0.06) : here), tick: i * 4 + 1 + settle };
  }
  // On the way back he swings a little too far before he stands still again.
  const back = m.total - end;
  const past = back > 9 ? [blend(s.rest[s.rest.length - 1] ?? here, guard, 1.2)] : [];
  return named(m.id, once('r', [plain(here), ...s.rest, ...past, guard], t - end, Math.max(3, back)));
}
const named = (name: string, s: Still): Still => ({ ...s, key: name + s.key });

/** Steps from the last blow to lying on the floor, if he stood. */
const CRUMPLE = 44;
/** A body in the air, turned. The further over, the higher his hips: his head stays above the place where his feet were. */
const turned = (p: Pose, rot: number, wind: Pose['wind']): Pose => ({ ...p, rot, wind, hip: [p.hip[0], p.hip[1] + 9 * (1 - Math.cos((rot * Math.PI) / 180))] });
/** The first moment against the wall: flat, and pushed together. */
const squashed = (b: Book): Pose => {
  const p = b.splat ?? { ...b.hurt[0], rot: -8 };
  return { ...p, hip: [p.hip[0] - 3, p.hip[1] - 2], head: [p.head[0] - 2, p.head[1] - 2, p.head[2]], wind: [6, 2], look: 'hurt' };
};

/** Quiet for this long, he gets bored. */
const BORED = 300;
/** The state, without how: `form` picks the book. */
export function still(book: Book, f: Fighter, intro: number, form: boolean): Still {
  const b = bookOf(book, form);
  const t = f.t;
  switch (f.state) {
    case 'idle':
      if (intro >= 0) {
        if (intro < 84) return once('en', [...b.enter, b.guard], intro, 84, 4);
        return loop('id', b.idle, intro - 84, 5, PACE);
      }
      if (b.bored && t >= BORED) return loop('bo', b.bored, t - BORED, 5, PACE);
      return loop('id', b.idle, t, 5, PACE);
    case 'fly': {
      const fly = b.fly ?? { hover: [b.jump[1]], ahead: b.dash[1], back: b.backdash[1], up: b.jump[0], down: b.jump[2] };
      const ahead = f.vx * f.face;
      if (Math.abs(f.vy) > 0.9 && Math.abs(f.vy) >= Math.abs(ahead)) return f.vy > 0 ? { key: 'fu', pose: fly.up, tick: 0 } : { key: 'fd', pose: fly.down, tick: 0 };
      if (Math.abs(ahead) > 0.9) return ahead > 0 ? { key: 'fa', pose: fly.ahead, tick: 0 } : { key: 'fb', pose: fly.back, tick: 0 };
      return loop('fh', fly.hover, t, 4, PACE);
    }
    case 'chase': return t < 6 ? { key: 'c0', pose: b.chase?.[0] ?? b.dash[0], tick: 0 } : { key: 'c1', pose: b.chase?.[1] ?? b.jump[1], tick: 0 };
    case 'strain': return loop('st', b.strain ?? [swingOf(b, 'beam').hit[0]], t, 2, 3);
    case 'splat': return t < 4 ? { key: 'sp0', pose: squashed(b), tick: 0 } : { key: 'sp', pose: b.splat ?? { ...b.hurt[0], rot: -8 }, tick: 1 };
    case 'walk': return loop('wa', b.walk, t, 2, 4);
    case 'back': return loop('ba', b.back, t, 2, 4);
    case 'crouch': return { key: 'cr', pose: b.crouch, tick: 0 };
    case 'air': {
      const i = Math.max(0, Math.min(6, Math.round(3 - f.vy * 0.75)));
      return { key: `ai${i}`, pose: at(b.jump, i / 6), tick: i };
    }
    case 'land': return once('la', [b.land, b.guard], t, 8, 3);
    case 'dash': return once('da', b.dash, t, ROSTER[f.id].dash.time, 3);
    case 'backdash': return once('bd', b.backdash, t, ROSTER[f.id].dash.backTime, 3);
    case 'attack': return swing(b, specFor(f.id, form, f.move ?? 'light1'), f);
    case 'block':
      if (f.y > 0) return { key: 'ab', pose: b.airBlock ?? b.block, tick: 0 };
      return t < 2 ? { key: 'bl0', pose: blend(b.guard, b.block, 0.6), tick: 0 } : { key: 'bl', pose: b.block, tick: 1 };
    case 'blockstun':
      if (f.y > 0) return { key: 'ab1', pose: blend(b.airBlock ?? b.block, b.blockstun, 0.4), tick: 1 };
      return f.stun > 5 ? { key: 'bs', pose: b.blockstun, tick: 0 } : { key: 'bs1', pose: blend(b.blockstun, b.block, 0.6), tick: 1 };
    case 'hurt': {
      // The last blow, and he was still standing: his knees give way.
      if (f.hp <= 0) return once('cu', [b.hurt[f.pain.low && b.hurtLow ? 1 : 0], ...(b.crumple ?? [b.hurt[1], blend(b.hurt[1], b.lose[0], 0.8), blend(b.lose[0], b.down, 0.55)])], t, CRUMPLE, 3);
      const v = f.combo.hits % 2;
      const low = f.pain.low && b.hurtLow;
      const hurt = low || b.hurt;
      const left = f.stun > 7 ? (t < 5 ? 0 : 1) : f.stun > 3 ? 2 : 3;
      return { key: `h${low ? 'l' : 'u'}${v}${left}`, pose: left ? blend(hurt[v], b.guard, [0, 0.12, 0.42, 0.75][left]) : hurt[v], tick: left };
    }
    case 'launched': {
      const beat = (t >> 2) & 1;
      if (f.pain.kind === 'blast' && Math.abs(f.vx) > 2.4) return { key: `lb${beat}`, pose: b.blown?.[beat] ?? turned(b.launched, -78 + beat * 6, [-3, beat * 2]), tick: beat };
      if (f.pain.kind === 'spike' && f.vy < -3) return { key: 'ls', pose: b.spiked ?? turned(b.launched, b.launched.rot - 118, [0, 4]), tick: 0 };
      if (f.pain.kind === 'trip' && t < 14) return { key: `lt${t < 5 ? 0 : 1}`, pose: b.tripped && t < 5 ? blend(b.guard, b.tripped, 0.7) : b.tripped ?? turned(b.launched, t < 5 ? -28 : -64, b.launched.wind), tick: t < 5 ? 0 : 1 };
      // Hit high he goes over backwards, hit low his feet fly up and he goes over forwards; either way he lands on his back.
      const i = Math.max(0, Math.min(7, Math.round(3 - f.vy * 0.7)));
      const under = f.pain.low && f.pain.kind !== 'trip' && f.pain.kind !== 'launch';
      return { key: `l${under ? 'f' : 'u'}${i}`, pose: turned(b.launched, b.launched.rot + (under ? 34 - i * 18 : -i * 13), [b.launched.wind[0], (i - 3) * 1.6]), tick: i };
    }
    case 'down': {
      const out = f.hp <= 0;
      const hop = t < 4 ? 1 : 0;
      const pose = { ...b.down, look: out ? ('out' as const) : b.down.look };
      return { key: `do${hop}${out ? 'x' : ''}`, pose: hop ? { ...pose, hip: [pose.hip[0], pose.hip[1] + 5], rot: pose.rot + 14 } : pose, tick: 0 };
    }
    case 'rise': return once('ri', [b.down, ...b.rise, b.guard], t, 16, 3);
    case 'broken': return loop('br', b.broken, t, 3, PACE);
    case 'charge': return t < 6 ? once('ch', [b.guard, b.charge[0]], t, 6, 2) : loop('cl', b.charge, t - 6, 2, 4);
    case 'overclock':
      return t < BURST_AT ? once('ow', [b.guard, ...b.overclock.wind], t, BURST_AT - 6) : once('og', b.overclock.go, t - BURST_AT, RULES.OVERCLOCK_BURST - BURST_AT);
    case 'win': return t < 12 ? once('wi', [b.guard, b.win[0]], t, 12) : loop('wl', b.win, t - 12, 4, PACE);
    case 'lose': return t < 15 ? once('lo', [b.guard, b.lose[0]], t, 15) : loop('ll', b.lose, t - 15, 4, 7);
  }
}

/** Every drawing a fight can ask for, so that all of them can be made before they are needed. `first`: what the opening seconds
 * need comes at the start of the list, and this many of them; the rest can follow while the fight is on. */
export function rehearse(book: Book, id: FighterId, blank: Fighter, form: boolean): Still[] & { first?: number } {
  const b = bookOf(book, form);
  const all = new Map<string, Still>();
  const f = { ...blank, id, combo: { ...blank.combo } };
  const see = (intro = -1) => {
    const s = still(book, f, intro, form);
    if (!all.has(s.key)) all.set(s.key, s);
  };
  const run = (state: Fighter['state'], len: number, but: Partial<Fighter> = {}, first = 0) => {
    for (let t = first; t < first + len; t++) {
      Object.assign(f, { state, t, y: 0, vx: 0, vy: 0, stun: 0, hp: 1, touched: 'no', move: null, pain: { kind: 'light', low: false } }, but);
      see();
    }
  };
  const swings = (list: readonly MoveId[]) => {
    for (const mid of list) {
      const m = specFor(id, form, mid);
      run('attack', m.total, { move: m.id, touched: 'hit', y: AIR_MOVES.includes(m.id) ? 1 : 0 });
      if (m.follow) run('attack', m.follow.whiffTotal, { move: m.id, touched: 'no' });
    }
  };
  // A power-up can come at any time; its last part is the first thing his form shows.
  if (form) run('overclock', RULES.OVERCLOCK_BURST - BURST_AT, {}, BURST_AT);
  run('idle', b.idle.length * 5 * PACE);
  Object.assign(f, { t: 0 });
  if (!form) for (let i = 0; i < 84; i += 2) see(i);
  run('walk', b.walk.length * 8);
  run('back', b.back.length * 8);
  run('crouch', 1);
  for (let v = 8; v >= -8; v -= 0.5) run('air', 1, { vy: v });
  run('land', 9);
  run('dash', 20);
  run('backdash', 20);
  run('block', 4);
  swings(EARLY);
  for (const stun of [9, 6, 3, 1]) {
    run('blockstun', 1, { stun });
    for (const hits of [0, 1]) {
      f.combo.hits = hits;
      run('hurt', 6, { stun });
      run('hurt', 6, { stun, pain: { kind: 'light', low: true } });
    }
  }
  for (let v = 8; v >= -8; v -= 0.5) run('launched', 1, { vy: v });
  run('launched', 8, { vx: 6, pain: { kind: 'blast', low: false } });
  run('down', 5);
  run('rise', 17);
  run('charge', 6 + b.charge.length * 8);
  const first = all.size;

  if (!form) run('overclock', BURST_AT);
  swings(MOVE_IDS.filter((m) => !EARLY.includes(m) && m !== (form ? 'super' : 'final')));
  run('fly', (b.fly?.hover.length ?? 1) * 4 * PACE, { y: 1 });
  for (const [vx, vy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) run('fly', 1, { y: 1, vx, vy });
  for (let v = 8; v >= -8; v -= 0.5) run('launched', 1, { vy: v, pain: { kind: 'heavy', low: true } });
  run('launched', 1, { vy: -5, pain: { kind: 'spike', low: false } });
  run('launched', 6, { pain: { kind: 'trip', low: true } });
  run('block', 1, { y: 1 });
  run('blockstun', 1, { y: 1 });
  run('chase', 8);
  run('strain', (b.strain?.length ?? 1) * 2 * 3);
  run('splat', 5);
  run('broken', b.broken.length * 3 * PACE);
  run('hurt', CRUMPLE + 1, { hp: 0 });
  run('down', 5, { hp: 0 });
  run('win', 12 + b.win.length * 4 * PACE);
  run('lose', 15 + b.lose.length * 28);
  if (b.bored) for (let i = 0; i < b.bored.length * 5; i++) run('idle', 1, {}, BORED + i * PACE);
  return Object.assign(Array.from(all.values()), { first });
}
/** What anybody presses first. */
const EARLY: MoveId[] = ['light1', 'light2', 'light3', 'light4', 'heavy', 'airLight', 'airHeavy', 'shot'];
