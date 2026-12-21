'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { useSound } from '@/context/SoundContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { fit, themeColours, type Colours } from '@/lib/games/canvas';
import { DT, LIMITS, ROBOT, startBot, starsFor, stepBot, TABLE, TAPE, TRACKS, type Bot, type Gains, type Track } from '@/lib/games/linebot';
import { useGameLoop } from '@/lib/hooks/useGameLoop';
import { readJSON, writeStorage } from '@/lib/storage';
import { award } from '@/lib/trophies';
import { Window } from '../Window';

const KEY = 'adam_os_linebot_v1';
const ltr = (s: string) => `\u2066${s}\u2069`;

type GainKey = keyof Gains;
const GAINS: GainKey[] = ['kp', 'ki', 'kd', 'speed'];

interface Lap {
  time: number;
  /** x, y, heading every GHOST_EVERY steps, for the ghost. */
  path: number[];
}
interface Saved {
  gains: Gains;
  best: Record<string, Lap>;
}
const GHOST_EVERY = 6;
const START_GAINS: Gains = { kp: 3, ki: 0, kd: 0, speed: 260 };

const load = (): Saved => {
  const s = readJSON<Partial<Saved>>(KEY, {});
  const gains = { ...START_GAINS };
  GAINS.forEach((k) => {
    const v = s.gains?.[k];
    if (typeof v === 'number' && v >= LIMITS[k].min && v <= LIMITS[k].max) gains[k] = v;
  });
  const best: Record<string, Lap> = {};
  TRACKS.forEach((t) => {
    const b = s.best?.[t.id];
    if (b && typeof b.time === 'number' && Array.isArray(b.path)) best[t.id] = b;
  });
  return { gains, best };
};

const UI = {
  en: {
    intro: 'Tune the controller, then send the robot round the line. My robot cars used PID controllers too.',
    tracks: 'Track',
    start: 'Start lap', stop: 'Stop', again: 'Run again',
    controls: 'Controller',
    names: { kp: 'P · reacts to the error', ki: 'I · removes what is left', kd: 'D · damps the wobble', speed: 'Speed' },
    short: { kp: 'Kp', ki: 'Ki', kd: 'Kd', speed: 'mm/s' },
    presets: 'Try', p: 'P only', pd: 'PD', pid: 'PID',
    time: 'Time', best: 'Best', error: 'Error', target: 'Stars at',
    ready: 'Ready. Press Start lap or the space bar.',
    running: 'Running…',
    finished: (t: string, s: number) => `Lap finished in ${t} s: ${s} of 3 stars.`,
    record: 'New best lap!',
    lost: 'Lost the line.',
    hints: {
      wobble: 'It wobbles off because nothing damps the turns. Add some D.',
      fast: 'Too fast for these corners. Slow down, or raise P and D together.',
      weak: 'It turns too late. Raise P.',
      slow: 'Clean lap. Now try more speed.',
    },
    chart: 'Error over the last seconds',
    canvas: 'Top view of the track with the robot',
    ghost: 'The faint robot is your best lap.',
    stars: (n: number) => `${n} of 3 stars`,
  },
  ar: {
    intro: 'اضبط المتحكم ثم أرسل الروبوت حول الخط. سياراتي الروبوتية استعملت متحكمات PID أيضًا.',
    tracks: 'المضمار',
    start: 'ابدأ الدورة', stop: 'توقف', again: 'أعد المحاولة',
    controls: 'المتحكم',
    names: { kp: 'P · يستجيب للخطأ', ki: 'I · يزيل الخطأ المتبقي', kd: 'D · يخمد التذبذب', speed: 'السرعة' },
    short: { kp: 'Kp', ki: 'Ki', kd: 'Kd', speed: 'mm/s' },
    presets: 'جرّب', p: 'P فقط', pd: 'PD', pid: 'PID',
    time: 'الزمن', best: 'الأفضل', error: 'الخطأ', target: 'النجوم عند',
    ready: 'جاهز. اضغط «ابدأ الدورة» أو مفتاح المسافة.',
    running: 'يسير…',
    finished: (t: string, s: number) => `اكتملت الدورة في ${ltr(`${t} s`)}: ${s} من 3 نجوم.`,
    record: 'أفضل دورة جديدة!',
    lost: 'أضاع الخط.',
    hints: {
      wobble: 'يتذبذب حتى يخرج لأن لا شيء يخمد الدوران. أضف بعض D.',
      fast: 'السرعة كبيرة على هذه المنعطفات. أبطئ، أو ارفع P وD معًا.',
      weak: 'يدور متأخرًا. ارفع P.',
      slow: 'دورة نظيفة. جرّب الآن سرعة أكبر.',
    },
    chart: 'الخطأ خلال الثواني الأخيرة',
    canvas: 'منظر علوي للمضمار مع الروبوت',
    ghost: 'الروبوت الباهت هو أفضل دورة لك.',
    stars: (n: number) => `${n} من 3 نجوم`,
  },
} as const;

type Hint = keyof (typeof UI)['en']['hints'];
const hintFor = (b: Bot, g: Gains): Hint => (b.state === 'finished' ? 'slow' : g.kp < 1 ? 'weak' : g.kd < g.kp * 0.5 ? 'wobble' : 'fast');

const Stars: React.FC<{ n: number; label: string }> = ({ n, label }) => (
  <span role="img" aria-label={label} className="inline-flex gap-0.5">
    {[0, 1, 2].map((i) => (
      <PixelIcon key={i} name="star" size={16} className={i < n ? '' : 'grayscale opacity-30'} />
    ))}
  </span>
);

const drawBot = (ctx: CanvasRenderingContext2D, x: number, y: number, heading: number, c: Colours, sensors: number[] | null) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  if (!sensors) ctx.globalAlpha = 0.35;
  const half = ROBOT.wheelbase / 2;
  ctx.fillStyle = c.shade;
  [-1, 1].forEach((s) => ctx.fillRect(-16, s * half - 7, 32, 14));
  ctx.fillStyle = c.slate;
  [-1, 1].forEach((s) => ctx.fillRect(-12, s * half - 3, 24, 6));
  ctx.fillStyle = c.shade;
  ctx.fillRect(-26, -half + 6, 56, ROBOT.wheelbase - 12);
  ctx.fillStyle = c.spidey;
  ctx.fillRect(-22, -half + 10, 48, ROBOT.wheelbase - 20);
  ctx.fillStyle = c.shade;
  ctx.fillRect(26, -5, ROBOT.sensorAhead - 26, 10);
  const span = ROBOT.sensorGap * (ROBOT.sensors - 1);
  ctx.fillRect(ROBOT.sensorAhead - 7, -span / 2 - 9, 14, span + 18);
  if (sensors) {
    // The two eyes make it clear which way it's heading.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, -14, 9, 9);
    ctx.fillRect(8, 5, 9, 9);
    sensors.forEach((v, i) => {
      ctx.fillStyle = v > 0.5 ? c.green : c.slate;
      ctx.fillRect(ROBOT.sensorAhead - 4, (i - (ROBOT.sensors - 1) / 2) * ROBOT.sensorGap - 4, 8, 8);
    });
  }
  ctx.restore();
};

export const LineBotWindow: React.FC = () => {
  const { lang, dir } = useLanguage();
  const ui = UI[lang];
  const px = lang === 'ar' ? 'font-body' : 'font-pixel';
  const { settings } = useSettings();
  const { react } = useMascot();
  const { playClick, playPop, playError, playDownloadFanfare } = useSound();
  const { windows, activeWindowId } = useWindowManager();

  const saved = useMemo(load, []);
  const [gains, setGains] = useState<Gains>(saved.gains);
  const [best, setBest] = useState(saved.best);
  const [trackId, setTrackId] = useState(TRACKS[0].id);
  const track = TRACKS.find((t) => t.id === trackId) as Track;
  const [phase, setPhase] = useState<'ready' | 'running' | 'finished' | 'lost'>('ready');
  const [result, setResult] = useState<{ time: number; stars: number; record: boolean; hint: Hint } | null>(null);
  const [clock, setClock] = useState(0);

  const bot = useRef<Bot>(startBot(track));
  const gainsRef = useRef(gains);
  gainsRef.current = gains;
  const path = useRef<number[]>([]);
  const errors = useRef<number[]>([]);
  const ticks = useRef(0);
  const stage = useRef<HTMLCanvasElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const colours = useRef<Colours | null>(null);

  useEffect(() => writeStorage(KEY, JSON.stringify({ gains, best })), [gains, best]);

  const draw = useCallback(() => {
    const cv = stage.current;
    if (!cv) return;
    const c = (colours.current ??= themeColours());
    const ctx = fit(cv, TABLE.w, TABLE.h);
    if (!ctx) return;
    ctx.fillStyle = c.panel2;
    ctx.fillRect(0, 0, TABLE.w, TABLE.h);
    ctx.fillStyle = c.slate;
    ctx.globalAlpha = 0.35;
    for (let y = 40; y < TABLE.h; y += 40) for (let x = 40; x < TABLE.w; x += 40) ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.globalAlpha = 1;
    const line = new Path2D();
    track.line.forEach((p, i) => (i ? line.lineTo(p.x, p.y) : line.moveTo(p.x, p.y)));
    line.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = c.text;
    ctx.lineWidth = TAPE;
    ctx.stroke(line);
    // Start/finish: a checkered bar across the line.
    const a = track.line[0];
    const b = track.line[3];
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? c.yellow : c.shade;
      ctx.fillRect(-5, -36 + i * 12, 10, 12);
    }
    ctx.restore();

    const s = bot.current;
    // The path so far: a thin trail that shows the wobble.
    if (path.current.length > 3) {
      ctx.beginPath();
      for (let i = 0; i < path.current.length; i += 3) ctx.lineTo(path.current[i], path.current[i + 1]);
      ctx.strokeStyle = c.red;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    const ghost = best[track.id];
    if (ghost && s.state === 'running' && s.time > 0) {
      const i = Math.floor(ticks.current / GHOST_EVERY) * 3;
      if (i + 2 < ghost.path.length) drawBot(ctx, ghost.path[i], ghost.path[i + 1], ghost.path[i + 2], c, null);
    }
    drawBot(ctx, s.x, s.y, s.heading, c, s.sensors);

    const ch = chart.current;
    const g = ch && fit(ch, 600, 70);
    if (g) {
      g.fillStyle = c.panel2;
      g.fillRect(0, 0, 600, 70);
      g.fillStyle = c.slate;
      g.fillRect(0, 34, 600, 1);
      g.beginPath();
      errors.current.forEach((e, i) => g.lineTo(i * 2, 35 - e * 12));
      g.strokeStyle = c.green;
      g.lineWidth = 2.5;
      g.stroke();
    }
  }, [best, track]);

  const reset = useCallback((t: Track) => {
    bot.current = startBot(t);
    path.current = [];
    errors.current = [];
    ticks.current = 0;
    setClock(0);
  }, []);

  const finish = useCallback(() => {
    const b = bot.current;
    const g = gainsRef.current;
    if (b.state === 'finished') {
      const stars = starsFor(track, b.time);
      const record = !best[track.id] || b.time < best[track.id].time;
      const next = record ? { ...best, [track.id]: { time: b.time, path: path.current.map((v) => Math.round(v * 100) / 100) } } : best;
      if (record) setBest(next);
      setResult({ time: b.time, stars, record, hint: 'slow' });
      setPhase('finished');
      playDownloadFanfare();
      react(stars === 3 ? 'flex' : 'celebrating', undefined, 2400);
      if (TRACKS.every((t) => next[t.id])) award('racer');
    } else {
      setResult({ time: b.time, stars: 0, record: false, hint: hintFor(b, g) });
      setPhase('lost');
      playError();
      react('facepalm', undefined, 1600);
    }
  }, [best, playDownloadFanfare, playError, react, track]);

  const win = windows.linebot;
  const visible = win.isOpen && !win.isMinimized;
  useGameLoop(
    phase === 'running' && visible,
    DT,
    () => {
      const b = bot.current;
      if (b.state !== 'running') return;
      if (ticks.current % GHOST_EVERY === 0) path.current.push(b.x, b.y, b.heading);
      stepBot(b, track, gainsRef.current);
      ticks.current++;
      if (ticks.current % 2 === 0) {
        errors.current.push(b.error);
        if (errors.current.length > 300) errors.current.shift();
      }
      if (ticks.current % 12 === 0) setClock(b.time);
      if (b.state !== ('running' as Bot['state'])) finish();
    },
    draw
  );

  // Redraw the still picture when something other than the loop changes it.
  useEffect(() => {
    colours.current = null;
    const id = requestAnimationFrame(draw);
    const cv = stage.current;
    const ro = new ResizeObserver(() => draw());
    if (cv) ro.observe(cv);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
    };
  }, [draw, settings.theme, phase, visible]);

  const toggle = useCallback(() => {
    if (phase === 'running') {
      playClick();
      setPhase('ready');
      reset(track);
      return;
    }
    playPop();
    setResult(null);
    reset(track);
    setPhase('running');
  }, [phase, playClick, playPop, reset, track]);

  // Space starts and stops the lap from anywhere in the window except on a button.
  useEffect(() => {
    if (!visible || activeWindowId !== 'linebot') return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== ' ' || el.closest('button, a, textarea, input:not([type="range"])')) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, activeWindowId, toggle]);

  const setGain = (k: GainKey, v: number) => setGains((g) => ({ ...g, [k]: v }));
  const presets: Array<[string, Partial<Gains>]> = [
    [ui.p, { kp: 4, ki: 0, kd: 0 }],
    [ui.pd, { kp: 5, ki: 0, kd: 6 }],
    [ui.pid, { kp: 5, ki: 1, kd: 6 }],
  ];

  const message =
    phase === 'running'
      ? ui.running
      : phase === 'finished' && result
        ? `${ui.finished(result.time.toFixed(2), result.stars)} ${result.record ? ui.record : ''} ${result.stars < 3 ? ui.hints.slow : ''}`
        : phase === 'lost' && result
          ? `${ui.lost} ${ui.hints[result.hint]}`
          : ui.ready;

  return (
    <Window id="linebot">
      <div className="flex flex-col gap-3">
        <p className="text-[13px] text-textDim">{ui.intro}</p>

        <div role="group" aria-label={ui.tracks} className="grid grid-cols-3 gap-2">
          {TRACKS.map((t) => (
            <button
              key={t.id}
              data-track={t.id}
              aria-pressed={t.id === trackId}
              onClick={() => {
                playClick();
                setTrackId(t.id);
                setPhase('ready');
                setResult(null);
                reset(t);
              }}
              className={`${t.id === trackId ? 'win9x-button-spidey' : 'win9x-button'} px-2 min-h-11 ${px} text-[10px] flex flex-col sm:flex-row items-center justify-center gap-1`}
            >
              <span>{t.name[lang]}</span>
              <Stars n={best[t.id] ? starsFor(t, best[t.id].time) : 0} label={ui.stars(best[t.id] ? starsFor(t, best[t.id].time) : 0)} />
            </button>
          ))}
        </div>

        {/* Side by side when the window is wide enough, so the robot stays in view while tuning. */}
        <div className="flex flex-wrap gap-4 items-start">
          <div className="flex flex-col gap-3 min-w-0 basis-[420px] grow-[3]">
            <div className="win9x-box-recessed p-1">
              <canvas ref={stage} role="img" aria-label={ui.canvas} className="block w-full" style={{ aspectRatio: `${TABLE.w} / ${TABLE.h}` }} />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button onClick={toggle} className={`win9x-button-spidey px-4 min-h-11 ${px} text-[11px]`}>
              {phase === 'running' ? ui.stop : phase === 'ready' ? ui.start : ui.again}
            </button>
            <dl className={`flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px]`}>
              {[
                [ui.time, `${clock && phase === 'running' ? clock.toFixed(1) : (result?.time ?? 0).toFixed(2)} s`],
                [ui.best, best[trackId] ? `${best[trackId].time.toFixed(2)} s` : '-'],
                [ui.target, `${track.stars.join(' / ')} s`],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-1.5">
                  <dt className="text-lavender">{k}</dt>
                  <dd dir="ltr" className="text-text">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p role="status" className={`text-[13px] ${phase === 'lost' ? 'text-red' : phase === 'finished' ? 'text-green' : 'text-text'}`}>
            {message}
          </p>
          <figure>
            <figcaption className="text-[12px] text-textDim mb-1">{ui.chart}</figcaption>
            <div className="win9x-box-recessed p-1">
              <canvas ref={chart} aria-hidden="true" className="block w-full" style={{ aspectRatio: '600 / 70' }} />
            </div>
          </figure>
          {best[trackId] && <p className="text-[12px] text-textDim">{ui.ghost}</p>}
          </div>

          <fieldset className="win9x-box-recessed p-3 min-w-0 basis-[260px] grow">
            <legend className={`${px} text-[10px] uppercase tracking-wider text-yellow px-1`}>{ui.controls}</legend>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-6">
              {GAINS.map((k) => (
                <label key={k} className="block">
                  <span className="flex justify-between gap-2 text-[12px] text-text">
                    <span>{ui.names[k]}</span>
                    <span dir="ltr" className="font-mono text-lavender">
                      {k === 'speed' ? `${gains.speed} ${ui.short.speed}` : `${ui.short[k]} ${gains[k].toFixed(1)}`}
                    </span>
                  </span>
                  <input
                    type="range"
                    dir={dir}
                    min={LIMITS[k].min}
                    max={LIMITS[k].max}
                    step={LIMITS[k].step}
                    value={gains[k]}
                    aria-label={ui.names[k]}
                    onChange={(e) => setGain(k, Number(e.target.value))}
                    className="w-full h-11 accent-spidey"
                  />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] text-textDim">{ui.presets}</span>
              {presets.map(([label, g]) => (
                <button
                  key={label}
                  onClick={() => {
                    playClick();
                    setGains((cur) => ({ ...cur, ...g }));
                  }}
                  className={`win9x-button px-3 min-h-11 ${px} text-[10px]`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
    </Window>
  );
};
