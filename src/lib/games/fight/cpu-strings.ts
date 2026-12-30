// Strings of blows, button by button. A string is written in letters, and each one is a press:
//   l light   h heavy   d down+H, up   w down+L, the sweep   M hold H   s shot   p down+S   b hold S   S super or final
//   j jump after him   c vanish after him   > dash on   . let go, and hit again before he is himself
// Which move a press becomes is the engine's business (TREE in fighters/parts.ts), so "llh" is everybody's first mix.
import { aloft, can, canAct, flying, rnd, saving, tap, walk, type Now, type Tap } from './cpu-brain';
import { reach } from './cpu-reach';
import { specFor } from './roster';
import type { MoveId } from './types';

/** A string from the ones he knows; he likes the hardest best. In the air: how it goes on up there. */
export function anyString(n: Now): string {
  const { b, hands, style, me } = n;
  if (me.y > 0) return airEnd(n);
  let total = 0;
  const weight = (level: number) => (level > hands.knows ? 0 : level === hands.knows ? 3 : 1 + level / 3);
  for (const [level] of style.strings) total += weight(level);
  let at = rnd(b) * total;
  for (const [level, route] of style.strings) if ((at -= weight(level)) < 0) return route;
  return 'll';
}

/** What he does with someone he has caught in the air. */
export function airEnd(n: Now): string {
  const { b, hands, his } = n;
  if (hands.knows < 2) return rnd(b) < 0.5 ? 'l' : 'll';
  // Close to a wall he sends him into it, else down or away as he likes.
  const r = rnd(b);
  if (r < (his < 150 ? 0.6 : 0.35)) return 'llh';
  return hands.knows > 3 ? 'lllh' : 'lh';
}

const FIRST: Record<string, MoveId> = { l: 'light1', h: 'heavy', d: 'launch', w: 'sweep', M: 'heavy', s: 'shot', p: 'special', b: 'beam', S: 'super' };
const BUTTON: Record<string, Tap> = { l: 'light', a: 'light', h: 'heavy', d: 'heavy', w: 'light', M: 'heavy', s: 'shot', p: 'shot', b: 'shot', S: 'super', '>': 'dash', c: 'dash' };
/** Held buttons go on until the big one has come out of the small one. */
const HELD: Record<string, { small: MoveId; into: MoveId }> = { M: { small: 'heavy', into: 'smash' }, b: { small: 'shot', into: 'beam' } };

/** Presses the button of a letter. */
function press(n: Now, letter: string) {
  const { b, me, out } = n;
  const held = HELD[letter];
  if (held) {
    // Down and nothing else until it is the big one; a finger that is still up from before comes first.
    const key = BUTTON[letter];
    if (b.finger[key] >= 0) b.finger[key] = 2;
    return;
  }
  const key = BUTTON[letter];
  // Pressed already, and it waits for its turn: once is enough.
  if (!me.own.typed.some((p) => p.b === key)) tap(b, key);
  if ((letter === 'd' || letter === 'w' || letter === 'p') && b.finger[BUTTON[letter]] > 0) out.charge = true;
}

/** One blow of the string has begun, or he has left the floor, or is there again: on to the next letter. */
function advance(n: Now) {
  const { b, me, hands } = n;
  const p = b.plan;
  p.i++;
  p.stage = 0;
  p.t = 0;
  if (me.state !== 'attack') return;
  // Now and then the thread is lost, more often late in a string.
  if (p.i > 1 && rnd(b) < hands.drop) p.route = p.route.slice(0, p.i);
}

/** It landed. Is this the moment for something big? Asked once per blow. */
function crown(n: Now) {
  const { b, me, hands, style, seen } = n;
  const p = b.plan;
  if (!me.move || p.route[p.i] === 'S') return;
  const kind = me.form ? 'final' : 'super';
  const list = me.form ? style.ends.final : style.ends.super;
  if (!list.includes(me.move) || !can(me, kind) || saving(n)) return;
  // Not on the first touch: there is more to get out of the string first. Unless it would be the end of him.
  const last = seen.hp < 420;
  const late = me.form && me.charge < 58;
  const next = p.route[p.i];
  const deep = (p.i > 1 ? 0.55 : 0.25) + (next ? 0 : 0.3) + (last || late ? 0.4 : 0);
  if (rnd(b) < hands.big * deep) p.route = p.route.slice(0, p.i) + 'S';
}

/** It was blocked: finish it to wear his guard down, stop, or end with something else. */
function held(n: Now) {
  const { b, me, style, hands } = n;
  const p = b.plan;
  const m = specFor(me.id, me.form, me.move!);
  const has = (press: 'light' | 'heavy') => m.next?.some((l) => l.press === press && l.need !== 'hit');
  const r = rnd(b);
  let on = '';
  if (r < 0.42 * style.poke && has('light')) on = 'l';
  else if (r < 0.62 && has('heavy') && hands.knows > 1) on = 'h';
  else if (r < 0.7 && !saving(n) && me.charge > 60 && can(me, 'shot') && m.cancel?.into.includes('shot')) on = rnd(b) < 0.5 ? 's' : 'p';
  p.route = p.route.slice(0, p.i) + on;
}

/** Carries the string on. True when it is over. */
export function string(n: Now): boolean {
  const { b, me, out, gap, toward, w } = n;
  const p = b.plan;
  if (p.route === '?') p.route = anyString(n);
  const attacking = me.state === 'attack' && !!me.move;
  if (attacking && (me.move !== b.move || me.t < b.moveT)) {
    const big = HELD[p.route[p.i]];
    if (!big || me.move !== big.small || p.t > 40) advance(n);
  }
  const want = p.route[p.i];
  if (want === 'j' && flying(me)) advance(n);
  else if (want === 'c' && me.state === 'chase') advance(n);
  else if (want === '>' && me.state === 'dash') advance(n);
  else if (want === '.' && canAct(me)) advance(n);

  const next = p.route[p.i];
  if (attacking) return swinging(n, next);
  if (!next) return true;
  if (me.state === 'chase' || w.flash) return false;
  if (next === 'c') {
    if (me.chaseLeft <= 0) return true;
    tap(b, 'dash');
    return false;
  }
  if (me.state === 'dash') {
    // A dash goes over into the lunge or the ram.
    const r = reach(me.id, next === 'h' ? 'ram' : 'lunge', me.form);
    if (toward > 0) out.right = true;
    else out.left = true;
    if (me.t > 3 && gap < r.far) press(n, next);
    return false;
  }
  if (me.y > 0 || flying(me)) return above(n, next);
  if (!canAct(me)) return me.state !== 'land';

  // Standing: the first blow of it, or the first one after a pause. Get close enough, then hit.
  if (p.i > 0 && p.route[p.i - 1] !== '.') return true;
  const first = FIRST[next] ?? 'light1';
  const far = reach(me.id, first, me.form).far;
  if (gap > Math.min(far - 4, first === 'heavy' && next === 'M' ? 92 : 999)) {
    walk(n, toward, true);
    return p.t > 45;
  }
  press(n, next);
  return p.t > 60;
}

/** In the middle of a blow: does the next one fit? */
function swinging(n: Now, want: string | undefined): boolean {
  const { b, me, out, toward } = n;
  const p = b.plan;
  const m = specFor(me.id, me.form, me.move!);
  if (want && HELD[want] && me.move === HELD[want].small) {
    press(n, want);
    return false;
  }
  if (me.touched === 'block' && p.stage < 1) {
    p.stage = 1;
    held(n);
    return false;
  }
  if (me.touched === 'hit' && p.stage < 2) {
    p.stage = 2;
    crown(n);
    return false;
  }
  const next = p.route[p.i];
  if (!next) return false;
  if (next === 'l' || next === 'h') {
    const link = m.next?.find((l) => l.press === (next === 'l' ? 'light' : 'heavy'));
    if (!link || me.t < link.from - 4) return false;
    const touched = me.touched === 'hit' || (link.need !== 'hit' && me.touched === 'block');
    // Nobody hit: sometimes the hand goes on anyway.
    const over = me.t > reach(me.id, me.move!, me.form).last + 1;
    if (touched || (link.need === 'none' && over && rnd(b) < 0.02)) press(n, next);
    return false;
  }
  if (me.touched === 'no') return false;
  if (next === 'c') {
    if (me.chaseLeft > 0) tap(b, 'dash');
    return false;
  }
  if (next === '.' || me.t < (m.cancel?.from ?? 99) - 3) return false;
  if (next === 'j') {
    if (me.touched !== 'hit') p.route = p.route.slice(0, p.i);
    else {
      out.up = true;
      walk(n, toward, true);
    }
  } else if (next === '>') {
    walk(n, toward, true);
    tap(b, 'dash');
  } else press(n, next);
  return false;
}

/** Off the floor: after him, and hit when he is about level. */
function above(n: Now, next: string): boolean {
  const { b, me, gap, toward } = n;
  const p = b.plan;
  if (next !== 'l' && next !== 'h') return true;
  const r = reach(me.id, next === 'l' ? 'airLight' : 'airHeavy', me.form);
  const up = n.oy - me.y;
  if (!aloft(me)) walk(n, gap < 16 ? 0 : toward, true);
  if (me.state === 'crouch' || me.state === 'backdash') return false;
  if (gap < r.far + 4 && up < r.high - 4 && up > r.low - 60) press(n, next);
  return p.t > 50;
}
