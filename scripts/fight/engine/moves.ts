// Buttons to moves: the whole input table, the strings, holding, cancels and what everything costs.
import { FIGHTER_IDS, RULES, type Button, type MoveId } from '../../../src/lib/games/fight';
import { dummy, ONE, TWO } from './dummy';
import { at, check, hits, hold, keys, near, NONE, play, ring, swings, title, type Heard, type Script } from './kit';

const LETTER: Record<string, Button> = { L: 'light', H: 'heavy' };
/** Types a string like LLH: the next letter `wait` steps after the last move began. */
export function typed(text: string, wait = 6): Script {
  let k = 0;
  let next = 0;
  let down = -1;
  return (w, i) => {
    if (w.events.some((e) => e.type === 'swing' && e.side === 0)) next = i + wait;
    if (down >= 0 && i < down + 3) return hold(LETTER[text[k - 1]]);
    down = -1;
    if (k >= text.length || i < next) return NONE;
    down = i;
    next = Infinity;
    return hold(LETTER[text[k++]]);
  };
}
const line = (h: Heard) => swings(h).join(' ');

function strings() {
  const tree: Array<[string, string]> = [
    ['LLLL', 'light1 light2 light3 light4'], ['HHH', 'heavy heavy2 heavy3'], ['LH', 'light1 launch'], ['LLH', 'light1 light2 mixA'], ['LLLH', 'light1 light2 light3 mixB'],
    ['HL', 'heavy mixC'], ['HHL', 'heavy heavy2 mixD'],
  ];
  const bad: string[] = [];
  for (const [text, want] of tree) for (const wait of [3, 5, 8, 11]) {
    const got = line(play(ring(ONE, TWO, 40), 170, typed(text, wait)));
    if (got !== want) bad.push(`${text} after ${wait}: ${got}`);
  }
  check('every string comes out, typed quickly or slowly', !bad.length, bad.join(', '));
  // People don't wait for a move to begin before they press for the next one: 130 to 270 ms between two presses, all the way through.
  const hasty: string[] = [];
  for (const id of FIGHTER_IDS) for (const [text, want] of tree) for (const gap of [8, 10, 12, 16]) {
    const presses = keys(...text.split('').map((c, i): [Button, number, number] => [LETTER[c], i * gap, 4]));
    const got = line(play(ring(id, id === 'adam' ? 'spider' : 'adam', 38), 190, presses));
    if (got !== want) hasty.push(`${id} ${text} every ${gap}: ${got}`);
  }
  check('and typed far ahead of the blows, by all eight', !hasty.length, hasty.join(', '));
  // H H H, but he sees something coming after the second press and blocks.
  const wary = line(play(ring(ONE, TWO, 40), 130, keys(['heavy', 0, 4], ['heavy', 9, 4], ['heavy', 15, 3], ['block', 19, 100])));
  check('block takes back what was typed ahead', wary === 'heavy', wary);
  const inAir: Array<[string, string]> = [['LLL', 'airLight airLight2 airLight3'], ['LH', 'airLight airHeavy'], ['LLLH', 'airLight airLight2 airLight3 airHeavy'], ['LLH', 'airLight airLight2 airMix'], ['H', 'airHeavy']];
  const lost: string[] = [];
  for (const [text, want] of inAir) {
    const w = ring(ONE, TWO, 36);
    w.fighters.forEach((f) => { f.y = 60; f.state = 'fly'; f.own.aloft = true; });
    const got = line(play(w, 130, typed(text, 5)));
    if (got !== want) lost.push(`${text}: ${got}`);
  }
  check('and in the air', !lost.length, lost.join(', '));
  const far = (text: string) => line(play(ring(ONE, TWO, 210), 170, typed(text)));
  check('L L L L and H H H need nobody there', far('LLLL') === 'light1 light2 light3 light4' && far('HHH') === 'heavy heavy2 heavy3');
  check('the mixes and L H do', !/mix|launch/.test([far('LLH'), far('LLLH'), far('HL'), far('HHL'), far('LH')].join()));
  const blocked = (text: string) => {
    const w = ring(ONE, TWO, 40);
    play(w, 20, () => NONE, () => hold('block')); // long before, or it would be a perfect one
    return line(play(w, 150, typed(text), () => hold('block')));
  };
  check('a block is enough for a mix, but not for L H', /mixA/.test(blocked('LLH')) && !/launch/.test(blocked('LH')));

  let bored = '';
  for (let every = 4; every <= 14; every++) {
    const h = play(ring(ONE, TWO, 40), 130, (_w, i) => (i % every < every / 2 ? hold('light') : NONE));
    if (!line(h).startsWith('light1 light2 light3 light4') || Math.max(...hits(h).map((e) => e.combo)) < 4) bored += ` every ${every}: ${line(h)}`;
  }
  check('hammering one button is a four-hit combo that ends with a blast', !bored, bored);
}

function single() {
  const first = (script: Script, form = false) => {
    const w = ring(ONE, TWO, 60);
    Object.assign(w.fighters[0], { charge: 100, form });
    const h = play(w, 60, script);
    return { move: swings(h)[0], h };
  };
  const table: Array<[string, Script, MoveId]> = [
    ['down+L', keys(['charge', 0, 5], ['light', 2, 3]), 'sweep'], ['down+H', keys(['charge', 0, 5], ['heavy', 2, 3]), 'launch'], ['down+S', keys(['charge', 0, 5], ['shot', 2, 3]), 'special'],
    ['down, let go 7 steps before H', keys(['charge', 0, 3], ['heavy', 9, 3]), 'launch'], ['down, let go 12 steps before H', keys(['charge', 0, 3], ['heavy', 14, 3]), 'heavy'],
    ['dash L', keys(['dash', 0, 3], ['light', 6, 3]), 'lunge'], ['dash H', keys(['dash', 0, 3], ['heavy', 6, 3]), 'ram'],
    ['a direction and L', keys(['right', 0, 20], ['light', 4, 3]), 'light1'], ['a direction and H', keys(['left', 0, 20], ['heavy', 4, 3]), 'heavy'],
    ['S', keys(['shot', 0, 3]), 'shot'], ['super', keys(['super', 0, 3]), 'super'],
  ];
  const bad = table.filter(([, s, want]) => { const r = first(s); return r.move !== want || r.h.count('charge', 0) > 0; });
  check('every button means what the table says, and none of it flickers into charging', !bad.length, bad.map(([n, s]) => `${n}: ${first(s).move}`).join(', '));
  check('super is final in the form', first(keys(['super', 0, 3]), true).move === 'final');
  const since = first(() => hold('charge')).h.find('charge', 0)?.i;
  check('charging starts after 6 steps of holding', since === 6 && first(keys(['charge', 0, 5])).h.count('charge', 0) === 0, `step ${since}`);
  check('out of charging, down and L is still a sweep', first(keys(['charge', 0, 40], ['light', 9, 3])).move === 'sweep');

  const press = (button: Button, long: number, charge = 100) => {
    const w = ring(ONE, TWO, 200);
    w.fighters[0].charge = charge;
    const h = play(w, 13, keys([button, 0, long]));
    const left = w.fighters[0].charge;
    return { line: line(h), left, shots: play(w, 30, () => NONE).count('shoot', 0) + h.count('shoot', 0) };
  };
  check('holding H is a smash, tapping it is not', press('heavy', 20).line === 'heavy smash' && press('heavy', 8).line === 'heavy');
  const beam = press('shot', 20);
  check('holding S is a beam, for 40 and not for 60', beam.line === 'shot beam' && beam.left === 60, `${beam.line}, ${beam.left}`);
  const poor = press('shot', 20, 30);
  check('with too little for it the shot stays a shot', poor.line === 'shot' && poor.left === 10 && poor.shots === 1, `${poor.line}, ${poor.left}, ${poor.shots}`);
  const h = play(ring(ONE, TWO, 200), 60, (_w, i) => (i % 6 < 3 ? hold('heavy') : NONE));
  check('hammering H is no smash', !/smash/.test(line(h)), line(h));
}

function costs() {
  const bad: string[] = [];
  const press: Array<[keyof typeof RULES.COST, Script, boolean[]]> = [
    ['shot', keys(['shot', 0, 3]), [false, true]], ['special', keys(['charge', 0, 4], ['shot', 1, 3]), [false, true]], ['beam', keys(['shot', 0, 20]), [false]],
    ['super', keys(['super', 0, 3]), [false]], ['final', keys(['super', 0, 3]), [true]],
  ];
  for (const [id, script, when] of press) for (const form of when) {
    const price = RULES.COST[id][form ? 1 : 0];
    const run = (charge: number) => {
      const w = ring(ONE, TWO, 200);
      Object.assign(w.fighters[0], { charge, form });
      const h = play(w, 60, script, undefined, (v) => v.fighters[0].move === id || v.events.some((e) => e.type === 'empty'));
      return { h, left: w.fighters[0].charge, move: w.fighters[0].move };
    };
    const enough = run(100);
    if (enough.move !== id || !near(enough.left, 100 - price, 1.5)) bad.push(`${id}${form ? ' in the form' : ''}: ${enough.move}, ${(100 - enough.left).toFixed(1)}`);
    // A beam grows out of a shot, so with too little he keeps the shot.
    const short = run(price - 3);
    if (id !== 'beam' && (short.move === id || short.h.count('empty', 0) !== 1)) bad.push(`${id} with ${price - 3}: ${short.move}`);
  }
  check('everything costs what the table says, and "empty" is heard when there is too little', !bad.length, bad.join(', '));
}

function cancels() {
  const from = (script: Script, apart = 40) => {
    const w = ring(ONE, TWO, apart);
    w.fighters[0].charge = 100;
    return play(w, 60, script);
  };
  const [shot, special, big] = [keys(['light', 0, 3], ['shot', 8, 3]), keys(['light', 0, 3], ['charge', 7, 5], ['shot', 8, 3]), keys(['light', 0, 3], ['super', 8, 3])].map((s) => line(from(s)));
  check('a blow that landed goes into a shot, a special or a super', shot === 'light1 shot' && special === 'light1 special' && big === 'light1 super', [shot, special, big].join(', '));
  const dash = keys(['light', 0, 3], ['dash', 8, 3]);
  const total = dummy.moves.light1.total;
  check('or a dash; one that missed does not', from(dash).find('dash', 0)!.i < total && from(dash, 200).find('dash', 0)!.i >= total);
  const jump = from(keys(['charge', 0, 4], ['heavy', 1, 3], ['up', 16, 3])).find('jump', 0)?.i ?? 99;
  check('a launcher that landed goes into a jump', jump < dummy.moves.launch.total, `step ${jump}`);
}

function memory() {
  const total = dummy.moves.heavy.total;
  const late = (before: number) => line(play(ring(ONE, TWO, 200), total + 8, at({ 0: ['heavy'], [total - before]: ['light'] })));
  check('a press 8 steps early still counts, 16 steps early is forgotten', late(8) === 'heavy light1' && late(16) === 'heavy');
  const w = ring(ONE, TWO, 34);
  play(w, 40, at({ 0: ['light'] }), undefined, () => w.stop > 0);
  const t = w.fighters[0].t;
  w.stop = 30;
  play(w, 30, at({ 1: ['heavy'] }));
  check('hitstop stops both', w.fighters[0].t === t);
  check('a press in the middle of a long hitstop is kept', line(play(w, 12, () => NONE)) === 'launch');
}

export function moves() {
  title('Buttons, strings and costs');
  strings();
  single();
  costs();
  cancels();
  memory();
}
