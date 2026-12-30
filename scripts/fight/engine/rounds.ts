// Rounds and matches: how they begin, how they end, and what stays.
import { newMatch, RULES, type State } from '../../../src/lib/games/fight';
import { ONE, TWO } from './dummy';
import { at, check, hands, hold, near, place, play, ring, still, title } from './kit';

function knockouts() {
  let w = newMatch({ fighters: [ONE, TWO], seed: 1 });
  let h = play(w, 130, still);
  check('Round 1, then Fight', h.events[0]?.type === 'round' && h.events[0].i === 0 && h.events[1]?.type === 'fight' && h.events[1].i === RULES.INTRO - 1 && w.clock > 5300, `${(w.clock / 60).toFixed(0)} s left`);
  w = newMatch({ fighters: [ONE, TWO], seed: 1, charge: [40, 100], stage: 'cloud' });
  check('the last one of the ladder starts with a full meter, and the place comes along', w.fighters[1].charge === 100 && w.fighters[0].charge === 40 && w.opts.stage === 'cloud');

  w = ring(ONE, TWO);
  const seen: State[] = [];
  place(w, 260, 294);
  Object.assign(w.fighters[0], { form: true, charge: 77, rest: 0 });
  Object.assign(w.fighters[1], { hp: 1, rest: 300, escapeWait: 100 });
  w.walls = [3, 2];
  h = play(w, 400, at({ 0: ['light'] }), still, () => { seen.push(w.fighters[0].state); return w.phase === 'intro' || w.phase === 'over'; });
  const [ko, end] = [h.find('ko')!, h.find('roundEnd')!];
  check('a knockout: freeze, slow motion, the winner enjoys it', ko.side === 1 && end.winner === 0 && end.i - ko.i === RULES.KO_FREEZE + RULES.KO_SLOW && seen.includes('win') && w.fighters[0].wins === 1);
  const [a, b] = w.fighters;
  check('the next round starts with everything new', w.round === 2 && b.hp === 900 && w.shots.length === 0 && w.walls.join() === '0,0' && !a.form && b.rest === 0 && b.escapeWait === 0 && !w.struggle);
  check('only the charge stays', near(a.charge, 76, 1.5), a.charge.toFixed(0));
  play(w, 130, still);
  place(w, 260, 294);
  b.hp = 1;
  h = play(w, 400, at({ 0: ['light'] }), still, () => w.phase === 'over');
  check('two rounds win the match', h.find('matchEnd')?.winner === 0 && w.phase === 'over' && w.winner === 0);
  const { t } = w;
  play(w, 100, hands(1, 0), hands(2, 1));
  check('and then nothing more happens', w.phase === 'over' && w.t === t + 100 && w.fighters[0].state === 'win' && w.fighters[1].state === 'down');
  const same = at({ 0: ['light'] });
  w = ring(ONE, ONE, 40);
  w.fighters.forEach((f) => (f.hp = 1));
  play(w, 260, same, same, () => w.phase === 'intro');
  check('a double knockout gives the round to both', w.fighters.every((f) => f.wins === 1) && w.round === 2);
}

function clocks() {
  const timed = (hp: [number, number]) => {
    const v = ring(ONE, ONE, 150, { noClock: false });
    v.clock = 30;
    v.fighters.forEach((f, i) => (f.hp = hp[i]));
    let last = '';
    // One of them is flying when the time is up: he has to come down for it.
    const h = play(v, 400, at({ 0: ['up'], 14: ['up'] }), still, () => { if (v.phase === 'timeup') last = v.fighters.map((f) => f.state).join(); return v.phase === 'intro'; });
    return { wins: v.fighters.map((f) => f.wins).join(), last, up: h.count('timeup') };
  };
  const more = timed([600, 500]);
  check('time up: more health wins, the other one hangs his head', more.up === 1 && more.wins === '1,0' && more.last === 'win,lose', more.last);
  check('the same health: both get the round', timed([500, 500]).wins === '1,1');

  const w = ring(ONE, ONE, 150, { noClock: false });
  w.fighters.forEach((f) => (f.wins = 1));
  w.clock = 5;
  let h = play(w, 400, still, still, () => w.phase === 'fight' && w.sudden);
  check('a match that would be won by both goes to sudden death', w.sudden && w.fighters.every((f) => f.hp === 1) && !!h.events.some((e) => e.type === 'round' && e.sudden));
  h = play(w, 9000, still, still, () => w.phase === 'over');
  check('even that ends when nobody moves', h.count('matchEnd') === 1);
  // Everything that can be going on when a round ends.
  const v = ring(ONE, TWO, 60, { noClock: false });
  Object.assign(v.fighters[0], { charge: 100 });
  play(v, 80, () => hold('charge'), still, () => !!v.flash);
  v.clock = 1;
  play(v, 500, still, still, () => v.phase === 'intro');
  check('the clock waits for the power-up scene and the round still ends', v.phase === 'intro' && !v.flash && !v.fighters[0].form);
}

export function rounds() {
  title('Rounds');
  knockouts();
  clocks();
}
