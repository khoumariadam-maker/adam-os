'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMascot } from '@/context/MascotContext';
import { useSound } from '@/context/SoundContext';
import { easeOf, emptyPad, newBrain, newMatch, step, STEP, think, type Brain, type FightEvent, type FighterId, type Side, type World } from '@/lib/games/fight';
import { useGameLoop } from '@/lib/hooks/useGameLoop';
import { award } from '@/lib/trophies';
import { drawScene, follow, newShow, prepare, type Show } from './art';
import { Hands } from './hands';
import { foeOf, ladderOf, readSave, won, writeSave, type Mode, type Save } from './save';
import { playEvents, playUi, startMusic, stopMusic } from './sound';

export type Screen = 'menu' | 'playing' | 'paused' | 'result' | 'done';
/** The fight that is on: fixed when it starts, whatever the menu says later. */
export interface Bout {
  mode: Mode;
  ids: [FighterId, FighterId];
  friend: boolean;
  /** Which fight of the ladder, from 0. */
  rung: number;
}
/** The canvas carries the world it shows, so the browser tests can play a real fight with real keys. */
export type FightCanvas = HTMLCanvasElement & { world?: World };

/** After a pause: three, two, one, in steps. */
export const COUNT_STEP = 34;
/** From the end of the match (the winner has had his pose by then) to the result, in steps. */
const RESULT_AFTER = 24;
/** Pictures that take longer than this to paint must not keep anyone waiting. */
const PATIENCE = 2500;

const seed = () => 1 + Math.floor(Math.random() * 1e9);
const boutOf = (s: Save, touch: boolean): Bout => ({ mode: s.mode, ids: [s.me, foeOf(s)], friend: s.mode === 'versus' && s.friend && !touch, rung: s.rung[s.me] });

/** One visitor's fight: the world, the CPU, the pictures, the sound, and which screen is up. */
export function useFight({ front, calm, viewW, touch }: { front: boolean; calm: boolean; viewW: number; touch: boolean }) {
  const { react } = useMascot();
  const { isMuted } = useSound();

  const [screen, setScreen] = useState<Screen>('menu');
  const [save, setSave] = useState<Save>(readSave);
  const [bout, setBout] = useState<Bout>(() => boutOf(save, touch));
  const [winner, setWinner] = useState<Side>(0);
  /** The difficulty of the ladder that has just been finished. */
  const [climbed, setClimbed] = useState<Save['skill']>('normal');

  const canvas = useRef<FightCanvas>(null);
  const world = useRef<World>();
  const show = useRef<Show>();
  const brains = useRef<[Brain, Brain]>();
  const [hands] = useState(() => new Hands());
  /** Steps until the fight goes on, and until the result shows (-1: not yet decided). */
  const count = useRef(0);
  const ending = useRef(-1);
  const finale = useRef(false);
  const ready = useRef(false);
  const watchers = useRef(new Set<(w: World, camX: number) => void>());
  const hearers = useRef(new Set<(e: FightEvent, w: World) => void>());

  const setUp = (b: Bout, skill: Save['skill'], quiet: boolean, ease = 0) => {
    const w = newMatch({ fighters: b.ids, seed: seed(), noClock: quiet });
    world.current = w;
    show.current = newShow();
    brains.current = [newBrain(0, 'easy', seed()), newBrain(1, quiet ? 'easy' : skill, seed(), ease)];
    count.current = 0;
    ending.current = -1;
    finale.current = false;
    hands.clear();
  };
  if (!world.current) setUp(bout, save.skill, true);

  const menu = screen === 'menu';
  const quiet = calm || menu;
  const draw = useCallback(() => {
    const g = canvas.current?.getContext('2d');
    const w = world.current;
    if (!g || !canvas.current || !w || !show.current) return;
    canvas.current.world = w;
    drawScene(g, w, show.current, viewW, quiet);
    watchers.current.forEach((f) => f(w, show.current!.camX));
  }, [viewW, quiet]);
  const redraw = useRef(draw);
  redraw.current = draw;
  useEffect(() => draw(), [draw, screen, bout]);

  // The two on the screen are painted first; a fight waits for them, but never for long.
  const [a, b] = bout.ids;
  useEffect(() => {
    let live = true;
    ready.current = false;
    const go = () => {
      if (!live) return;
      ready.current = true;
      redraw.current();
    };
    const late = setTimeout(go, PATIENCE);
    prepare(a === b ? [a] : [a, b]).then(go, go);
    return () => {
      live = false;
      clearTimeout(late);
    };
  }, [a, b]);

  const change = useCallback(
    (next: Partial<Save>) => {
      const all = { ...save, ...next };
      setSave(all);
      writeSave(all);
      const b = boutOf(all, touch);
      setBout(b);
      if (b.ids.some((id, i) => id !== world.current?.fighters[i].id)) setUp(b, all.skill, true);
      redraw.current();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [save, touch]
  );

  const decide = (side: Side) => {
    setWinner(side);
    ending.current = RESULT_AFTER;
    const mine = side === 0;
    if (bout.friend) return;
    if (!mine) return react('cry', undefined, 2200);
    react('flex', undefined, 2600);
    // A rematch of a rung he has already climbed is for fun and changes nothing on the ladder.
    const climbs = bout.mode === 'ladder' && bout.rung === save.rung[bout.ids[0]];
    const after = won(save, climbs ? 'ladder' : 'versus', bout.ids[0]);
    setSave(after.save);
    writeSave(after.save);
    if (after.done) {
      setClimbed(after.done);
      finale.current = true;
      award('fighter');
    }
  };

  const running = screen === 'playing' || screen === 'result' || screen === 'done';
  useGameLoop(
    front && (running || (menu && !calm)),
    STEP,
    () => {
      const w = world.current;
      const s = show.current;
      if (!w || !s || !brains.current || !ready.current) return;
      if (menu) {
        // Behind the menu the two spar on their own, without a sound.
        if (w.phase === 'over' || w.time > 60 * 90) return setUp(bout, 'easy', true);
        step(w, [think(brains.current[0], w), think(brains.current[1], w)]);
        follow(s, w, true, viewW);
        return;
      }
      if (count.current > 0) {
        count.current--;
        return;
      }
      const pads = hands.read();
      if (screen !== 'playing') pads[0] = pads[1] = emptyPad();
      else if (!bout.friend) pads[1] = think(brains.current[1], w);
      step(w, pads);
      follow(s, w, calm, viewW);
      playEvents(w);
      for (const e of w.events) {
        hearers.current.forEach((f) => f(e, w));
        if (e.type === 'matchEnd') decide(e.winner);
      }
      if (screen !== 'playing' || ending.current < 0 || --ending.current >= 0) return;
      hands.clear();
      playUi(winner === 0 || bout.friend ? 'won' : 'lost');
      setScreen(finale.current ? 'done' : 'result');
    },
    draw
  );

  const begin = useCallback(
    (b: Bout, { skill, wins }: Save) => {
      setUp(b, skill, false, easeOf(skill, b.mode === 'ladder' ? b.rung : null, wins));
      setBout(b);
      playUi('start');
      setScreen('playing');
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  /** The fight the menu shows; after a win on the ladder, the next one. */
  const play = useCallback(() => begin(boutOf(save, touch), save), [begin, save, touch]);
  const again = useCallback(() => begin({ ...bout }, save), [begin, bout, save]);
  const pause = useCallback(() => {
    hands.clear();
    setScreen((s) => (s === 'playing' ? 'paused' : s));
  }, [hands]);
  const resume = useCallback(() => {
    hands.clear();
    // Nobody should be hit before his fingers are back on the keys.
    count.current = COUNT_STEP * 3;
    playUi('pick');
    setScreen((s) => (s === 'paused' ? 'playing' : s));
  }, [hands]);
  const toMenu = useCallback(() => {
    const b = boutOf(save, touch);
    setUp(b, 'easy', true);
    setBout(b);
    playUi('back');
    setScreen('menu');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save, touch]);

  // Another window, another tab, another program: the fight waits.
  useEffect(() => {
    if (screen !== 'playing') return;
    if (!front) return pause();
    const onHide = () => document.hidden && pause();
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [front, screen, pause]);

  const music = screen === 'playing' && front && !isMuted;
  useEffect(() => {
    if (!music) return;
    startMusic();
    return stopMusic;
  }, [music]);

  /** Called with every picture, and with everything that happens. Both return a way to stop. */
  const watch = useCallback((f: (w: World, camX: number) => void) => {
    watchers.current.add(f);
    return () => void watchers.current.delete(f);
  }, []);
  const hear = useCallback((f: (e: FightEvent, w: World) => void) => {
    hearers.current.add(f);
    return () => void hearers.current.delete(f);
  }, []);

  const ladder = useMemo(() => ladderOf(bout.ids[0]), [bout]);
  return { screen, save, bout, ladder, winner, climbed, world, show, canvas, hands, count, change, play, again, pause, resume, toMenu, watch, hear };
}
export type Fight = ReturnType<typeof useFight>;
