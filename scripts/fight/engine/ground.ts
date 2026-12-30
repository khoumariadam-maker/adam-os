// On the floor: walking, jumping, dashing, hitting, blocking, armour and answers.
import { FIGHTER_IDS, ROSTER, RULES, step, type Button, type World } from '../../../src/lib/games/fight';
import { dummy, ONE, TWO } from './dummy';
import { at, check, hits, hold, keys, near, NONE, place, play, ring, still, swings, title, type Script } from './kit';

export function moving() {
  title('Moving');
  let w = ring(ONE, ONE, 150);
  const x = w.fighters[0].x;
  step(w, [hold('right'), NONE]);
  check('he walks on the very step the key goes down', near(w.fighters[0].x - x, dummy.walk, 0.01) && w.fighters[0].state === 'walk');
  step(w, [hold('left'), NONE]);
  check('backwards he keeps facing the other one', w.fighters[0].state === 'back' && w.fighters[0].face === 1);

  w = ring(ONE, ONE, 150);
  let top = 0;
  let h = play(w, 90, at({ 0: ['up'] }), still, () => { top = Math.max(top, w.fighters[0].y); });
  const [off, down] = [h.find('jump')!.i, h.find('land')!.i];
  check('a jump leaves the floor quickly and comes back', off <= 4 && top > 50 && top < 90 && down > 30 && down < 60, `off at ${off}, ${top.toFixed(0)} px, down at ${down}`);

  const dashes = (name: string, script: Script, type: 'dash' | 'backdash') => {
    const got = play(ring(ONE, ONE, 150), 60, script);
    check(name, got.count(type, 0) === 1 && got.count('dash', 0) + got.count('backdash', 0) === 1);
  };
  dashes('the dash button goes forward', at({ 0: ['dash'] }), 'dash');
  dashes('with back held it goes back', at({ 0: ['dash'] }, ['left']), 'backdash');
  dashes('two quick taps forward dash', at({ 0: ['right'], 6: ['right'] }), 'dash');
  dashes('two slower taps still do', at({ 0: ['right'], 13: ['right'] }), 'dash');
  dashes('two quick taps back dash back', at({ 0: ['left'], 7: ['left'] }), 'backdash');
  check('two slow taps are just steps', play(ring(ONE, ONE, 150), 80, at({ 0: ['right'], 30: ['right'] })).count('dash') === 0);
  check('one dash in the air per jump', play(ring(ONE, ONE, 150), 60, at({ 0: ['up'], 14: ['dash'], 26: ['dash'] })).count('airdash', 0) === 1);

  const inDash = (button: Button, want: (w: World) => boolean) => {
    const v = ring(ONE, ONE, 150);
    let ok = false;
    play(v, 16, at({ 0: ['dash'], 5: [button] }), still, () => { ok ||= want(v); });
    return ok;
  };
  check('a dash turns into a lunge, a ram, a jump or a block', inDash('light', (v) => v.fighters[0].move === 'lunge') && inDash('heavy', (v) => v.fighters[0].move === 'ram')
    && inDash('up', (v) => v.fighters[0].state === 'crouch') && inDash('block', (v) => v.fighters[0].state === 'block'));

  w = ring(ONE, ONE, 100);
  play(w, 300, () => hold('right'), () => hold('left'));
  const apart = Math.abs(w.fighters[0].x - w.fighters[1].x);
  check('nobody walks through anybody', near(apart, dummy.body * 2, 4), `${apart.toFixed(1)} px`);
  play(w, 500, () => hold('left'), () => hold('right'));
  const wide = Math.abs(w.fighters[0].x - w.fighters[1].x);
  check('they are never further apart than the screen', wide <= RULES.MAX_GAP && wide > RULES.MAX_GAP - 2);
  play(w, 900, () => hold('left'), () => hold('left'));
  check('the wall holds', near(w.fighters[0].x, RULES.WALL, 0.01));
  w = ring(ONE, ONE, 40);
  h = play(w, 70, at({ 0: ['up'] }, ['right']));
  check('jumping over someone turns both round', h.count('jump') === 1 && w.fighters[0].x > w.fighters[1].x && w.fighters[0].face === -1 && w.fighters[1].face === 1);
}

/** With the real ones: over the other one by a jump, or at least by flying. */
export function over() {
  const stuck = FIGHTER_IDS.flatMap((a) => FIGHTER_IDS.filter((b) => {
    const w = ring(a, b, ROSTER[a].body + ROSTER[b].body + 14);
    play(w, 150, at({ 0: ['up'], 12: ['up'], 15: ['up'] }, ['right']));
    return w.fighters[0].x < w.fighters[1].x;
  }).map((b) => `${a} over ${b}`));
  check('everyone can get over everyone', !stuck.length, stuck.join(', '));
}

export function hitting() {
  title('Hitting');
  let w = ring(ONE, TWO, 34);
  let h = play(w, 60, at({ 0: ['light'] }));
  const hit = hits(h)[0];
  check('light is out as fast as its data says', hit?.i === dummy.moves.light1.hits[0].from, `step ${hit?.i}`);
  check('the blow is where the two meet', hit.x > w.fighters[0].x && hit.x < w.fighters[1].x + 20 && hit.y > 20 && hit.y < 90);

  h = play(ring(ONE, TWO, 40), 200, (_w, i) => (i < 60 && i % 8 < 4 ? hold('light') : NONE));
  const combo = h.find('combo');
  const sum = hits(h).reduce((a, e) => a + e.damage, 0);
  check('the combo is counted when he is down', combo?.side === 0 && combo.hits === 4 && combo.damage === sum, `${combo?.hits} hits, ${sum}`);
  check('each further hit does 10 % less', hits(h).map((e) => e.damage).join() === '30,27,24,35', hits(h).map((e) => e.damage).join());

  w = ring(ONE, TWO, 34);
  play(w, 10, at({ 0: ['light'] }));
  const ghost = w.fighters[1].hpGhost;
  play(w, 120, still);
  check('the pale part of the bar follows after the combo', ghost === 900 && w.fighters[1].hpGhost === w.fighters[1].hp && w.fighters[1].hp === 870);
  const same = at({ 0: ['light'] });
  w = ring(ONE, ONE, 40);
  h = play(w, 40, same, same);
  check('two equal blows on the same step both land', hits(h).length === 2 && w.fighters[0].hp === w.fighters[1].hp && w.fighters[0].hp < 1000);

  w = ring(ONE, TWO, 34);
  place(w, RULES.STAGE_W - RULES.WALL - 34, RULES.STAGE_W - RULES.WALL);
  const from = w.fighters[0].x;
  play(w, 70, at({ 0: ['heavy'] }));
  check('hitting someone in a corner pushes the attacker away', w.fighters[0].x < from - 5, `${(from - w.fighters[0].x).toFixed(0)} px`);

  // Armour, against three quick blows: it takes two.
  w = ring(ONE, TWO, 40);
  h = play(w, 60, keys(['light', 14, 3], ['light', 23, 3], ['light', 36, 3]), keys(['heavy', 0, 30]));
  check('armour takes two blows for half the damage and goes on, not a third', h.count('armour', 1) === 2 && hits(h).filter((e) => e.side === 0).length === 1 && w.fighters[1].hp === 900 - 15 - 15 - 30, `${h.count('armour', 1)} soaked, ${w.fighters[1].hp} health`);
  // Someone holds up his hand, and the other one hits it.
  w = ring(ONE, TWO, 40);
  Object.assign(w.fighters[1], { state: 'attack', move: 'mixD', t: 0 });
  h = play(w, 60, keys(['light', 2, 3]));
  check('whoever hits a raised hand gets the answer', h.count('catch', 1) === 1 && swings(h, 1).join() === 'launch' && w.fighters[1].hp === 900 && hits(h).length === 1 && hits(h)[0].side === 1);
  w = ring(ONE, TWO, 40);
  w.fighters[0].charge = 100;
  Object.assign(w.fighters[1], { state: 'attack', move: 'mixD', t: 0 });
  h = play(w, 100, keys(['super', 0, 3]));
  check('but nobody catches a super', h.count('catch') === 0 || hits(h).some((e) => e.kind === 'super'));

  const fall = (keysOf: Script, apart = 40) => {
    const v = ring(ONE, TWO, apart);
    v.fighters[1].hp = 1;
    const states: string[] = [];
    let steps = 0;
    play(v, 170, keysOf, still, () => {
      const f = v.fighters[1];
      if (states[states.length - 1] !== f.state) states.push(f.state);
      if (f.state === 'hurt' && f.hp <= 0) steps = f.t;
    });
    return `${states.join(' ')} ${steps}`;
  };
  check('beaten on his feet he stands for 44 steps and goes down', fall(at({ 0: ['light'] })) === 'idle hurt down 43', fall(at({ 0: ['light'] })));
  check('beaten by anything that lifts him he flies', fall(keys(['charge', 0, 3], ['heavy', 1, 3])) === 'idle launched down 0');
}

export function blocking() {
  title('Blocking');
  const guard: Script = () => hold('block');
  const spec = dummy.moves.heavy.hits[0];
  const on = (but: Partial<World['fighters'][0]>, n = 60) => {
    const w = ring(ONE, TWO, 34);
    Object.assign(w.fighters[1], but);
    return { w, h: play(w, n, at({ 20: ['heavy'] }), guard), f: w.fighters[1] };
  };
  const plain = on({});
  check('a block: 12 % chip, some guard, no combo', hits(plain.h).length === 0 && plain.h.count('block', 1) === 1 && plain.f.hp === 900 - Math.round(spec.damage * 0.12) && plain.f.guard === 100 - spec.guard, `${900 - plain.f.hp} health`);
  const weak = on({ hp: 3 });
  check('chip never knocks out', weak.f.hp === 1 && weak.w.phase === 'fight');
  const open = on({ guard: 5 });
  check('at 0 the guard breaks', open.h.count('guardbreak', 1) === 1 && open.f.state === 'broken');
  let steps = 0;
  play(open.w, 200, still, still, () => { steps++; return open.f.state !== 'broken'; });
  check('he staggers, gets over it and has a guard again', open.f.guard >= 50 && steps < 75);

  const early = (by: number) => {
    const w = ring(ONE, TWO, 34);
    w.fighters[1].charge = 0;
    const h = play(w, 90, at({ 20: ['heavy'] }), (_w, i) => (i >= 20 + spec.from - by && i < 60 ? hold('block') : NONE), (_w, i) => i > 20 + spec.from + 12);
    return { w, h };
  };
  const five = early(5);
  check('block pressed 5 steps before: perfect', five.h.count('perfect', 1) === 1 && five.w.fighters[1].hp === 900 && five.w.fighters[1].charge === 12);
  check('the attacker stands open', five.w.fighters[0].state === 'hurt' && five.w.fighters[0].stun > 15);
  check('9 steps before: a normal block', early(9).h.count('block', 1) === 1);
  let lucky = 0;
  for (let shift = 0; shift < 12; shift++) lucky += play(ring(ONE, TWO, 34), 60, at({ 20: ['heavy'] }), (_w, i) => ((i + shift) % 6 < 3 ? hold('block') : NONE)).count('perfect');
  check('hammering block is never a perfect one', lucky === 0);
  const w = ring(ONE, TWO, 90);
  w.fighters[0].charge = 100;
  play(w, 200, at({ 0: ['shot'] }), guard, () => w.shots.length > 0);
  w.fighters[0].x = w.fighters[1].x + 60;
  check('a shot from behind counts as blocked', play(w, 60, still, guard).count('block', 1) === 1);
}
