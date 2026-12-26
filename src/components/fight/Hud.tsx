'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { ROSTER, RULES, type FightEvent, type Side, type World } from '@/lib/games/fight';
import { BAND, FLOOR } from './art';
import { scoreOf } from './save';
import { Portrait } from './Sprite';
import type { Text } from './text';
import { COUNT_STEP, type Fight } from './useFight';

const INK = '2px 0 0 #0b0b10, -2px 0 0 #0b0b10, 0 2px 0 #0b0b10, 0 -2px 0 #0b0b10, 2px 2px 0 #0b0b10, -2px -2px 0 #0b0b10, 2px -2px 0 #0b0b10, -2px 2px 0 #0b0b10';
/** Digits stay pixel digits on an Arabic page. */
const DIGITS = { fontFamily: 'var(--font-pixel), monospace' };
const SIDES: Side[] = [0, 1];

/** Pops in at 1.5 times its size and settles on whole steps, like a sprite would. */
const POP: Keyframe[] = [
  { transform: 'scale(1.6)', opacity: 0.4 },
  { transform: 'scale(0.92)', opacity: 1, offset: 0.55 },
  { transform: 'scale(1)', opacity: 1 },
];

/** One line of text that appears, stays for some steps, and goes. Written straight into the page. */
class Line {
  left = 0;
  rank = 0;
  constructor(readonly el: HTMLElement) {}
  say(text: string, steps: number, tone: string, calm: boolean, rank = 0) {
    if (this.left > 0 && this.rank > rank) return;
    this.left = steps;
    this.rank = rank;
    this.el.textContent = text;
    this.el.style.color = tone;
    this.el.style.visibility = 'visible';
    if (!calm) this.el.animate?.(POP, { duration: 200, easing: 'steps(6, end)' });
  }
  hush() {
    if (this.left <= 0) return;
    this.left = 0;
    this.el.style.visibility = 'hidden';
  }
  step(n: number) {
    if (this.left <= 0) return;
    this.left -= n;
    if (this.left <= 0) {
      this.left = 1;
      this.hush();
    }
  }
}

/** Writes to the page only when a number really changed: this runs with every picture. */
const memo = () => {
  const last = new Map<string, string | number>();
  return (key: string, value: string | number, write: () => void) => {
    if (last.get(key) === value) return;
    last.set(key, value);
    write();
  };
};

/** Art pixels from the floor to just above a head. */
const HEAD = 92;
const TONE = { white: '#ffffff', gold: '#ffe55c', red: '#ff3a66', green: '#72ffb4', lavender: '#c3c6ed' };

interface HudProps {
  fight: Fight;
  ui: Text;
  px: string;
  ar: boolean;
  calm: boolean;
  /** CSS pixels per art pixel, and the picture's width: they decide the sizes. */
  u: number;
  width: number;
}

/**
 * Health, guard, charge, clock and the announcer. Player 1 is on the left in every language. React draws it once per
 * fight; from then on the numbers are moved by hand, so the game never waits for React.
 */
export const Hud: React.FC<HudProps> = ({ fight, ui, px, ar, calm, u, width }) => {
  const { bout, watch, hear, count } = fight;
  const root = useRef<HTMLDivElement>(null);
  const names = bout.ids.map((id) => ui.names[id]) as [string, string];
  const big = width >= 620;
  // Two people, or the same fighter twice: a small tag over each head says who is who.
  const tagged = bout.friend || bout.ids[0] === bout.ids[1];

  const say = useMemo(() => ({ ui, names, calm, ids: bout.ids }), [ui, calm, bout]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const find = (what: string) => box.querySelector(`[data-hud="${what}"]`) as HTMLElement;
    const line = (what: string) => new Line(find(what));
    const caller = line('caller');
    const under = line('under');
    const move = line('move');
    const digits = line('count');
    const toasts = SIDES.map((s) => line(`toast-${s}`));
    const combos = SIDES.map((s) => line(`combo-${s}`));
    const status = find('status');
    const clock = find('clock');
    const write = memo();
    let time = -1;
    let spoken = 0;

    const bar = (name: string, share: number) => {
      const el = box.querySelector(`[data-bar="${name}"]`) as HTMLElement;
      return (value: number, max: number) => {
        const v = Math.max(0, Math.min(1, value / max));
        write(name, Math.round(v * 400), () => ((el.firstElementChild as HTMLElement).style.transform = `scaleX(${v})`));
        return { el, v: v * share };
      };
    };
    const bars = SIDES.map((s) => ({ hp: bar(`hp-${s}`, 100), charge: bar(`charge-${s}`, 100), guard: bar(`guard-${s}`, 100), ghost: find(`ghost-${s}`) }));

    const tags = SIDES.map((s) => box.querySelector<HTMLElement>(`[data-hud="tag-${s}"]`));

    const frame = (w: World, camX: number) => {
      // Not over the face of a super.
      const cut = w.flash?.kind === 'super';
      if (tagged) write('tags', Number(cut), () => tags.forEach((t) => (t!.style.visibility = cut ? 'hidden' : '')));
      for (const s of SIDES) {
        const f = w.fighters[s];
        const x = Math.round((f.x - camX) * u + width / 2);
        // High in the air it waits under the bars.
        const y = Math.max(big ? 112 : 84, Math.round((FLOOR - HEAD - f.y) * u));
        if (tags[s]) write(`tag-${s}`, `${x},${y}`, () => (tags[s]!.style.transform = `translate(${x}px, ${y}px)`));
      }
      const speak = performance.now() - spoken > 1000;
      if (speak) spoken = performance.now();
      for (const s of SIDES) {
        const f = w.fighters[s];
        const full = ROSTER[f.id].health;
        const b = bars[s];
        const hp = b.hp(f.hp, full);
        const over = f.over > 0;
        const charge = b.charge(over ? f.over : f.charge, over ? RULES.OVERCLOCK_TIME : RULES.CHARGE_MAX);
        const guard = b.guard(f.guard, RULES.GUARD_MAX);
        write(`ghost-${s}`, Math.round((f.hpGhost / full) * 400), () => (b.ghost.style.transform = `scaleX(${Math.max(0, Math.min(1, f.hpGhost / full))})`));
        write(`hp-tone-${s}`, f.hp > full * 0.5 ? 2 : f.hp > full * 0.25 ? 1 : 0, () => (hp.el.dataset.tone = f.hp > full * 0.5 ? 'good' : f.hp > full * 0.25 ? 'worn' : 'low'));
        write(`charge-tone-${s}`, over ? 'over' : f.charge >= RULES.CHARGE_MAX ? 'full' : 'part', () => (charge.el.dataset.tone = over ? 'over' : f.charge >= RULES.CHARGE_MAX ? 'full' : 'part'));
        write(`guard-tone-${s}`, f.guard < 34 ? 'low' : 'good', () => (guard.el.dataset.tone = f.guard < 34 ? 'low' : 'good'));
        write(`pips-${s}`, f.wins, () => {
          const pips = find(`pips-${s}`);
          pips.setAttribute('aria-label', `${say.ui.rounds}: ${f.wins}`);
          Array.from(pips.children).forEach((p, i) => ((p as HTMLElement).dataset.on = String(i < f.wins)));
        });
        // A screen reader hears a number at most once per second.
        if (speak)
          for (const [name, m] of [['hp', hp], ['charge', charge], ['guard', guard]] as const) write(`${name}-now-${s}`, Math.round(m.v), () => m.el.setAttribute('aria-valuenow', String(Math.round(m.v))));
      }
      const secs = Math.ceil(w.clock / 60);
      write('clock', secs, () => {
        clock.textContent = String(secs);
        clock.dataset.low = String(secs <= 10);
      });

      // Words live in the fight's own time: they wait during a pause.
      const n = Math.max(0, Math.min(6, time < 0 || w.time < time ? 0 : w.time - time));
      if (w.time < time) [caller, under, move, ...toasts, ...combos].forEach((l) => l.hush());
      time = w.time;
      if (n) [caller, under, move, ...toasts, ...combos].forEach((l) => l.step(n));
      const three = Math.ceil(count.current / COUNT_STEP);
      write('three', three, () => {
        caller.el.style.opacity = three ? '0' : ''; // the count takes its place
        if (three) digits.say(String(three), 9999, TONE.white, say.calm, 1);
        else digits.hush();
      });
    };

    const onEvent = (e: FightEvent, w: World) => {
      const { ui: t, names: who, ids, calm: still } = say;
      const call = (text: string, steps: number, tone = TONE.white, rank = 5) => caller.say(text, steps, tone, still, rank);
      const tell = (text: string) => (status.textContent = text);
      switch (e.type) {
        case 'round': {
          const text = e.sudden ? t.sudden : e.round >= RULES.MAX_ROUNDS ? t.lastRound : t.roundN(e.round);
          under.hush();
          combos.forEach((c) => c.hush());
          call(text, RULES.INTRO, e.sudden ? TONE.red : TONE.white, 9);
          return tell(text);
        }
        case 'fight':
          return call(t.go, 44, TONE.gold, 9);
        case 'super': {
          const name = t.moves[ids[e.side]].super;
          caller.hush();
          under.hush();
          if (name) {
            // The band shows his face on his own side: the name takes the other one.
            move.el.style.marginLeft = e.side ? '' : '42%';
            move.el.style.marginRight = e.side ? '42%' : '';
            move.say(name, 100, e.side ? TONE.lavender : TONE.gold, still, 6);
          }
          return;
        }
        case 'overclock':
          return call(t.overclock, 80, TONE.gold, 6);
        case 'perfect':
          return toasts[e.side].say(t.perfect, 60, TONE.green, still, 4);
        case 'guardbreak':
          return toasts[e.side].say(t.guardBreak, 70, TONE.red, still, 5);
        case 'full':
          return toasts[e.side].say(t.full100, 60, TONE.gold, still, 2);
        case 'empty':
          // The CPU never needs to be told.
          if (e.side === 0 || fight.bout.friend) toasts[e.side].say(t.noCharge, 45, TONE.lavender, still, 1);
          return;
        case 'clash':
          return under.say(t.clash, 40, TONE.white, still, 1);
        case 'hit':
          if (e.combo >= 2) combos[e.side].say(t.hits(e.combo), 80, TONE.gold, still);
          return;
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
          const text = e.winner === null ? t.draw : t.wins(who[e.winner]);
          tell(`${text}. ${scoreOf(w).join(' – ')}`);
          if (e.winner === null) return under.say(t.draw, 90, TONE.white, still, 8);
          return under.say(f && f.hp >= ROSTER[f.id].health ? t.perfectRound : text, 100, TONE.gold, still, 8);
        }
      }
    };
    const stop = [watch(frame), hear(onEvent)];
    if (fight.world.current && fight.show.current) frame(fight.world.current, fight.show.current.camX);
    return () => stop.forEach((s) => s());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [say, watch, hear, count, u, width, tagged]);

  const wordy = { textShadow: INK, visibility: 'hidden' as const, fontWeight: ar ? 700 : undefined };
  const px16 = (size: number, least: number, most: number) => Math.round(Math.max(least, Math.min(most, size)));
  const h = { hp: px16(u * 6, 11, 18), charge: px16(u * 3.4, 7, 10), guard: px16(u * 1.6, 4, 5) };

  return (
    <div ref={root} dir="ltr" className="absolute inset-0 pointer-events-none overflow-hidden text-text">
      <div className={`absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start ${big ? 'gap-3 p-3' : 'gap-1.5 p-1.5'}`}>
        {SIDES.map((s) => (
          <div key={s} className={`min-w-0 flex gap-2 ${s ? 'flex-row-reverse order-3' : 'order-1'}`}>
            {big && (
              <div className="bg-panel2 border-2 border-slate shrink-0 self-start">
                <Portrait id={bout.ids[s]} mirror={s === 1} twin={s === 1 && bout.ids[0] === bout.ids[1]} />
              </div>
            )}
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className={`flex items-center gap-2 leading-none ${s ? 'flex-row-reverse' : ''}`}>
                <span className={`${px} truncate ${ar ? 'text-[13px] font-bold leading-4' : big ? 'text-[12px]' : 'text-[10px]'}`} style={{ textShadow: INK }} dir="auto">
                  {names[s]}
                </span>
                <span data-hud={`pips-${s}`} role="img" className={`flex gap-1 ${s ? 'mr-auto flex-row-reverse' : 'ml-auto'}`}>
                  {Array.from({ length: RULES.WINS }, (_, i) => (
                    <i key={i} data-on="false" className="block w-2.5 h-2.5 border-2 border-base bg-slate/40 outline outline-1 outline-slate data-[on=true]:bg-yellow data-[on=true]:outline-yellow" />
                  ))}
                </span>
              </div>
              <Bar name={`hp-${s}`} label={`${ui.health}, ${names[s]}`} side={s} height={h.hp}
                fill="[&>i]:data-[tone=good]:bg-green [&>i]:data-[tone=worn]:bg-yellow [&>i]:data-[tone=low]:bg-red" ghost />
              <Bar name={`charge-${s}`} label={`${ui.charge}, ${names[s]}`} side={s} height={h.charge} cells={RULES.CHARGE_MAX / RULES.SHOT_COST}
                fill={`[&>i]:data-[tone=part]:bg-lavender [&>i]:data-[tone=full]:bg-yellow [&>i]:data-[tone=over]:bg-red data-[tone=full]:border-yellow data-[tone=over]:border-red ${calm ? '' : '[&>b]:data-[tone=full]:animate-[fight-shine_1.4s_steps(12)_infinite]'}`} />
              <Bar name={`guard-${s}`} label={`${ui.guard}, ${names[s]}`} side={s} height={h.guard} thin
                fill="[&>i]:data-[tone=good]:bg-slate [&>i]:data-[tone=low]:bg-red" />
            </div>
          </div>
        ))}
        <div className="order-2 bg-base border-2 border-slate text-center self-start" style={{ minWidth: big ? 52 : 36 }}>
          <span data-hud="clock" role="timer" aria-label={ui.time} style={DIGITS} className={`block leading-none data-[low=true]:text-red ${big ? 'text-[24px] py-2' : 'text-[16px] py-1.5'}`}>
            60
          </span>
        </div>
      </div>

      {tagged &&
        SIDES.map((s) => (
          <span key={s} data-hud={`tag-${s}`} aria-hidden="true" className="absolute left-0 top-0">
            <b className={`absolute -translate-x-1/2 -translate-y-full px-1 py-0.5 border-2 border-base text-[12px] leading-none text-base ${s ? 'bg-red' : 'bg-yellow'}`} style={DIGITS}>
              {s + 1}
            </b>
          </span>
        ))}

      {SIDES.map((s) => (
        <div key={s} className={`absolute flex flex-col gap-1 ${s ? 'items-end text-right' : 'items-start text-left'}`} style={{ [s ? 'right' : 'left']: big ? 12 : 8, top: big ? 92 : 64, maxWidth: '48%' }}>
          <p data-hud={`toast-${s}`} dir="auto" className={`${px} leading-tight`} style={{ ...wordy, fontSize: px16(u * 6, 12, 18) }} />
          <p data-hud={`combo-${s}`} dir="auto" className={`${px} leading-tight whitespace-pre-line`} style={{ ...wordy, fontSize: px16(u * 9, 15, 26) }} />
        </div>
      ))}

      <div aria-hidden="true" className={`absolute inset-x-0 flex flex-col items-center px-2 text-center ${ar ? 'leading-tight' : 'leading-none gap-2'}`} style={{ top: big ? 'max(29%, 116px)' : 'max(29%, 70px)' }}>
        <p data-hud="caller" dir="auto" className={px} style={{ ...wordy, fontSize: px16(u * 17, 24, 56) }} />
        <p data-hud="under" dir="auto" className={px} style={{ ...wordy, fontSize: px16(u * 10, 16, 32) }} />
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 flex items-end justify-center px-2 text-center leading-none" style={{ top: BAND.top * u, height: (BAND.high - 4) * u }}>
        <p data-hud="move" dir="auto" className={px} style={{ ...wordy, fontSize: px16(u * 10, 16, 32) }} />
      </div>
      <p data-hud="count" aria-hidden="true" className="absolute inset-x-0 top-[38%] text-center leading-none" style={{ ...wordy, ...DIGITS, fontSize: px16(u * 26, 40, 84) }} />
      <p data-hud="status" role="status" className="sr-only" dir="auto" />
    </div>
  );
};

/** A bar that empties away from the clock. The first child is what moves. */
const Bar: React.FC<{ name: string; label: string; side: Side; height: number; fill: string; ghost?: boolean; cells?: number; thin?: boolean }> = ({ name, label, side, height, fill, ghost, cells, thin }) => {
  const grow = { transformOrigin: side ? 'left' : 'right' };
  return (
    <div
      data-bar={name}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={100}
      className={`relative overflow-hidden bg-base box-content ${thin ? 'border border-slate w-3/5' : 'border-2 border-slate'} ${side ? '' : 'self-end'} ${thin ? '' : 'w-auto self-stretch'} ${fill}`}
      style={{ height }}
    >
      <i className="absolute inset-0 block z-[1]" style={grow}>
        {!thin && <span className="absolute inset-x-0 top-0 block bg-white/40" style={{ height: 2 }} />}
      </i>
      {ghost && <u data-hud={`ghost-${side}`} className="absolute inset-0 block bg-text" style={grow} />}
      {cells && Array.from({ length: cells - 1 }, (_, i) => <span key={i} className="absolute inset-y-0 z-[3] w-px bg-base" style={{ left: `${((i + 1) * 100) / cells}%`, marginLeft: -1 }} />)}
      {cells && <b className="absolute inset-y-0 z-[2] block w-1/5 -left-1/4 bg-white/60" />}
    </div>
  );
};
