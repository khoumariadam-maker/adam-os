// Charge, the Overclock, the form with its clock, and the flashes of a super and a final.
import { RULES } from '../../../src/lib/games/fight';
import { dummy, ONE, TWO } from './dummy';
import { at, check, hits, hold, near, place, play, ring, still, swings, title } from './kit';
import { rich } from './shots';

function begins() {
  let w = ring(ONE, TWO, 200);
  w.fighters[0].charge = 0;
  play(w, 60, () => hold('charge'));
  check('holding charge fills the meter', near(w.fighters[0].charge, 28, 3), w.fighters[0].charge.toFixed(0));
  w = ring(ONE, TWO, 200);
  w.fighters[0].charge = 95;
  let full = -1;
  let h = play(w, 60, (v, i) => {
    if (full < 0 && v.fighters[0].charge >= 100) full = i;
    return full >= 0 && i >= full + 10 && i < full + 14 ? hold('charge', 'super') : hold('charge');
  });
  check('a super comes out while charge is still held', h.count('super', 0) === 1 && h.count('full', 0) === 1);

  w = rich(60);
  h = play(w, 80, () => hold('charge'), still, () => !!w.flash);
  const wait = h.find('overclock')!.i;
  check('30 more steps on a full meter start the scene', w.flash?.kind === 'overclock' && near(wait, 42, 2), `step ${wait}`);
  let burst = -1;
  let long = 0;
  h = play(w, 120, still, () => hold('left'), (v, i) => { long++; if (burst < 0 && v.fighters[1].state === 'launched') burst = i; return !v.flash; });
  const [me, him] = w.fighters;
  check('at step 58 he is changed, and that moment throws the other one back, unhurt', h.find('form', 0)?.i === RULES.FORM_AT - 1 && burst === RULES.FORM_AT - 1 && me.form && him.hp === 900);
  check('who lies on the floor when the scene is over', long === RULES.OVERCLOCK_BURST && him.state === 'down' && him.x > 380 && me.charge === 100, `${long} steps, ${him.state} at ${him.x.toFixed(0)}`);
}

function lasts() {
  let w = rich(200, true);
  let [me] = w.fighters;
  const x = me.x;
  play(w, 1, () => hold('left'));
  check('he is faster', near(x - me.x, dummy.back * 1.2, 0.02));
  Object.assign(me, { hp: 500, charge: 90 });
  place(w, 260, 296);
  let h = play(w, 30, at({ 0: ['light'] }));
  check('has other moves, is stronger, and a hit heals a little', hits(h)[0]?.damage === 60 && me.hp === 506, `${hits(h)[0]?.damage}, ${me.hp}`);
  play(w, 60, still);
  place(w, 260, 296);
  const hp = me.hp;
  play(w, 30, still, at({ 0: ['light'] }));
  check('and takes less', hp - me.hp === 24, `${hp - me.hp}`);
  w = rich(200, true);
  [me] = w.fighters;
  play(w, 60, still);
  const fast = 100 - me.charge;
  play(w, 12, () => hold('charge'));
  const from = me.charge;
  play(w, 60, () => hold('charge'));
  check('the meter is a clock of 20 seconds, and holding charge slows it to a third', near(fast, 5, 0.01) && near(from - me.charge, 5 / 3, 0.01) && me.state === 'charge');
  check('nobody overclocks twice at once', play(rich(200, true), 200, () => hold('charge')).count('overclock') === 0);

  w = rich(200, true);
  [me] = w.fighters;
  me.charge = 0.5;
  h = play(w, 60, at({ 0: ['heavy'] }));
  check('at 0 he changes back, but not in the middle of a move', h.find('cooldown', 0)!.i >= dummy.moves.heavy.total - 1 && !me.form);
  const { rest } = me;
  play(w, 14, () => hold('charge'));
  const c = me.charge;
  play(w, 20, () => hold('charge'));
  check('then the meter fills at half the speed for 8 seconds', rest > RULES.FORM_REST - 40 && near(me.charge - c, 20 * 0.6 * 0.5, 0.01));
  me.charge = 100;
  h = play(w, 200, () => hold('charge'));
  check('and it can be done again in the same round', h.count('form', 0) === 1);
}

function flashes() {
  const flash = (form: boolean) => {
    const v = rich(100, form);
    play(v, 5, at({ 0: ['super'] }), still, () => !!v.flash);
    const { kind } = v.flash!;
    const frozen = JSON.stringify({ ...v.fighters[1], pressed: 0 });
    let long = 0;
    play(v, 100, still, still, () => { long++; return !v.flash; });
    return JSON.stringify({ ...v.fighters[1], pressed: 0 }) === frozen ? `${kind} ${long}` : 'something moved';
  };
  check('a super stops the picture for 42 steps, a final for 72', flash(false) === `super ${RULES.SUPER_FREEZE}` && flash(true) === `final ${RULES.FINAL_FREEZE}`, `${flash(false)}, ${flash(true)}`);
  const h = play(rich(80), 200, at({ 0: ['super'] }));
  check('a super that caught him holds him to the end', hits(h).length === 4 && hits(h)[3].combo === 4 && swings(h)[0] === 'super');
}

export function forms() {
  title('Charge, the Overclock and the form');
  begins();
  lasts();
  flashes();
}
