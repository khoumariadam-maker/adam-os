// The real fighters: is there a combo without an end, is blocking worth it, and how long does a step take?
import { emptyPad, FIGHTER_IDS, newMatch, ROSTER, RULES, step, type Button, type FighterId, type Pad } from '../../../src/lib/games/fight';
import { seeded } from '../../../src/lib/games/random';
import { ONE, TWO, withDummies } from './dummy';
import { broken } from './fuzz';
import { check, hands, hold, NONE, place, play, ring, title, type Script } from './kit';

const HELPLESS = new Set(['hurt', 'launched', 'splat', 'down', 'rise', 'broken']);

/** Someone with an endless meter tries everything, in the middle and in the corner, on someone who only wants to block. */
export function loops(list: readonly FighterId[], tries: number, name = '') {
  const buttons: Button[] = ['light', 'light', 'heavy', 'heavy', 'shot', 'dash', 'up', 'charge', 'super'];
  for (const id of list) {
    let [most, longest, locked, line, wrong] = [0, 0, 0, '', ''];
    for (let n = 0; n < tries; n++) {
      const rnd = seeded(n * 97 + FIGHTER_IDS.indexOf(id) * 13 + 5);
      const w = ring(id, list[n % list.length], 36);
      const [me, him] = w.fighters;
      if (n % 2) place(w, RULES.STAGE_W - RULES.WALL - 36, RULES.STAGE_W - RULES.WALL);
      me.form = n % 3 === 0;
      const loop = Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => [buttons[Math.floor(rnd() * (n % 5 ? 8 : 9))], ...(rnd() < 0.2 ? (['charge'] as Button[]) : [])]);
      const every = 3 + Math.floor(rnd() * 8);
      let [from, last] = [0, 0];
      for (let i = 0; i < 700; i++) {
        me.charge = 100;
        me.hp = ROSTER[me.id].health;
        him.hp = ROSTER[him.id].health;
        him.charge = 0;
        const p: Pad = i % every < every - 1 ? hold(...loop[Math.floor(i / every) % loop.length]) : emptyPad();
        p[him.x > me.x ? 'right' : 'left'] = true;
        // He starts with his hands down, then holds block for good.
        step(w, [p, i > 20 ? hold('block') : NONE]);
        wrong ||= broken(w) ?? '';
        for (const e of w.events) if (e.type === 'hit' && e.side === 0) {
          if (e.combo === 1) from = i;
          most = Math.max(most, e.combo);
          if (i - from > longest) { longest = i - from; line = loop.map((b) => b.join('+')).join(' '); }
        }
        // Steps in a row in which he could do nothing at all, guard breaks included.
        last = HELPLESS.has(him.state) ? last + 1 : 0;
        locked = Math.max(locked, last);
      }
    }
    check(`${name || id}: every combo has an end`, !wrong && most <= 60 && longest < 420 && locked < 700, wrong || `most ${most} hits, longest ${longest} steps (${line}), helpless for ${locked}`);
  }
}

/** From here on his hands are up: a long step, and what the two walk towards each other before he has seen it. */
const GUARD_FROM = 150;

/** How far his first light blow gets, with the step he makes: further off he had better keep his hands up. */
const armOf = (me: FighterId, him: FighterId) => {
  const { hits: [first], motion } = ROSTER[me].moves.light1;
  const { hurt } = ROSTER[him];
  return first.box.x + first.box.w + (motion?.[0]?.vx ?? 0) * first.to + hurt.x + hurt.w;
};

/** Blocking what he saw a while ago and hitting back has to beat hammering one button, and only blocking has to fail. */
export function defence() {
  title('Is blocking worth it');
  const hammer: Script = (w, i) => {
    const p = i % 9 < 4 ? hold('light') : emptyPad();
    p[w.fighters[1].x > w.fighters[0].x ? 'right' : 'left'] = true;
    return p;
  };
  const answer = (delay: number): Script => {
    const past: boolean[] = [];
    return (w, i) => {
      const [him, me] = w.fighters;
      past.push(Math.abs(him.x - me.x) < GUARD_FROM);
      const close = past.length > delay ? past.shift()! : past[0];
      // Out of a block he hits back at once: he feels that, he doesn't have to see it.
      const mine = me.state === 'blockstun' ? me.stun < 6 && him.move === 'light4' && him.t > 11 && Math.abs(him.x - me.x) < armOf(me.id, him.id) : me.state === 'attack' && me.move !== 'light4';
      if (mine) return i % 6 < 3 ? hold('light') : NONE;
      // Next to someone who hammers, the hands stay up until he has blocked the string.
      return close ? hold('block') : hold(him.x > me.x ? 'right' : 'left');
    };
  };
  /** How many of these matches the one who blocks wins. */
  const won = (list: readonly FighterId[], id: FighterId, n: number) => Array.from({ length: n }, (_, k) => {
    const w = newMatch({ fighters: [list[k % list.length], id], seed: k });
    place(w, 200, 330 + k);
    play(w, 20000, hammer, answer(10 + (k % 4)), () => w.phase === 'over');
    return w.winner === 1 ? 1 : 0;
  }).reduce((a: number, b) => a + b, 0);
  withDummies(() => {
    const score = won([ONE, TWO], ONE, 20);
    check('blocking and answering beats hammering', score >= 18, `${score} of 20`);
  });
  // For the real ones this is a matter of their numbers too, so more than half is enough. If it fails, look at reach and push first.
  const scores = FIGHTER_IDS.map((id) => won(FIGHTER_IDS, id, 8));
  check('for each of the real ones too', scores.every((n) => n > 5), `of 8: ${FIGHTER_IDS.map((id, i) => `${id} ${scores[i]}`).join(', ')}`);
  const lost = FIGHTER_IDS.filter((id) => {
    const w = ring(id, id, 40);
    play(w, 2400, hammer, () => hold('block'), () => w.fighters[1].state === 'broken');
    return w.fighters[1].state !== 'broken';
  });
  check('someone who only blocks is broken in the end', !lost.length, lost.join(', '));
}

export function speed() {
  title('Speed');
  let slowest = 0;
  const each = ([['spider', 'null'], ['ping', 'cron'], ['adam', 'baud']] as Array<[FighterId, FighterId]>).map((pair) => {
    const w = newMatch({ fighters: pair, seed: 1, noClock: true });
    const [a, b] = [hands(1, 0, 1), hands(2, 1, 1)];
    const pads = Array.from({ length: 4000 }, (_, i) => [a(w, i), b(w, i)] as [Pad, Pad]);
    const t0 = performance.now();
    for (let i = 0; i < 20000; i++) {
      const t = performance.now();
      if (i % 2000 === 0) w.fighters.forEach((f) => (f.hp = 900));
      step(w, pads[i % 4000]);
      slowest = Math.max(slowest, performance.now() - t);
    }
    return (performance.now() - t0) / 20000;
  });
  const most = Math.max(...each);
  check('a step takes less than 0.02 ms', most < 0.02, `${(most * 1000).toFixed(1)} µs, slowest single one ${slowest.toFixed(2)} ms`);
}
