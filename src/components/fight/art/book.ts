// The flip-book of a fighter: which drawing belongs to which step. Poses are drawn by hand (cast/…);
// this file spreads them over the times in the roster, so the arm is out on exactly the steps that hurt,
// and fills in the drawings between them at an arcade pace.

import { ROSTER, RULES, SHOTS, type Fighter, type FighterId, type MoveId, type MoveSpec } from '@/lib/games/fight';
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
  /** The burst: pulled together, then let go. */
  overclock: { wind: Pose[]; go: Pose[] };
  /** How he comes in at the start of a round. */
  enter: Pose[];
  moves: Record<MoveId, Swing>;
}

/** One drawing: the same name always means the same picture. `tick` drives what moves by itself. */
export interface Still { key: string; pose: Pose; tick: number }

/** Steps per drawing in loops, and in attacks. */
const PACE = 5;
const QUICK = 2;
/** The smear stays this long. */
const SMEAR = 3;
/** The burst lets go at this step. */
export const BURST_AT = 24;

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
  const s = b.moves[m.id];
  const guard = f.y > 0 && m.id !== 'super' ? b.jump[1] : b.guard;
  const { at: when, end } = beatsOf(m);
  const t = f.t;
  const missed = !!m.follow && f.touched !== 'hit' && t >= m.follow.from;
  if (missed) {
    const from = m.follow!.from;
    return named(`${m.id}m`, once('', [plain(s.hit[0]), ...(s.miss ?? s.rest), guard], t - from, m.follow!.whiffTotal - from));
  }
  if (t < when[0]) {
    // Into the wind-up quickly, then a held breath: that is what makes the hit look fast.
    const q = Math.floor(t / QUICK) * QUICK;
    const u = (q + 1) / Math.max(1, when[0] * 0.7);
    return { key: `${m.id}w${q}`, pose: at([guard, ...s.wind], u), tick: q };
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
  return named(m.id, once('r', [plain(here), ...s.rest, guard], t - end, Math.max(3, m.total - end)));
}
const named = (name: string, s: Still): Still => ({ ...s, key: name + s.key });

/** The drawing for a fighter as he is now. */
export function still(b: Book, f: Fighter, intro: number): Still {
  const t = f.t;
  switch (f.state) {
    case 'idle':
      if (intro >= 0) {
        if (intro < 84) return once('en', [...b.enter, b.guard], intro, 84, 4);
        return loop('id', b.idle, intro - 84, 5, PACE);
      }
      return loop('id', b.idle, t, 5, PACE);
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
    case 'attack': return swing(b, ROSTER[f.id].moves[f.move ?? 'light1'], f);
    case 'block': return t < 2 ? { key: 'bl0', pose: blend(b.guard, b.block, 0.6), tick: 0 } : { key: 'bl', pose: b.block, tick: 1 };
    case 'blockstun': return f.stun > 5 ? { key: 'bs', pose: b.blockstun, tick: 0 } : { key: 'bs1', pose: blend(b.blockstun, b.block, 0.6), tick: 1 };
    case 'hurt': {
      const v = f.combo.hits % 2;
      const left = f.stun > 7 ? (t < 5 ? 0 : 1) : f.stun > 3 ? 2 : 3;
      return { key: `hu${v}${left}`, pose: left ? blend(b.hurt[v], b.guard, [0, 0.12, 0.42, 0.75][left]) : b.hurt[v], tick: left };
    }
    case 'launched': {
      // Thrown back on the way up, head first on the way down: he lands on his back.
      const i = Math.max(0, Math.min(7, Math.round(3 - f.vy * 0.7)));
      return { key: `lu${i}`, pose: { ...b.launched, rot: b.launched.rot - i * 13, wind: [b.launched.wind[0], (i - 3) * 1.6] }, tick: i };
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

/** Every drawing a fight can ask for, so that all of them can be made before it starts. */
export function rehearse(b: Book, id: FighterId, blank: Fighter): Still[] {
  const all = new Map<string, Still>();
  const f = { ...blank, id, combo: { ...blank.combo } };
  const see = (intro = -1) => {
    const s = still(b, f, intro);
    if (!all.has(s.key)) all.set(s.key, s);
  };
  const run = (state: Fighter['state'], len: number, but: Partial<Fighter> = {}) => {
    for (let t = 0; t < len; t++) {
      Object.assign(f, { state, t, y: 0, vy: 0, stun: 0, hp: 1, touched: 'no', move: null }, but);
      see();
    }
  };
  run('idle', b.idle.length * 5 * PACE);
  Object.assign(f, { t: 0 });
  for (let i = 0; i < 84; i += 2) see(i);
  run('walk', b.walk.length * 8);
  run('back', b.back.length * 8);
  run('crouch', 1);
  for (let v = 8; v >= -8; v -= 0.5) {
    run('air', 1, { vy: v });
    run('launched', 1, { vy: v });
  }
  run('land', 9);
  run('dash', 20);
  run('backdash', 20);
  run('block', 4);
  for (const stun of [9, 6, 3, 1]) {
    run('blockstun', 1, { stun });
    for (const hits of [0, 1]) {
      f.combo.hits = hits;
      run('hurt', 6, { stun });
    }
  }
  for (const m of Object.values(ROSTER[id].moves)) {
    run('attack', m.total, { move: m.id, touched: 'hit', y: m.id === 'airLight' || m.id === 'airHeavy' ? 1 : 0 });
    if (m.follow) run('attack', m.follow.whiffTotal, { move: m.id, touched: 'no' });
  }
  for (const hp of [1, 0]) run('down', 5, { hp });
  run('rise', 17);
  run('broken', b.broken.length * 3 * PACE);
  run('charge', 6 + b.charge.length * 8);
  run('overclock', RULES.OVERCLOCK_BURST);
  run('win', 12 + b.win.length * 4 * PACE);
  run('lose', 15 + b.lose.length * 28);
  return Array.from(all.values());
}
