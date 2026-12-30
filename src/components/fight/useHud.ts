'use client';

import { useEffect, useMemo, type RefObject } from 'react';
import { ROSTER, RULES, type FightEvent, type FighterId, type Side, type World } from '@/lib/games/fight';
import { BAND, digitsPath, FINAL_BAND, FLOOR } from './art';
import { Calls, Line, memo, TONE } from './hud-lines';
import { namedMove } from './move-names';
import { ltr } from './names';
import { scoreOf } from './save';
import { moveName, type Text } from './text';
import { COUNT_STEP, type Fight } from './useFight';

export const SIDES: Side[] = [0, 1];
/** Art pixels from his feet: just above his head, and where his face begins and ends. */
const HEAD = 92;
const FACE = { top: 90, low: 50, half: 20 };
/** In the form the meter is a clock of so many seconds. In the last few it blinks. */
const FORM_SECS = RULES.FORM_TIME / 60;
const LATE = 5;

interface Hud {
  fight: Fight;
  root: RefObject<HTMLDivElement>;
  ui: Text;
  calm: boolean;
  /** CSS pixels per art pixel, and the picture's size. */
  u: number;
  width: number;
  high: number;
  big: boolean;
  /** The thumb controls lie over the picture. */
  thumbs: boolean;
  /** A small tag over each head says who is who. */
  tagged: boolean;
}

/** Everything on the bars that moves. React draws them once per fight; from then on this writes the numbers by hand. */
export function useHud({ fight, root, ui, calm, u, width, high, big, thumbs, tagged }: Hud) {
  const { bout, watch, hear, count } = fight;
  const say = useMemo(() => ({ ui, calm, ids: bout.ids }), [ui, calm, bout]);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const { ui: t, ids, calm: still } = say;
    const find = (what: string) => box.querySelector(`[data-hud="${what}"]`) as HTMLElement;
    const caller = new Line(find('caller'));
    const under = new Line(find('under'));
    const move = new Line(find('move'));
    const digits = new Line(find('count'));
    const calls = SIDES.map((s) => new Calls(box.querySelector(`[data-call="${s}"]`)!));
    const combos = SIDES.map((s) => new Line(find(`combo-${s}`)));
    const lines = [caller, under, move, ...calls, ...combos];
    const words = SIDES.map((s) => find(`words-${s}`));
    const tags = SIDES.map((s) => box.querySelector<HTMLElement>(`[data-hud="tag-${s}"]`));
    const status = find('status');
    const clock = find('clock');
    const face = find('digits');
    const struggle = box.querySelector<HTMLElement>('[data-struggle]')!;
    const write = memo();
    let time = -1;
    let spoken = 0;

    const bar = (name: string) => {
      const el = box.querySelector(`[data-bar="${name}"]`) as HTMLElement;
      return (value: number, max: number) => {
        const v = Math.max(0, Math.min(1, value / max));
        write(name, Math.round(v * 400), () => ((el.firstElementChild as HTMLElement).style.transform = `scaleX(${v})`));
        return { el, v: v * 100 };
      };
    };
    const bars = SIDES.map((s) => ({ hp: bar(`hp-${s}`), charge: bar(`charge-${s}`), guard: bar(`guard-${s}`), ghost: find(`ghost-${s}`), form: find(`form-${s}`) }));

    // The small calls hang under the bars. Somebody flying up there has the first right to the place: then they move down.
    const page = box.getBoundingClientRect();
    const zones = words.map((el) => {
      el.style.transform = '';
      const r = el.getBoundingClientRect();
      return { left: r.left - page.left, right: r.right - page.left, top: r.top - page.top, high: Math.max(r.height, 40) };
    });
    const spots = zones.map((z) => [0, high * 0.42 - z.top, high * 0.68 - z.top]);
    const at = [0, 0];

    const place = (w: World, camX: number, camY: number) => {
      // Not over the face of a super.
      const cut = w.flash?.kind === 'super' || w.flash?.kind === 'final';
      if (tagged) write('tags', Number(cut), () => tags.forEach((el) => (el!.style.visibility = cut ? 'hidden' : '')));
      const faces = w.fighters.map((f) => {
        const x = (f.x - camX) * u + width / 2;
        return { left: x - FACE.half * u, right: x + FACE.half * u, top: (FLOOR + camY - f.y - FACE.top) * u, low: (FLOOR + camY - f.y - FACE.low) * u };
      });
      for (const s of SIDES) {
        const f = w.fighters[s];
        const x = Math.round((f.x - camX) * u + width / 2);
        // High in the air it waits under the bars.
        const y = Math.max(big ? 112 : 84, Math.round((FLOOR + camY - HEAD - f.y) * u));
        if (tags[s]) write(`tag-${s}`, `${x},${y}`, () => (tags[s]!.style.transform = `translate(${x}px, ${y}px)`));
        if (calls[s].left <= 0 && combos[s].left <= 0) continue;
        const z = zones[s];
        const free = (dy: number) => faces.every((h) => h.right < z.left || h.left > z.right || h.low < z.top + dy || h.top > z.top + dy + z.high);
        if (!free(spots[s][at[s]])) at[s] = Math.max(0, spots[s].findIndex(free));
        write(`words-${s}`, at[s], () => (words[s].style.transform = at[s] ? `translateY(${Math.round(spots[s][at[s]])}px)` : ''));
      }
    };

    const beams = (w: World) => {
      const now = w.struggle;
      write('struggle', now ? 1 : 0, () => {
        struggle.style.visibility = now ? 'visible' : 'hidden';
        if (!now) return;
        lines.forEach((l) => l.hush());
        status.textContent = `${t.struggle}. ${t.pushHow}.`;
      });
      if (!now) return;
      const share = (Math.max(-1, Math.min(1, now.lead)) + 1) / 2;
      write('lead', Math.round(share * 200), () => {
        find('lead').style.transform = `scaleX(${share})`;
        find('notch').style.left = `${share * 100}%`;
        struggle.setAttribute('aria-valuenow', String(Math.round(share * 100)));
      });
      const first = Math.abs(now.lead) < 0.08 ? '' : now.lead > 0 ? '0' : '1';
      write('ahead', first, () => {
        struggle.dataset.lead = first || 'even';
        // Two of the same: the name would not say which.
        const who = first === '' ? '' : ids[0] === ids[1] ? `${t.player(Number(first) + 1)}` : t.ahead(ids[Number(first)]);
        find('ahead').textContent = who || '\u00a0';
        struggle.setAttribute('aria-valuetext', who);
      });
    };

    const frame = (w: World, camX: number, camY: number) => {
      place(w, camX, camY);
      beams(w);
      const speak = performance.now() - spoken > 1000;
      if (speak) spoken = performance.now();
      for (const s of SIDES) {
        const f = w.fighters[s];
        const full = ROSTER[f.id].health;
        const b = bars[s];
        const hp = b.hp(f.hp, full);
        const charge = b.charge(f.charge, RULES.CHARGE_MAX);
        const guard = b.guard(f.guard, RULES.GUARD_MAX);
        const ghost = Math.max(0, Math.min(1, f.hpGhost / full));
        write(`ghost-${s}`, Math.round(ghost * 400), () => (b.ghost.style.transform = `scaleX(${ghost})`));
        const health = f.hp > full * 0.5 ? 'good' : f.hp > full * 0.25 ? 'worn' : 'low';
        write(`hp-tone-${s}`, health, () => (hp.el.dataset.tone = health));
        const meter = f.form ? 'over' : f.charge >= RULES.CHARGE_MAX ? 'full' : f.rest > 0 ? 'rest' : 'part';
        write(`charge-tone-${s}`, meter, () => (charge.el.dataset.tone = meter));
        write(`guard-tone-${s}`, f.guard < 34 ? 'low' : 'good', () => (guard.el.dataset.tone = f.guard < 34 ? 'low' : 'good'));
        // The clock of the form, with its name (and the seconds, where there is room). Its last seconds go dim and bright once per second: seen, but no flash.
        const secs = f.form ? Math.ceil((f.charge / RULES.CHARGE_MAX) * FORM_SECS) : -1;
        write(`form-${s}`, big ? secs : Math.sign(secs), () => (b.form.textContent = secs < 0 ? '' : big ? `${t.forms[f.id]} ${ltr(secs)}` : t.forms[f.id]));
        const dim = !still && f.form && secs <= LATE && w.time % 60 < 30;
        write(`blink-${s}`, Number(dim), () => (charge.el.dataset.dim = b.form.dataset.dim = String(dim)));
        write(`pips-${s}`, f.wins, () => {
          const pips = find(`pips-${s}`);
          pips.setAttribute('aria-label', `${t.rounds}: ${f.wins}`);
          Array.from(pips.children).forEach((p, i) => ((p as HTMLElement).dataset.on = String(i < f.wins)));
        });
        // A screen reader hears a number at most once per second.
        if (!speak) continue;
        for (const [name, m] of [['hp', hp], ['charge', charge], ['guard', guard]] as const) write(`${name}-now-${s}`, Math.round(m.v), () => m.el.setAttribute('aria-valuenow', String(Math.round(m.v))));
        write(`charge-text-${s}`, f.form ? 1 : 0, () => (f.form ? charge.el.setAttribute('aria-valuetext', t.forms[f.id]) : charge.el.removeAttribute('aria-valuetext')));
      }
      const left = Math.ceil(w.clock / 60);
      write('clock', left, () => {
        clock.textContent = String(left);
        face.dataset.low = String(left <= 10);
        face.firstElementChild!.setAttribute('d', digitsPath(left));
      });

      // Words live in the fight's own time: they wait during a pause.
      const n = Math.max(0, Math.min(6, time < 0 || w.time < time ? 0 : w.time - time));
      if (w.time < time) lines.forEach((l) => l.hush());
      time = w.time;
      if (n) lines.forEach((l) => l.step(n));
      const three = Math.ceil(count.current / COUNT_STEP);
      write('three', three, () => {
        caller.el.style.opacity = three ? '0' : ''; // the count takes its place
        if (three) digits.say(String(three), 9999, TONE.white, still, 1);
        else digits.hush();
      });
    };

    const onEvent = (e: FightEvent, w: World) => {
      const call = (text: string, steps: number, tone = TONE.white, rank = 5) => caller.say(text, steps, tone, still, rank);
      const small = (side: Side, text: string, tone: string, rank: number, steps = 60) => calls[side].say(text, steps, tone, still, rank);
      const tell = (text: string) => (status.textContent = text);
      const mine = (side: Side) => side === 0 || bout.friend;
      switch (e.type) {
        case 'round': {
          const text = e.sudden ? t.sudden : e.round >= RULES.MAX_ROUNDS ? t.lastRound : t.roundN(e.round);
          [under, ...calls, ...combos].forEach((l) => l.hush());
          call(text, RULES.INTRO, e.sudden ? TONE.red : TONE.white, 9);
          return tell(text);
        }
        case 'fight':
          return call(t.go, 44, TONE.gold, 9);
        case 'super':
        case 'final': {
          caller.hush();
          under.hush();
          // At the bottom of the band, which is twice as high for a final.
          const band = e.type === 'final' ? FINAL_BAND : BAND;
          Object.assign(move.el.parentElement!.style, { top: `${band.top * u}px`, height: `${(band.high - 4) * u}px` });
          // The band shows his face on his own side: the name takes the other one, beside the thumbs.
          move.el.style.marginLeft = e.side ? (thumbs ? '20%' : '') : '42%';
          move.el.style.marginRight = e.side ? '42%' : thumbs ? '25%' : '';
          return move.say(moveName(t, ids[e.side], e.type), e.type === 'final' ? 128 : 100, e.side ? TONE.lavender : TONE.gold, still, 6);
        }
        case 'overclock':
          return call(t.overclock, RULES.FORM_AT - 4, TONE.white, 6);
        case 'form': {
          const name = t.forms[ids[e.side]];
          caller.hush();
          call(name, 84, TONE.gold, 6);
          return tell(`${t.names[ids[e.side]]}: ${name}`);
        }
        case 'cooldown':
          return small(e.side, t.formOver, TONE.lavender, 1);
        case 'perfect':
          return small(e.side, t.perfect, TONE.green, 4);
        case 'guardbreak':
          return small(e.side, t.guardBreak, TONE.red, 5, 70);
        case 'escape':
          return small(e.side, t.escape, TONE.green, 4);
        case 'chase':
          return small(e.side, t.chase, TONE.white, 2);
        case 'wall':
          // `side` is the body. The praise goes to whoever threw it.
          return e.level >= RULES.WALL_LEVELS ? small((1 - e.side) as Side, t.wallBreak, TONE.gold, 5, 75) : undefined;
        case 'full':
          return mine(e.side) ? small(e.side, t.full100, TONE.gold, 2) : undefined;
        case 'empty':
          // The CPU never needs to be told.
          return mine(e.side) ? small(e.side, t.noCharge, TONE.lavender, 1, 45) : undefined;
        case 'clash':
          return under.say(t.clash, 40, TONE.white, still, 1);
        case 'hit': {
          const m = namedMove(e, w);
          if (m) small(e.side, moveName(t, ids[e.side], m), m === 'super' || m === 'final' ? TONE.gold : TONE.white, m === 'super' || m === 'final' ? 6 : 3);
          if (e.combo >= 2) combos[e.side].say(t.hits(e.combo), 80, TONE.gold, still);
          return;
        }
        case 'combo':
          if (e.hits >= 3) combos[e.side].say(`${t.hits(e.hits)}\n${t.damage(Math.round(e.damage))}`, 75, TONE.white, true);
          return;
        case 'ko':
          under.hush();
          move.hush();
          return call(t.ko, 100, TONE.red, 9);
        case 'timeup':
          return call(t.timeUp, 90, TONE.white, 9);
        case 'roundEnd': {
          const f = e.winner === null ? null : w.fighters[e.winner];
          const text = e.winner === null ? t.draw : t.wins(ids[e.winner] as FighterId);
          tell(`${text}. ${scoreOf(w).join(' – ')}`);
          return under.say(f && f.hp >= ROSTER[f.id].health ? t.perfectRound : text, 100, f ? TONE.gold : TONE.white, still, 8);
        }
      }
    };
    const stop = [watch(frame), hear(onEvent)];
    const { current: s } = fight.show;
    if (fight.world.current && s) frame(fight.world.current, s.camX, s.camY);
    return () => {
      stop.forEach((f) => f());
      // Another language or another size: nobody would take these words away again.
      [digits, ...lines].forEach((l) => l.hush());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [say, watch, hear, count, u, width, high, big, thumbs, tagged]);
}
