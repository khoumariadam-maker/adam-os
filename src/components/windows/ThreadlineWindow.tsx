'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { DEFAULT_ANIMS, SPRITE_GEOMETRY, swingFrame, type AnimName } from '@/components/mascot/anims';
import { skinStrip } from '@/components/mascot/recolour';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { useSound } from '@/context/SoundContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { fit } from '@/lib/games/canvas';
import { aim, metres, newWorld, PX_PER_M, score, step, STEP, VIEW, type World } from '@/lib/games/threadline';
import { useGameLoop } from '@/lib/hooks/useGameLoop';
import { readStorage, writeStorage } from '@/lib/storage';
import { award } from '@/lib/trophies';
import { Window } from '../Window';

const KEY = 'adam_os_threadline_best';
const TROPHY_M = 200;
const UNIT = 1.5; // canvas px per art pixel
const FRAME = 96;
const REACH = 22;
const ltr = (s: string) => `\u2066${s}\u2069`;

// The game is a scene inside a machine at night: the same colours in both themes.
const COL = {
  sky: '#0b0b10', far: '#141420', near: '#1c1c2b', rack: '#262639', edge: '#3a3b52', cobalt: '#212cf4', lav: '#c3c6ed',
  green: '#72ffb4', red: '#ff3a66', yellow: '#ffe55c', white: '#ffffff', board: '#0f4a30', boardLit: '#1c6b48', steel: '#b0b3bc', steelD: '#6d7080',
};

const UI = {
  en: {
    how: 'Hold to shoot a thread and swing. Let go to fly. Red ceiling is too hot to hold.',
    keys: 'Hold: space bar, mouse or touch.',
    start: 'Start', again: 'Again', resume: 'Resume', paused: 'Paused',
    fall: 'You ran out of thread.', crash: 'Straight into the hardware.',
    dist: 'Distance', bits: 'Bits', score: 'Score', best: 'Best',
    record: 'New record!',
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
    canvas: 'العنكبوت يتأرجح داخل حاسوب',
    over: (m: number, s: number) => `${ltr(`${m} m`)}، النقاط ${s}.`,
  },
} as const;

type Phase = 'ready' | 'playing' | 'paused' | 'over';
interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}
type Sprites = Partial<Record<AnimName, HTMLImageElement>>;

const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Cheap stable noise for scenery. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

function drawScene(ctx: CanvasRenderingContext2D, w: World, viewW: number, sprites: Sprites, puffs: Puff[], flying: number, bestM: number, calm: boolean) {
  const H = VIEW.h;
  const cam = w.x - viewW * 0.3;
  ctx.fillStyle = COL.sky;
  ctx.fillRect(0, 0, viewW, H);

  // Two parallax rows of server racks with status lights.
  [[0.25, COL.far, 74, 210], [0.5, COL.near, 104, 150]].forEach(([k, color, gap, h], layer) => {
    const off = cam * (calm ? (k as number) * 0.5 : (k as number));
    const g = gap as number;
    for (let i = Math.floor(off / g) - 1; i < (off + viewW) / g + 1; i++) {
      const tall = (h as number) + hash(i + layer * 91) * 70;
      const x = Math.round(i * g - off);
      ctx.fillStyle = color as string;
      ctx.fillRect(x, H - tall, g - 12, tall);
      for (let r = 0; r < 5; r++) {
        const lit = hash(i * 7 + r + layer * 13);
        ctx.fillStyle = lit > 0.8 ? COL.green : lit > 0.7 ? COL.yellow : COL.edge;
        ctx.globalAlpha = lit > 0.7 ? 0.55 : 0.5;
        ctx.fillRect(x + 8 + (r % 2) * 10, H - tall + 12 + r * 22, 5, 3);
      }
      ctx.globalAlpha = 1;
    }
  });

  // Best distance: a flag you can fly past.
  if (bestM > 5) {
    const x = 120 + bestM * PX_PER_M - cam;
    if (x > -40 && x < viewW + 40) {
      ctx.fillStyle = COL.yellow;
      for (let y = 40; y < H; y += 14) ctx.fillRect(x, y, 2, 8);
      ctx.fillRect(x + 2, 60, 26, 14);
    }
  }

  // Ceiling: circuit boards; the hot ones glow red and hold nothing.
  w.slabs.forEach((s) => {
    const x = Math.round(s.x - cam);
    if (x > viewW || x + s.w < 0) return;
    const wide = Math.ceil(s.w) + 1;
    ctx.fillStyle = s.hot ? '#4a1020' : COL.board;
    ctx.fillRect(x, 0, wide, s.y);
    ctx.fillStyle = s.hot ? COL.red : COL.boardLit;
    ctx.fillRect(x, s.y - 4, wide, 4);
    if (s.hot) {
      for (let i = 6; i < s.w - 4; i += 14) ctx.fillRect(x + i, s.y, 6, 6);
    } else {
      ctx.fillStyle = COL.yellow;
      for (let i = 12; i < s.w - 6; i += 26) ctx.fillRect(x + i, s.y - 10, 4, 3);
    }
  });

  // Towers on the floor: capacitor, heatsink, chip stack.
  w.spikes.forEach((s) => {
    const x = Math.round(s.x - cam);
    if (x > viewW || x + s.w < 0) return;
    const h = H - s.top;
    if (s.kind === 0) {
      ctx.fillStyle = COL.cobalt;
      ctx.fillRect(x, s.top, s.w, h);
      ctx.fillStyle = COL.steel;
      ctx.fillRect(x, s.top, s.w, 7);
      ctx.fillStyle = COL.lav;
      ctx.fillRect(x + s.w - 9, s.top + 7, 5, h);
    } else if (s.kind === 1) {
      ctx.fillStyle = COL.steelD;
      ctx.fillRect(x, s.top + 10, s.w, h);
      ctx.fillStyle = COL.steel;
      for (let i = 0; i < s.w - 3; i += 9) ctx.fillRect(x + i, s.top, 5, h);
    } else {
      ctx.fillStyle = '#15151f';
      ctx.fillRect(x, s.top, s.w, h);
      ctx.fillStyle = COL.steel;
      for (let y = s.top + 6; y < H; y += 16) {
        ctx.fillRect(x - 4, y, 4, 5);
        ctx.fillRect(x + s.w, y, 4, 5);
      }
      ctx.fillStyle = COL.red;
      ctx.fillRect(x + s.w / 2 - 3, s.top + 8, 6, 6);
    }
    ctx.fillStyle = COL.red;
    ctx.fillRect(x, s.top - 2, s.w, 2);
  });

  // Bits to collect.
  w.bits.forEach((b, i) => {
    if (b.taken) return;
    const x = Math.round(b.x - cam);
    if (x < -20 || x > viewW + 20) return;
    const bob = calm ? 0 : Math.sin(w.time * 5 + i) * 2;
    ctx.fillStyle = COL.yellow;
    ctx.fillRect(x - 7, b.y - 7 + bob, 14, 14);
    ctx.fillStyle = COL.sky;
    if (i % 2) ctx.fillRect(x - 1, b.y - 4 + bob, 3, 8);
    else {
      ctx.fillRect(x - 3, b.y - 4 + bob, 7, 8);
      ctx.fillStyle = COL.yellow;
      ctx.fillRect(x - 1, b.y - 2 + bob, 3, 4);
    }
  });

  puffs.forEach((p) => {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - cam - 3, p.y - 3, 6, 6);
  });
  ctx.globalAlpha = 1;

  const X = w.x - cam;
  // On the thread, his hand is REACH before the point the game swings around (his belly).
  const angle = w.rope ? Math.atan2(w.x - w.rope.x, w.y - w.rope.y) : 0;
  const handX = Math.round(X - Math.sin(angle) * REACH);
  const handY = Math.round(w.y - Math.cos(angle) * REACH);
  if (w.rope) {
    ctx.strokeStyle = COL.lav;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w.rope.x - cam, w.rope.y);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.fillStyle = COL.white;
    ctx.fillRect(w.rope.x - cam - 4, w.rope.y - 3, 8, 6);
  } else if (!w.dead) {
    const a = aim(w);
    if (a) {
      // Where a thread would go right now.
      ctx.fillStyle = a.hot ? COL.red : COL.lav;
      ctx.globalAlpha = 0.6;
      for (let t = 0.2; t < 1; t += 0.12) ctx.fillRect(X + (a.x - w.x) * t - 1.5, w.y + (a.y - w.y) * t - 1.5, 3, 3);
      ctx.globalAlpha = 1;
      ctx.fillRect(a.x - cam - 5, a.y - 2, 10, 5);
    }
  }

  // The spider: on the thread he leans with it (a frame per angle, so his pixels stay square);
  // in the air he flips, then falls.
  const flipT = flying * 14;
  const anim: AnimName = w.rope ? 'swing' : w.dead ? 'dizzy' : flipT < 5 ? 'backflip' : 'fall';
  const img = sprites[anim];
  const { frames, fps } = DEFAULT_ANIMS[anim];
  const tick = Math.floor(w.time * fps);
  const frame = w.rope ? swingFrame((-angle * 180) / Math.PI, tick) : anim === 'backflip' ? 4 + Math.floor(flipT) : tick % frames;
  if (img?.complete && img.naturalWidth) {
    const left = w.rope ? handX - (16 + SPRITE_GEOMETRY.gripX * 64) * UNIT : Math.round(X) - (FRAME / 2) * UNIT;
    const top = w.rope ? handY - (16 + SPRITE_GEOMETRY.gripY * 64) * UNIT : Math.round(w.y) - (FRAME / 2 - 2) * UNIT;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, frame * FRAME, 0, FRAME, FRAME, left, top, FRAME * UNIT, FRAME * UNIT);
    ctx.imageSmoothingEnabled = true;
  } else {
    ctx.fillStyle = COL.lav;
    ctx.fillRect(X - 14, w.y - 14, 28, 28);
  }
}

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

  const world = useRef<World>(newWorld(7));
  const hold = useRef(false);
  const flying = useRef(9);
  const puffs = useRef<Puff[]>([]);
  const sprites = useRef<Sprites>({});
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  // Phones get a squarer picture so he isn't tiny.
  const [narrow, setNarrow] = useState(false);
  const viewW = narrow ? 400 : VIEW.w;

  const draw = useCallback(() => {
    const cv = canvas.current;
    const ctx = cv && fit(cv, viewW, VIEW.h);
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    drawScene(ctx, world.current, viewW, sprites.current, puffs.current, flying.current, best, calm);
  }, [viewW, best, calm]);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  // He plays in whatever he is wearing.
  useEffect(() => {
    let live = true;
    (['swing', 'fall', 'backflip', 'dizzy'] as const).forEach((a) =>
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
    const ro = new ResizeObserver(() => {
      setNarrow(el.clientWidth < 460);
      drawRef.current();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => draw(), [draw, phase]);

  const burst = (x: number, y: number, color: string, n: number) => {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      puffs.current.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, life: 1, color });
    }
  };

  const end = () => {
    const w = world.current;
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
    setPhase('over');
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
    running && front,
    STEP,
    () => {
      const w = world.current;
      if (w.dead) return;
      step(w, hold.current);
      flying.current = w.rope ? 9 : flying.current + STEP;
      w.events.forEach((e) => {
        if (e === 'attach') playSwing();
        else if (e === 'release') {
          playBoing();
          if (w.vy < -60) flying.current = 0;
        } else if (e === 'bit') {
          playPop();
          burst(w.x, w.y, COL.yellow, 6);
        } else if (e === 'dead') {
          burst(w.x, Math.min(w.y, VIEW.h - 10), COL.red, 12);
          end();
        }
      });
      puffs.current = puffs.current.filter((p) => {
        p.x += p.vx * STEP;
        p.y += p.vy * STEP;
        p.life -= STEP * 2.2;
        return p.life > 0;
      });
      const m = metres(w);
      if (m !== hud.m || w.bitsTaken !== hud.bits) setHud({ m, bits: w.bitsTaken });
    },
    draw
  );

  // Losing the front (another window, a hidden tab) pauses the run instead of ending it.
  useEffect(() => {
    if (phase !== 'playing') return;
    if (!front) setPhase('paused');
    const onHide = () => document.hidden && setPhase('paused');
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [front, phase]);

  const play = useCallback(() => {
    if (phase !== 'paused') {
      world.current = newWorld(Math.floor(Math.random() * 1e9));
      puffs.current = [];
      flying.current = 9;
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
      else play();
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
  }, [front, running, play]);

  const stats: Array<[string, string]> = [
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
              <dd dir="ltr">{v}</dd>
            </div>
          ))}
        </dl>
        <div
          ref={stage}
          tabIndex={-1}
          data-phase={phase}
          className="win9x-box-recessed p-1 relative theme-dark outline-none"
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
          <canvas ref={canvas} role="img" aria-label={ui.canvas} className="block w-full select-none" style={{ aspectRatio: `${viewW} / ${VIEW.h}` }} />
          {!running && (
            <div className="absolute inset-1 bg-black/60 flex flex-col items-center justify-center gap-3 p-4 text-center text-text">
              <div role="status" className="space-y-1">
                {phase === 'over' && (
                  <>
                    <p className="text-[13px]">{world.current.dead === 'crash' ? ui.crash : ui.fall}</p>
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
          )}
        </div>
        <p className="text-[12px] text-textDim">
          {phase === 'ready' ? '' : `${ui.how} `}
          {ui.keys}
        </p>
      </div>
    </Window>
  );
};
