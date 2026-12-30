// Shots of every sort, and two beams that lock.
import { RULES, SHOTS, type Shot, type World } from '../../../src/lib/games/fight';
import { ONE, TWO } from './dummy';
import { at, check, hits, hold, keys, near, NONE, play, ring, still, title, type Script } from './kit';

export const rich = (apart: number, form = false): World => {
  const w = ring(ONE, TWO, apart);
  w.fighters.forEach((f) => (f.charge = 100));
  w.fighters[0].form = form;
  return w;
};
const LOW_S = keys(['charge', 0, 4], ['shot', 1, 3]);
const BEAM: Script = () => hold('shot');
/** A bolt out of nowhere, on its way into someone. */
const bolt = (w: World, owner: 0 | 1): Shot => {
  const face = owner ? -1 : 1;
  return { id: w.nextId++, kind: 'adam:bolt', owner, x: w.fighters[1 - owner].x - face * 12, y: w.fighters[1 - owner].y + 40, vx: face * 5, vy: 0, face, t: 5, hitsLeft: 1, rest: 0, w: 14, h: 12, gone: null };
};

export function shots() {
  title('Things that fly');
  let w = rich(200);
  let h = play(w, 90, at({ 0: ['shot'] }), at({ 0: ['shot'] }));
  check('two bolts that meet cancel each other', h.count('clash') === 1 && hits(h).length === 0);
  w = rich(150);
  play(w, 100, at({ 0: ['shot'] }), still, () => w.shots.some((s) => w.fighters[1].x - s.x < 60));
  h = play(w, 30, still, at({ 0: ['dash'] }));
  check('a dash goes through a bolt', hits(h).length === 0);

  w = rich(150);
  h = play(w, 90, LOW_S);
  const mark = h.find('shoot', 0)!;
  check('a trap appears under the other one', mark.shot === 'adam:trap' && near(mark.x, 355, 1), `x ${mark.x}`);
  check('it glows for its delay, then it hurts', near(hits(h)[0]?.i - mark.i, 20, 1), `${hits(h)[0]?.i - mark.i} steps`);
  w = rich(150);
  h = play(w, 110, LOW_S, at({ 13: ['dash'] }, ['right']));
  check('when its time is over it turns into what comes after it', h.events.some((e) => e.type === 'shoot' && e.shot === 'adam:blaze') && h.count('fizzle') === 1 && !hits(h).length);
  h = play(rich(150, true), 90, LOW_S);
  check('a lob bursts on the floor', h.events.some((e) => e.type === 'shoot' && e.shot === 'adam:burst' && e.y > 0));

  w = rich(100, true);
  let far = 0;
  h = play(w, 110, at({ 0: ['shot'] }), still, () => { for (const s of w.shots) far = Math.max(far, s.x); });
  check('what returns hits on the way out and on the way back, and is caught', hits(h).length === 2 && far > 360 && w.shots.length === 0 && h.count('fizzle') === 0, `${hits(h).length} hits, out to ${far.toFixed(0)}`);
  const disc = SHOTS['adam:disc'];
  SHOTS['adam:disc'] = { ...disc, hit: { ...disc.hit, pull: 40 } };
  w = rich(100, true);
  let turned = -1;
  h = play(w, 110, at({ 0: ['shot'] }), still, (_v, i) => { if (turned < 0 && w.shots.some((s) => s.back)) turned = i; });
  SHOTS['adam:disc'] = disc;
  check('what returns and pulls goes straight home with its bite, and bites only once', hits(h).length === 1 && turned === hits(h)[0].i && w.shots.length === 0 && h.count('fizzle') === 0, `${hits(h).length} hits, turned at ${turned}`);

  w = rich(200);
  let wide = 0;
  h = play(w, 90, BEAM, still, () => { for (const s of w.shots) wide = Math.max(wide, s.w); });
  check('a beam grows to its full reach and hits again and again', wide === 520 && hits(h).length >= 3 && hits(h).every((e) => e.kind === 'beam'), `${hits(h).length} hits`);
  play(w, 90, still);
  check('and it ends', w.shots.length === 0 && w.fighters[0].state === 'idle');
  w = rich(200);
  h = play(w, 60, BEAM, at({ 14: ['shot'] }));
  check('a bolt that meets a beam loses', h.count('clash') === 1 && hits(h).some((e) => e.side === 0) && !hits(h).some((e) => e.side === 1));
  w = rich(200);
  play(w, 60, BEAM, still, () => w.shots.length > 0);
  w.fighters[1].safe = 60;
  play(w, 4, BEAM);
  const on = w.shots.length;
  w.shots.push({ ...bolt(w, 1), kind: 'adam:burst' });
  play(w, 12, BEAM);
  check('someone who is hit loses his beam', on === 1 && w.fighters[0].state === 'hurt' && w.shots.every((s) => s.kind !== 'adam:beam'), w.fighters[0].state);
}

const mash = (every: number): Script => (_w, i) => (i % every < every / 2 ? hold('shot') : NONE);
const lock = () => {
  const w = rich(200);
  const h = play(w, 60, BEAM, BEAM, () => !!w.struggle);
  return { w, h };
};

export function struggles() {
  title('Two beams');
  let { w, h } = lock();
  check('they lock in the middle', h.count('struggle') === 1 && w.fighters.every((f) => f.state === 'strain') && w.struggle!.at === 280);
  let steps = 0;
  h = play(w, 300, BEAM, BEAM, () => { steps++; return !w.struggle; });
  const thrown = w.fighters.every((f) => f.state === 'launched' && f.hp === f.hpGhost) && w.fighters[0].vx < 0 && w.fighters[1].vx > 0;
  check('nobody presses more: a tie after 240 steps, and both are thrown back', h.find('struggleEnd')?.winner === null && near(steps, 246, 6) && thrown, `${steps} steps`);

  ({ w } = lock());
  const hp = w.fighters[0].hp;
  let lead = 0;
  h = play(w, 300, BEAM, mash(8), () => { if (w.struggle) lead = w.struggle.lead; return !w.struggle; });
  const end = h.find('struggleEnd')!;
  check('whoever presses more wins it', end.winner === 1 && lead < -0.8 && h.count('mash', 1) > 5 && h.count('mash', 0) === 0, `after ${end.i} steps, ${h.count('mash', 1)} presses`);
  check('the loser gets 150 and a blast', hp - w.fighters[0].hp === 150 && w.fighters[0].state === 'launched' && w.fighters[0].pain.kind === 'blast' && w.fighters[1].state === 'idle');
  check('and the winner may go after him', w.fighters[1].chaseLeft > 30);
  const even = (form: boolean) => {
    const v = lock().w;
    v.fighters[0].form = form;
    return play(v, 300, mash(10), mash(10), () => !v.struggle).find('struggleEnd')?.winner;
  };
  check('with the same presses it is a tie, or the form wins', even(false) === null && even(true) === 0);

  // Whoever sees a beam coming has time to answer it, as long as he can pay for his own.
  const late = (from: number, charge = 100, forHow = 60) => {
    const v = rich(200);
    v.fighters[1].charge = charge;
    const heard = play(v, 70, BEAM, keys(['shot', from, forHow]), () => !!v.struggle);
    return { locked: !!v.struggle, hit: hits(heard).some((e) => e.side === 0) };
  };
  const seen = [0, 8, 16, 24].map((n) => late(n));
  check('a beam that is seen coming can be answered', seen.every((r) => r.locked && !r.hit), seen.map((r) => (r.locked ? 'locked' : r.hit ? 'hit' : 'neither')).join(', '));
  check('but not without the charge, nor with a tap, nor too late', [late(16, 20), late(20, 100, 5), late(60)].every((r) => !r.locked && r.hit));

  const nose = ring(ONE, TWO, 40);
  nose.fighters.forEach((f) => (f.charge = 100));
  play(nose, 60, BEAM, BEAM, () => !!nose.struggle);
  const began = !!nose.struggle;
  play(nose, 60, BEAM, BEAM);
  const [l, r] = nose.fighters.map((f) => f.x);
  check('nose to nose they lock too, and are pushed apart', began && !!nose.struggle && r - l > 90 && near(l + r, RULES.STAGE_W), `${r - l} px`);

  // Nothing leaves it stuck.
  const upset = (name: string, winner: 0 | null, what: (v: World) => void) => {
    const v = lock().w;
    play(v, 20, BEAM, BEAM);
    what(v);
    const heard = play(v, 60, still, still);
    const ends = heard.events.filter((e) => e.type === 'struggleEnd');
    const clean = !v.struggle && !v.fighters.some((f) => f.state === 'strain') && !v.shots.some((s) => s.kind === 'adam:beam');
    check(name, clean && ends.length === 1 && ends[0].type === 'struggleEnd' && ends[0].winner === winner);
  };
  upset('a blow from something else ends it, for the one who still stands', 0, (v) => v.shots.push(bolt(v, 0)));
  upset('so does the clock', null, (v) => { v.opts.noClock = false; v.clock = 3; });
  upset('and a knockout', null, (v) => { v.fighters[1].hp = 1; v.shots.push(bolt(v, 0)); });

  const up = rich(200);
  up.fighters.forEach((f) => { f.y = 70; f.state = 'fly'; f.own.aloft = true; });
  play(up, 60, BEAM, BEAM, () => !!up.struggle);
  play(up, 40, BEAM, BEAM);
  check('up there too, and nobody falls', !!up.struggle && up.fighters.every((f) => f.y > 50));
}
