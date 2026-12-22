'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { skinStrip } from '@/components/mascot/recolour';
import { endingTime, FLIGHT_ANIMS, follow, newShow, type Show } from '@/components/threadline/actor';
import { ZONE_M, ZONES, zoneAt } from '@/components/threadline/journey';
import { ART_H, drawScene, makeArt, stageSize, type Art, type Sprites } from '@/components/threadline/scene';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { useSound } from '@/context/SoundContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { metres, newWorld, preview, score, step, STEP, type World } from '@/lib/games/threadline';
import { useGameLoop } from '@/lib/hooks/useGameLoop';
import { readStorage, writeStorage } from '@/lib/storage';
import { award } from '@/lib/trophies';
import { Window } from '../Window';

const KEY = 'adam_os_threadline_best';
const TROPHY_M = 200;
const ltr = (s: string) => `\u2066${s}\u2069`;

const UI = {
  en: {
    how: 'Hold to shoot a thread and swing. Let go to fly. Red ceiling is too hot to hold.',
    keys: 'Hold: space bar, mouse or touch.',
    start: 'Start', again: 'Again', resume: 'Resume', paused: 'Paused',
    fall: 'You ran out of thread.', crash: 'Straight into the hardware.',
    dist: 'Distance', bits: 'Bits', score: 'Score', best: 'Best',
    record: 'New record!',
    zone: 'Zone', zones: 'Zones reached', from: (m: number) => `from ${m} m`,
    canvas: 'Pixel Spider swinging through the inside of a computer',
    over: (m: number, s: number) => `${m} m, score ${s}.`,
  },
  ar: {
    how: 'اضغط مطولًا لإطلاق خيط والتأرجح، وارفع يدك لتطير. السقف الأحمر ساخن ولا يُمسك.',
    keys: 'الضغط: مفتاح المسافة أو الفأرة أو اللمس.',
    start: 'ابدأ', again: 'مرة أخرى', resume: 'تابع', paused: 'متوقفة مؤقتًا',
    fall: 'نفد منك الخيط.', crash: 'اصطدمت بالعتاد مباشرة.',
    dist: 'المسافة', bits: 'البتات', score: 'النقاط', best: 'الأفضل',
    record: 'رقم قياسي جديد!',
    zone: 'المنطقة', zones: 'المناطق التي وصلت إليها', from: (m: number) => `من ${ltr(`${m} m`)}`,
    canvas: 'العنكبوت يتأرجح داخل حاسوب',
    over: (m: number, s: number) => `${ltr(`${m} m`)}، النقاط ${s}.`,
  },
} as const;

/** 'ending' is the moment after a crash, before the result covers the picture. */
type Phase = 'ready' | 'playing' | 'paused' | 'ending' | 'over';

export const ThreadlineWindow: React.FC = () => {
  const { lang } = useLanguage();
  const ui = UI[lang];
  const px = lang === 'ar' ? 'font-body' : 'font-pixel';
  const { settings } = useSettings();
  const { react } = useMascot();
  const { playSwing, playPop, playThud, playDownloadFanfare, playBoing } = useSound();
  const { windows, activeWindowId } = useWindowManager();
  const calm = !!useReducedMotion();

  const [phase, setPhase] = useState<Phase>('ready');
  const [hud, setHud] = useState({ m: 0, bits: 0 });
  const [best, setBest] = useState(() => Math.max(0, Number(readStorage(KEY)) || 0));
  const [record, setRecord] = useState(false);

  // The start screen shows the furthest zone you have reached.
  const reached = Math.min(ZONES.length - 1, Math.floor(best / ZONE_M));
  const world = useRef<World>();
  world.current ??= reached ? preview(7, reached * ZONE_M + 60) : newWorld(7);
  const hold = useRef(false);
  const show = useRef<Show>(newShow());
  const art = useRef<Art | null>(null);
  const sprites = useRef<Sprites>({});
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  // The picture in art pixels, and how many screen pixels each one gets.
  const [view, setView] = useState({ w: 427, k: 1, dpr: 1 });

  const draw = useCallback(() => {
    const g = canvas.current?.getContext('2d');
    if (!g) return;
    art.current ??= makeArt();
    world.current && drawScene(g, art.current, world.current, show.current, view.w, sprites.current, best, calm);
  }, [view.w, best, calm]);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  // He plays in whatever he is wearing.
  useEffect(() => {
    let live = true;
    FLIGHT_ANIMS.forEach((a) =>
      skinStrip(settings.mascotSkin, a).then(
        (src) => {
          const img = new Image();
          img.onload = () => {
            if (!live) return;
            sprites.current[a] = img;
            drawRef.current();
          };
          img.src = src;
        },
        () => undefined
      )
    );
    return () => {
      live = false;
    };
  }, [settings.mascotSkin]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const size = () => {
      const dpr = window.devicePixelRatio || 1;
      const { w, k } = stageSize(el.clientWidth - 8, Math.max(240, window.innerHeight - 230), dpr);
      setView((v) => (v.w === w && v.k === k && v.dpr === dpr ? v : { w, k, dpr }));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    window.addEventListener('resize', size);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', size);
    };
  }, []);
  useEffect(() => draw(), [draw, phase]);

  // The zones further on are painted a picture at a time while nothing else is going on.
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const next = () => {
      art.current ??= makeArt();
      if (art.current.scenery.more()) id = setTimeout(next, 60);
    };
    id = setTimeout(next, 400);
    return () => clearTimeout(id);
  }, []);

  const end = () => {
    const w = world.current;
    if (!w) return;
    const s = score(w);
    const isRecord = metres(w) > best;
    setHud({ m: metres(w), bits: w.bitsTaken });
    setRecord(isRecord);
    if (isRecord) {
      setBest(metres(w));
      writeStorage(KEY, String(metres(w)));
    }
    if (metres(w) >= TROPHY_M) award('swinger');
    hold.current = false;
    setPhase('ending');
    playThud();
    if (isRecord && s > 20) {
      playDownloadFanfare();
      react('flex', undefined, 2400);
    } else react('cry', undefined, 2000);
  };

  const win = windows.threadline;
  const front = win.isOpen && !win.isMinimized && activeWindowId === 'threadline';
  const running = phase === 'playing';
  useGameLoop(
    (running || phase === 'ending') && front,
    STEP,
    () => {
      const w = world.current;
      if (!w) return;
      if (w.dead) {
        w.events = [];
        follow(show.current, w, best, calm);
        if (show.current.deadAge > endingTime(w)) setPhase('over');
        return;
      }
      step(w, hold.current);
      follow(show.current, w, best, calm);
      w.events.forEach((e) => {
        if (e === 'attach') playSwing();
        else if (e === 'release') playBoing();
        else if (e === 'bit') playPop();
        else if (e === 'dead') end();
      });
      const m = metres(w);
      if (m !== hud.m || w.bitsTaken !== hud.bits) setHud({ m, bits: w.bitsTaken });
    },
    draw
  );

  // Losing the front (another window, a hidden tab) pauses the run instead of ending it.
  useEffect(() => {
    if (phase === 'ending' && !front) setPhase('over');
    if (phase !== 'playing') return;
    if (!front) setPhase('paused');
    const onHide = () => document.hidden && setPhase('paused');
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [front, phase]);

  const play = useCallback(() => {
    if (phase !== 'paused') {
      world.current = newWorld(Math.floor(Math.random() * 1e9));
      show.current = newShow();
      setHud({ m: 0, bits: 0 });
      setRecord(false);
    }
    hold.current = false;
    setPhase('playing');
    stage.current?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => {
    if (!front) return;
    const isKey = (e: KeyboardEvent) => e.key === ' ' || e.key === 'ArrowUp';
    const down = (e: KeyboardEvent) => {
      if (!isKey(e) || (e.target as HTMLElement).closest('button, a, input, textarea, select')) return;
      e.preventDefault();
      if (e.repeat) return;
      if (running) hold.current = true;
      else if (phase !== 'ending') play();
    };
    const up = (e: KeyboardEvent) => {
      if (isKey(e)) hold.current = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [front, running, phase, play]);

  const zone = zoneAt(world.current.x);
  const stats: Array<[string, string]> = [
    [ui.zone, ZONES[zone][lang]],
    [ui.dist, `${hud.m} m`],
    [ui.bits, String(hud.bits)],
    [ui.score, String(hud.m + hud.bits * 2)],
    [ui.best, best ? `${best} m` : '-'],
  ];

  return (
    <Window id="threadline">
      <div className="flex flex-col gap-3">
        <dl className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[12px]">
          {stats.map(([k, v]) => (
            <div key={k} className="flex gap-1.5">
              <dt className="text-lavender">{k}</dt>
              <dd dir={k === ui.zone ? undefined : 'ltr'}>{v}</dd>
            </div>
          ))}
        </dl>
        <div
          ref={stage}
          tabIndex={-1}
          data-phase={phase}
          data-zone={zone}
          className="win9x-box-recessed p-1 relative theme-dark outline-none flex justify-center bg-[#0b0d26]"
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (!running || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            hold.current = true;
          }}
          onPointerUp={() => (hold.current = false)}
          onPointerCancel={() => (hold.current = false)}
          style={{ touchAction: running ? 'none' : 'manipulation' }}
        >
          <canvas ref={canvas} role="img" aria-label={ui.canvas} width={view.w} height={ART_H} data-scale={view.k} className="block select-none shrink-0" style={{ width: (view.w * view.k) / view.dpr, height: (ART_H * view.k) / view.dpr, imageRendering: 'pixelated' }} />
          {!running && phase !== 'ending' && (
            <div className="absolute inset-1 bg-black/25 flex flex-col items-center justify-end p-4 text-center text-text">
              <div className="win9x-box-raised bg-panel px-4 py-3 flex flex-col items-center gap-3 max-w-full">
              <div role="status" className="space-y-1">
                {phase === 'over' && (
                  <>
                    <p className="text-[13px]">{world.current?.dead === 'crash' ? ui.crash : ui.fall}</p>
                    <p className={`${px} text-[13px]`}>{ui.over(hud.m, hud.m + hud.bits * 2)}</p>
                    {record && <p className={`${px} text-[11px] text-yellow`}>{ui.record}</p>}
                  </>
                )}
                {phase === 'paused' && <p className={`${px} text-[13px]`}>{ui.paused}</p>}
                {phase === 'ready' && <p className="text-[13px] max-w-sm">{ui.how}</p>}
              </div>
              <button onClick={play} className={`win9x-button-spidey px-6 min-h-11 ${px} text-[12px]`}>
                {phase === 'ready' ? ui.start : phase === 'paused' ? ui.resume : ui.again}
              </button>
              </div>
            </div>
          )}
        </div>
        <ol aria-label={ui.zones} className="flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
          {ZONES.map((z, i) => (
            <li key={z.en} data-reached={i <= reached} className={`flex items-center gap-1.5 ${i <= reached ? '' : 'text-textDim'}`}>
              <span aria-hidden="true" className={`w-2 h-2 shrink-0 ${i <= reached ? 'bg-spidey' : 'win9x-box-recessed'}`} />
              {i <= reached ? z[lang] : ui.from(i * ZONE_M)}
            </li>
          ))}
        </ol>
        <p className="text-[12px] text-textDim">
          {phase === 'ready' ? '' : `${ui.how} `}
          {ui.keys}
        </p>
      </div>
    </Window>
  );
};
