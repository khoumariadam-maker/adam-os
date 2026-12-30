// People who press anything, for a long time: nothing may break, get stuck, leave the stage or favour a side.
import { FIGHTER_IDS, newMatch, ROSTER, RULES, SHOTS, step, type FighterId, type FightEvent, type Pad, type State, type World } from '../../../src/lib/games/fight';
import { ONE, TWO, withDummies } from './dummy';
import { check, flip, hands, hold, mirrored, title } from './kit';

const pairs = FIGHTER_IDS.flatMap((a) => FIGHTER_IDS.map((b) => [a, b] as [FighterId, FighterId]));
/** What only some fighters' moves can make happen; the made-up ones do all of it. */
const EVERY: Record<FightEvent['type'], true> = {
  round: true, fight: true, jump: true, land: true, airdash: true, dash: true, backdash: true, swing: true, hit: true, block: true, perfect: true, guardbreak: true, bounce: true,
  wall: true, armour: true, catch: true, fly: true, chase: true, escape: true, struggle: true, mash: true, struggleEnd: true, shoot: true, clash: true, fizzle: true, warp: true,
  charge: true, full: true, empty: true, overclock: true, form: true, cooldown: true, super: true, final: true, combo: true, ko: true, timeup: true, roundEnd: true, matchEnd: true,
};

/** Longest anyone may stay in a state while the fight runs. The rest last as long as a key is held. */
const LIMIT: Partial<Record<State, number>> = {
  crouch: 4, air: 120, land: 12, dash: 24, backdash: 24, attack: 260, blockstun: 60, hurt: 180, launched: 160, down: 40, rise: 20, broken: 75, fly: RULES.FLY_TIME + 2, chase: 11,
  splat: 25, strain: RULES.STRUGGLE_TIME + 2, overclock: RULES.OVERCLOCK_BURST,
};
const IN_AIR = new Set<State>(['air', 'launched', 'attack', 'dash', 'backdash', 'fly', 'block', 'blockstun', 'chase', 'splat', 'strain']);
/** Most the higher one may lag behind when the lower one drops away. */
const LAG = 30;

/** So far out a broken wall lets a body go. */
const OUTSIDE = 50;

export function broken(w: World): string | null {
  for (const f of w.fighters) {
    const spec = ROSTER[f.id];
    for (const [k, v] of Object.entries(f)) if (typeof v === 'number' && !Number.isFinite(v)) return `${k} is ${v}`;
    const out = f.own.through ? OUTSIDE + RULES.WALL : 0;
    if (f.x < RULES.WALL - out || f.x > RULES.STAGE_W - RULES.WALL + out) return `x ${f.x} in ${f.state}`;
    if (f.y < 0 || f.y > RULES.CEILING) return `y ${f.y}`;
    // Someone thrown down is faster than the higher one may sink, so for a few steps it can be more.
    const above = f.y - w.fighters[f.side ? 0 : 1].y - RULES.MAX_RISE;
    if (above > LAG && !f.own.through) return `${above} too far above the other one`;
    if (f.hp < 0 || f.hp > spec.health) return `hp ${f.hp}`;
    if (f.charge < 0 || f.charge > RULES.CHARGE_MAX) return `charge ${f.charge}`;
    if (f.guard < 0 || f.guard > RULES.GUARD_MAX) return `guard ${f.guard}`;
    if (f.wings < 0 || f.wings > RULES.FLY_TIME) return `wings ${f.wings}`;
    if ((f.state === 'attack') !== (f.move !== null)) return `${f.state} with move ${f.move}`;
    if (f.y > 0 && !IN_AIR.has(f.state)) return `${f.state} in the air`;
    if ((f.state === 'strain') !== !!w.struggle && w.phase === 'fight') return `${f.state}, and ${w.struggle ? 'a' : 'no'} struggle`;
    if (w.phase === 'fight' && f.t > (LIMIT[f.state] ?? Infinity)) return `${f.state} ${f.move ?? ''} for ${f.t} steps`;
    if (w.phase === 'fight' && f.hp <= 0) return 'fights on with no health';
    if (f.form && w.phase === 'intro') return 'a form outlived its round';
  }
  if (Math.abs(w.fighters[0].x - w.fighters[1].x) > RULES.MAX_GAP + 1e-6 && !w.fighters.some((f) => f.own.through)) return 'too far apart';
  if (w.shots.length > 40) return `${w.shots.length} shots`;
  for (const s of w.shots) if (!Number.isFinite(s.x) || !Number.isFinite(s.y) || s.t > SHOTS[s.kind].life + 111) return `shot ${s.kind}`;
  if (w.stop > 30 || w.stop < 0) return `stop ${w.stop}`;
  if (w.struggle && !(Math.abs(w.struggle.lead) <= 1 && w.struggle.t < RULES.STRUGGLE_TIME)) return `struggle ${JSON.stringify(w.struggle)}`;
  if (w.walls.some((n) => n < 0 || n > RULES.WALL_LEVELS)) return `walls ${w.walls}`;
  return null;
}

export const heard = new Set<string>();

/** A few whole matches of random buttons. Returns what went wrong. */
function matches(list: Array<[FighterId, FighterId]>, each: number) {
  const out = { wrong: '', steps: 0, matches: 0, worst: 0, worstBy: '', most: 0, longRound: 0 };
  for (const [a, b] of list) for (let round = 0; round < each && !out.wrong; round++) {
    const seed = FIGHTER_IDS.indexOf(a) * 100 + FIGHTER_IDS.indexOf(b) * 10 + round + 1;
    const w = newMatch({ fighters: [a, b], seed, charge: round % 2 ? [100, 100] : undefined });
    const p = hands(seed * 3, 0, (round % 4) / 3);
    const q = hands(seed * 5 + 1, 1, (round % 4) / 3);
    let since = 0;
    let beams = -900;
    const big = [false, false];
    for (let i = 0; i < 60000 && w.phase !== 'over' && !out.wrong; i++) {
      const pads: [Pad, Pad] = [p(w, i), q(w, i)];
      // Two beams at the same moment are rare by chance, so now and then both hold the button when they are free and can pay.
      const ready = w.phase === 'fight' && w.fighters.every((f) => (f.state === 'idle' || f.state === 'walk' || f.state === 'back') && f.charge >= RULES.COST.beam[0]);
      if (ready && i > beams + 900) beams = i;
      step(w, i < beams + 40 ? [hold('shot'), hold('shot')] : pads);
      out.steps++;
      since++;
      const bad = broken(w);
      if (bad) out.wrong = `${a} against ${b}, seed ${seed}, step ${i}: ${bad}`;
      for (const e of w.events) {
        heard.add(e.type);
        // Nobody who presses anything lives for 90 seconds, so some rounds are short.
        if (e.type === 'fight' && round % 4 === 1) w.clock = 700;
        for (const v of Object.values(e)) if (typeof v === 'number' && !Number.isFinite(v)) out.wrong = `${e.type} with ${v}`;
        if (e.type === 'round') { out.longRound = Math.max(out.longRound, since); since = 0; }
        if (e.type === 'hit') {
          if (e.combo === 1) big[e.side] = false;
          const m = w.fighters[e.side].move;
          if (e.kind === 'super' || m === 'super' || m === 'final') big[e.side] = true;
        }
        if (e.type === 'combo') {
          out.most = Math.max(out.most, e.hits);
          const share = e.damage / ROSTER[w.fighters[e.side ? 0 : 1].id].health;
          if (!big[e.side] && share > out.worst) Object.assign(out, { worst: share, worstBy: `${w.fighters[e.side].id}, seed ${seed}` });
        }
      }
    }
    if (w.phase === 'over') out.matches++;
    else if (!out.wrong) out.wrong = `${a} against ${b}, seed ${seed}: the match never ends`;
  }
  return out;
}

export function fuzz() {
  title('Random buttons');
  const each = 2;
  const real = matches(pairs, each);
  check('nothing ever breaks', !real.wrong, real.wrong || `${real.steps} steps, ${real.matches} matches, all ${pairs.length} pairs`);
  check('every match ends', real.matches === pairs.length * each, `longest round ${(real.longRound / 60).toFixed(0)} s with its breaks`);
  check('no combo without a super takes more than half a bar', real.worst <= 0.5, `${(real.worst * 100).toFixed(1)} % (${real.worstBy}), longest ${real.most} hits`);
  withDummies(() => {
    const made = matches([[ONE, ONE], [ONE, TWO], [TWO, ONE]], 24);
    check('nor with every trick there is', !made.wrong && made.matches === 72 && made.worst <= 0.5, made.wrong || `${made.steps} steps, ${made.matches} matches, worst ${(made.worst * 100).toFixed(1)} %`);
  });
  const never = Object.keys(EVERY).filter((e) => !heard.has(e));
  check('every kind of event was heard', never.length === 0, never.join(' '));
}

/** The same fight twice, once as in a mirror. */
function reflect(a: FighterId, b: FighterId, steps: number, seed: number): string {
  const w = newMatch({ fighters: [a, b], seed: 1 });
  const m = newMatch({ fighters: [b, a], seed: 1 });
  // Full meters in half of them, for supers and Overclock.
  if (seed % 2) [w, m].forEach((v) => v.fighters.forEach((f) => (f.charge = 100)));
  const p = hands(seed + 11, 0, 0.9);
  const q = hands(seed + 12, 1, 0.9);
  for (let i = 0; i < steps; i++) {
    const pads: [Pad, Pad] = [p(w, i), q(w, i)];
    step(w, pads);
    step(m, [flip(pads[1]), flip(pads[0])]);
    const seen = mirrored(w.fighters[0], m.fighters[1]) ?? mirrored(w.fighters[1], m.fighters[0])
      ?? (w.phase !== m.phase || w.stop !== m.stop || w.shots.length !== m.shots.length || w.walls[0] !== m.walls[1] || (w.struggle?.lead ?? 0) + (m.struggle?.lead ?? 0) !== 0 ? 'the world' : null);
    if (seen) return `${a} against ${b}, seed ${seed}, step ${i}: ${seen}`;
    // A coin decides who gets the picture, or the last sudden death; from there on the two may differ.
    if (w.phase === 'over') break;
  }
  return '';
}

export function mirror() {
  title('Left and right are equal');
  let wrong = '';
  pairs.forEach(([a, b], i) => { wrong ||= reflect(a, b, 3000, i); });
  check('a mirrored fight stays mirrored to the last bit', !wrong, wrong || `all ${pairs.length} pairs`);
  withDummies(() => {
    for (let i = 0; i < 40; i++) wrong ||= reflect(i % 3 ? ONE : TWO, ONE, 4000, i);
    check('with every trick there is too', !wrong, wrong);
  });
}
