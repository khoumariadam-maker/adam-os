// The CPU only knows what is on the screen, and only after a while; it hammers like a hand; the same seed is the same fight.
import {
  emptyPad, FIGHTER_IDS, newBrain, newMatch, step, think,
  type Brain, type Fighter, type Pad, type Side, type Skill, type World,
} from '../../../src/lib/games/fight';
import { beamer, masher } from '../bots';
import { check, title } from '../engine/kit';
import { cpu, pct, play } from './watch';

export const SKILLS: Skill[] = ['easy', 'normal', 'hard'];

/** Both fire at once, so the beams lock: how many of these the one who presses `rate` times a second wins. */
function locks(skill: Skill, rate: number, touch = false) {
  let [won, n] = [0, 0];
  FIGHTER_IDS.forEach((id, k) => {
    for (const side of [0, 1] as Side[]) {
      const me = (side ? 0 : 1) as Side;
      const w = newMatch({ fighters: [id, id], seed: k + 1, noClock: true });
      while (w.phase !== 'fight') step(w, [emptyPad(), emptyPad()]);
      w.fighters.forEach((f, i) => { f.x = i ? 360 : 200; f.charge = 100; });
      const brain = newBrain(side, skill, k * 31 + side + 1, 0, touch);
      const him = beamer(me, k + 5, rate);
      let winner: Side | null | undefined;
      for (let i = 0; i < 420 && winner === undefined; i++) {
        const shot = { ...emptyPad(), shot: i < 30 };
        const pads: [Pad, Pad] = [shot, { ...shot }];
        if (w.struggle) { pads[side] = think(brain, w); pads[me] = him(w); } else think(brain, w);
        step(w, pads);
        for (const e of w.events) if (e.type === 'struggleEnd') winner = e.winner;
      }
      if (winner === undefined) continue;
      n++;
      won += winner === me ? 1 : winner === null ? 0.5 : 0;
    }
  });
  return { rate: won / n, n };
}

export function struggles() {
  title('Two beams locked: how often a person wins against it');
  const want: Array<[Skill, number, number, number]> = [['easy', 3, 0, 0.3], ['easy', 5.5, 0.8, 1], ['normal', 4.5, 0, 0.3], ['normal', 7.5, 0.8, 1], ['hard', 6, 0, 0.3], ['hard', 10, 0.8, 1]];
  for (const [skill, rate, low, high] of want) {
    const r = locks(skill, rate);
    check(`${skill}, at ${rate} presses a second`, r.n === 16 && r.rate >= low && r.rate <= high, `wins ${pct(r.rate, 1)} of ${r.n}`);
  }
  const glass = locks('normal', 5.5, true);
  check('on a phone Normal gives in to 5.5 a second', glass.rate >= 0.8, `wins ${pct(glass.rate, 1)} of ${glass.n}, with keys ${pct(locks('normal', 5.5).rate, 1)}`);
}

export function honest() {
  title('Honest, repeatable, quick');
  const again = () => play(['adam', 'null'], 42, [cpu(0, 'hard', 7), cpu(1, 'normal', 8)]).hash;
  check('the same seed plays the same match', again() === again());
  check('another seed plays another one', again() !== play(['adam', 'null'], 42, [cpu(0, 'hard', 9), cpu(1, 'normal', 10)]).hash);

  // The opponent's buttons are behind a door that notes when it is opened.
  const peeks = new Set<string>();
  const guarded = (w: World, side: Side): World => {
    const him = new Proxy(w.fighters[side ? 0 : 1], {
      get(f, k) {
        if (k === 'pad' || k === 'pressed' || k === 'tap' || k === 'blockAge' || k === 'overHold') peeks.add(String(k));
        return f[k as keyof Fighter];
      },
    });
    return { ...w, fighters: side ? [him, w.fighters[1]] : [w.fighters[0], him] };
  };
  for (const id of FIGHTER_IDS) {
    const brain = newBrain(1, 'hard', 3);
    play(['spider', id], 5, [masher(0, 5), (w) => think(brain, guarded(w, 1))]);
  }
  check('it never looks at the other one\'s buttons', !peeks.size, Array.from(peeks).join(', '));

  // Whatever happens in the last few steps must not change what it does now: a blow, a beam, a body in the air.
  let early = 0;
  const lies = [{ state: 'attack', move: 'heavy' }, { state: 'attack', move: 'beam' }, { state: 'dash', move: null }, { state: 'overclock', move: null }] as const;
  for (const skill of SKILLS) for (const lie of lies) {
    const brains: Brain[] = [newBrain(1, skill, 11), newBrain(1, skill, 11)];
    const least = { easy: 26, normal: 16, hard: 10 }[skill];
    const w = newMatch({ fighters: ['adam', 'adam'], seed: 2, noClock: true });
    // Past the first second of round 1, when it only paces up and down on Easy and Normal.
    while (w.phase !== 'fight' || w.t < 90) {
      brains.forEach((b) => think(b, w));
      step(w, [emptyPad(), emptyPad()]);
    }
    for (let i = 0; i < least; i++) {
      const other = structuredClone(w);
      Object.assign(other.fighters[0], lie, { t: i, x: other.fighters[1].x - 40 });
      if (JSON.stringify(think(brains[0], w)) !== JSON.stringify(think(brains[1], other))) early++;
      step(w, [emptyPad(), emptyPad()]);
    }
  }
  check('it reacts no faster than a person', early === 0, early ? `${early} steps too early` : 'easy 26, normal 16, hard 10 steps or more');

  const w = newMatch({ fighters: ['ping', 'spider'], seed: 1 });
  const b: [Brain, Brain] = [newBrain(0, 'hard', 1), newBrain(1, 'hard', 2)];
  let [spent, n] = [0, 0];
  while (w.phase !== 'over' && w.time < 20000) {
    const t = performance.now();
    const pads: [Pad, Pad] = [think(b[0], w), think(b[1], w)];
    spent += performance.now() - t;
    n += 2;
    step(w, pads);
  }
  check('thinking costs next to nothing', spent / n < 0.05, `${((1000 * spent) / n).toFixed(1)} µs a step`);
}
