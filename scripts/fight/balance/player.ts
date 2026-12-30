// A stand-in for somebody who plays Fight.exe decently, to measure the fighters with. It shares nothing with the CPU, so
// the two make different mistakes: it knows the strings by heart, blocks half of what it saw a quarter of a second ago,
// throws things from afar, charges when there is time, changes when it is full and ends a string with its final.
import { emptyPad, FIGHTER_IDS, RULES, specFor, type Button, type MoveId, type Pad, type Side, type World } from '../../../src/lib/games/fight';
import { seeded } from '../../../src/lib/games/random';
import type { Bot } from '../bots';

/** Presses one after the other: l and h, j for a jump, d for a dash. The same list for all eight. */
const STRINGS = ['llll', 'lllh', 'llh', 'llh', 'lhjllh', 'lhjlllh', 'hhh', 'hhl', 'hl', 'll'];
const KEYS: Record<string, Button> = { l: 'light', h: 'heavy' };
const SLOW = 15;
/** How far the first blow of a string goes, as he would know it from playing: the box, and half of the other one. */
const ARM = Object.fromEntries(FIGHTER_IDS.map((id) => [id, (move: MoveId, form: boolean) => {
  const m = specFor(id, form, move);
  return Math.max(...m.hits.map((h) => h.box.x + h.box.w)) + 9;
}]));
const FREE = new Set(['idle', 'walk', 'back', 'block', 'charge', 'crouch']);

export function player(side: Side, seed: number): Bot {
  const rnd = seeded(seed * 19 + 5);
  const past: Array<{ state: string; form: boolean }> = [];
  let doing: 'in' | 'string' | 'block' | 'far' | 'charge' | 'change' | 'back' = 'in';
  let left = 0;
  let line = '';
  let at = 0;
  let wait = 0;
  let key: Button | null = null;
  let keyLeft = 0;
  let judged = false;
  let out = -1;
  /** Down and shot is the special. */
  let low = false;
  const press = (k: Button, steps = 3) => { key = k; keyLeft = steps; };
  return (w: World): Pad => {
    const p = emptyPad();
    const me = w.fighters[side];
    const him = w.fighters[side ? 0 : 1];
    const gap = Math.abs(me.x - him.x);
    const to: Button = him.x > me.x ? 'right' : 'left';
    const from: Button = to === 'left' ? 'right' : 'left';
    past.push({ state: him.state, form: him.form });
    const saw = past.length > SLOW ? past.shift()!.state : 'idle';
    const done = () => {
      if (key && keyLeft-- > 0) {
        p[key] = true;
        if (low) p.charge = true;
      } else {
        key = null;
        low = false;
      }
      return p;
    };
    if (w.phase !== 'fight') return p;
    if (me.state === 'strain') {
      p.light = w.time % 10 < 5;
      return p;
    }
    // Caught in a long one: out of it now and then.
    if (me.combo.hits > 2 && out < 0) out = rnd() < 0.2 ? 6 : 999;
    if (!me.combo.hits) out = -1;
    if (out >= 0 && out < 999 && out-- === 0) { out = 999; press('dash'); }
    if (saw !== 'attack') judged = false;
    else if (!judged && FREE.has(me.state)) {
      judged = true;
      if (gap < 110 && rnd() < 0.55) [doing, left] = ['block', 16 + rnd() * 16];
    }
    const free = FREE.has(me.state);
    if (doing === 'string') {
      // The next press belongs to the blow before it, once that has landed. Nobody goes on for long against a block.
      if (--wait > 0) return done();
      const swinging = me.state === 'attack' || me.state === 'crouch' || me.state === 'dash' || me.state === 'chase' || me.state === 'air' || me.y > 0;
      if (at > 0 && !swinging) [doing, left] = ['in', 0];
      // The press became the flight after him, or was too early for a blow: up there and next to him, he presses again.
      else if (at > 1 && line[at - 1] !== 'j' && line[at - 1] !== 'd' && me.y > 0 && me.state === 'air' && !key) {
        if (gap < ARM[me.id]('airLight', me.form) && Math.abs(him.y - me.y) < 26) { press(KEYS[line[at - 1]]); wait = 7; }
      } else if (at === 0 || (me.state === 'attack' && me.touched === 'hit' && !key) || line[at - 1] === 'j' || line[at - 1] === 'd') {
        const end = me.state === 'attack' && at === 2 && !line.includes('j') && me.touched === 'hit';
        if (end && me.form && me.charge >= RULES.COST.final[1] && me.move !== 'heavy3' && rnd() < 0.3) {
          press('super');
          [doing, left] = ['block', 60];
        } else if (at >= line.length) [doing, left] = ['back', 8];
        else if (line[at] === 'j') { press('up', 8); p[to] = true; at++; wait = 9; }
        else if (line[at - 1] === 'j' && (me.y < 14 || Math.abs(him.y - me.y) > 26 || gap > ARM[me.id]('airLight', me.form)) && me.state !== 'attack') { p[to] = me.y > 0; return done(); }
        else { press(KEYS[line[at]]); at++; wait = 7; }
      } else if (me.touched === 'block' && rnd() < 0.1) [doing, left] = ['block', 14];
      if (me.y > 0) p[to] = true;
      return done();
    }
    if (free && --left <= 0) {
      const r = rnd();
      const lying = him.state === 'down' || him.state === 'launched' || him.state === 'rise';
      if (!me.form && !me.rest && me.charge >= RULES.CHARGE_MAX && (gap > 120 || lying)) [doing, left] = ['change', 60];
      else if (gap < 62 && !lying) {
        if (r < 0.8) {
          line = STRINGS[Math.floor(rnd() * STRINGS.length)];
          if (gap > ARM[me.id](line[0] === 'l' ? 'light1' : 'heavy', me.form)) [doing, left] = ['in', 6];
          else { doing = 'string'; at = 0; wait = 0; }
        } else [doing, left] = r < 0.93 ? ['block', 18] : ['back', 16];
      } else if (lying && gap < 170 && me.charge >= RULES.COST.special[me.form ? 1 : 0] && r < 0.3) {
        // Time to lay something down for when he gets up.
        [doing, left, low] = ['far', 22, true];
        press('shot');
      } else if (gap > 45 && gap < 125 && !lying && r < 0.2) {
        // Over his hands: up, forward, and a string on the way down.
        doing = 'string'; line = rnd() < 0.5 ? 'jllh' : 'jlllh'; at = 0; wait = 0;
      } else if (gap > 110 && r < 0.42) {
        const pays = me.charge >= RULES.COST.special[me.form ? 1 : 0] + (me.form ? 20 : 0);
        if (pays && r < 0.2) { doing = 'far'; left = 22; low = r > 0.1; press('shot'); } else [doing, left] = me.form ? ['in', 20] : ['charge', 40 + rnd() * 50];
      } else if (gap > 90 && gap < 150 && r < 0.6) { press('dash'); p[to] = true; if (rnd() < 0.6) { doing = 'string'; line = 'dl'; at = 1; wait = 5; } else [doing, left] = ['in', 14]; }
      else [doing, left] = ['in', 12 + rnd() * 12];
    }
    if (doing === 'in') p[to] = gap > 34;
    else if (doing === 'back') p[from] = true;
    else if (doing === 'block') p.block = true;
    else if (doing === 'charge' || doing === 'change') p.charge = true;
    // Somebody comes at him: nobody goes on charging.
    if (doing === 'charge' && (gap < 80 || saw === 'dash')) left = 0;
    return done();
  };
}
