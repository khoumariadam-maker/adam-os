'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { skinStrip } from '@/components/mascot/recolour';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { useSound } from '@/context/SoundContext';
import { BOSSES, idleInput, legAt, metres, newWorld, preview, score, step, STEP, ZONE_COUNT, ZONE_M, type World } from '@/lib/games/threadline';
import { useGameLoop } from '@/lib/hooks/useGameLoop';
import { award } from '@/lib/trophies';
import { endingTime, FIRST_ANIMS, follow, GOLD_ANIMS, newShow, type FlightAnim, type Show } from './actor';
import { BOSS_NAMES, loadBoss, type BossSprites } from './boss';
import { BUZZ, cue, words, type Toast } from './cues';
import { ZONES } from './journey';
import { dropSheet, loadSheet, pen } from './kit';
import { beat, readBest, readSave, writeBest, writeSave, type Save } from './save';
import { drawScene, makeArt, type Art, type Sprites } from './scene';
import { TEXT } from './text';

/** 'ending' is the moment after the last hit, before the result covers the picture. */
export type Phase = 'ready' | 'playing' | 'paused' | 'ending' | 'over' | 'won';
const TROPHY_M = 200;
const TOAST_MS = 1100;

const read = (w: World) => ({ m: metres(w), bits: w.bitsTaken, score: score(w), hearts: w.hearts, zone: legAt(w, w.x) % ZONE_COUNT, charged: w.meter >= 1 && w.over <= 0, over: w.over > 0, meter: Math.round(w.meter * 10), boss: w.boss?.state ?? null, idle: w.idle });
/** The start screen shows a place, not a run. */
const readStart = (w: World): Hud => ({ ...read(w), m: 0, score: 0, bits: 0 });
export type Hud = ReturnType<typeof read>;
const COUNTERS: ReadonlySet<keyof Hud> = new Set<keyof Hud>(['m', 'score']);

/** The canvas carries the world it shows, so the browser tests can play a real game with real keys. */
export type GameCanvas = HTMLCanvasElement & { world?: World };

/** One player's game: the world, its pictures, and everything that reacts to it. */
export function useRun(front: boolean, calm: boolean, viewW: number) {
  const { lang } = useLanguage();
  const { settings } = useSettings();
  const { react } = useMascot();
  const { playGame, playDownloadFanfare } = useSound();

  const [phase, setPhase] = useState<Phase>('ready');
  const [save, setSave] = useState<Save>(readSave);
  const [best, setBest] = useState(readBest);
  const [record, setRecord] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  /** After a pause the game stands still until the player is ready. */
  const [waiting, setWaiting] = useState(false);

  // Endless opens on the furthest zone reached; the story on the level that comes next.
  const reached = Math.min(ZONE_COUNT - 1, Math.floor(best / ZONE_M));
  const world = useRef<World>();
  world.current ??= save.mode === 'story' ? preview(7, save.at * ZONE_M + 60) : preview(7, reached * ZONE_M + (reached ? 60 : 0));
  const [hud, setHud] = useState<Hud>(() => readStart(world.current as World));

  const shown = useRef(hud);
  shown.current = hud;
  const counted = useRef(0);

  const input = useRef(idleInput());
  const show = useRef<Show>(newShow());
  const art = useRef<Art | null>(null);
  const sprites = useRef<Sprites>({});
  const boss = useRef<BossSprites>({});
  const lead = useRef(0.3);
  const canvas = useRef<GameCanvas>(null);

  const draw = useCallback(() => {
    const g = canvas.current && pen(canvas.current);
    if (!g || !canvas.current || !world.current) return;
    canvas.current.world = world.current;
    art.current ??= makeArt();
    drawScene(g, art.current, world.current, show.current, viewW, { sprites: sprites.current, boss: boss.current, best, calm, lead: lead.current });
  }, [viewW, best, calm]);
  const redraw = useRef<() => void>(draw);
  // While he plays, the next frame shows a new picture anyway.
  redraw.current = () => phase !== 'playing' && draw();
  useEffect(() => draw(), [draw, phase]);

  // He plays in whatever he is wearing. The golden hair can wait until there is a run.
  const started = phase !== 'ready';
  useEffect(() => {
    let live = true;
    const fetchAll = (list: FlightAnim[]) =>
      list.forEach((a) =>
        skinStrip(settings.mascotSkin, a)
          .then(loadSheet)
          .then(
            (sheet) => {
              if (!live) return dropSheet(sheet);
              dropSheet(sprites.current[a]);
              sprites.current[a] = sheet;
              art.current?.flames.edges.clear();
              redraw.current();
            },
            () => undefined
          )
      );
    fetchAll(started ? GOLD_ANIMS : FIRST_ANIMS);
    return () => {
      live = false;
    };
  }, [settings.mascotSkin, started]);

  const story = save.mode === 'story';
  const next = story && started ? BOSSES[hud.zone] : null;
  useEffect(() => {
    if (next && boss.current.kind !== next) boss.current = loadBoss(next, () => redraw.current());
  }, [next]);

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

  const change = useCallback((next: Partial<Save>) => {
    setSave((s) => {
      const all = { ...s, ...next };
      writeSave(all);
      return all;
    });
  }, []);
  // Another mode on the start screen shows another place.
  const pick = useCallback(
    (next: Partial<Save>) => {
      change(next);
      if (!next.mode && next.at === undefined) return;
      show.current = newShow();
      world.current = (next.mode ?? save.mode) === 'story' ? preview(7, (next.at ?? save.at) * ZONE_M + 60) : preview(7, reached * ZONE_M + (reached ? 60 : 0));
      setHud(readStart(world.current));
      setPhase('ready');
      draw();
    },
    [change, draw, reached, save.at, save.mode]
  );

  const toastRef = useRef<Toast | null>(null);
  const say = (t: Pick<Toast, 'text' | 'tone' | 'rank'> | null) => {
    const now = performance.now();
    const old = toastRef.current;
    if (!t || (old && now - old.at < TOAST_MS * 0.6 && old.rank > t.rank)) return;
    toastRef.current = { ...t, id: (old?.id ?? 0) + 1, at: now };
    setToast(toastRef.current);
  };

  const finish = (w: World) => {
    input.current = idleInput();
    if (metres(w) >= TROPHY_M) award('swinger');
    if (w.won) award('debugger');
    const isRecord = w.mode === 'endless' && metres(w) > best;
    setRecord(isRecord);
    if (isRecord) {
      setBest(metres(w));
      writeBest(metres(w));
    }
    if (w.won || (isRecord && score(w) > 20)) {
      playDownloadFanfare();
      react('flex', undefined, 2400);
    } else react('cry', undefined, 2000);
    setPhase(w.won ? 'won' : 'ending');
  };

  const running = phase === 'playing';
  useGameLoop(
    (running || phase === 'ending') && front,
    STEP,
    () => {
      const w = world.current;
      const s = show.current;
      if (!w) return;
      if (waiting) {
        const i = input.current;
        if (!(i.hold || i.press || i.shoot || i.power || i.emote)) return;
        setWaiting(false);
      }
      if (s.freeze > 0) {
        s.freeze -= STEP;
        return;
      }
      if (w.dead) {
        w.events = [];
        follow(s, w, best, calm);
        if (s.deadAge > endingTime(w)) setPhase('over');
        return;
      }
      if (w.won) return;
      step(w, input.current);
      follow(s, w, best, calm);
      // A boss needs room on a narrow screen: he moves over to the left.
      const room = w.boss ? Math.max(0.15, Math.min(0.3, (viewW - 157 - 62) / viewW)) : 0.3;
      lead.current += (room - lead.current) * STEP * 1.6;
      for (const e of w.events) {
        const sound = cue(e, w);
        if (sound) playGame(...sound);
        const buzz = BUZZ[e];
        if (buzz && !calm && window.matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(buzz);
        if (e === 'boss') say({ text: BOSS_NAMES[BOSSES[legAt(w, w.x)]][lang], tone: 'red', rank: 9 });
        else if (e === 'level') say({ text: TEXT[lang].say.level(legAt(w, w.x) + 1, ZONES[legAt(w, w.x)][lang]), tone: 'gold', rank: 8 });
        else say(words(e, w, TEXT[lang].say));
        if (e === 'boss' && legAt(w, w.x) === save.open) change({ met: true });
        else if (e === 'bossDown') setSave((old) => {
          const next = beat(old, legAt(w, w.x));
          writeSave(next);
          return next;
        });
        if (e === 'dead' || e === 'won') finish(w);
      }
      // Score and distance climb all the time: showing them four times a second is plenty, and keeps React
      // out of the way of the game. Everything else shows at once.
      const now = read(w);
      const h = shown.current;
      const count = w.time - counted.current > 0.25 || w.time < counted.current || !!w.dead || w.won;
      const news = (Object.keys(now) as Array<keyof Hud>).filter((k) => h[k] !== now[k]);
      if (!news.some((k) => count || !COUNTERS.has(k))) return;
      counted.current = w.time;
      setHud(now);
    },
    draw
  );

  // The last word goes away by itself.
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast((t) => (t?.id === toast.id ? null : t)), TOAST_MS);
    return () => clearTimeout(id);
  }, [toast]);

  const pause = useCallback(() => {
    input.current = idleInput();
    setPhase((p) => (p === 'playing' ? 'paused' : p));
  }, []);

  // Losing the front (another window, a hidden tab) pauses the run instead of ending it.
  useEffect(() => {
    if (phase === 'ending' && !front) setPhase('over');
    if (phase !== 'playing') return;
    if (!front) pause();
    const onHide = () => document.hidden && pause();
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [front, phase, pause]);

  const start = useCallback(
    (atBoss = false) => {
      const w = newWorld(Math.floor(Math.random() * 1e9), save.mode, save.skill, save.at, atBoss);
      world.current = w;
      show.current = newShow();
      lead.current = 0.3;
      input.current = idleInput();
      toastRef.current = null;
      setToast(null);
      setHud(read(w));
      setRecord(false);
      setWaiting(false);
      setPhase('playing');
    },
    [save.mode, save.skill, save.at]
  );
  const resume = useCallback(() => {
    input.current = idleInput();
    setWaiting(true);
    setPhase('playing');
  }, []);
  const menu = useCallback(() => {
    show.current = newShow();
    world.current = save.mode === 'story' ? preview(7, save.at * ZONE_M + 60) : preview(7, reached * ZONE_M + (reached ? 60 : 0));
    setHud(readStart(world.current));
    setPhase('ready');
  }, [reached, save.mode, save.at]);

  return { phase, hud, best, record, reached, save, pick, toast, waiting, input, canvas, world, start, resume, pause, menu };
}
export type Run = ReturnType<typeof useRun>;
