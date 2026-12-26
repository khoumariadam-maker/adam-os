// Proves the four fighters are fair and that every move does what it is for: static sanity of the data, scripted
// combos for every pair, a search for the strongest combo, and CPU against CPU.
// Run: npx tsx scripts/fight/check-balance.ts            (add fighter names to test only those)
import {
  emptyPad, FIGHTER_IDS, MOVE_IDS, newBrain, newMatch, ROSTER, RULES, SHOTS, step, think,
  type Button, type FighterId, type MoveId, type MoveSpec, type Pad, type Side, type World,
} from '../../src/lib/games/fight';
import { beginner, jabber } from './bots';

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failed++;
};
const only = process.argv.slice(2).filter((a): a is FighterId => FIGHTER_IDS.includes(a as FighterId));
const cast = only.length ? only : FIGHTER_IDS;
const started = Date.now();

// ------------------------------------------------------------------ the data on its own

const far = (m: MoveSpec) => Math.max(0, ...m.hits.filter((h) => h.at !== 'target').map((h) => h.box.x + h.box.w));
const lastDanger = (m: MoveSpec) => Math.max(0, ...m.hits.map((h) => h.to), ...(m.spawn ?? []).map((s) => s.at));

function statics(id: FighterId) {
  const f = ROSTER[id];
  const wrong: string[] = [];
  const need = (ok: boolean, what: string) => { if (!ok) wrong.push(what); };
  need(Object.keys(f.moves).length === MOVE_IDS.length, 'a move is missing');
  for (const mid of MOVE_IDS) {
    const m = f.moves[mid];
    const say = (what: string) => `${mid}: ${what}`;
    need(m.id === mid, say('wrong id'));
    need(m.hits.length + (m.spawn?.length ?? 0) > 0, say('hurts nobody'));
    for (const h of m.hits) {
      need(h.from >= 3 && h.to >= h.from && h.to < m.total, say(`hit ${h.from}-${h.to} is outside the move`));
      need(h.box.w > 0 && h.box.h > 0 && h.box.y < f.hurt.h, say('box'));
      need(h.stun > h.blockStun && h.blockStun > 0, say('a block should cost less time than a hit'));
      if (h.at === 'target') need(!!m.follow && h.from >= m.follow.from, say('hits at the target must follow a touch'));
    }
    m.hits.forEach((h, i) => i && need(h.from > m.hits[i - 1].to, say('hits overlap')));
    for (const x of m.motion ?? []) need(x.at >= 0 && x.at < m.total, say(`motion at ${x.at}`));
    for (const s of m.spawn ?? []) need(s.at < m.total && !!SHOTS[s.shot], say(`spawn at ${s.at}`));
    if (m.cancel) need(m.cancel.from < m.total && m.cancel.from >= (m.hits[0]?.from ?? m.spawn?.[0].at ?? 0), say('cancel starts before the hit'));
    if (m.chain) need(m.chain.from < m.total && m.chain.from >= m.hits[0].from, say('chain starts before the hit'));
    if (m.follow) need(m.follow.whiffTotal < m.total && m.follow.whiffTotal > m.follow.from, say('follow'));
    if (mid !== 'super') need(m.total - lastDanger(m) >= 8, say(`only ${m.total - lastDanger(m)} steps of recovery`));
  }
  const start = (m: MoveId) => f.moves[m].hits[0].from;
  need(start('light1') >= 4 && start('light1') <= 5, 'light1 should start in 4-5 steps');
  need(start('heavy') >= 10 && start('heavy') <= 14, 'heavy should start in 10-14 steps');
  need(far(f.moves.light1) >= 34 && far(f.moves.light1) <= 50, 'light1 reach');
  need(far(f.moves.heavy) > far(f.moves.light1) + 8, 'heavy should reach further than light1');
  need(f.moves.launch.hits[0].lift > 6 && f.moves.airHeavy.hits[0].lift < 0, 'launcher up, spike down');
  for (const s of f.moves.super.spawn ?? []) {
    const k = SHOTS[s.shot];
    const range = s.x + (k.attached ? k.w : k.speed * k.life + k.w / 2);
    need(range >= 180, `super reaches ${range}`);
    need(!k.clash, 'a super shot must not be cancelled by a shot');
  }
  check(`${id}: the data is sound`, wrong.length === 0, wrong.join('; ') || `jab ${start('light1')} steps, reach ${far(f.moves.light1)}; heavy ${start('heavy')}, ${far(f.moves.heavy)}`);
}

// ------------------------------------------------------------------ scripted fights

const NONE = emptyPad();
const hold = (...keys: Button[]): Pad => { const p = emptyPad(); keys.forEach((k) => (p[k] = true)); return p; };
const ahead = (w: World, s: Side): Button => (w.fighters[s ? 0 : 1].x >= w.fighters[s].x ? 'right' : 'left');
const gap = (w: World) => Math.abs(w.fighters[0].x - w.fighters[1].x);

/** A match past its intro, with the two this far apart in the middle of the stage. */
function ring(a: FighterId, b: FighterId, apart: number, corner = false, seed = 1): World {
  const w = newMatch({ fighters: [a, b], seed, noClock: true });
  for (let i = 0; i < 400 && w.phase !== 'fight'; i++) step(w, [NONE, NONE]);
  if (w.phase !== 'fight') throw new Error('the round never starts');
  w.fighters[0].x = RULES.STAGE_W / 2 - apart / 2;
  w.fighters[1].x = RULES.STAGE_W / 2 + apart / 2;
  // With the other one's back to the wall.
  if (corner) for (const f of w.fighters) f.x += (RULES.STAGE_W - apart) / 2 - RULES.WALL;
  return w;
}

interface Tally { damage: number; hits: number; best: number; moves: MoveId[]; blocked: number; kinds: string[]; chip: number }
/** Runs a script for side 0 and adds up what it did. `best` is the longest single combo. */
function run(w: World, steps: number, mine: (w: World, i: number) => Pad, theirs: (w: World, i: number) => Pad = () => NONE): Tally {
  const out: Tally = { damage: 0, hits: 0, best: 0, moves: [], blocked: 0, kinds: [], chip: 0 };
  const hp = w.fighters[1].hp;
  for (let i = 0; i < steps; i++) {
    step(w, [mine(w, i), theirs(w, i)]);
    for (const e of w.events) {
      if (e.type === 'hit' && e.side === 0) { out.hits++; out.damage += e.damage; out.best = Math.max(out.best, e.combo); out.kinds.push(e.kind); }
      if (e.type === 'block' && e.side === 1) out.blocked++;
      if (e.type === 'swing' && e.side === 0) out.moves.push(e.move);
    }
  }
  out.chip = hp - w.fighters[1].hp;
  return out;
}

type Beat = 'light' | 'heavy' | 'shot' | 'super' | 'jump';
/** Presses the next button `late` steps after the last one landed, like someone who knows the combo; in the air he waits until it reaches. */
function route(beats: Beat[], late = 0) {
  let next = 0;
  let wait = late;
  /** The last press has turned into a move. Without this one hit would be answered twice. */
  let begun = false;
  return (w: World): Pad => {
    const me = w.fighters[0];
    const him = w.fighters[1];
    if (next >= beats.length) return NONE;
    const beat = beats[next];
    if (w.events.some((e) => (e.type === 'swing' || e.type === 'jump') && e.side === 0)) begun = true;
    const press = (): Pad => { next++; begun = false; wait = late; return beat === 'jump' ? hold('up', ahead(w, 0)) : me.y > 0 ? hold(beat, ahead(w, 0)) : hold(beat); };
    if (next === 0) return press();
    if (!begun) return beats[next - 1] === 'jump' ? hold('up', ahead(w, 0)) : NONE;
    if (beats[next - 1] === 'jump') {
      const reachX = Math.max(...ROSTER[me.id].moves.airLight.hits.map((h) => h.box.x + h.box.w));
      return gap(w) < reachX + 4 && Math.abs(him.y - me.y) < 34 ? press() : hold(ahead(w, 0));
    }
    return me.touched === 'hit' && w.stop === 0 && wait-- <= 0 ? press() : me.y > 0 ? hold(ahead(w, 0)) : NONE;
  };
}

function scripted(a: FighterId, b: FighterId) {
  const name = `${a} against ${b}`;
  const wrong: string[] = [];
  const need = (ok: boolean, what: string) => { if (!ok) wrong.push(what); };
  const touch = ROSTER[a].body + ROSTER[b].body;

  // The last distance is the very tip of the first punch.
  for (const apart of [touch + 2, touch + 14, far(ROSTER[a].moves.light1) + ROSTER[b].hurt.w / 2 - 2]) for (const late of [0, 5]) {
    const string = run(ring(a, b, apart), 120, route(['light', 'light', 'light'], late));
    need(string.best >= 3 && string.moves.includes('light3'), `light x3 from ${apart} px is a ${string.best}-hit combo (${string.moves.join(' ')})`);
  }
  // Someone mashing one button gets the same string.
  for (const every of [4, 7, 10, 13]) {
    const mash = run(ring(a, b, touch + 6), 90, (_w, i) => (i % every < every / 2 ? hold('light') : NONE));
    need(mash.best >= 3, `mashing light every ${every} steps gives ${mash.best} hits`);
  }

  for (const beats of [['light', 'heavy'], ['light', 'light', 'heavy'], ['light', 'light', 'light', 'heavy']] as Beat[][]) for (const late of [0, 4]) for (const corner of [false, true]) {
    const air = run(ring(a, b, touch + 6, corner), 200, route([...beats, 'jump', 'light', 'light', 'heavy'], late));
    const floor = beats.length + (a === 'spider' && beats.length > 2 ? 1 : 0);
    need(air.kinds.includes('launch'), `${beats.join(' ')} doesn't launch (${air.moves.join(' ')})`);
    need(air.kinds.includes('spike') && air.best >= floor + 3, `${beats.join(' ')}, jump, light, light, heavy, ${late} late${corner ? ' in the corner' : ''}: ${air.best} hits, ${air.kinds.join(' ')} (${air.moves.join(' ')})`);
  }

  const heavy = run(ring(a, b, touch + 14), 80, route(['heavy']));
  need(heavy.kinds.includes('heavy'), 'heavy misses');
  const lunge = run(ring(a, b, 100), 90, (w, i) => (i < 2 ? hold('dash', ahead(w, 0)) : i > 5 && i < 9 ? hold('light') : NONE));
  need(lunge.moves.includes('lunge') && lunge.hits > 0, `the lunge from 100 px: ${lunge.moves.join(' ')}, ${lunge.hits} hits`);

  const loaded = (apart: number, corner = false) => { const w = ring(a, b, apart, corner); w.fighters[0].charge = 100; return w; };
  const shot = run(loaded(140), 150, route(['shot']));
  need(shot.kinds.includes('shot'), 'the shot misses from 140 px');

  const supers: number[] = [];
  for (const [apart, corner] of [[touch + 4, false], [70, false], [110, false], [150, false], [touch + 4, true], [90, true]] as const) {
    const s = run(loaded(apart, corner), 260, route(['super']));
    supers.push(Math.round(s.damage / ROSTER[b].armour));
    need(s.damage / ROSTER[b].armour >= 270 && s.damage / ROSTER[b].armour <= 350, `super from ${apart} px${corner ? ' in the corner' : ''} does ${Math.round(s.damage)}`);
    // He holds block all along: some chip, never a hit, and time to answer.
    let his = 0;
    let mine = 0;
    const w = loaded(apart, corner);
    const blocked = run(w, 260, route(['super']), (now, i) => {
      if (now.fighters[0].state === 'attack') mine = i;
      if (now.fighters[1].state === 'blockstun') his = i;
      return hold('block');
    });
    need(blocked.hits === 0 && blocked.blocked > 0, `blocked super from ${apart} px: ${blocked.hits} hits, ${blocked.blocked} blocks`);
    need(mine - his >= 12, `a blocked super from ${apart} px leaves only ${mine - his} steps to answer`);
    need(blocked.chip > 0 && blocked.chip < 130, `chip of a blocked super: ${blocked.chip}`);
  }
  check(name, wrong.length === 0, wrong.join('; ') || `super ${supers.join('/')}`);
}

/**
 * Someone who only presses light must lose to someone who blocks the string and hits back: `a` blocks, `b` mashes.
 * He answers from the last steps of his blockstun, which leaves a person plenty of time to see it coming.
 */
function answer(a: FighterId): string[] {
  const wrong: string[] = [];
  for (const b of FIGHTER_IDS) {
    const w = newMatch({ fighters: [a, b], seed: 3 });
    const masher = jabber(1, 5);
    let left = 0;
    let tries = 0;
    let landed = 0;
    let winner: Side | null = null;
    for (let i = 0; i < 30000 && winner === null; i++) {
      const [me, him] = w.fighters;
      if (left > 0) left--;
      else if (me.state === 'blockstun' && me.stun <= 5 && him.move === 'light3' && him.landed) { left = 32; tries++; }
      const pad = left > 0 ? hold(ahead(w, 0)) : hold('block');
      if (left > 0 && left % 5 > 1) pad[left < 18 ? 'heavy' : 'light'] = true;
      step(w, [pad, masher(w)]);
      for (const e of w.events) {
        if (e.type === 'matchEnd') winner = e.winner;
        if (e.type === 'hit' && e.side === 0 && e.combo === 1) landed++;
      }
    }
    if (winner !== 0 || landed < tries * 0.9) wrong.push(`${b}: ${landed} of ${tries}, winner ${winner}`);
  }
  return wrong;
}

/** The super against thin air: how long he stands there with nothing dangerous out. */
function superMiss(id: FighterId) {
  const w = ring(id, 'adam', 200);
  w.fighters[0].charge = 100;
  let safeFrom = -1;
  let doneAt = -1;
  let seen = false;
  for (let i = 0; i < 400 && doneAt < 0; i++) {
    // Out of the way: up in the air, far above everything.
    w.fighters[1].y = 400;
    w.fighters[1].vy = 0;
    step(w, [i < 2 ? hold('super') : NONE, NONE]);
    const me = w.fighters[0];
    if (me.move === 'super') seen = true;
    if (w.shots.some((s) => s.owner === 0 && !s.gone && Math.abs(s.x - me.x) < 80)) safeFrom = i;
    if (seen && me.state !== 'attack') doneAt = i;
  }
  const open = doneAt - safeFrom;
  check(`${id}: a super that misses can be punished`, seen && doneAt > 0 && open >= 18, `open for ${open} steps`);
}

// ------------------------------------------------------------------ the strongest combo there is

const rand = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/** Thousands of random players hit someone who never defends. The best of them is close to the best there is. */
function search(id: FighterId, tries: number) {
  const r = rand(id.length * 977 + 5);
  let best = { damage: 0, hits: 0, line: '' };
  let superBest = 0;
  let longest = 0;
  const buttons: Button[] = ['light', 'light', 'light', 'heavy', 'heavy', 'shot', 'dash', 'up', 'super'];
  for (let n = 0; n < tries; n++) {
    const withSuper = n % 4 === 0;
    const corner = n % 3 === 0;
    const w = ring(id, 'adam', 34 + r() * 20, corner, n + 1);
    w.fighters[0].charge = 100;
    const every = 3 + Math.floor(r() * 5);
    // Half of the tries repeat a short loop of buttons, which is how infinites are found.
    const loop: Button[] | null = n % 2 ? Array.from({ length: 2 + Math.floor(r() * 6) }, () => buttons[Math.floor(r() * (buttons.length - 1))]) : null;
    let key: Button = 'light';
    let k = 0;
    const did: string[] = [];
    let from = 0;
    let lastHit = 0;
    let used = false;
    let sum = 0;
    for (let i = 0; i < 420; i++) {
      if (w.stop === 0 && i % every === 0) key = loop ? loop[k++ % loop.length] : buttons[Math.floor(r() * buttons.length)];
      if (key === 'super' && !withSuper) key = 'light';
      const pad = i % every < every - 1 ? hold(key, ahead(w, 0)) : hold(ahead(w, 0));
      step(w, [pad, NONE]);
      for (const e of w.events) {
        if (e.type === 'swing' && e.side === 0) did.push(e.move);
        if (e.type === 'super') used = true;
        if (e.type !== 'hit' || e.side !== 0) continue;
        if (e.combo <= 1) { sum = 0; from = i; used = w.fighters[0].move === 'super'; did.splice(0, did.length - 1); }
        sum += e.damage;
        lastHit = i;
        if (used) superBest = Math.max(superBest, sum);
        else if (sum > best.damage) best = { damage: sum, hits: e.combo, line: did.join(' ') };
        if (!used) longest = Math.max(longest, lastHit - from);
      }
      w.fighters[1].hp = 1000;
      if (i > lastHit + 60 && i > 120) break;
    }
  }
  check(`${id}: the best combo found stays under 45 %`, best.damage <= 450 && best.damage >= 220, `${Math.round(best.damage)} in ${best.hits} hits: ${best.line}`);
  check(`${id}: with a super it doesn't end a round alone`, superBest <= 640, `${Math.round(superBest)}`);
  check(`${id}: no combo goes on for ever`, longest < 300, `longest ${longest} steps`);
}

// ------------------------------------------------------------------ whole matches

type Player = (w: World) => Pad;
type Maker = (side: Side, seed: number) => Player;
const cpu: Maker = (side, seed) => { const b = newBrain(side, 'normal', seed); return (w) => think(b, w); };

/** Everyone against everyone, both hands the same. */
function league(name: string, make: Maker, games: number, lo: number, hi: number) {
  const wins = Object.fromEntries(FIGHTER_IDS.map((id) => [id, 0])) as Record<FighterId, number>;
  const rounds: number[] = [];
  const table: string[] = [];
  let timeups = 0;
  for (const a of FIGHTER_IDS) for (const b of FIGHTER_IDS.slice(FIGHTER_IDS.indexOf(a) + 1)) {
    let won = 0;
    for (let g = 0; g < games; g++) {
      // They swap corners every game, so neither side of the screen counts.
      const ids: [FighterId, FighterId] = g % 2 ? [b, a] : [a, b];
      const w = newMatch({ fighters: ids, seed: 1000 + g * 7919 });
      const players = [make(0, g * 31 + 1), make(1, g * 57 + 2)];
      let t = 0;
      let winner: Side | null = null;
      for (let i = 0; i < 60 * 60 * 6 && winner === null; i++) {
        step(w, [players[0](w), players[1](w)]);
        if (w.phase === 'fight') t++;
        for (const e of w.events) {
          if (e.type === 'fight') t = 0;
          if (e.type === 'ko' && !w.sudden) rounds.push(t / 60);
          if (e.type === 'timeup') { timeups++; rounds.push(60); }
          if (e.type === 'matchEnd') winner = e.winner;
        }
      }
      if (winner === null) continue;
      wins[ids[winner]]++;
      if (ids[winner] === a) won++;
    }
    table.push(`${a} ${won}:${games - won} ${b}`);
  }
  if (!rounds.length) return check(`${name}: matches end`, false, 'nobody ever won');
  rounds.sort((x, y) => x - y);
  const mid = rounds[Math.floor(rounds.length / 2)];
  console.log(`       ${table.join(', ')}`);
  check(`${name}: a round takes 20-45 s`, mid >= 20 && mid <= 45, `middle ${mid.toFixed(1)} s, from ${rounds[0].toFixed(1)}, ${timeups} of ${rounds.length} by time`);
  const share = FIGHTER_IDS.map((id) => wins[id] / (games * (FIGHTER_IDS.length - 1)));
  check(`${name}: everyone wins a fair share`, share.every((x) => x >= lo && x <= hi), FIGHTER_IDS.map((id, i) => `${id} ${Math.round(share[i] * 100)} %`).join(', '));
}

console.log('The data');
cast.forEach(statics);
console.log('Scripted');
for (const a of cast) for (const b of FIGHTER_IDS) scripted(a, b);
cast.forEach(superMiss);
for (const a of cast) { const wrong = answer(a); check(`${a}: blocking a light string and hitting back beats mashing`, !wrong.length, wrong.join('; ')); }
if (process.argv.includes('quick')) process.exit(failed ? 1 : 0);
if (!process.argv.includes('matches')) { console.log('Search'); cast.forEach((id) => search(id, 1600)); }
if (!only.length) {
  console.log('Matches');
  league('CPUs on Normal', cpu, 60, 0.38, 0.62);
  // Simple hands that know nothing about who they play: this measures the numbers and not the CPU.
  // Null needs a player who uses his tricks, so the limits are wider.
  league('beginners', beginner, 40, 0.25, 0.75);
}
console.log(`${failed ? `${failed} failed` : 'all good'}, ${((Date.now() - started) / 1000).toFixed(1)} s`);
process.exit(failed ? 1 : 0);
