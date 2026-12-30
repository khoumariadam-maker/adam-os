// Off the floor: flying, being blown away, walls that break, bounces, and the two ways of vanishing.
import { RULES, type Fighter, type World } from '../../../src/lib/games/fight';
import { ONE, TWO } from './dummy';
import { at, check, hits, hold, keys, near, NONE, place, play, ring, still, swings, title, type Script } from './kit';

/** Up on his wings, without the way there. */
const lift = (f: Fighter, y = 60) => { f.y = y; f.state = 'fly'; f.t = 0; f.own.aloft = true; };
const aloft = (apart = 150, y = 60) => {
  const w = ring(ONE, TWO, apart);
  w.fighters.forEach((f) => (f.charge = 100));
  lift(w.fighters[0], y);
  return w;
};

export function flight() {
  title('Flying');
  let w = ring(ONE, TWO, 150);
  let h = play(w, 60, at({ 0: ['up'], 14: ['up'] }));
  const [me] = w.fighters;
  check('up again in the air is flying', h.count('fly', 0) === 1 && me.state === 'fly' && me.y > 30);
  const y = me.y;
  play(w, 30, still);
  check('he stays where he is', near(me.y, y, 1) && me.state === 'fly');
  h = play(w, 200, still);
  check('until the wings are empty; then he falls, and they are full again', me.state === 'idle' && me.wings === RULES.FLY_TIME && near(h.find('land', 0)!.i, 100, 30), `down after ${h.find('land', 0)?.i}`);

  const ways: Array<[string, Parameters<typeof hold>, number, number]> = [
    ['right', ['right'], 1, 0], ['left', ['left'], -1, 0], ['up', ['up'], 0, 1], ['down', ['charge'], 0, -1],
    ['up right', ['up', 'right'], 1, 1], ['up left', ['up', 'left'], -1, 1], ['down right', ['charge', 'right'], 1, -1], ['down left', ['charge', 'left'], -1, -1],
  ];
  const paths = ways.map(([name, buttons, dx, dy]) => {
    const v = aloft();
    const [f] = v.fighters;
    const from = [f.x, f.y];
    play(v, 14, () => hold(...buttons));
    const [gx, gy] = [f.x - from[0], f.y - from[1]];
    return { name, ok: Math.sign(Math.round(gx)) === dx && Math.sign(Math.round(gy)) === dy && f.state === 'fly', far: Math.sqrt(gx * gx + gy * gy) };
  });
  const slow = Math.min(...paths.map((p) => p.far));
  check('eight directions, all as fast', paths.every((p) => p.ok) && Math.max(...paths.map((p) => p.far)) - slow < 3, paths.filter((p) => !p.ok).map((p) => p.name).join(', '));
  w = aloft();
  lift(w.fighters[1]);
  let top = 0;
  play(w, 120, () => hold('up'), () => hold('up'), () => { top = Math.max(top, w.fighters[0].y); });
  check('not above the ceiling', top === RULES.CEILING);
  w = aloft(30, 90);
  play(w, 60, () => hold('right'));
  check('he flies over the other one and turns round to him', w.fighters[0].x > w.fighters[1].x && w.fighters[0].face === -1);
  w = aloft();
  play(w, 400, () => hold('left', 'up'), () => hold('right'));
  check('the screen holds both up there too', Math.abs(w.fighters[0].x - w.fighters[1].x) <= RULES.MAX_GAP);

  for (const [name, script, move] of [['a shot', keys(['shot', 0, 3]), 'shot'], ['a beam', keys(['shot', 0, 20]), 'beam'], ['an attack', keys(['heavy', 0, 3]), 'airHeavy'], ['a special', keys(['charge', 0, 2], ['shot', 0, 3]), 'special']] as const) {
    w = aloft();
    let low = 99;
    h = play(w, 110, script, still, () => { low = Math.min(low, w.fighters[0].y); });
    check(`${name} works up there, and he flies on`, swings(h).includes(move) && low > 50 && w.fighters[0].state === 'fly', `${swings(h).join(' ')}, lowest ${low.toFixed(0)}, ${w.fighters[0].state}`);
  }
  w = aloft();
  w.fighters[1].y = 0;
  play(w, 12, keys(['dash', 0, 3]));
  check('a dash goes straight at the other one', w.fighters[0].x > 245 && w.fighters[0].y < 45, `${(w.fighters[0].x - 205).toFixed(0)} on, ${(60 - w.fighters[0].y).toFixed(0)} down`);
  w = aloft(150, 20);
  play(w, 12, keys(['dash', 0, 3], ['up', 0, 12]));
  check('or where the stick points', w.fighters[0].y > 60 && near(w.fighters[0].x, 205, 1));

  w = aloft(34, 0.01);
  lift(w.fighters[0], 20);
  h = play(w, 40, () => hold('block'), at({ 20: ['heavy'] }));
  check('he can block up there and is pushed, not dropped', h.count('block', 0) === 1 && w.fighters[0].y > 12 && (w.fighters[0].state === 'block' || w.fighters[0].state === 'blockstun'), `${w.fighters[0].state} at ${w.fighters[0].y.toFixed(0)}`);
  w = ring(ONE, TWO, 120);
  h = play(w, 60, at({ 0: ['up'] }, ['block']));
  check('nobody blocks in a plain jump', h.count('jump', 0) >= 1 && !h.events.some((e) => e.type === 'swing'));
  w = aloft(40, 40);
  w.fighters[0].guard = 5;
  h = play(w, 60, () => hold('block'), at({ 10: ['heavy'] }));
  check('a guard that breaks up there drops him', h.count('guardbreak', 0) === 1 && h.count('bounce', 0) === 1);
}

/** Nobody is further above the other one than the picture is high. */
export function rise() {
  title('Both in the picture');
  /** The furthest one was above the other, and the most the first one came down in a step. */
  const watch = (w: World, n: number, a: Script, b: Script) => {
    let [most, sink, jerk, last, speed] = [0, 0, 0, w.fighters[0].y, 0];
    const h = play(w, n, a, b, () => {
      const [f, o] = w.fighters;
      const now = last - f.y;
      if (!w.stop) jerk = Math.max(jerk, Math.abs(now - speed));
      [most, sink, last, speed] = [Math.max(most, f.y - o.y), Math.max(sink, now), f.y, now];
    });
    return { h, most, sink, jerk };
  };
  const up: Script = () => hold('up');
  let w = aloft();
  w.fighters[1].y = 0;
  let r = watch(w, 100, up, still);
  check('he stops 100 above someone on the floor', r.most === RULES.MAX_RISE && w.fighters[0].y === RULES.MAX_RISE && w.fighters[0].state === 'fly', `${r.most}`);
  w = aloft(150, 20);
  r = watch(w, 14, keys(['dash', 0, 3], ['up', 0, 14]), still);
  play(w, 6, keys(['dash', 0, 3], ['up', 0, 6]));
  check('no dash gets past that either', w.fighters[0].y <= RULES.MAX_RISE && r.most <= RULES.MAX_RISE);

  // Both at the top, and then the lower one's wings are empty.
  w = aloft(150, RULES.CEILING);
  lift(w.fighters[1], 60);
  w.fighters[1].wings = 1;
  r = watch(w, 90, up, still);
  check('if the lower one falls he comes down after him, softly', w.fighters[1].y === 0 && near(w.fighters[0].y, RULES.MAX_RISE, 0.01) && r.sink <= 4 && r.jerk <= 1 && r.most <= RULES.MAX_RISE + 4, `${r.sink.toFixed(1)} px a step at most, ${(r.most - RULES.MAX_RISE).toFixed(1)} too high at most, ${r.jerk.toFixed(1)} change of speed`);
  // The same, thrown down as hard as it gets: for a moment he is behind, but never fast.
  w = aloft(150, RULES.CEILING);
  lift(w.fighters[1], 60);
  Object.assign(w.fighters[1], { state: 'launched', vy: -9 });
  r = watch(w, 60, still, still);
  check('also after someone who is thrown down', near(w.fighters[0].y, RULES.MAX_RISE, 0.01) && r.sink <= 4 && r.most < RULES.MAX_RISE + 30, `${(r.most - RULES.MAX_RISE).toFixed(0)} too high at most`);
  // Launched, or blown up there: he stops too.
  w = ring(ONE, TWO, 60);
  Object.assign(w.fighters[0], { state: 'launched', y: 80, vy: 9 });
  r = watch(w, 30, still, still);
  check('nobody is thrown past it', r.most === RULES.MAX_RISE, `${r.most}`);
  // Up at the top, a whole string on someone who falls: both come down, and it still connects.
  w = aloft(34, 140);
  Object.assign(w.fighters[1], { state: 'launched', y: 130, vy: 1 });
  r = watch(w, 70, keys(['light', 0, 3], ['light', 8, 3], ['light', 16, 3]), still);
  check('a string at the top still connects on the way down', hits(r.h).length === 3 && r.sink <= 9 && r.most <= RULES.MAX_RISE, `${hits(r.h).length} hits`);
  // Someone who comes back from behind a wall starts at the top.
  w = blast(150, 2, 1).w;
  let high = 0;
  play(w, 220, keys(['heavy', 4, 3]), still, () => { if (w.fighters[1].own.through) high = Math.max(high, w.fighters[1].y); });
  check('only who broke through a wall comes in from further up', high === RULES.CEILING, `${high}`);
}

/** Blows the second one away to the right, from this far off the wall. */
const blast = (toWall: number, level = 0, steps = 200, then: Script = still) => {
  const w = ring(ONE, TWO, 40);
  const x = RULES.STAGE_W - RULES.WALL - toWall;
  place(w, x - 40, x);
  w.walls[1] = level;
  const states: string[] = [];
  let out = 0;
  const h = play(w, steps, (v, i) => (i < 9 ? keys(['dash', 0, 3], ['heavy', 5, 3])(v, i) : then(v, i)), still, () => {
    const { state, x: at_ } = w.fighters[1];
    if (states[states.length - 1] !== state) states.push(state);
    out = Math.max(out, at_);
  });
  return { w, h, states: states.join(' '), out };
};

export function bodies() {
  title('Bodies, walls and the floor');
  let { w, h, states } = blast(150);
  const wall = h.find('wall', 1)!;
  check('a blast flies flat into the wall, sticks there and slides off', wall?.wall === 1 && wall.level === 1 && /launched splat launched down/.test(states) && w.walls.join() === '0,1', states);
  let stuck = 0;
  ({ w } = blast(100, 0, 1));
  play(w, 200, keys(['heavy', 4, 3]), still, () => { if (w.fighters[1].state === 'splat' && !w.stop) stuck++; });
  check('for 24 steps', near(stuck, 24, 1), `${stuck}`);
  ({ h, w } = blast(430));
  check('too far off he just lands', h.count('wall') === 0 && w.fighters[1].x > 330, `flew ${(w.fighters[1].x - 100).toFixed(0)} px`);
  const second = blast(150, 1);
  check('the second one cracks it more', second.h.find('wall', 1)?.level === 2 && second.w.walls[1] === 2);
  const third = blast(150, 2);
  const lost = 900 - third.w.fighters[1].hp;
  check('the third one breaks it: he goes through and comes back from above for 60 more', third.h.find('wall', 1)?.level === 3 && third.out > RULES.STAGE_W + 20 && third.h.events.some((e) => e.type === 'bounce' && e.hard) && lost === 150 && !/splat/.test(third.states), `${lost} health, out to ${third.out.toFixed(0)}`);
  check('into the stage', third.w.fighters[1].x < RULES.STAGE_W - RULES.WALL - 20 && !third.w.fighters[1].own.through);
  const fourth = blast(150, 3);
  check('a broken wall stays broken and only takes him', fourth.w.walls[1] === 3 && /splat/.test(fourth.states) && 900 - fourth.w.fighters[1].hp === 90 && fourth.h.events.every((e) => e.type !== 'wall' || e.level < 3));

  const down = (script: Script, y = 0) => {
    const v = ring(ONE, TWO, 40);
    if (y) v.fighters.forEach((f) => lift(f, y));
    return { h: play(v, 90, script), v };
  };
  let r = down(keys(['heavy', 0, 3]), 60);
  check('a spike drives him into the floor, and he bounces once', r.h.events.filter((e) => e.type === 'bounce' && e.hard).length === 1 && r.h.events.filter((e) => e.type === 'bounce').length === 2);
  r = down(keys(['charge', 0, 3], ['light', 1, 3]));
  check('a sweep trips him: off his feet and down', hits(r.h)[0]?.kind === 'trip' && r.v.fighters[1].pain.low && r.h.count('bounce', 1) === 1);
  const pulled = ring(ONE, TWO, 90);
  play(pulled, 10, still);
  // The mix that pulls, straight away, from as far as it reaches.
  place(pulled, 250, 312);
  Object.assign(pulled.fighters[0], { state: 'attack', move: 'mixB', t: 0, landed: 0, touched: 'no' });
  h = play(pulled, 60, still);
  const gap = pulled.fighters[1].x - pulled.fighters[0].x;
  check('a pull brings him to where it says', hits(h).length === 1 && near(gap, 40, 5), `${gap.toFixed(0)} px`);
}

/** Launches, then does something with the other one or himself. */
const launched = (me: Script, him: Script = still, form = false, steps = 60) => {
  const w = ring(ONE, TWO, 40);
  w.fighters.forEach((f) => (f.charge = 60));
  w.fighters[0].form = form;
  const up = keys(['charge', 0, 3], ['heavy', 1, 3]);
  const h = play(w, steps, (v, i) => (i < 6 ? up(v, i) : me(v, i)), him);
  return { w, h };
};

export function vanishing() {
  title('Gone, and there again');
  let { w, h } = launched(keys(['dash', 26, 3]), still, false, 45);
  const chase = h.find('chase', 0)!;
  check('a dash after a launcher goes after him', !!chase && near(w.fighters[0].y, w.fighters[1].y, 14) && near(Math.abs(w.fighters[0].x - w.fighters[1].x), 36, 8) && w.fighters[0].y > 20, chase ? `at ${chase.y.toFixed(0)}` : 'no');
  ({ h } = launched(keys(['dash', 26, 3], ['light', 36, 3], ['light', 44, 3])));
  check('and he can hit him there', Math.max(...hits(h).map((e) => e.combo)) >= 3, `${hits(h).length} hits`);
  // Another blast up there, and another dash.
  const again: Script = keys(['dash', 26, 3], ['light', 38, 3], ['light', 46, 3], ['heavy', 54, 3], ['dash', 74, 3], ['dash', 80, 3]);
  const once = launched(again, still, false, 130).h.count('chase');
  const twice = launched(again, still, true, 130).h.count('chase');
  check('once in a combo, twice in the form', once === 1 && twice === 2, `${once}, ${twice}`);
  ({ h } = launched(keys(['dash', 85, 3]), still, false, 110));
  check('not when it is too late', h.count('chase') === 0);

  ({ w, h } = launched(still, keys(['dash', 26, 3]), false, 40));
  const gone = h.find('escape', 1)!;
  const him: Fighter = w.fighters[1];
  check('a dash in the middle of a combo gets him out, behind the other one', !!gone && gone.x < w.fighters[0].x && him.combo.hits === 0 && near(him.charge, 28, 5) && him.escapeWait > 270, gone ? `charge ${him.charge.toFixed(0)}` : 'no');
  const free = (but: Partial<Fighter>, script = keys(['dash', 26, 3])) => {
    const v = ring(ONE, TWO, 40);
    v.fighters[1].charge = 60;
    Object.assign(v.fighters[1], but);
    return play(v, 45, keys(['charge', 0, 3], ['heavy', 1, 3]), script).count('escape', 1);
  };
  check('not without the charge, not again too soon, and cheaper in the form', free({ charge: 20 }) === 0 && free({ escapeWait: 200 }) === 0 && free({ charge: 20, form: true }) === 1 && free({}) === 1);
  check('a dash pressed before the blow is no escape', free({}, keys(['heavy', 0, 3], ['dash', 6, 2])) === 0);
  for (const form of [false, true]) {
    const v = ring(ONE, TWO, 60);
    v.fighters.forEach((f) => (f.charge = 100));
    v.fighters[0].form = form;
    const got = play(v, 220, keys(['super', 0, 3]), (_w, i) => (i % 8 < 3 ? hold('dash') : NONE), () => v.fighters[1].state === 'down');
    check(`never out of a ${form ? 'final' : 'super'}`, hits(got).length > 0 && got.count('escape') === 0);
  }

  const guard = ring(ONE, TWO, 40);
  guard.fighters[1].charge = 0;
  h = play(guard, 70, at({ 10: ['heavy'] }), keys(['block', 18, 12], ['dash', 24, 3]));
  check('after a perfect block a dash is a free one', h.count('perfect', 1) === 1 && h.count('escape', 1) === 1 && guard.fighters[1].charge >= 12 && guard.fighters[1].escapeWait === 0 && guard.fighters[1].x < guard.fighters[0].x);
}
