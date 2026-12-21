'use client';

import React, { useMemo, useRef, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSound } from '@/context/SoundContext';
import {
  copper, dailyBoard, emptyTraces, extend, grab, isDone, isSolved, levelBoard, LEVELS, netAtPad, starsFor, type Cell, type Traces,
} from '@/lib/games/router';
import { useItemSelection } from '@/lib/deep-link';
import { readJSON, writeStorage } from '@/lib/storage';
import { award } from '@/lib/trophies';
import { Window } from '../Window';

const KEY = 'adam_os_router_v1';
const TROPHY_BOARDS = 5;

// The board is a real object, so it looks the same in both themes. Every net also has a letter.
const NET = ['#ff6b8f', '#ffe55c', '#8fb4ff', '#ffffff', '#ffa94d', '#d9a3ff', '#5ef0e0', '#c3f06a'];
const BOARD_BG = '#0f4a30';
const BOARD_LINE = '#1c6b48';
const letter = (i: number) => String.fromCharCode(65 + i);
const CELL = 40;

interface Saved {
  /** Best (shortest) copper per board id. */
  done: Record<string, number>;
  level: number;
}
const load = (): Saved => {
  const s = readJSON<Partial<Saved>>(KEY, {});
  const done: Record<string, number> = {};
  Object.entries(s.done ?? {}).forEach(([k, v]) => {
    if (typeof v === 'number') done[k] = v;
  });
  const level = typeof s.level === 'number' && s.level >= 1 && s.level <= LEVELS ? Math.floor(s.level) : 1;
  return { done, level };
};

const UI = {
  en: {
    intro: 'Join the pads with the same letter. Traces cannot cross or run under chips. Use as little copper as you can.',
    level: (n: number) => `Board ${n}`,
    pick: 'Choose a board',
    daily: 'Board of the day',
    prev: 'Previous board', next: 'Next board', clear: 'Clear', solve: 'Show one trace',
    copper: 'Copper', best: 'Best', ref: 'Reference', nets: 'Nets',
    won: (n: number) => `All nets routed: ${n} of 3 stars.`,
    shorter: 'A shorter layout exists. Can you find it?',
    perfect: 'As short as the reference layout. Clean work!',
    board: 'Circuit board. Arrow keys move, Enter picks up or drops a trace, Delete removes it.',
    help: 'Drag from a pad. On a keyboard: arrows, Enter, Delete.',
    pad: (l: string) => `pad ${l}`, trace: (l: string) => `trace ${l}`, chip: 'chip', empty: 'empty',
    cell: (r: number, c: number, what: string) => `Row ${r}, column ${c}: ${what}`,
    drawing: (l: string) => `drawing ${l}`,
    routed: (l: string) => `Net ${l} connected`,
    stars: (n: number) => `${n} of 3 stars`,
  },
  ar: {
    intro: 'صِل بين النقاط ذات الحرف نفسه. لا يجوز أن تتقاطع المسارات أو تمر تحت الرقائق. استعمل أقل قدر من النحاس.',
    level: (n: number) => `لوحة ${n}`,
    pick: 'اختر لوحة',
    daily: 'لوحة اليوم',
    prev: 'اللوحة السابقة', next: 'اللوحة التالية', clear: 'مسح', solve: 'أظهر مسارًا',
    copper: 'النحاس', best: 'الأفضل', ref: 'المرجع', nets: 'الشبكات',
    won: (n: number) => `وُصلت كل الشبكات: ${n} من 3 نجوم.`,
    shorter: 'يوجد حل أقصر. هل تجده؟',
    perfect: 'بقصر الحل المرجعي. عمل نظيف!',
    board: 'لوحة إلكترونية. الأسهم للتحرك، وEnter لبدء المسار أو إنهائه، وDelete لحذفه.',
    help: 'اسحب من إحدى النقاط. بلوحة المفاتيح: الأسهم وEnter وDelete.',
    pad: (l: string) => `نقطة ${l}`, trace: (l: string) => `مسار ${l}`, chip: 'رقاقة', empty: 'فارغ',
    cell: (r: number, c: number, what: string) => `الصف ${r}، العمود ${c}: ${what}`,
    drawing: (l: string) => `رسم ${l}`,
    routed: (l: string) => `تم توصيل الشبكة ${l}`,
    stars: (n: number) => `${n} من 3 نجوم`,
  },
} as const;

export const RouterWindow: React.FC = () => {
  const { lang } = useLanguage();
  const ui = UI[lang];
  const px = lang === 'ar' ? 'font-body' : 'font-pixel';
  const { react } = useMascot();
  const { playClick, playPop, playDownloadFanfare } = useSound();

  const [saved, setSaved] = useState<Saved>(load);
  const [mode, setMode] = useState<'level' | 'daily'>('level');
  const board = useMemo(() => (mode === 'daily' ? dailyBoard(new Date()) : levelBoard(saved.level)), [mode, saved.level]);
  const [traces, setTraces] = useState<Traces>(() => emptyTraces(board));
  const [cursor, setCursor] = useState<Cell>(board.nets[0].a);
  const [held, setHeld] = useState(-1); // net being drawn with the keyboard
  const [showCursor, setShowCursor] = useState(false);
  const [say, setSay] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef(-1);
  // The latest traces, so fast pointer moves between renders build on each other.
  const live = useRef(traces);

  const solved = isSolved(board, traces);
  const used = copper(traces);
  const best = saved.done[board.id];
  const stars = starsFor(board, used);

  const persist = (s: Saved) => {
    setSaved(s);
    writeStorage(KEY, JSON.stringify(s));
  };

  const [shownId, setShownId] = useState(board.id);
  if (shownId !== board.id) {
    // Another board was chosen: start it clean.
    setShownId(board.id);
    const t = emptyTraces(board);
    live.current = t;
    setTraces(t);
    setCursor(board.nets[0].a);
    setHeld(-1);
    setSay('');
  }

  const goTo = (level: number) => {
    playClick();
    setMode('level');
    persist({ ...saved, level: Math.max(1, Math.min(LEVELS, level)) });
  };
  useItemSelection('router', (item) => {
    if (item === 'daily') setMode('daily');
  });

  const apply = (next: Traces) => {
    const prev = live.current;
    if (next === prev) return;
    live.current = next;
    setTraces(next);
    const joined = next.findIndex((t, i) => isDone(board, i, t) && !isDone(board, i, prev[i]));
    if (joined < 0) return;
    playPop();
    setSay(ui.routed(letter(joined)));
    if (!isSolved(board, next)) return;
    const len = copper(next);
    const first = saved.done[board.id] === undefined;
    if (first || len < saved.done[board.id]) {
      const done = { ...saved.done, [board.id]: len };
      persist({ ...saved, done });
      if (Object.keys(done).length >= TROPHY_BOARDS) award('router');
    }
    playDownloadFanfare();
    react(len <= board.par ? 'cool' : 'celebrating', undefined, 2400);
  };

  const cellAt = (e: React.PointerEvent): Cell => {
    const r = svg.current!.getBoundingClientRect();
    const f = (v: number, size: number) => Math.max(0, Math.min(board.size - 1, Math.floor((v / size) * board.size)));
    return f(e.clientY - r.top, r.height) * board.size + f(e.clientX - r.left, r.width);
  };

  /** Walks net `i` to `c` one cell at a time (a fast drag skips cells). */
  const drawTo = (i: number, c: Cell) => {
    let t = live.current;
    for (let guard = 0; guard < board.size * 2; guard++) {
      const head = t[i][t[i].length - 1];
      if (head === undefined || head === c) break;
      const dx = (c % board.size) - (head % board.size);
      const dy = Math.floor(c / board.size) - Math.floor(head / board.size);
      const stepX = dx ? head + Math.sign(dx) : -1;
      const stepY = dy ? head + Math.sign(dy) * board.size : -1;
      const order = Math.abs(dx) >= Math.abs(dy) ? [stepX, stepY] : [stepY, stepX];
      const before = t;
      for (const s of order) {
        if (s < 0) continue;
        t = extend(board, t, i, s);
        if (t !== before) break;
      }
      if (t === before) break;
    }
    apply(t);
  };

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    setShowCursor(false);
    setHeld(-1);
    const c = cellAt(e);
    setCursor(c);
    const g = grab(board, live.current, c);
    drag.current = g.net;
    if (g.net < 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    playClick();
    apply(g.traces);
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag.current >= 0) drawTo(drag.current, cellAt(e));
  };
  const onUp = () => {
    drag.current = -1;
  };

  const describe = (c: Cell): string => {
    const pad = netAtPad(board, c);
    const net = traces.findIndex((t) => t.includes(c));
    const what = pad >= 0 ? ui.pad(letter(pad)) : board.blocked[c] ? ui.chip : net >= 0 ? ui.trace(letter(net)) : ui.empty;
    return ui.cell(Math.floor(c / board.size) + 1, (c % board.size) + 1, what);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const { size } = board;
    const x = cursor % size;
    const y = Math.floor(cursor / size);
    const to: Record<string, Cell> = {
      ArrowLeft: x > 0 ? cursor - 1 : cursor,
      ArrowRight: x < size - 1 ? cursor + 1 : cursor,
      ArrowUp: y > 0 ? cursor - size : cursor,
      ArrowDown: y < size - 1 ? cursor + size : cursor,
    };
    if (e.key in to) {
      e.preventDefault();
      setShowCursor(true);
      const c = to[e.key];
      if (held >= 0) {
        const next = extend(board, live.current, held, c);
        if (next === live.current) return; // blocked: stay where the trace ends
        apply(next);
        setCursor(c);
        if (isDone(board, held, next[held])) setHeld(-1);
        else setSay(`${describe(c)}, ${ui.drawing(letter(held))}`);
        return;
      }
      setCursor(c);
      setSay(describe(c));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setShowCursor(true);
      if (held >= 0) {
        setHeld(-1);
        return;
      }
      const g = grab(board, live.current, cursor);
      if (g.net < 0) return;
      apply(g.traces);
      setHeld(g.net);
      setSay(ui.drawing(letter(g.net)));
    } else if (e.key === 'Escape' && held >= 0) {
      e.preventDefault();
      setHeld(-1);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      const pad = netAtPad(board, cursor);
      const net = pad >= 0 ? pad : live.current.findIndex((t) => t.includes(cursor));
      setHeld(-1);
      if (net >= 0) apply(live.current.map((t, i) => (i === net ? [] : t)));
    }
  };

  const showOne = () => {
    const i = board.nets.findIndex((_, n) => !isDone(board, n, live.current[n]));
    if (i < 0) return;
    playClick();
    const path = board.solution[i];
    // Clear whatever is in the way of the reference trace, then lay it.
    apply(live.current.map((t, j) => (j === i ? path : t.some((c) => path.includes(c)) ? [] : t)));
  };

  const S = board.size * CELL;
  const mid = (c: Cell) => `${((c % board.size) + 0.5) * CELL},${(Math.floor(c / board.size) + 0.5) * CELL}`;

  return (
    <Window id="router">
      <div className="flex flex-col gap-3">
        <p className="text-[13px] text-textDim">{ui.intro}</p>

        <div className={`flex flex-wrap items-center gap-2 ${px} text-[10px]`}>
          <button aria-label={ui.prev} disabled={mode === 'level' && saved.level <= 1} onClick={() => goTo(saved.level - 1)} className="win9x-button w-11 h-11 disabled:opacity-40">
            <span aria-hidden="true" className="rtl:inline-block rtl:rotate-180">◀</span>
          </button>
          <select
            aria-label={ui.pick}
            value={mode === 'daily' ? 'daily' : saved.level}
            onChange={(e) => (e.target.value === 'daily' ? setMode('daily') : goTo(Number(e.target.value)))}
            className="win9x-box-recessed bg-panel2 text-text px-2 h-11 flex-1 min-w-0"
          >
            <option value="daily">{ui.daily}</option>
            {Array.from({ length: LEVELS }, (_, i) => (
              <option key={i} value={i + 1}>
                {ui.level(i + 1)}
                {saved.done[`level-${i + 1}`] !== undefined ? ' ✓' : ''}
              </option>
            ))}
          </select>
          <button aria-label={ui.next} disabled={mode === 'level' && saved.level >= LEVELS} onClick={() => goTo(mode === 'daily' ? saved.level : saved.level + 1)} className="win9x-button w-11 h-11 disabled:opacity-40">
            <span aria-hidden="true" className="rtl:inline-block rtl:rotate-180">▶</span>
          </button>
          <button aria-pressed={mode === 'daily'} onClick={() => { playClick(); setMode('daily'); }} className={`${mode === 'daily' ? 'win9x-button-spidey' : 'win9x-button'} px-3 h-11 inline-flex items-center gap-2`}>
            <PixelIcon name="calendar" /> {ui.daily}
          </button>
        </div>

        <div
          role="application"
          aria-label={ui.board}
          tabIndex={0}
          dir="ltr"
          onKeyDown={onKey}
          onBlur={() => setShowCursor(false)}
          className="win9x-box-recessed p-1 w-full max-w-[400px] mx-auto"
        >
          <svg
            ref={svg}
            viewBox={`0 0 ${S} ${S}`}
            className="block w-full select-none cursor-crosshair"
            style={{ touchAction: 'none', background: BOARD_BG }}
            aria-hidden="true"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {board.blocked.map((b, c) => {
              const x = (c % board.size) * CELL;
              const y = Math.floor(c / board.size) * CELL;
              return b ? (
                <g key={c} shapeRendering="crispEdges">
                  {[8, 18, 28].map((o) => (
                    <React.Fragment key={o}>
                      <rect x={x + 1} y={y + o} width={38} height={4} fill="#b0b3bc" />
                    </React.Fragment>
                  ))}
                  <rect x={x + 5} y={y + 4} width={30} height={32} fill="#15151f" />
                  <rect x={x + 9} y={y + 8} width={4} height={4} fill="#4a4a5a" />
                </g>
              ) : (
                <circle key={c} cx={x + CELL / 2} cy={y + CELL / 2} r={3} fill={BOARD_LINE} />
              );
            })}
            {traces.map((t, i) => t.length > 1 && (
              <g key={i} fill="none" strokeLinecap="square" strokeLinejoin="miter">
                <polyline points={t.map(mid).join(' ')} stroke="#0b0b10" strokeWidth={15} />
                <polyline points={t.map(mid).join(' ')} stroke={NET[i]} strokeWidth={isDone(board, i, t) ? 10 : 7} />
              </g>
            ))}
            {board.nets.map((n, i) =>
              [n.a, n.b].map((c) => {
                const [x, y] = mid(c).split(',').map(Number);
                return (
                  <g key={c} data-pad={letter(i)}>
                    <rect x={x - 14} y={y - 14} width={28} height={28} fill={NET[i]} stroke="#0b0b10" strokeWidth={3} shapeRendering="crispEdges" />
                    <text x={x} y={y + 6} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily="monospace" fill="#0b0b10">
                      {letter(i)}
                    </text>
                  </g>
                );
              })
            )}
            {showCursor && (
              <rect x={(cursor % board.size) * CELL + 2} y={Math.floor(cursor / board.size) * CELL + 2} width={CELL - 4} height={CELL - 4} fill="none" stroke="#ffffff" strokeWidth={3} strokeDasharray={held >= 0 ? undefined : '6 4'} />
            )}
          </svg>
        </div>
        <p className="sr-only" aria-live="polite">{say}</p>

        <dl className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px]">
          {[
            [ui.nets, `${traces.filter((t, i) => isDone(board, i, t)).length}/${board.nets.length}`],
            [ui.copper, String(used)],
            [ui.ref, String(board.par)],
            [ui.best, best === undefined ? '-' : String(best)],
          ].map(([k, v]) => (
            <div key={k} className="flex gap-1.5">
              <dt className="text-lavender">{k}</dt>
              <dd dir="ltr">{v}</dd>
            </div>
          ))}
        </dl>

        <div role="status" className="min-h-11 text-[13px]">
          {solved ? (
            <div className="flex flex-wrap items-center gap-3">
              <span role="img" aria-label={ui.stars(stars)} className="inline-flex gap-0.5">
                {[0, 1, 2].map((i) => <PixelIcon key={i} name="star" className={i < stars ? '' : 'grayscale opacity-30'} />)}
              </span>
              <span className="text-green">{ui.won(stars)}</span>
              <span className="text-textDim">{stars === 3 ? ui.perfect : ui.shorter}</span>
              {mode === 'level' && saved.level < LEVELS && (
                <button onClick={() => goTo(saved.level + 1)} className={`win9x-button-spidey px-4 min-h-11 ${px} text-[10px]`}>
                  {ui.next}
                </button>
              )}
            </div>
          ) : (
            <span className="text-textDim">{ui.help}</span>
          )}
        </div>

        <div className={`flex gap-2 ${px} text-[10px]`}>
          <button
            onClick={() => {
              playClick();
              setHeld(-1);
              apply(emptyTraces(board));
            }}
            className="win9x-button px-3 min-h-11 inline-flex items-center gap-2"
          >
            <PixelIcon name="restart" /> {ui.clear}
          </button>
          <button onClick={showOne} disabled={solved} className="win9x-button px-3 min-h-11 inline-flex items-center gap-2 disabled:opacity-40">
            <PixelIcon name="info" /> {ui.solve}
          </button>
        </div>
      </div>
    </Window>
  );
};
