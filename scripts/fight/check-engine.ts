// Proves the rules of Fight.exe: same pads, same fight; left and right are equal; every rule of the design does what
// it says; and hundreds of thousands of steps of random buttons never break anything. Run: npm run test:fight -- engine
//
// The rules are checked with two made-up fighters (engine/dummy.ts), so nobody's numbers can break them; the real eight
// fight the random fights, the endless combos and the blocking.
import { FIGHTER_IDS, newMatch, step, type World } from '../../src/lib/games/fight';
import { bodies, flight, rise, vanishing } from './engine/air';
import { ONE, TWO, withDummies } from './engine/dummy';
import { defence, loops, speed } from './engine/endless';
import { forms } from './engine/forms';
import { fuzz, mirror } from './engine/fuzz';
import { blocking, hitting, moving, over } from './engine/ground';
import { check, hands, play, ring, tally, title } from './engine/kit';
import { moves } from './engine/moves';
import { rounds } from './engine/rounds';
import { shots, struggles } from './engine/shots';

const started = Date.now();

function sameFight() {
  title('Same pads, same fight');
  const run = (seed: number) => {
    const w = newMatch({ fighters: ['adam', 'null'], seed: 3 });
    const [a, b] = [hands(seed, 0), hands(seed + 1, 1)];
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

sameFight();
withDummies(() => {
  moving();
  hitting();
  blocking();
  moves();
  flight();
  rise();
  bodies();
  vanishing();
  shots();
  struggles();
  forms();
  rounds();
});
title('The real ones');
over();
mirror();
fuzz();
title('Endless combos');
loops(FIGHTER_IDS, 150);
withDummies(() => loops([ONE, TWO], 400, 'made up'));
defence();
speed();
console.log(`${tally.failed ? `${tally.failed} failed` : 'all good'}, ${((Date.now() - started) / 1000).toFixed(1)} s`);
process.exit(tally.failed ? 1 : 0);
