'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMascot } from '@/context/MascotContext';
import { useSound } from '@/context/SoundContext';
import { easeOf, emptyPad, newBrain, newMatch, RULES, STAGE_IDS, step, STEP, think, type Brain, type FightEvent, type FighterId, type Side, type StageId, type World } from '@/lib/games/fight';
import { useGameLoop } from '@/lib/hooks/useGameLoop';
import { award } from '@/lib/trophies';
import { drawScene, follow, newShow, prepare, type Show } from './art';
import { Hands } from './hands';
import { foeOf, ladderOf, placesOf, readSave, RUNGS, won, writeSave, type Mode, type Save } from './save';
import { playEvents, playUi, startMusic, stopMusic } from './sound';
import type { HintId } from './text';

export type Screen = 'menu' | 'playing' | 'paused' | 'result' | 'done';
/** The fight that is on: fixed when it starts, whatever the menu says later. */
export interface Bout {
  mode: Mode;
  ids: [FighterId, FighterId];
  friend: boolean;
  /** Which fight of the ladder, from 0. */
  rung: number;
  place: StageId;
  /** The last one of the ladder: he starts with a full meter. */
  rival: boolean;
}
/** What the result says about each of the two. */
export interface Tally { combo: [number, number]; damage: [number, number] }
/** The canvas carries the world it shows, so the browser tests can play a real fight with real keys. */
export type FightCanvas = HTMLCanvasElement & { world?: World };

/** Looks at every picture: the fight, and where the camera is. */
type Watcher = (w: World, camX: number, camY: number) => void;

/** After a pause: three, two, one, in steps. */
export const COUNT_STEP = 34;
/** From the end of the match to the result, in steps: the winner has the picture to himself for a moment. */
const RESULT_AFTER = 72;
/** Pictures that take longer than this to paint must not keep anyone waiting. */
const PATIENCE = 2500;

const seed = () => 1 + Math.floor(Math.random() * 1e9);
/** The charge everyone starts with, unless something else is said (rounds.ts). */
const USUAL = 40;
/** `was`: the place on the screen now, or that of the last fight. A random one stays while he is still choosing, and is another
 * one for every fight. */
const boutOf = (s: Save, touch: boolean, was?: StageId, fresh = false): Bout => {
  const rung = s.rung[s.me];
  const ladder = s.mode === 'ladder';
  const others = STAGE_IDS.filter((id) => id !== was);
  const place = ladder ? placesOf(s.me)[rung] : s.place !== 'random' ? s.place : fresh ? others[Math.floor(Math.random() * others.length)] : was ?? 'board';
  return { mode: s.mode, ids: [s.me, foeOf(s)], friend: !ladder && s.friend && !touch, rung, place, rival: ladder && rung === RUNGS - 1 };
};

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
  const tally = useRef<Tally>({ combo: [0, 0], damage: [0, 0] });
  const lastPlace = useRef<StageId>();
  const ready = useRef(false);
  const watchers = useRef(new Set<Watcher>());
  const hearers = useRef(new Set<(e: FightEvent, w: World) => void>());

  const setUp = (b: Bout, skill: Save['skill'], quiet: boolean, ease = 0) => {
    const w = newMatch({ fighters: b.ids, seed: seed(), noClock: quiet, stage: b.place, ...(b.rival && !quiet ? { charge: [USUAL, RULES.CHARGE_MAX] } : {}) });
    world.current = w;
    show.current = newShow();
    brains.current = [newBrain(0, 'easy', seed()), newBrain(1, quiet ? 'easy' : skill, seed(), ease, touch)];
    count.current = 0;
    ending.current = -1;
    finale.current = false;
    tally.current = { combo: [0, 0], damage: [0, 0] };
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
    watchers.current.forEach((f) => f(w, show.current!.camX, show.current!.camY));
  }, [viewW, quiet]);
  const redraw = useRef(draw);
  redraw.current = draw;
  useEffect(() => draw(), [draw, screen, bout]);

  // The two on the screen and their place are painted first; a fight waits for them, but never for long.
  const [a, b] = bout.ids;
  const { place } = bout;
  useEffect(() => {
    let live = true;
    ready.current = false;
    const go = () => {
      if (!live) return;
      ready.current = true;
      redraw.current();
    };
    const late = setTimeout(go, PATIENCE);
    prepare([a, b], place).then(go, go);
    return () => {
      live = false;
      clearTimeout(late);
    };
  }, [a, b, place]);

  const change = useCallback(
    (next: Partial<Save>) => {
      const all = { ...save, ...next };
      setSave(all);
      writeSave(all);
      const b = boutOf(all, touch, world.current?.opts.stage);
      setBout(b);
      if (b.place !== world.current?.opts.stage || b.ids.some((id, i) => id !== world.current?.fighters[i].id)) setUp(b, all.skill, true);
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
      const before = w.fighters.map((f) => f.hp);
      step(w, pads);
      score(tally.current, w, before);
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
  const play = useCallback(() => {
    const b = boutOf(save, touch, lastPlace.current, true);
    lastPlace.current = b.place;
    begin(b, save);
  }, [begin, save, touch]);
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
    // He paused right after the last blow of a ladder: he still gets to see how it ends.
    if (finale.current && screen === 'paused') return setScreen('done');
    const b = boutOf(save, touch, world.current?.opts.stage);
    setUp(b, 'easy', true);
    setBout(b);
    playUi('back');
    setScreen('menu');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save, touch, screen]);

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

  /** A newcomer has been told something: never again. */
  const told = useCallback((hint: HintId) => {
    setSave((s) => {
      if (s.told.includes(hint)) return s;
      const next = { ...s, told: [...s.told, hint] };
      writeSave(next);
      return next;
    });
  }, []);

  /** Called with every picture, and with everything that happens. Both return a way to stop. */
  const watch = useCallback((f: Watcher) => {
    watchers.current.add(f);
    return () => void watchers.current.delete(f);
  }, []);
  const hear = useCallback((f: (e: FightEvent, w: World) => void) => {
    hearers.current.add(f);
    return () => void hearers.current.delete(f);
  }, []);

  const ladder = useMemo(() => ladderOf(bout.ids[0]), [bout]);
  return { screen, save, bout, ladder, winner, climbed, tally, world, show, canvas, hands, count, change, play, again, pause, resume, toMenu, told, watch, hear };
}

/** Adds up what the result will say. Everything that cost the other one health counts, walls too. */
function score(tally: Tally, w: World, before: number[]) {
  w.fighters.forEach((f, i) => {
    if (f.hp < before[i]) tally.damage[1 - i] += before[i] - Math.max(0, f.hp);
  });
  for (const e of w.events) if (e.type === 'hit') tally.combo[e.side] = Math.max(tally.combo[e.side], e.combo);
}

export type Fight = ReturnType<typeof useFight>;
