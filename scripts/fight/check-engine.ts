// Proves the rules of Fight.exe: same pads, same fight; left and right are equal; every rule of the design does what
// it says; and thousands of steps of random buttons never break anything. Run: npm run test:fight -- engine
import {
  BUTTONS, emptyPad, FIGHTER_IDS, newMatch, ROSTER, RULES, SHOTS, step,
  type Button, type Fighter, type FighterId, type FightEvent, type Pad, type Side, type State, type World,
} from '../../src/lib/games/fight';
import { seeded } from '../../src/lib/games/random';

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failed++;
};
const started = Date.now();
const NONE = emptyPad();
const hold = (...keys: Button[]): Pad => { const p = emptyPad(); keys.forEach((k) => (p[k] = true)); return p; };
const near = (a: number, b: number, by = 1e-6) => Math.abs(a - b) <= by;
const pairs = FIGHTER_IDS.flatMap((a) => FIGHTER_IDS.map((b) => [a, b] as [FighterId, FighterId]));

/** Past the intro, both in the middle, this far apart. */
function ring(a: FighterId = 'adam', b: FighterId = 'adam', apart = 60, noClock = true, seed = 1): World {
  const w = newMatch({ fighters: [a, b], seed, noClock });
  while (w.phase !== 'fight') step(w, [NONE, NONE]);
  place(w, RULES.STAGE_W / 2 - apart / 2, RULES.STAGE_W / 2 + apart / 2);
  return w;
}
const place = (w: World, a: number, b: number) => { w.fighters[0].x = a; w.fighters[1].x = b; };
type Script = (w: World, i: number) => Pad;
const still: Script = () => NONE;
/** Presses at the given steps, three steps long each. */
const at = (plan: Record<number, Button[]>, always: Button[] = []): Script => (_w, i) => {
  const p = hold(...always);
  for (const [t, keys] of Object.entries(plan)) if (i >= +t && i < +t + 3) keys.forEach((k) => (p[k] = true));
  return p;
};
interface Heard { events: Array<FightEvent & { i: number }>; count: (type: FightEvent['type'], side?: Side) => number }
/** Runs `n` steps and keeps every event. Stops early when `until` says so. */
function play(w: World, n: number, a: Script, b: Script = still, until?: (w: World, i: number) => boolean): Heard {
  const events: Heard['events'] = [];
  for (let i = 0; i < n; i++) {
    step(w, [a(w, i), b(w, i)]);
    for (const e of w.events) events.push({ ...e, i });
    if (until?.(w, i)) break;
  }
  return { events, count: (type, side) => events.filter((e) => e.type === type && (side === undefined || ('side' in e && e.side === side))).length };
}
const hits = (h: Heard) => h.events.filter((e): e is Extract<FightEvent, { type: 'hit' }> & { i: number } => e.type === 'hit');

// ------------------------------------------------------------------ people who press anything

/** Random hands: each button is held and let go for random times. `pull` is how much he walks towards the other one. */
function hands(seed: number, side: Side, pull = 0.5): Script {
  const rnd = seeded(seed);
  const left = BUTTONS.map(() => 0);
  const held = BUTTONS.map(() => false);
  // Some seasons he likes some buttons more, so charging and blocking get their turn.
  let taste = BUTTONS.map(() => rnd());
  // And now and then he only holds one thing, which is how Overclock and broken guards come about.
  let only: Button | null = null;
  return (w, i) => {
    if (i % 400 === 0) taste = BUTTONS.map(() => rnd());
    if (i % 200 === 0) only = rnd() < 0.12 ? 'charge' : rnd() < 0.12 ? 'block' : null;
    const p = emptyPad();
    if (only) {
      p[only] = true;
      return p;
    }
    const him = w.fighters[side ? 0 : 1].x;
    const to = him > w.fighters[side].x ? 'right' : 'left';
    BUTTONS.forEach((b, k) => {
      if (--left[k] <= 0) {
        const want = b === to ? 0.35 + pull * 0.4 : b === 'left' || b === 'right' ? 0.25 : b === 'charge' || b === 'block' ? taste[k] * 0.35 : b === 'up' ? 0.12 : 0.15 + taste[k] * 0.3;
        held[k] = rnd() < want;
        left[k] = 1 + Math.floor(rnd() * (b === 'charge' ? 90 : held[k] ? 14 : 22));
      }
      p[b] = held[k];
    });
    return p;
  };
}

const flip = (p: Pad): Pad => ({ ...p, left: p.right, right: p.left });

function sameFight() {
  console.log('Same pads, same fight');
  const run = (seed: number) => {
    const w = newMatch({ fighters: ['adam', 'null'], seed: 3 });
    const a = hands(seed, 0);
    const b = hands(seed + 1, 1);
    let log = '';
    for (let i = 0; i < 6000; i++) {
      step(w, [a(w, i), b(w, i)]);
      if (i % 60 === 0) log += JSON.stringify(w);
    }
    return log + JSON.stringify(w);
  };
  check('a fight can be repeated exactly', run(5) === run(5));
  check('other buttons make another fight', run(5) !== run(6));
  const w = ring('spider', 'watchdog');
  play(w, 900, hands(1, 0), hands(2, 1));
  const copy = JSON.parse(JSON.stringify(w)) as World;
  play(w, 900, hands(7, 0), hands(8, 1));
  play(copy, 900, hands(7, 0), hands(8, 1));
  check('nothing is kept outside the world', JSON.stringify(w) === JSON.stringify(copy));
}

/** Everything about a fighter that has to come out the same when left and right are swapped. */
function mirrored(f: Fighter, m: Fighter): string | null {
  const W = RULES.STAGE_W;
  if (f.x !== W - m.x) return `x ${f.x} / ${W - m.x}`;
  if (!near(f.vx, -m.vx, 0)) return `vx ${f.vx} / ${-m.vx}`;
  if (f.face !== -m.face) return 'face';
  for (const k of ['id', 'state', 't', 'move', 'y', 'vy', 'hp', 'hpGhost', 'charge', 'guard', 'over', 'overHold', 'stun', 'safe', 'shotSafe', 'landed', 'touched', 'wins'] as const) if (f[k] !== m[k]) return `${k} ${f[k]} / ${m[k]}`;
  return null;
}

function fairSides() {
  console.log('Left and right are equal');
  let wrong = '';
  let steps = 0;
  let trades = 0;
  for (const [a, b] of pairs) {
    if (wrong) break;
    const w = newMatch({ fighters: [a, b], seed: 1 });
    const m = newMatch({ fighters: [b, a], seed: 1 });
    // Full meters in half of them, for supers and Overclock.
    if (a <= b) [w, m].forEach((v) => v.fighters.forEach((f) => (f.charge = 100)));
    const p = hands(steps + 11, 0, 0.9);
    const q = hands(steps + 12, 1, 0.9);
    for (let i = 0; i < 5000 && !wrong; i++) {
      const pads: [Pad, Pad] = [p(w, i), q(w, i)];
      step(w, pads);
      step(m, [flip(pads[1]), flip(pads[0])]);
      steps++;
      const seen = mirrored(w.fighters[0], m.fighters[1]) ?? mirrored(w.fighters[1], m.fighters[0]) ?? (w.phase !== m.phase || w.stop !== m.stop || w.shots.length !== m.shots.length ? 'the world' : null);
      if (seen) wrong = `${a} against ${b}, step ${i}: ${seen}`;
      if (hits({ events: w.events.map((e) => ({ ...e, i })), count: () => 0 }).length > 1) trades++;
    }
  }
  check('a mirrored fight stays mirrored to the last bit', !wrong, wrong || `${steps} steps, all 16 pairs, ${trades} trades`);

  const same = at({ 0: ['light'] });
  const w = ring('adam', 'adam', 40);
  const h = play(w, 40, same, same);
  check('two equal blows on the same step both land', hits(h).length === 2 && w.fighters[0].hp === w.fighters[1].hp && w.fighters[0].hp < 1000);
  const w2 = ring('adam', 'adam', 40);
  w2.fighters.forEach((f) => (f.hp = 1));
  play(w2, 260, same, same, () => w2.phase === 'intro');
  check('a double knockout gives the round to both', w2.fighters[0].wins === 1 && w2.fighters[1].wins === 1 && w2.round === 2);
}

// ------------------------------------------------------------------ the rules, one by one

function moving() {
  console.log('Moving');
  const spec = ROSTER.adam;
  let w = ring('adam', 'adam', 150);
  const x = w.fighters[0].x;
  step(w, [hold('right'), NONE]);
  check('he walks on the very step the key goes down', near(w.fighters[0].x - x, spec.walk, 0.01) && w.fighters[0].state === 'walk');
  step(w, [hold('left'), NONE]);
  check('backwards is slower, and he keeps facing the other one', w.fighters[0].state === 'back' && w.fighters[0].face === 1 && spec.back < spec.walk);

  w = ring('adam', 'adam', 150);
  let top = 0;
  let h = play(w, 90, at({ 0: ['up'] }), still, () => { top = Math.max(top, w.fighters[0].y); return false; });
  const jump = h.events.find((e) => e.type === 'jump')!;
  const land = h.events.find((e) => e.type === 'land')!;
  check('a jump leaves the floor quickly and comes back', jump.i <= 4 && top > 50 && top < 90 && land.i > 30 && land.i < 60, `off at ${jump.i}, ${top.toFixed(0)} px, down at ${land.i}`);

  const dashes = (name: string, script: Script, type: 'dash' | 'backdash') => {
    w = ring('adam', 'adam', 150);
    h = play(w, 60, script);
    check(name, h.count(type, 0) === 1 && h.count('dash', 0) + h.count('backdash', 0) === 1);
  };
  dashes('the dash button goes forward', at({ 0: ['dash'] }), 'dash');
  dashes('with back held it goes back', at({ 0: ['dash'] }, ['left']), 'backdash');
  dashes('two quick taps forward dash', at({ 0: ['right'], 6: ['right'] }), 'dash');
  dashes('two slower taps still do', at({ 0: ['right'], 13: ['right'] }), 'dash');
  dashes('two quick taps back dash back', at({ 0: ['left'], 7: ['left'] }), 'backdash');
  w = ring('adam', 'adam', 150);
  check('two slow taps are just steps', play(w, 80, at({ 0: ['right'], 30: ['right'] })).count('dash') === 0);
  w = ring('adam', 'adam', 150);
  h = play(w, 60, at({ 0: ['up'], 14: ['dash'], 26: ['dash'] }));
  check('one dash in the air per jump', h.count('airdash', 0) === 1);

  const inDash = (button: Button, want: (w: World, h: Heard) => boolean) => {
    const v = ring('adam', 'adam', 150);
    let ok = false;
    const seen = play(v, 16, at({ 0: ['dash'], 5: [button] }), still, () => (ok ||= want(v, { events: [], count: () => 0 })));
    return ok || want(v, seen);
  };
  check('a dash turns into a lunge, a jump or a block', inDash('light', (v) => v.fighters[0].move === 'lunge') && inDash('up', (v) => v.fighters[0].state === 'crouch') && inDash('block', (v) => v.fighters[0].state === 'block'));

  w = ring('adam', 'watchdog', 100);
  play(w, 300, () => hold('right'), () => hold('left'));
  const apart = Math.abs(w.fighters[0].x - w.fighters[1].x);
  check('nobody walks through anybody', near(apart, ROSTER.adam.body + ROSTER.watchdog.body, 4), `${apart.toFixed(1)} px`);
  play(w, 500, () => hold('left'), () => hold('right'));
  check('they are never further apart than the screen', Math.abs(w.fighters[0].x - w.fighters[1].x) <= RULES.MAX_GAP && Math.abs(w.fighters[0].x - w.fighters[1].x) > RULES.MAX_GAP - 2);
  play(w, 900, () => hold('left'), () => hold('left'));
  check('the wall holds', near(w.fighters[0].x, RULES.WALL, 0.01));

  w = ring('adam', 'adam', 40);
  const over = play(w, 70, at({ 0: ['up'] }, ['right']));
  // From a comfortable distance, however wide the other one is. Watchdog is too heavy: he only hops.
  const stuck = FIGHTER_IDS.filter((a) => a !== 'watchdog').flatMap((a) => FIGHTER_IDS.filter((b) => {
    let room = 0;
    for (let gap = ROSTER[a].body + ROSTER[b].body; gap < 90; gap += 2) {
      const v = ring(a, b, gap);
      play(v, 80, at({ 0: ['up'] }, ['right']));
      if (v.fighters[0].x > v.fighters[1].x) room += 2;
    }
    return room < 14;
  }).map((b) => `${a} over ${b}`));
  check('everyone but Watchdog can jump over everyone', !stuck.length, stuck.join(', '));
  check('jumping over someone turns both round', over.count('jump') === 1 && w.fighters[0].x > w.fighters[1].x && w.fighters[0].face === -1 && w.fighters[1].face === 1);
}

function hitting() {
  console.log('Hitting');
  let w = ring('adam', 'adam', 34);
  const first = ROSTER.adam.moves.light1.hits[0].from;
  let h = play(w, 60, at({ 0: ['light'] }));
  check('light is out as fast as its data says', hits(h)[0]?.i === first, `step ${hits(h)[0]?.i}`);
  const hit = hits(h)[0];
  check('the blow is where the two meet', hit.x > w.fighters[0].x && hit.x < w.fighters[1].x + 20 && hit.y > 20 && hit.y < 90);

  for (const id of FIGHTER_IDS) {
    let bad = '';
    for (let every = 4; every <= 14; every++) {
      const v = ring(id, 'adam', 40);
      const seen = play(v, 110, (_w, i) => (i % every < every / 2 ? hold('light') : NONE));
      const moves = seen.events.filter((e) => e.type === 'swing' && e.side === 0).slice(0, 3).map((e) => (e.type === 'swing' ? e.move : ''));
      if (moves.join() !== 'light1,light2,light3' || Math.max(...hits(seen).map((e) => e.combo)) < 3) bad += ` every ${every}: ${moves.join()}`;
    }
    check(`${id}: hammering one button is a three-hit combo`, !bad, bad);
  }

  // The remembered press: during the last steps of a move, and all through a hitstop.
  w = ring('adam', 'adam', 200);
  const total = ROSTER.adam.moves.heavy.total;
  h = play(w, total + 6, at({ 0: ['heavy'], [total - 8]: ['light'] }));
  check('a press 8 steps early still counts', h.events.some((e) => e.type === 'swing' && e.move === 'light1'));
  w = ring('adam', 'adam', 200);
  h = play(w, total + 6, at({ 0: ['heavy'], [total - 16]: ['light'] }));
  check('a press 16 steps early is forgotten', !h.events.some((e) => e.type === 'swing' && e.move === 'light1'));
  w = ring('adam', 'adam', 34);
  play(w, 40, at({ 0: ['light'] }), still, () => w.stop > 0);
  const t = w.fighters[0].t;
  w.stop = 30;
  play(w, 30, at({ 1: ['heavy'] }));
  check('hitstop stops both', w.fighters[0].t === t);
  h = play(w, 12, still);
  check('a press in the middle of a long hitstop is kept', h.events.some((e) => e.type === 'swing' && e.move === 'launch'));

  // Launch, jump after him, hit, spike, bounce.
  w = ring('adam', 'adam', 34);
  h = airCombo(w);
  const kinds = hits(h).map((e) => e.kind).join(' ');
  check('light, launcher, jump, air lights, spike', /light launch light light spike/.test(kinds) && h.count('bounce', 1) >= 2, kinds);
  const combo = h.events.find((e) => e.type === 'combo');
  const sum = hits(h).reduce((a, e) => a + e.damage, 0);
  check('the combo is counted when he is down', combo?.type === 'combo' && combo.side === 0 && combo.hits === hits(h).length && combo.damage === sum, `${hits(h).length} hits, ${sum}`);
  const scaled = hits(h).map((e, i) => e.damage / (i === 0 ? ROSTER.adam.moves.light1.hits[0].damage : e.kind === 'launch' ? ROSTER.adam.moves.launch.hits[0].damage : 0));
  check('each further hit does 10 % less', near(scaled[0], 1, 0.02) && near(scaled[1], 0.9, 0.02));

  w = ring('adam', 'adam', 34);
  w.fighters[1].hp = 1000;
  play(w, 10, at({ 0: ['light'] }));
  const ghost = w.fighters[1].hpGhost;
  play(w, 120, still);
  check('the pale part of the bar follows after the combo', ghost === 1000 && w.fighters[1].hpGhost === w.fighters[1].hp);
}

/** The standard air combo, played by eye. */
function airCombo(w: World): Heard {
  const want: Array<'light' | 'heavy' | 'up'> = ['light', 'heavy', 'up', 'light', 'light', 'heavy'];
  let k = 0;
  let sent = -1;
  return play(w, 200, (v, i) => {
    const me = v.fighters[0];
    const him = v.fighters[1];
    const p = hold(him.x > me.x ? 'right' : 'left');
    const started_ = v.events.some((e) => (e.type === 'swing' || e.type === 'jump') && e.side === 0);
    if (started_) sent = -1;
    if (k === 0) p.right = p.left = false;
    if (sent >= 0) { if (i - sent < 3) p[want[k - 1]] = true; return p; }
    const ready = k === 0 || (want[k - 1] === 'up' ? me.state === 'air' && Math.abs(him.y - me.y) < 34 : me.state === 'attack' && me.touched === 'hit' && v.stop === 0);
    if (k < want.length && ready) { p[want[k++]] = true; sent = i; }
    return p;
  });
}

function blocking() {
  console.log('Blocking');
  const guard: Script = () => hold('block');
  let w = ring('adam', 'adam', 34);
  let h = play(w, 60, at({ 20: ['heavy'] }), guard);
  const spec = ROSTER.adam.moves.heavy.hits[0];
  let f = w.fighters[1];
  check('a block: 12 % chip, some guard, no combo', hits(h).length === 0 && h.count('block', 1) === 1 && f.hp === 1000 - Math.round(spec.damage * 0.12) && f.guard < 100 && f.guard > 60, `${1000 - f.hp} health`);
  w = ring('adam', 'adam', 34);
  w.fighters[1].hp = 3;
  h = play(w, 60, at({ 20: ['heavy'] }), guard);
  check('chip never knocks out', w.fighters[1].hp === 1 && w.phase === 'fight');

  w = ring('adam', 'adam', 34);
  w.fighters[1].guard = 5;
  h = play(w, 60, at({ 20: ['heavy'] }), guard);
  check('at 0 the guard breaks', h.count('guardbreak', 1) === 1 && w.fighters[1].state === 'broken');
  let steps = 0;
  play(w, 200, still, still, () => { steps++; return w.fighters[1].state !== 'broken'; });
  check('he staggers, gets over it and has a guard again', w.fighters[1].guard >= 50 && steps < 75);

  const perfect = (early: number) => {
    const v = ring('adam', 'adam', 34);
    v.fighters[1].charge = 0;
    const seen = play(v, 90, at({ 20: ['heavy'] }), (_w, i) => (i >= 20 + spec.from - early && i < 60 ? hold('block') : NONE), (_w, i) => i > 20 + spec.from + 12);
    return { v, seen };
  };
  const five = perfect(5);
  check('block pressed 5 steps before: perfect', five.seen.count('perfect', 1) === 1 && five.v.fighters[1].hp === 1000 && five.v.fighters[1].charge === 12);
  check('the attacker stands open', five.v.fighters[0].state === 'hurt' && five.v.fighters[0].stun > 15);
  check('9 steps before: a normal block', perfect(9).seen.count('block', 1) === 1);
  // Hammering the block button.
  let lucky = 0;
  for (let shift = 0; shift < 12; shift++) {
    const v = ring('adam', 'adam', 34);
    lucky += play(v, 60, at({ 20: ['heavy'] }), (_w, i) => ((i + shift) % 6 < 3 ? hold('block') : NONE)).count('perfect');
  }
  check('hammering block is never a perfect one', lucky === 0);

  w = ring('adam', 'adam', 120);
  h = play(w, 120, at({ 0: ['up'], 20: ['heavy'] }, ['block']));
  check('no blocking in the air', w.time > 0 && !h.events.some((e) => e.type === 'block'));
  // A shot that comes from behind is blocked too.
  w = ring('adam', 'adam', 90);
  w.fighters[0].charge = 100;
  play(w, 200, at({ 0: ['shot'] }), guard, () => w.shots.length > 0);
  w.fighters[0].x = w.fighters[1].x + 60;
  h = play(w, 60, still, guard);
  check('a shot from behind counts as blocked', h.count('block', 1) === 1);

  // The corner: he can't go back, so the attacker does.
  w = ring('adam', 'adam', 34);
  place(w, RULES.STAGE_W - RULES.WALL - 34, RULES.STAGE_W - RULES.WALL);
  const from = w.fighters[0].x;
  play(w, 70, at({ 0: ['heavy'] }));
  check('hitting someone in a corner pushes the attacker away', w.fighters[0].x < from - 5, `${(from - w.fighters[0].x).toFixed(0)} px`);
}

function energy() {
  console.log('Charge, shots, supers, Overclock');
  let w = ring('adam', 'adam', 200);
  w.fighters[0].charge = 0;
  let h = play(w, 60, () => hold('charge'));
  check('holding charge fills the meter', w.fighters[0].charge > 30 && h.count('charge', 0) === 1, w.fighters[0].charge.toFixed(0));
  w = ring('adam', 'adam', 200);
  w.fighters[0].charge = 10;
  h = play(w, 60, at({ 0: ['shot'], 20: ['super'] }));
  check('no charge, no shot: he is told', h.count('empty', 0) === 2 && h.count('shoot') === 0 && w.fighters[0].charge === 10);
  w = ring('adam', 'adam', 200);
  w.fighters[0].charge = 60;
  h = play(w, 90, at({ 0: ['shot'] }));
  check('a shot costs 20 and lands', h.count('shoot', 0) === 1 && hits(h).length === 1 && w.fighters[0].charge < 60 - 20 + 8);
  w = ring('adam', 'adam', 200);
  h = play(w, 90, at({ 0: ['shot'] }), at({ 0: ['shot'] }));
  check('two shots that meet cancel each other', h.count('clash') === 1 && hits(h).length === 0);

  // A dash through a shot.
  w = ring('adam', 'null', 150);
  play(w, 100, at({ 0: ['shot'] }), still, () => w.shots.some((s) => w.fighters[1].x - s.x < 60));
  h = play(w, 30, still, at({ 0: ['dash'] }));
  check('a dash goes through a shot', hits(h).length === 0 && w.fighters[1].hp === ROSTER.null.health);
  w = ring('spider', 'adam', 120);
  h = play(w, 90, at({ 0: ['shot'] }));
  check('a sticky packet slows him', w.fighters[1].slow.left > 0 || hits(h).length === 1);

  let before = failed;
  for (const id of FIGHTER_IDS) for (const apart of [36, 110, 170]) {
    w = ring(id, 'adam', apart);
    w.fighters[0].charge = 100;
    h = play(w, 300, at({ 0: ['super'] }), still, () => false);
    const flash = h.events.find((e) => e.type === 'super');
    const damage = hits(h).reduce((a, e) => a + e.damage, 0);
    if (!flash || damage < 180 || w.fighters[0].state !== 'idle' || w.fighters[0].charge > 5) check(`${id}: super from ${apart} px`, false, `${damage}, then ${w.fighters[0].state}, charge ${w.fighters[0].charge}`);
  }
  check('every super works from near and far, and spends the meter', failed === before);
  w = ring('adam', 'adam', 100);
  w.fighters[0].charge = 100;
  play(w, 5, at({ 0: ['super'] }), still, () => !!w.flash);
  const frozen = JSON.stringify(w.fighters[1].x) + w.fighters[1].t;
  let long = 0;
  play(w, 100, still, () => hold('left'), () => { long++; return !w.flash; });
  check('the picture freezes for 42 steps', long === RULES.SUPER_FREEZE && JSON.stringify(w.fighters[1].x) + w.fighters[1].t === frozen, `${long}`);

  // Someone who sits on charge until the meter is full, and then asks for a super.
  before = failed;
  for (const wait of [0, 10, 30]) {
    w = ring('adam', 'adam', 150);
    w.fighters[0].charge = 95;
    let full = -1;
    h = play(w, 160, (v, i) => {
      if (full < 0 && v.fighters[0].charge >= 100) full = i;
      return full >= 0 && i >= full + wait && i < full + wait + 4 ? hold('charge', 'super') : hold('charge');
    });
    if (h.count('super', 0) !== 1) check('a super comes out of a held charge', false, `${wait} steps after full: ${h.count('super', 0)} supers, ${h.count('overclock', 0)} overclocks`);
  }
  check('a super comes out while charge is still held', failed === before);

  w = ring('adam', 'adam', 60);
  w.fighters[0].charge = 100;
  h = play(w, 60, () => hold('charge'), still, () => !!w.flash);
  const start = h.events.find((e) => e.type === 'overclock');
  check('36 more steps on a full meter start Overclock', !!start && start.i >= 36 && start.i <= 46, `step ${start?.i}`);
  h = play(w, 60, still, still, () => !w.flash);
  check('the burst throws the other one back', w.fighters[1].state === 'launched' && w.fighters[1].vx > 3 && w.fighters[1].hp === 1000);
  check('and he is on', w.fighters[0].over === RULES.OVERCLOCK_TIME && w.fighters[0].overUsed);
  play(w, 80, still);
  const x = w.fighters[0].x;
  step(w, [hold('left'), NONE]);
  check('faster', near(x - w.fighters[0].x, ROSTER.adam.back * 1.18, 0.02));
  w.fighters[0].hp = 500;
  place(w, 260, 294);
  h = play(w, 30, at({ 0: ['light'] }));
  check('stronger, and a hit heals a little', hits(h)[0]?.damage === Math.round(ROSTER.adam.moves.light1.hits[0].damage * 1.2) && w.fighters[0].hp > 500 && w.fighters[0].hp < 520);
  h = play(w, 1400, () => hold('charge'));
  check('it runs out, and there is only one a round', h.count('cooldown', 0) === 1 && h.count('overclock', 0) === 0 && w.fighters[0].over === 0);
}

function rounds() {
  console.log('Rounds');
  let w = newMatch({ fighters: ['adam', 'spider'], seed: 1 });
  let h = play(w, 130, still);
  check('Round 1, then Fight', h.events[0]?.type === 'round' && h.events[0].i === 0 && h.events[1]?.type === 'fight' && h.events[1].i === RULES.INTRO - 1);
  const knock = () => {
    place(w, 260, 294);
    w.fighters[1].hp = 1;
    return play(w, 400, at({ 0: ['light'] }), still, () => w.phase === 'intro' || w.phase === 'over');
  };
  w = ring('adam', 'spider');
  const seen: State[] = [];
  place(w, 260, 294);
  w.fighters[1].hp = 1;
  h = play(w, 400, at({ 0: ['light'] }), still, () => { seen.push(w.fighters[0].state); return w.phase === 'intro' || w.phase === 'over'; });
  const ko = h.events.find((e) => e.type === 'ko')!;
  const end = h.events.find((e) => e.type === 'roundEnd');
  check('a knockout: freeze, slow motion, the winner enjoys it', ko?.type === 'ko' && ko.side === 1 && end?.type === 'roundEnd' && end.winner === 0 && seen.includes('win') && w.fighters[0].wins === 1);
  check('the next round starts with everything new', w.round === 2 && w.fighters[1].hp === ROSTER.spider.health && w.shots.length === 0);
  play(w, 130, still);
  h = knock();
  const over = h.events.find((e) => e.type === 'matchEnd');
  check('two rounds win the match', over?.type === 'matchEnd' && over.winner === 0 && w.phase === 'over' && w.winner === 0);
  const t = w.t;
  play(w, 100, hands(1, 0), hands(2, 1));
  check('and then nothing more happens', w.phase === 'over' && w.t === t + 100 && w.fighters[0].state === 'win' && w.fighters[1].state === 'down');

  const timed = (hp: [number, number]) => {
    const v = ring('adam', 'adam', 150, false);
    v.clock = 30;
    v.fighters.forEach((f, i) => (f.hp = hp[i]));
    const last: State[] = [];
    const got = play(v, 400, at({ 20: ['up'] }), still, () => { if (v.phase === 'timeup') { last[0] = v.fighters[0].state; last[1] = v.fighters[1].state; } return v.phase === 'intro'; });
    return { v, got, last };
  };
  let r = timed([600, 500]);
  check('time up: more health wins, the other one hangs his head', r.got.count('timeup') === 1 && r.v.fighters[0].wins === 1 && r.v.fighters[1].wins === 0 && r.last.join() === 'win,lose', r.last.join());
  r = timed([500, 500]);
  check('the same health: both get the round', r.v.fighters[0].wins === 1 && r.v.fighters[1].wins === 1);

  // Two draws: sudden death.
  w = ring('adam', 'adam', 150, false);
  w.fighters.forEach((f) => (f.wins = 1));
  w.clock = 5;
  h = play(w, 400, still, still, () => w.phase === 'fight' && w.sudden);
  check('a match that would be won by both goes to sudden death', w.sudden && w.fighters.every((f) => f.hp === 1) && h.events.some((e) => e.type === 'round' && e.sudden));
  h = play(w, 9000, still, still, () => w.phase === 'over');
  check('even that ends when nobody moves', h.count('matchEnd') === 1);
}

// ------------------------------------------------------------------ random buttons

/** Longest anyone may stay in a state while the fight runs. The rest last as long as a key is held. */
const LIMIT: Partial<Record<State, number>> = {
  crouch: 4, air: 90, land: 12, dash: 22, backdash: 22, attack: 190, blockstun: 40, hurt: 130, launched: 160, down: 40, rise: 20, broken: 75, overclock: 60,
};

function broken(w: World): string | null {
  for (const f of w.fighters) {
    const spec = ROSTER[f.id];
    for (const k of ['x', 'y', 'vx', 'vy', 'hp', 'hpGhost', 'charge', 'guard', 'stun', 'safe', 't'] as const) if (!Number.isFinite(f[k])) return `${k} is ${f[k]}`;
    if (f.x < RULES.WALL || f.x > RULES.STAGE_W - RULES.WALL) return `x ${f.x}`;
    if (f.y < 0 || f.y > 150) return `y ${f.y}`;
    if (f.hp < 0 || f.hp > spec.health || f.hpGhost < f.hp - spec.health) return `hp ${f.hp}`;
    if (f.charge < 0 || f.charge > RULES.CHARGE_MAX) return `charge ${f.charge}`;
    if (f.guard < 0 || f.guard > RULES.GUARD_MAX) return `guard ${f.guard}`;
    if ((f.state === 'attack') !== (f.move !== null)) return `${f.state} with move ${f.move}`;
    if (f.y > 0 && !['air', 'launched', 'attack', 'dash', 'backdash'].includes(f.state)) return `${f.state} in the air`;
    if (w.phase === 'fight' && f.t > (LIMIT[f.state] ?? Infinity)) return `${f.state} ${f.move ?? ''} for ${f.t} steps`;
    if (w.phase === 'fight' && f.hp <= 0) return 'fights on with no health';
  }
  if (Math.abs(w.fighters[0].x - w.fighters[1].x) > RULES.MAX_GAP + 1e-6) return 'too far apart';
  if (w.shots.length > 12) return `${w.shots.length} shots`;
  for (const s of w.shots) if (!Number.isFinite(s.x) || !Number.isFinite(s.y) || s.t > SHOTS[s.kind].life + 1) return `shot ${s.kind}`;
  if (w.stop > 20 || w.stop < 0) return `stop ${w.stop}`;
  return null;
}

function fuzz() {
  console.log('Random buttons');
  let wrong = '';
  let steps = 0;
  let matches = 0;
  let longRound = 0;
  let worst = 0;
  let most = 0;
  const seen = new Set<string>();
  for (const [a, b] of pairs) for (let round = 0; round < 5 && !wrong; round++) {
    const seed = FIGHTER_IDS.indexOf(a) * 100 + FIGHTER_IDS.indexOf(b) * 10 + round + 1;
    const w = newMatch({ fighters: [a, b], seed });
    const p = hands(seed * 3, 0, round / 4);
    const q = hands(seed * 5 + 1, 1, round / 4);
    let since = 0;
    let superIn = [false, false];
    for (let i = 0; i < 40000 && w.phase !== 'over' && !wrong; i++) {
      step(w, [p(w, i), q(w, i)]);
      steps++;
      since++;
      const bad = broken(w);
      if (bad) wrong = `${a} against ${b}, seed ${seed}, step ${i}: ${bad}`;
      for (const e of w.events) {
        seen.add(e.type);
        for (const v of Object.values(e)) if (typeof v === 'number' && !Number.isFinite(v)) wrong = `${e.type} with ${v}`;
        // Every other match starts its rounds with full meters, or nobody would ever save up for a super.
        if (e.type === 'round' && round % 2) w.fighters.forEach((f) => (f.charge = 100));
        if (e.type === 'round') { longRound = Math.max(longRound, since); since = 0; }
        if (e.type === 'hit') {
          if (e.combo === 1) superIn[e.side] = false;
          if (e.kind === 'super') superIn[e.side] = true;
        }
        if (e.type === 'combo') {
          most = Math.max(most, e.hits);
          if (!superIn[e.side]) worst = Math.max(worst, e.damage / ROSTER[w.fighters[e.side ? 0 : 1].id].health);
        }
      }
    }
    if (w.phase === 'over') matches++;
    else if (!wrong) wrong = `${a} against ${b}, seed ${seed}: the match never ends`;
  }
  check('nothing ever breaks', !wrong, wrong || `${steps} steps, ${matches} matches, all 16 pairs`);
  check('every match ends', matches === pairs.length * 5, `longest round ${(longRound / 60).toFixed(0)} s with its breaks`);
  check('no combo without a super takes more than 46 %', worst <= 0.46, `${Math.round(worst * 100)} %, longest ${most} hits`);
  const all: FightEvent['type'][] = ['round', 'fight', 'jump', 'land', 'airdash', 'dash', 'backdash', 'swing', 'hit', 'block', 'perfect', 'guardbreak', 'bounce', 'shoot', 'clash', 'fizzle', 'warp', 'charge', 'full', 'empty', 'overclock', 'cooldown', 'super', 'combo', 'ko', 'roundEnd', 'matchEnd'];
  const never = all.filter((e) => !seen.has(e));
  check('every event was heard', never.length === 0, never.join(' '));
}

/** Someone with an endless meter tries everything, in the middle and in the corner, on someone who only wants to block. */
function loops() {
  console.log('Endless combos');
  const buttons: Button[] = ['light', 'light', 'heavy', 'heavy', 'shot', 'dash', 'up', 'super'];
  for (const id of FIGHTER_IDS) {
    let hitsMost = 0;
    let longest = 0;
    let locked = 0;
    let line = '';
    for (let n = 0; n < 500; n++) {
      const rnd = seeded(n * 97 + id.length);
      const w = ring(id, FIGHTER_IDS[n % 4], 34);
      if (n % 2) place(w, RULES.STAGE_W - RULES.WALL - 36, RULES.STAGE_W - RULES.WALL);
      const loop = Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => buttons[Math.floor(rnd() * (n % 5 ? 7 : 8))]);
      const every = 3 + Math.floor(rnd() * 8);
      let from = 0;
      let last = 0;
      for (let i = 0; i < 700; i++) {
        const me = w.fighters[0];
        const him = w.fighters[1];
        me.charge = 100;
        me.hp = ROSTER[me.id].health;
        him.hp = ROSTER[him.id].health;
        const p = i % every < every - 1 ? hold(loop[Math.floor(i / every) % loop.length]) : emptyPad();
        p[him.x > me.x ? 'right' : 'left'] = true;
        // He starts with his hands down, then holds block for good.
        step(w, [p, i > 20 ? hold('block') : NONE]);
        for (const e of w.events) if (e.type === 'hit' && e.side === 0) {
          if (e.combo === 1) from = i;
          hitsMost = Math.max(hitsMost, e.combo);
          if (i - from > longest) { longest = i - from; line = loop.join(' '); }
        }
        // Steps in a row in which he could do nothing at all, guard breaks included.
        last = ['hurt', 'launched', 'down', 'rise', 'broken'].includes(him.state) ? last + 1 : 0;
        locked = Math.max(locked, last);
      }
    }
    check(`${id}: every combo has an end`, hitsMost <= 30 && longest < 420 && locked < 700, `most ${hitsMost} hits, ${longest} steps (${line}), helpless for ${locked}`);
  }
}

/** Blocking what he saw a while ago and hitting back has to beat hammering one button, and only blocking has to fail. */
function defence() {
  console.log('Is blocking worth it');
  const hammer: Script = (w, i) => {
    const p = i % 9 < 4 ? hold('light') : emptyPad();
    p[w.fighters[1].x > w.fighters[0].x ? 'right' : 'left'] = true;
    return p;
  };
  const answer = (delay: number): Script => {
    const past: Array<{ close: boolean }> = [];
    return (w, i) => {
      const me = w.fighters[1];
      const him = w.fighters[0];
      past.push({ close: Math.abs(him.x - me.x) < 70 });
      const saw = past.length > delay ? past.shift()! : past[0];
      // Out of a block he hits back at once: he feels that, he doesn't have to see it.
      const mine = me.state === 'blockstun' ? me.stun < 6 && him.move === 'light3' : me.state === 'attack' && me.move !== 'light3';
      if (mine) return i % 6 < 3 ? hold('light') : NONE;
      // Next to someone who hammers, the hands stay up until he has blocked the string.
      return saw.close ? hold('block') : hold(him.x > me.x ? 'right' : 'left');
    };
  };
  for (const id of FIGHTER_IDS) {
    const score = [0, 0];
    for (let n = 0; n < 12; n++) {
      const w = newMatch({ fighters: [FIGHTER_IDS[n % 4], id], seed: n });
      place(w, 200, 330 + n);
      play(w, 20000, hammer, answer(10 + (n % 4)), () => w.phase === 'over');
      if (w.winner !== null) score[w.winner]++;
    }
    check(`${id}: blocking and answering beats hammering`, score[1] >= 9, `${score[1]} of 12`);
  }
  const w = ring('adam', 'adam', 40);
  const h = play(w, 1500, hammer, () => hold('block'), () => w.fighters[1].state === 'broken');
  const last = h.events[h.events.length - 1];
  check('someone who only blocks is broken in the end', w.fighters[1].state === 'broken', `after ${(last.i / 60).toFixed(1)} s`);
}

function speed() {
  console.log('Speed');
  const w = newMatch({ fighters: ['spider', 'null'], seed: 1, noClock: true });
  const a = hands(1, 0, 1);
  const b = hands(2, 1, 1);
  const pads = Array.from({ length: 4000 }, (_, i) => [a(w, i), b(w, i)] as [Pad, Pad]);
  const t0 = performance.now();
  let slowest = 0;
  for (let i = 0; i < 40000; i++) {
    const t = performance.now();
    if (i % 2000 === 0) w.fighters.forEach((f) => (f.hp = 900));
    step(w, pads[i % 4000]);
    slowest = Math.max(slowest, performance.now() - t);
  }
  const each = (performance.now() - t0) / 40000;
  check('a step costs far less than 0.1 ms', each < 0.03, `${(each * 1000).toFixed(1)} µs, slowest ${slowest.toFixed(2)} ms`);
}

sameFight();
fairSides();
moving();
hitting();
blocking();
energy();
rounds();
fuzz();
loops();
defence();
speed();
console.log(`${failed ? `${failed} failed` : 'all good'}, ${((Date.now() - started) / 1000).toFixed(1)} s`);
process.exit(failed ? 1 : 0);
