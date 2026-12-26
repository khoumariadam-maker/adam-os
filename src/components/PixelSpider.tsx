'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, AnimatePresence, m as motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import type { AnimationPlaybackControls } from 'framer-motion';
import { SpeechBubble, type BubbleTail } from './SpeechBubble';
import { SpiderSprite, spriteKeyframes } from './mascot/SpiderSprite';
import { ANIM_NAMES, DEFAULT_ANIMS, DIRECTIONAL_ANIMS, isAnimMeta, MOOD_TO_ANIM, playPlan, SPRITE_GEOMETRY, SWING, swingFrame, type AnimMeta, type AnimName } from './mascot/anims';
import { useMascot } from '@/context/MascotContext';
import { useSound } from '@/context/SoundContext';
import { useSettings } from '@/context/SettingsContext';
import { useWindowManager, type WindowId, type WindowState } from '@/context/WindowManagerContext';
import { useIsMobile } from '@/lib/hooks/useIsMobile';
import { asset } from '@/lib/asset';
import { floorTop, ledgeTop, onLedge, RINGSIDE } from '@/lib/ledge';
import { PixelIcon } from './PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { SPIDER_LINES, type SpiderMenuCommand } from './mascot/lines';
import { useSkinStrips } from './mascot/useSkinStrips';
import type { TrophyEvent, TrophyId } from '@/lib/trophies';

export type { SpiderFrame } from './mascot/anims';

// ------------------------------------------------------------------ tuning
const GRAVITY = 2600; // px/s²
const MAX_THROW = 1900; // px/s
// Speeds are for the 128px desktop sprite and scale with it. Walking matches the stride of
// the walk and run strips (a planted foot slides back at exactly this speed), so his feet never skate.
const WALK_SPEED = 71; // px/s
const RUN_SPEED = 160; // px/s
const CLIMB_SPEED = 120; // px/s
const SKATE_SPEED = 300; // px/s
const HANG_MS = 6500;
const EXPLORER_APPS = 8;
const DRAG_THREAD = 34; // px of web between the cursor and his hand while carried
const TUMBLE_SPEED = 900; // px/s: thrown harder than this, he rolls
const LAND_MS = 300; // length of the land strip
// When his feet leave the ground, peak and touch down again, as fractions of the strip.
const JUMP_BEATS: Partial<Record<AnimName, number[]>> = { hop: [0, 0.3, 0.52, 0.6, 0.78, 1], backflip: [0, 0.21, 0.5, 0.58, 0.86, 1] };
const SLEEP_AFTER_MS = 90_000; // 45s late at night (he gets sleepy)
const TITLEBAR_BUTTONS_PX = 100; // keep clear of _ □ ✕ when perching
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];


type Mode = 'stand' | 'walk' | 'hop' | 'travel' | 'hang' | 'drag' | 'fall' | 'land';

// Trophies load on demand: most visits never win one.
const award = (id: TrophyId) => void import('@/lib/trophies').then((t) => t.award(id)).catch(() => undefined);

// What he gets up to when an app opens (a short reaction, then back to normal).
const APP_EMOTE: Partial<Record<WindowId, AnimName>> = {
  breadboard: 'solder',
  jukebox: 'robot',
  linebot: 'cool',
  router: 'solder',
  threadline: 'flex',
  fight: 'kick',
  skills: 'juggle',
};
type Surface = { kind: 'floor' } | { kind: 'window'; id: WindowId; offsetX: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

const isTypingTarget = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);

export const PixelSpider: React.FC = () => {
  const mascot = useMascot();
  const { playBoing, playThud, playPop, playSwing, playSpiderTheme, playDownloadFanfare } = useSound();
  const { settings, updateSettings } = useSettings();
  const { windows, activeWindowId, openWindow } = useWindowManager();
  const reduceMotion = !!useReducedMotion();
  const isMobile = useIsMobile();
  const { lang } = useLanguage();
  // Lines in the visitor's language; a ref so the long-lived callbacks below always read the current one.
  const linesRef = useRef(SPIDER_LINES[lang]);
  linesRef.current = SPIDER_LINES[lang];
  const langRef = useRef(lang);
  langRef.current = lang;

  // ---------------------------------------------------------------- geometry
  const size = isMobile ? 64 : 128;
  const feet = Math.round(size * SPRITE_GEOMETRY.feet);
  const head = Math.round(size * SPRITE_GEOMETRY.headTop);
  const cx = Math.round(size * SPRITE_GEOMETRY.centerX);
  const gripX = Math.round(size * SPRITE_GEOMETRY.gripX);
  const gripY = Math.round(size * SPRITE_GEOMETRY.gripY);
  const geo = useRef({ size, feet, head, cx, isMobile, gripX, gripY });
  geo.current = { size, feet, head, cx, isMobile, gripX, gripY };

  const metrics = useCallback(() => {
    const g = geo.current;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    // The top edge of the taskbar, or on a phone of the tab bar and whatever box stands on it.
    const bar = floorTop() ?? window.innerHeight - (g.isMobile ? 56 : 40);
    const ground = Math.min(bar, (g.isMobile && ledgeTop()) || bar) - 2;
    // Home is the free bottom corner: right in English, left in Arabic (RTL puts the desktop icons on the right).
    const margin = g.isMobile ? 8 : 20;
    const rtl = document.documentElement.dir === 'rtl';
    return { vw, floorY: ground - g.feet, homeX: rtl ? margin : vw - g.size - margin };
  }, []);

  // ---------------------------------------------------------------- assets
  const [anims, setAnims] = useState<Record<AnimName, AnimMeta>>(DEFAULT_ANIMS);
  const animsRef = useRef(anims);
  animsRef.current = anims;
  const strips = useSkinStrips(settings.mascotSkin);
  const { ensure } = strips;
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(asset('/mascot/v3/anims.json'), { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: unknown) => {
        if (!json || typeof json !== 'object') return;
        const data = json as Record<string, unknown>;
        setAnims((prev) => {
          const next = { ...prev };
          ANIM_NAMES.forEach((n) => {
            if (isAnimMeta(data[n])) next[n] = data[n] as AnimMeta;
          });
          return next;
        });
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, []);
  const keyframes = useMemo(() => spriteKeyframes(Object.values(anims), size), [anims, size]);

  // ---------------------------------------------------------------- state
  const mx = useMotionValue(typeof window === 'undefined' ? -999 : metrics().homeX);
  const my = useMotionValue(typeof window === 'undefined' ? -999 : metrics().floorY);
  const rotTarget = useMotionValue(0);
  const rot = useSpring(rotTarget, { stiffness: 180, damping: 14 });
  // His lean while hanging is a frame of the swing strip, not a CSS rotation: the pixels stay square.
  const [lean, setLean] = useState(0);
  useMotionValueEvent(rot, 'change', (v) => setLean(Math.round(v / SWING.step) * SWING.step));
  const [kick, setKick] = useState(0);
  const flipRef = useRef(false);
  const grip = () => (flipRef.current ? geo.current.size - geo.current.gripX : geo.current.gripX);
  // Drawn on whole pixels, or the browser smears the art between two of them.
  const pxX = useTransform(mx, Math.round);
  const pxY = useTransform(my, Math.round);
  // His place is written to the page here, not by a motion.div: with LazyMotion the animation features
  // arrive a moment after mount, and a move made before then (a phone's bars sliding in, a turn) was
  // lost, which left him outside the screen until an app was opened and closed.
  const box = useRef<HTMLDivElement | null>(null);
  const place = useCallback(() => {
    if (box.current) box.current.style.transform = `translate(${Math.round(mx.get())}px, ${Math.round(my.get())}px)`;
  }, [mx, my]);
  const boxRef = useCallback(
    (el: HTMLDivElement | null) => {
      box.current = el;
      place();
    },
    [place]
  );
  useMotionValueEvent(mx, 'change', place);
  useMotionValueEvent(my, 'change', place);
  const threadLeft = useTransform(pxX, (v) => v + grip() - 1);
  const threadHeight = useTransform(pxY, (v) => Math.max(0, v + geo.current.gripY));

  const [mode, setModeState] = useState<Mode>('stand');
  const [mood, setMoodState] = useState<{ anim: AnimName; id: number; loops?: number; ending?: boolean } | null>(null);
  const [sleeping, setSleeping] = useState(false);
  const [look, setLook] = useState<'left' | 'right' | null>(null);
  const [talking, setTalking] = useState(false);
  const [flip, setFlipState] = useState(false);
  const setFlip = useCallback((v: boolean) => {
    flipRef.current = v;
    setFlipState(v);
  }, []);
  const [tumbling, setTumbling] = useState(false);
  const [running, setRunning] = useState(false);
  const [travelAnim, setTravelAnim] = useState<AnimName>('swing');
  const [hopAnim, setHopAnim] = useState<AnimName>('hop');
  const [skating, setSkating] = useState(false);
  const [webShot, setWebShot] = useState<{ id: number; x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [playId, setPlayId] = useState(0);
  const [puffId, setPuffId] = useState(0);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [, forceRender] = useState(0);

  const E = useRef({
    mode: 'stand' as Mode,
    surface: { kind: 'floor' } as Surface,
    atHome: true,
    vx: 0,
    vy: 0,
    bounced: false,
    raf: 0,
    controls: [] as AnimationPlaybackControls[],
    timers: [] as ReturnType<typeof setTimeout>[],
    moodTimer: undefined as ReturnType<typeof setTimeout> | undefined,
    lastInput: Date.now(),
    nextActionAt: Date.now() + rand(2_500, 4_000),
    clicks: [] as number[],
    pet: { dir: 0, x: 0, changes: [] as number[], cooldownUntil: 0 },
    konami: [] as string[],
    drag: null as null | { id: number; startX: number; startY: number; active: boolean; samples: Array<{ x: number; y: number; t: number }> },
    sleeping: false,
    pointer: null as null | { x: number; y: number; t: number },
    hoverCooldownUntil: 0,
    waveCooldownUntil: 0,
    rideFrom: null as null | { x: number; y: number },
    petToggle: false,
    follow: false,
    stillTimer: undefined as ReturnType<typeof setTimeout> | undefined,
  });
  const windowsRef = useRef(windows);
  windowsRef.current = windows;
  const activeRef = useRef(activeWindowId);
  activeRef.current = activeWindowId;
  const mascotRef = useRef(mascot);
  mascotRef.current = mascot;

  const setMode = useCallback((m: Mode) => {
    E.current.mode = m;
    setModeState(m);
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    E.current.timers.push(t);
  }, []);

  const stopMotion = useCallback(() => {
    const e = E.current;
    e.controls.forEach((c) => c.stop());
    e.controls = [];
    if (e.raf) cancelAnimationFrame(e.raf);
    e.raf = 0;
  }, []);

  useEffect(
    () => () => {
      stopMotion();
      E.current.timers.forEach(clearTimeout);
      if (E.current.moodTimer) clearTimeout(E.current.moodTimer);
    },
    [stopMotion]
  );

  const setMood = useCallback((anim: AnimName | null, ms = 2000) => {
    const e = E.current;
    if (e.moodTimer) clearTimeout(e.moodTimer);
    if (!anim) {
      setMoodState(null);
      return;
    }
    const meta = animsRef.current[anim];
    if (anim === 'typing') {
      // Every key keeps him at the laptop; he packs it up once you stop.
      const packUp = ((meta.frames - (meta.to ?? meta.frames)) / meta.fps) * 1000;
      setMoodState((m) => (m?.anim === 'typing' && !m.ending ? m : { anim, id: Date.now() }));
      e.moodTimer = setTimeout(() => {
        setMoodState((m) => (m ? { ...m, ending: true } : m));
        e.moodTimer = setTimeout(() => setMoodState(null), packUp);
      }, ms);
      return;
    }
    // A move that plays once gets the time to reach its end (a gasp may be cut short by what comes next).
    const plan = playPlan(meta, meta.loop || anim === 'surprised' ? ms : Math.max(ms, (meta.frames / meta.fps) * 1000));
    // A wide scene opens toward the middle of the screen, so its hoop is never off the edge.
    if (meta.from !== undefined && DIRECTIONAL_ANIMS.has(anim)) setFlip(mx.get() + geo.current.cx > window.innerWidth / 2);
    setMoodState({ anim, id: Date.now(), loops: plan.loops });
    e.moodTimer = setTimeout(() => setMoodState(null), plan.ms);
  }, [mx, setFlip]);

  const say = useCallback((text: string) => mascotRef.current.setSpeechText(text), []);

  const stand = useCallback(
    (s: Surface) => {
      const e = E.current;
      e.surface = s;
      e.rideFrom = null;
      setMode('stand');
      setRunning(false);
      rotTarget.set(0);
      e.nextActionAt = Math.max(e.nextActionAt, Date.now() + rand(3_500, 7_000));
    },
    [setMode, rotTarget]
  );

  // ---------------------------------------------------------------- placement
  const goHomeInstant = useCallback(() => {
    stopMotion();
    const { homeX, floorY } = metrics();
    mx.set(homeX);
    my.set(floorY);
    E.current.atHome = true;
    stand({ kind: 'floor' });
  }, [metrics, mx, my, stand, stopMotion]);

  useLayoutEffect(() => {
    goHomeInstant();
    // Re-home when the layout switches between phone and desktop sizes.
  }, [size, goHomeInstant]);

  useEffect(() => {
    const onResize = () => {
      const e = E.current;
      if (e.mode === 'drag') return;
      if (e.atHome || e.surface.kind !== 'floor' || e.mode !== 'stand') {
        if (e.surface.kind === 'window' && e.mode === 'stand') return; // rides its window
        goHomeInstant();
        return;
      }
      const { vw, floorY } = metrics();
      mx.set(clamp(mx.get(), 0, vw - geo.current.size));
      my.set(floorY);
    };
    // Phones don't always send a resize: coming back to the tab, a turn, or bars that slide in can change
    // the screen quietly. So look again then, and step in only when he would be outside it.
    const lookAgain = () => {
      const e = E.current;
      if (e.mode === 'drag' || e.mode === 'fall' || e.mode === 'travel') return;
      place();
      const { vw, floorY } = metrics();
      const { size: wide } = geo.current;
      // Where the browser really shows him, not only where he was told to be.
      const at = box.current?.getBoundingClientRect() ?? { left: mx.get(), top: my.get() };
      if (at.left < -1 || at.left > vw - wide + 1 || at.top > floorY + 1 || at.top < -wide / 2) goHomeInstant();
      else if (e.mode === 'stand' && e.surface.kind === 'floor' && floorY - at.top > 1) my.set(floorY);
    };
    // Whatever a phone does to its screen, he is never gone for more than a moment.
    const guard = setInterval(() => {
      if (!document.hidden && E.current.mode === 'stand') lookAgain();
    }, 2000);
    // The shell follows the real height of the screen, so this also hears what sends no event at all.
    const shell = document.querySelector('.os-shell');
    const watch = shell && new ResizeObserver(lookAgain);
    if (shell) watch?.observe(shell);
    const quiet: Array<[EventTarget | null, string]> = [[window, 'pageshow'], [window, 'orientationchange'], [document, 'visibilitychange'], [window.visualViewport, 'resize']];
    window.addEventListener('resize', onResize);
    quiet.forEach(([on, event]) => on?.addEventListener(event, lookAgain));
    return () => {
      clearInterval(guard);
      watch?.disconnect();
      window.removeEventListener('resize', onResize);
      quiet.forEach(([on, event]) => on?.removeEventListener(event, lookAgain));
    };
  }, [goHomeInstant, metrics, mx, my, place]);

  // ---------------------------------------------------------------- landing & falling
  const land = useCallback(
    (s: Surface) => {
      const e = E.current;
      const impact = Math.hypot(e.vx, e.vy);
      stopMotion();
      e.surface = s;
      e.vx = 0;
      e.vy = 0;
      rotTarget.set(0);
      setMode('land');
      setPlayId((n) => n + 1);
      setPuffId((n) => n + 1);
      playThud();
      later(() => {
        if (E.current.mode !== 'land') return;
        stand(s);
        if (impact > 1500) {
          setMood('dizzy', 1800);
          if (Math.random() < 0.5) mascotRef.current.setSpeechText(linesRef.current.ow);
        }
      }, LAND_MS);
      e.nextActionAt = Date.now() + rand(3_500, 7_000);
    },
    [later, playThud, rotTarget, setMode, setMood, stand, stopMotion]
  );

  const startFall = useCallback(
    (vx: number, vy: number) => {
      const e = E.current;
      stopMotion();
      e.atHome = false;
      e.vx = clamp(vx, -MAX_THROW, MAX_THROW);
      e.vy = clamp(vy, -MAX_THROW, MAX_THROW);
      e.bounced = false;
      setTumbling(Math.hypot(e.vx, e.vy) > TUMBLE_SPEED);
      if (Math.abs(e.vx) > 60) setFlip(e.vx < 0);
      setMode('fall');
      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.032, (now - last) / 1000);
        last = now;
        const g = geo.current;
        const { vw, floorY } = metrics();
        const prevFeet = my.get() + g.feet;
        // Exact under constant gravity (velocity Verlet), so aimed jumps land where they were aimed.
        let x = mx.get() + e.vx * dt;
        let y = my.get() + e.vy * dt + 0.5 * GRAVITY * dt * dt;
        e.vy += GRAVITY * dt;
        e.vx *= 1 - 0.6 * dt; // air drag
        if (x < 0 || x > vw - g.size) {
          x = clamp(x, 0, vw - g.size);
          e.vx = -e.vx * 0.5;
        }
        if (y < -g.size) {
          y = -g.size;
          e.vy = Math.max(0, e.vy);
        }
        const feetY = y + g.feet;
        // Land on the title bar of a visible window (topmost first)...
        if (e.vy > 0) {
          const centre = x + g.cx;
          const hits = Object.values(windowsRef.current)
            .filter((w: WindowState) => w.isOpen && !w.isMinimized && !w.isMaximized)
            .filter((w) => centre > w.position.x + 12 && centre < w.position.x + w.size.width - 12)
            .filter((w) => prevFeet <= w.position.y + 1 && feetY >= w.position.y)
            .sort((a, b) => b.zIndex - a.zIndex);
          if (hits[0] && !g.isMobile) {
            const w = hits[0];
            mx.set(x);
            my.set(w.position.y - g.feet);
            land({ kind: 'window', id: w.id, offsetX: x - w.position.x });
            return;
          }
        }
        // ...or on the floor, with one bounce if it hit hard.
        if (y >= floorY) {
          if (e.vy > 1100 && !e.bounced) {
            e.bounced = true;
            e.vy = -e.vy * 0.32;
            setTumbling(false);
            y = floorY;
            playThud();
          } else {
            mx.set(x);
            my.set(floorY);
            land({ kind: 'floor' });
            return;
          }
        }
        mx.set(x);
        my.set(y);
        e.raf = requestAnimationFrame(step);
      };
      e.raf = requestAnimationFrame(step);
    },
    [land, metrics, mx, my, setFlip, setMode, stopMotion]
  );

  // ---------------------------------------------------------------- moves
  const hop = useCallback(
    (height = 38, anim: AnimName = 'hop') => {
      const e = E.current;
      if (e.mode !== 'stand' || reduceMotion) return;
      setHopAnim(anim);
      setMode('hop');
      setPlayId((n) => n + 1);
      playBoing();
      const y0 = my.get();
      const dur = anims[anim].frames / anims[anim].fps;
      const c = animate(my, [y0, y0, y0 - height, y0 - height * 0.96, y0, y0], {
        duration: dur,
        times: JUMP_BEATS[anim] ?? JUMP_BEATS.hop,
        ease: ['linear', 'easeOut', 'linear', 'easeIn', 'linear'],
      });
      e.controls = [c];
      c.then(() => {
        if (E.current.mode === 'hop') stand(E.current.surface);
      });
    },
    [anims, my, playBoing, reduceMotion, setMode, stand]
  );

  // Walk (or run) along whatever he's standing on: the taskbar or a window's title bar.
  const walkTo = useCallback(
    (targetX: number, opts: { run?: boolean; skate?: boolean; then?: () => void } = {}) => {
      const e = E.current;
      if (reduceMotion || (e.mode !== 'stand' && e.mode !== 'walk')) return;
      const g = geo.current;
      const s0 = e.surface;
      let lo = 0;
      let hi = metrics().vw - g.size;
      if (s0.kind === 'window') {
        const w = windowsRef.current[s0.id];
        if (!w) return;
        lo = w.position.x - g.size * 0.25;
        hi = w.position.x + w.size.width - TITLEBAR_BUTTONS_PX - g.size * 0.75;
        if (hi <= lo) return;
      }
      const x1 = clamp(targetX, lo, hi);
      stopMotion();
      const x0 = mx.get();
      const dist = Math.abs(x1 - x0);
      if (dist < 4) {
        opts.then?.();
        return;
      }
      // A stroll is at most ~5 s; anything longer is a run, so he doesn't crawl across the screen.
      const scale = g.size / 128;
      const run = !!opts.run || dist > WALK_SPEED * scale * 5;
      setFlip(x1 < x0);
      setRunning(run);
      setSkating(!!opts.skate);
      setMode('walk');
      e.atHome = false;
      const speed = (opts.skate ? SKATE_SPEED : run ? RUN_SPEED : WALK_SPEED) * scale;
      const c = animate(mx, x1, { duration: dist / speed, ease: run && dist > 140 ? 'easeInOut' : 'linear' });
      e.controls = [c];
      c.then(() => {
        const cur = E.current;
        if (cur.mode !== 'walk') return;
        if (cur.surface.kind === 'window') {
          const w = windowsRef.current[cur.surface.id];
          if (w) cur.surface = { ...cur.surface, offsetX: mx.get() - w.position.x };
        } else {
          cur.atHome = Math.abs(x1 - metrics().homeX) < 2;
        }
        stand(cur.surface);
        opts.then?.();
      });
    },
    [metrics, mx, reduceMotion, setFlip, setMode, stand, stopMotion]
  );

  // Swing on a web line (from the top of the screen) to a point, then land there.
  const travelTo = useCallback(
    (x1: number, y1: number, surface: Surface, opts: { arc?: number; duration?: number; anim?: AnimName; straight?: boolean } = {}) => {
      const e = E.current;
      if (reduceMotion) return;
      stopMotion();
      e.atHome = false;
      const x0 = mx.get();
      const y0 = my.get();
      const peak = opts.straight ? (y0 + y1) / 2 : Math.max(-geo.current.head + 12, Math.min(y0, y1) - (opts.arc ?? 140));
      setTravelAnim(opts.anim ?? 'swing');
      if (Math.abs(x1 - x0) > 2) setFlip(x1 < x0);
      setMode('travel');
      if (!opts.straight) playSwing();
      const duration = opts.duration ?? clamp(Math.hypot(x1 - x0, y1 - y0) / 700, 0.9, 1.6);
      const t = { duration, times: [0, 0.5, 1], ease: opts.straight ? ('linear' as const) : ('easeInOut' as const) };
      // A pendulum: his legs trail behind on the way down and swing out in front on the way up.
      const reach = opts.straight ? 0 : clamp((x1 - x0) * 0.08, -SWING.max, SWING.max);
      rotTarget.set(reach);
      if (reach) {
        later(() => {
          if (E.current.mode === 'travel') rotTarget.set(-reach);
        }, duration * 480);
      }
      const cx1 = animate(mx, [x0, (x0 + x1) / 2, x1], t);
      const cy1 = animate(my, [y0, peak, y1], t);
      e.controls = [cx1, cy1];
      cy1.then(() => {
        if (E.current.mode !== 'travel') return;
        mx.set(x1);
        my.set(y1);
        if (opts.straight) stand(surface);
        else land(surface);
      });
    },
    [land, later, mx, my, playSwing, reduceMotion, rotTarget, setFlip, setMode, stand, stopMotion]
  );

  // Jump with a real physics arc toward (x1, y1): crouch, then launch into the fall integrator,
  // which lands on title bars and the taskbar by itself.
  const jumpTo = useCallback(
    (x1: number, y1: number) => {
      const e = E.current;
      if (reduceMotion || e.mode !== 'stand') return false;
      const g = geo.current;
      const x0 = mx.get();
      const y0 = my.get();
      let apexY = Math.max(-g.head + 10, Math.min(y0, y1) - rand(45, 80));
      // Respect the integrator's speed limit, then aim with the apex that limit really gives.
      const vy = -Math.min(MAX_THROW, Math.sqrt(2 * GRAVITY * (y0 - apexY)));
      apexY = y0 - (vy * vy) / (2 * GRAVITY);
      if (apexY > y1 - 24) return false; // too high to reach in one jump: the brain climbs instead
      const T = -vy / GRAVITY + Math.sqrt((2 * (y1 - apexY)) / GRAVITY);
      const vx = ((x1 - x0) * 0.6) / (1 - Math.exp(-0.6 * T)); // undo the air drag in the integrator
      setFlip(x1 < x0);
      setHopAnim('hop');
      setMode('hop');
      setPlayId((n) => n + 1);
      playBoing();
      later(() => {
        if (E.current.mode === 'hop') startFall(vx, vy);
      }, 170);
      return true;
    },
    [later, mx, my, playBoing, reduceMotion, setFlip, setMode, startFall]
  );

  // Climb straight up a thread onto a title bar, or rappel down to the taskbar.
  const climbTo = useCallback(
    (y1: number, surface: Surface) => {
      const dist = Math.abs(my.get() - y1);
      travelTo(mx.get(), y1, surface, { straight: true, anim: y1 < my.get() ? 'climb' : 'dangle', duration: Math.max(0.5, dist / CLIMB_SPEED) });
    },
    [mx, my, travelTo]
  );

  // A box came up under him, or the one he stood on is gone.
  useEffect(
    () =>
      onLedge(() => {
        const e = E.current;
        // In the air he meets the new floor by himself.
        if (!geo.current.isMobile || e.mode === 'drag' || e.mode === 'fall') return;
        const { floorY } = metrics();
        const gap = floorY - my.get();
        if (Math.abs(gap) < 2) return;
        const { atHome } = e;
        if (reduceMotion) my.set(floorY);
        else if (gap > 0) startFall(0, 0);
        else climbTo(floorY, { kind: 'floor' });
        e.atHome = atHome;
      }),
    [climbTo, metrics, my, reduceMotion, startFall]
  );

  // Shoot up to the top of the screen, hang upside down for a while, then let go.
  const hangOut = useCallback(() => {
    const e = E.current;
    if (reduceMotion || (e.mode !== 'stand' && e.mode !== 'walk')) return;
    const y1 = Math.round(geo.current.size * 0.35);
    travelTo(mx.get(), y1, { kind: 'floor' }, { straight: true, anim: 'climb', duration: Math.max(0.5, Math.abs(my.get() - y1) / (CLIMB_SPEED * 4)) });
    const up = e.controls[1];
    up?.then(() => {
      if (E.current.mode !== 'stand' || Math.abs(my.get() - y1) > 2) return;
      setMode('hang');
      if (Math.random() < 0.5) say(pick([...linesRef.current.hang]));
      later(() => {
        if (E.current.mode === 'hang') startFall(rand(-160, 160), -260);
      }, HANG_MS);
    });
  }, [later, mx, my, reduceMotion, say, setMode, startFall, travelTo]);

  const goHome = useCallback(() => {
    const e = E.current;
    const { homeX, floorY } = metrics();
    if (e.surface.kind === 'floor' && e.mode === 'stand') walkTo(homeX);
    else if (e.mode === 'stand' || e.mode === 'walk') {
      travelTo(homeX, floorY, { kind: 'floor' });
      e.atHome = true;
    }
  }, [metrics, travelTo, walkTo]);

  // Switching language moves the desktop icons to the other side, so he runs to his new home corner.
  const prevLang = useRef(lang);
  useEffect(() => {
    if (prevLang.current === lang) return;
    prevLang.current = lang;
    if (!E.current.atHome) return;
    // LanguageContext sets <html dir> in an effect; read the new direction after it has run.
    const id = requestAnimationFrame(() => goHome());
    return () => cancelAnimationFrame(id);
  }, [lang, goHome]);

  const perchTarget = useCallback((w: WindowState) => {
    const g = geo.current;
    const x = w.position.x + w.size.width - TITLEBAR_BUTTONS_PX - g.size;
    const y = w.position.y - g.feet;
    if (x < w.position.x + 8 || x < 4 || y + g.head < 6 || x + g.size > window.innerWidth - 4) return null;
    return { x, y, surface: { kind: 'window' as const, id: w.id, offsetX: x - w.position.x } };
  }, []);

  // ---------------------------------------------------------------- interactions
  const pet = useCallback(() => {
    const e = E.current;
    if (Date.now() < e.pet.cooldownUntil) return;
    e.pet.cooldownUntil = Date.now() + 4000;
    setSleeping(false);
    e.sleeping = false;
    e.petToggle = !e.petToggle;
    setMood(e.petToggle ? 'love' : 'laugh', 3200);
    playPop();
    say(pick([...linesRef.current.pet]));
    award('friend');
  }, [playPop, say, setMood]);

  const wake = useCallback(() => {
    const e = E.current;
    if (!e.sleeping) return;
    e.sleeping = false;
    setSleeping(false);
    setMood('surprised', 900);
    if (Math.random() < 0.4) say(pick([...linesRef.current.wake]));
  }, [say, setMood]);

  const handleClick = useCallback(() => {
    const e = E.current;
    const now = Date.now();
    e.clicks = [...e.clicks.filter((t) => now - t < 2500), now];
    wake();
    if (e.clicks.length >= 7) {
      e.clicks = [];
      setMood('dizzy', 3200);
      say(pick([...linesRef.current.dizzy]));
      return;
    }
    if (e.clicks.length >= 4) {
      setMood('annoyed', 2200);
      say(pick([...linesRef.current.annoyed]));
      return;
    }
    mascotRef.current.triggerRandomInteraction();
    hop();
  }, [hop, say, setMood, wake]);

  // Pointer: click, or pick up / carry / throw.
  const onPointerDown = (ev: React.PointerEvent<HTMLButtonElement>) => {
    ev.stopPropagation();
    if (ev.button !== 0) return;
    setMenu(null);
    E.current.drag = { id: ev.pointerId, startX: ev.clientX, startY: ev.clientY, active: false, samples: [] };
    ev.currentTarget.setPointerCapture(ev.pointerId);
  };

  const onPointerMove = (ev: React.PointerEvent<HTMLButtonElement>) => {
    const e = E.current;
    const d = e.drag;
    if (!d || d.id !== ev.pointerId) return;
    if (!d.active) {
      if (reduceMotion || Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY) < 6) return;
      d.active = true;
      stopMotion();
      e.atHome = false;
      e.sleeping = false;
      setSleeping(false);
      setMood(null);
      setMode('drag');
    }
    const g = geo.current;
    const x = ev.clientX - grip();
    const y = ev.clientY + DRAG_THREAD - g.gripY;
    const now = performance.now();
    d.samples = [...d.samples.filter((s) => now - s.t < 90), { x: ev.clientX, y: ev.clientY, t: now }];
    const prevX = mx.get();
    mx.set(x);
    my.set(y);
    // Legs trail behind the hand, and swing back down when it stops.
    rotTarget.set(clamp((x - prevX) * 1.8, -SWING.max, SWING.max));
    clearTimeout(e.stillTimer);
    e.stillTimer = setTimeout(() => rotTarget.set(0), 60);
  };

  const onPointerUp = (ev: React.PointerEvent<HTMLButtonElement>) => {
    const e = E.current;
    const d = e.drag;
    e.drag = null;
    clearTimeout(e.stillTimer);
    if (!d || d.id !== ev.pointerId) return;
    if (!d.active) {
      handleClick();
      return;
    }
    const first = d.samples[0];
    const lastS = d.samples[d.samples.length - 1];
    const dt = first && lastS ? Math.max(0.016, (lastS.t - first.t) / 1000) : 1;
    const vx = first && lastS ? (lastS.x - first.x) / dt : 0;
    const vy = first && lastS ? (lastS.y - first.y) / dt : 0;
    if (Math.hypot(vx, vy) > 900) say(pick([...linesRef.current.thrown]));
    startFall(vx, vy);
  };

  // Window riding: stand on a title bar and move with it; fall if it goes away.
  useEffect(() => {
    const e = E.current;
    if (e.surface.kind !== 'window' || (e.mode !== 'stand' && e.mode !== 'land' && e.mode !== 'walk')) return;
    const w = windows[e.surface.id];
    if (!w || !w.isOpen || w.isMinimized || w.isMaximized) {
      setMood('surprised', 700);
      startFall(0, -200);
      return;
    }
    const prev = e.rideFrom;
    e.rideFrom = { x: w.position.x, y: w.position.y };
    if (prev && Math.hypot(w.position.x - prev.x, w.position.y - prev.y) > 48) {
      // Window yanked hard: he loses his balance and tumbles off.
      mascotRef.current.setSpeechText(pick([...linesRef.current.yanked]));
      startFall((w.position.x - prev.x) * 9, Math.min(-250, (w.position.y - prev.y) * 9));
      return;
    }
    if (e.mode === 'walk') {
      // Keep walking relative to the moving window.
      if (prev) {
        mx.set(mx.get() + (w.position.x - prev.x));
        my.set(w.position.y - geo.current.feet);
      }
      return;
    }
    mx.set(w.position.x + e.surface.offsetX);
    my.set(w.position.y - geo.current.feet);
  }, [windows, mx, my, setMood, startFall]);

  // Global input: cursor tracking, petting, sleep/wake, typing, Konami code.
  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      const e = E.current;
      e.lastInput = Date.now();
      if (ev.pointerType !== 'touch') e.pointer = { x: ev.clientX, y: ev.clientY, t: Date.now() };
      if (e.sleeping) wake();
      if (e.mode !== 'stand' || ev.pointerType === 'touch') return;
      const g = geo.current;
      const sx = mx.get();
      const sy = my.get();
      const dx = ev.clientX - (sx + g.cx);
      const dy = ev.clientY - (sy + g.size / 2);
      const near = Math.hypot(dx, dy) < 520;
      setLook(!near || Math.abs(dx) < 46 ? null : dx < 0 ? 'left' : 'right');
      // Petting = wiggling the cursor over the spider.
      const inside = ev.clientX > sx + g.size * 0.2 && ev.clientX < sx + g.size * 0.8 && ev.clientY > sy + g.head && ev.clientY < sy + g.feet;
      if (!inside) return;
      const step = ev.clientX - e.pet.x;
      e.pet.x = ev.clientX;
      if (Math.abs(step) < 3) return;
      const dir = Math.sign(step);
      if (dir !== e.pet.dir) {
        e.pet.dir = dir;
        const now = Date.now();
        e.pet.changes = [...e.pet.changes.filter((t) => now - t < 1600), now];
        if (e.pet.changes.length >= 5) {
          e.pet.changes = [];
          pet();
        }
      }
    };
    const onKey = (ev: KeyboardEvent) => {
      const e = E.current;
      e.lastInput = Date.now();
      if (e.sleeping) wake();
      e.konami = [...e.konami, ev.key.length === 1 ? ev.key.toLowerCase() : ev.key].slice(-KONAMI.length);
      if (e.konami.join(',') === KONAMI.join(',')) {
        e.konami = [];
        setMood('dance', 9000);
        say(linesRef.current.konami);
        playSpiderTheme();
        return;
      }
      if (isTypingTarget(ev.target) && e.mode === 'stand') setMoodRef.current('typing', 1100);
    };
    const onAny = () => {
      E.current.lastInput = Date.now();
      if (E.current.sleeping) wake();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onAny);
    window.addEventListener('wheel', onAny, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onAny);
      window.removeEventListener('wheel', onAny);
    };
  }, [mx, my, pet, playSpiderTheme, say, setMood, wake]);

  // Typing shouldn't override a bigger mood that's already playing.
  const moodRef = useRef(mood);
  moodRef.current = mood;
  const setMoodRef = useRef((anim: AnimName, ms: number) => {
    if (!moodRef.current || moodRef.current.anim === 'typing') setMood(anim, ms);
  });

  // Legs kick while he hangs from a thread.
  const swinging = mode === 'drag' || (mode === 'travel' && travelAnim === 'swing');
  useEffect(() => {
    if (!swinging || reduceMotion) return;
    const id = setInterval(() => setKick((k) => k + 1), 130);
    return () => clearInterval(id);
  }, [swinging, reduceMotion]);

  // His mouth moves for as long as the bubble is typing.
  useEffect(() => {
    if (!mascot.speechText) {
      setTalking(false);
      return;
    }
    setTalking(true);
    const t = setTimeout(() => setTalking(false), clamp(mascot.speechText.length * 38, 900, 4200));
    return () => clearTimeout(t);
  }, [mascot.speechText, mascot.speechAt]);

  const animMs = useCallback((a: AnimName) => (anims[a].frames / anims[a].fps) * 1000 + 250, [anims]);

  // Shoot a web line at a point (usually the cursor): plays the shoot-web animation facing it.
  const shootWebAt = useCallback(
    (tx: number, ty: number) => {
      const g = geo.current;
      const sx = mx.get();
      const sy = my.get();
      const left = tx < sx + g.cx;
      setFlip(left);
      setMood('shoot-web', animMs('shoot-web'));
      playSwing();
      const hx = sx + (left ? g.size * 0.14 : g.size * 0.86);
      const hy = sy + g.size * 0.52;
      later(() => setWebShot({ id: Date.now(), x1: hx, y1: hy, x2: tx, y2: ty }), 230);
      later(() => setWebShot(null), 1100);
    },
    [animMs, later, mx, my, playSwing, setFlip, setMood]
  );

  const fidget = useCallback(() => {
    const night = new Date().getHours() < 6;
    const options: AnimName[] = night
      ? ['yawn', 'yawn', 'stretch', 'scratch', 'sit']
      : ['stretch', 'yawn', 'scratch', 'sneeze', 'kick', 'thumbs-up', 'laugh', 'look-left', 'look-right', 'wave', 'shrug',
         'flex', 'cool', 'juggle', 'tea', 'solder', 'spin', 'meditate'];
    const a = pick(options);
    if (DIRECTIONAL_ANIMS.has(a)) setFlip(Math.random() < 0.5);
    const ms = a === 'scratch' || a === 'laugh' ? 2200 : a === 'look-left' || a === 'look-right' ? 1100 : a === 'wave' ? 2000 : a === 'sit' || a === 'tea' || a === 'meditate' ? rand(5000, 8000) : a === 'juggle' || a === 'solder' || a === 'flex' ? 3000 : a === 'spin' ? 2600 : animMs(a);
    setMood(a, ms);
  }, [animMs, setFlip, setMood]);

  // Windows he could jump or climb onto from where he is.
  const reachableWindows = useCallback(() => {
    const g = geo.current;
    const sx = mx.get() + g.cx;
    const feetY = my.get() + g.feet;
    const cur = E.current.surface;
    return Object.values(windowsRef.current).filter((w) => {
      if (!w.isOpen || w.isMinimized || w.isMaximized) return false;
      if (cur.kind === 'window' && cur.id === w.id) return false;
      const usable = w.size.width - TITLEBAR_BUTTONS_PX - g.size * 0.5;
      if (usable < 40 || w.position.y - g.feet + g.head < 8) return false;
      const dy = feetY - w.position.y;
      const nearestX = clamp(sx, w.position.x + 20, w.position.x + usable);
      return dy > -260 && dy < 780 && Math.abs(nearestX - sx) < 640;
    });
  }, [mx, my]);

  // The "brain": every second or so pick the next activity, so he's always up to something.
  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => {
      const e = E.current;
      const m = mascotRef.current;
      if (document.hidden || e.mode !== 'stand' || moodRef.current || m.frame !== 'idle' || m.isSwinging || e.drag) return;
      const now = Date.now();
      const sleepAfter = new Date().getHours() < 6 ? 45_000 : SLEEP_AFTER_MS;
      if (!e.sleeping && now - e.lastInput > sleepAfter) {
        e.sleeping = true;
        setSleeping(true);
        return;
      }
      if (e.sleeping) return;

      // Cursor parked near him for a while → he waves at you.
      const p = e.pointer;
      const g = geo.current;
      if (p && now - p.t > 2500 && now > e.waveCooldownUntil) {
        const d = Math.hypot(p.x - (mx.get() + g.cx), p.y - (my.get() + g.size / 2));
        if (d < 240) {
          e.waveCooldownUntil = now + 25_000;
          setMood('wave', 2200);
          return;
        }
      }
      if (e.follow) {
        // Keep near the cursor along the ground (it climbs down first if he is on a window).
        if (!p || e.surface.kind !== 'floor') {
          if (e.surface.kind !== 'floor') climbTo(metrics().floorY, { kind: 'floor' });
          return;
        }
        const gap = p.x - (mx.get() + g.cx);
        if (Math.abs(gap) > g.size * 0.9) {
          walkTo(clamp(p.x - g.cx - Math.sign(gap) * g.size * 0.6, 0, metrics().vw - g.size), { run: true, skate: Math.abs(gap) > 520 });
        }
        return;
      }
      if (now < e.nextActionAt) return;
      // While Fight.exe is in front he watches from beside it: its buttons are where he would stroll.
      if (activeRef.current === 'fight') {
        e.nextActionAt = now + rand(4_500, 9_000);
        if (e.surface.kind === 'floor') fidget();
        return;
      }
      e.nextActionAt = now + rand(4_500, 9_000);
      // While you're clicking or typing he stays put (small fidgets only): no swinging or jumping across what you're reading.
      const busy = now - e.lastInput < 1_500;

      const { vw, floorY, homeX } = metrics();
      const sx = mx.get();
      const r = Math.random();
      const targets = g.isMobile ? [] : reachableWindows();

      if (e.surface.kind === 'window') {
        const w = windowsRef.current[e.surface.id];
        if (!w) return;
        if (r < 0.3) walkTo(rand(w.position.x, w.position.x + w.size.width), { run: Math.random() < 0.2 });
        else if (r < 0.48) setMood('sit', rand(4000, 7000));
        else if (busy) fidget();
        else if (r < 0.6 && targets.length) {
          const t = pick(targets);
          jumpTo(clamp(rand(t.position.x + 10, t.position.x + t.size.width - TITLEBAR_BUTTONS_PX - g.size), 0, vw - g.size), t.position.y - g.feet);
        } else if (r < 0.74) climbTo(floorY, { kind: 'floor' }); // rappel down on a thread
        else if (r < 0.84) {
          setMood('surprised', 400);
          later(() => startFall(rand(-320, 320), -480), 300); // jump off
        } else fidget();
        return;
      }

      // On the taskbar
      if (r < 0.24) {
        const far = Math.random() < 0.35;
        const tx = clamp(far ? rand(40, vw - g.size - 40) : sx + rand(-260, 260), 0, vw - g.size);
        const dist = Math.abs(tx - sx);
        walkTo(tx, { run: dist > 380 && Math.random() < 0.6, skate: dist > 420 && Math.random() < 0.5 });
      } else if (r < 0.4) fidget();
      else if (r < 0.46) fidget(); // (sitting is saved for window ledges, where his legs can dangle)
      else if (busy) {
        if (r < 0.8) fidget();
      } else if (r < 0.5) hop(96, 'backflip');
      else if (r < 0.54 && !Object.values(windowsRef.current).some((w) => w.isOpen && !w.isMinimized)) hangOut();
      else if (r < 0.66 && targets.length) {
        const t = pick(targets);
        const tx = clamp(rand(t.position.x + 10, t.position.x + t.size.width - TITLEBAR_BUTTONS_PX - g.size), 0, vw - g.size);
        if (Math.random() < 0.5 && floorY - t.position.y > 140) {
          // Walk under it, then climb a thread up onto it.
          walkTo(tx, { then: () => climbTo(t.position.y - g.feet, { kind: 'window', id: t.id, offsetX: tx - t.position.x }) });
        } else if (!jumpTo(tx, t.position.y - g.feet)) {
          walkTo(tx, { then: () => climbTo(t.position.y - g.feet, { kind: 'window', id: t.id, offsetX: tx - t.position.x }) });
        }
      } else if (r < 0.72 && p && now - p.t < 4000 && Math.abs(p.x - sx) < 700) {
        // Chase the cursor along the taskbar, then shoot a web at it.
        walkTo(clamp(p.x - g.cx + (p.x > sx ? -60 : 60), 0, vw - g.size), {
          run: true,
          then: () => {
            const q = E.current.pointer;
            if (q) shootWebAt(q.x, q.y);
          },
        });
      } else if (r < 0.8 && p) shootWebAt(p.x, p.y);
      else if (r < 0.88) {
        const x1 = clamp(rand(40, vw - g.size - 40), 0, vw - g.size);
        travelTo(x1, floorY, { kind: 'floor' }, { arc: rand(160, 260) });
      } else if (!e.atHome && r < 0.95) walkTo(homeX);
      else setMood(pick<AnimName>(['dance', 'laugh', 'kick', 'robot']), 2800);
    }, 1000);
    return () => clearInterval(id);
  }, [climbTo, fidget, hangOut, hop, jumpTo, later, metrics, mx, my, reachableWindows, reduceMotion, setMood, shootWebAt, startFall, travelTo, walkTo]);

  // He looks toward a window when it opens, and shrugs at "show desktop".
  const prevActive = useRef(activeWindowId);
  const prevVisible = useRef(0);
  useEffect(() => {
    const e = E.current;
    const visible = Object.values(windows).filter((w) => w.isOpen && !w.isMinimized).length;
    const opened = activeWindowId && activeWindowId !== prevActive.current;
    const hidAll = prevVisible.current > 1 && visible === 0;
    prevActive.current = activeWindowId;
    prevVisible.current = visible;
    if (e.mode !== 'stand' || moodRef.current || e.sleeping) return;
    if (hidAll) {
      setMood('shrug', animMs('shrug'));
      return;
    }
    if (opened && activeWindowId) {
      const w = windows[activeWindowId];
      const g = geo.current;
      const emote = APP_EMOTE[activeWindowId];
      if (emote) setMood(emote, 2600);
      else if (w) setMood(w.position.x + w.size.width / 2 < mx.get() + g.cx ? 'look-left' : 'look-right', 900);
    }
  }, [activeWindowId, animMs, mx, setMood, windows]);

  // Opening several different apps earns a trophy.
  const openedApps = useRef(new Set<WindowId>());
  useEffect(() => {
    if (!activeWindowId || openedApps.current.has(activeWindowId)) return;
    openedApps.current.add(activeWindowId);
    if (openedApps.current.size === EXPLORER_APPS) award('explorer');
  }, [activeWindowId]);

  // Trophies won anywhere in the OS: he announces them.
  useEffect(() => {
    const onWin = (ev: Event) => {
      const t = (ev as CustomEvent<TrophyEvent>).detail;
      const l = linesRef.current;
      const name = t.name[langRef.current];
      say(t.skin ? l.trophySkin(name) : l.trophy(name));
      setMood('celebrate', 3600);
      playDownloadFanfare();
    };
    window.addEventListener('adam:trophy', onWin);
    return () => window.removeEventListener('adam:trophy', onWin);
  }, [playDownloadFanfare, say, setMood]);

  // Tip with a "swing": thwip across the floor, then wander back later.
  const wasSwinging = useRef(false);
  useEffect(() => {
    const rising = mascot.isSwinging && !wasSwinging.current;
    wasSwinging.current = mascot.isSwinging;
    if (!rising || reduceMotion) return;
    const e = E.current;
    if (e.mode !== 'stand' && e.mode !== 'hop') return;
    const { vw, floorY } = metrics();
    const x0 = mx.get();
    let x1 = clamp(rand(40, vw - geo.current.size - 40), 0, vw - geo.current.size);
    if (Math.abs(x1 - x0) < 220) x1 = clamp(x0 > vw / 2 ? x0 - 360 : x0 + 360, 0, vw - geo.current.size);
    travelTo(x1, floorY, { kind: 'floor' }, { arc: 220 });
  }, [mascot.isSwinging, metrics, mx, reduceMotion, travelTo]);

  // Commands from the rest of the OS (terminal, palette, jukebox, context menus).
  const lastCommand = useRef<number | null>(null);
  useEffect(() => {
    const c = mascot.command;
    if (!c || c.id === lastCommand.current) return;
    lastCommand.current = c.id;
    switch (c.type) {
      case 'pet':
        pet();
        break;
      case 'dance':
        wake();
        setMood('dance', 8000);
        break;
      case 'nap':
        E.current.sleeping = true;
        setSleeping(true);
        say(linesRef.current.nap);
        break;
      case 'hop':
        wake();
        hop(60);
        break;
      case 'wave':
        wake();
        setMood('wave', 2600);
        break;
      case 'home':
        wake();
        goHome();
        break;
      case 'swing': {
        const { vw, floorY } = metrics();
        travelTo(clamp(rand(40, vw - geo.current.size - 40), 0, vw - geo.current.size), floorY, { kind: 'floor' }, { arc: 220 });
        break;
      }
      case 'sit':
        wake();
        setMood('sit', 9000);
        break;
      case 'web': {
        wake();
        const pt = E.current.pointer;
        const { vw } = metrics();
        shootWebAt(pt ? pt.x : mx.get() < vw / 2 ? vw - 40 : 40, pt ? pt.y : my.get() - 120);
        break;
      }
      case 'thumbs':
        wake();
        setMood('thumbs-up', animMs('thumbs-up'));
        break;
      case 'laugh':
        wake();
        setMood('laugh', 2600);
        break;
      case 'trick': {
        wake();
        const t = pick<AnimName>(['kick', 'backflip', 'cool', 'spin', 'shrug', 'flex']);
        if (t === 'backflip') {
          hop(96, 'backflip');
          break;
        }
        if (DIRECTIONAL_ANIMS.has(t)) setFlip(Math.random() < 0.5);
        setMood(t, anims[t].loop ? 2200 : animMs(t) + 300);
        break;
      }
      case 'flip':
        wake();
        hop(96, 'backflip');
        break;
      case 'skate': {
        wake();
        const { vw } = metrics();
        const room = vw - geo.current.size;
        walkTo(mx.get() > room / 2 ? room * 0.06 : room * 0.94, { skate: true });
        break;
      }
      case 'hang':
        wake();
        hangOut();
        break;
      case 'follow': {
        wake();
        const e = E.current;
        e.follow = !e.follow;
        say(e.follow ? linesRef.current.follow : linesRef.current.unfollow);
        break;
      }
      case 'emote': {
        if (!c.anim) break;
        wake();
        const e = E.current;
        e.nextActionAt = Date.now() + 8000;
        const emote = c.anim;
        if (emote === 'backflip' || emote === 'hop') hop(emote === 'hop' ? 60 : 96, emote);
        else {
          const play = () => setMood(emote, anims[emote].loop ? 5200 : animMs(emote) + 700);
          // A scene that spreads out on both sides needs room: he steps away from the edge of the screen first.
          const { vw } = metrics();
          const side = DIRECTIONAL_ANIMS.has(emote) ? 0 : ((anims[emote].w ?? 96) / 128) * geo.current.size;
          const x = clamp(mx.get(), side - geo.current.cx, vw - side - geo.current.cx);
          const step = Math.abs(x - mx.get()) > 4 && (anims[emote].w ?? 96) > 96 && e.surface.kind === 'floor' && e.mode === 'stand' && !reduceMotion;
          ensure(emote).then(() => (step ? walkTo(x, { run: true, then: play }) : play()), () => undefined);
        }
        break;
      }
      case 'goto': {
        if (c.at === undefined) break;
        wake();
        const e = E.current;
        const { vw, floorY } = metrics();
        const x = clamp(c.at - geo.current.cx, 0, vw - geo.current.size);
        e.nextActionAt = Date.now() + 12_000; // stay by it while the visitor reads
        // Close by: walk over and wave. Far: swing there on a web so he arrives while the step is up.
        const near = Math.abs(x - mx.get()) < 260;
        if (near && e.surface.kind === 'floor' && (e.mode === 'stand' || e.mode === 'walk')) walkTo(x, { run: true, then: () => setMood('wave', 2200) });
        else travelTo(x, floorY, { kind: 'floor' }, { arc: 180 });
        break;
      }
      case 'hide':
        updateSettings({ mascot: false });
        break;
      case 'show':
        updateSettings({ mascot: true });
        break;
    }
  }, [animMs, anims, ensure, goHome, hangOut, hop, mascot.command, metrics, mx, my, pet, reduceMotion, say, setMood, shootWebAt, travelTo, updateSettings, wake, walkTo]);

  // Keep the bubble side in sync with where the spider ends up.
  useEffect(() => {
    if (mode === 'stand' || mode === 'land') forceRender((n) => n + 1);
  }, [mode]);

  // ---------------------------------------------------------------- render
  const anyWindowVisible = Object.values(windows).some((w) => w.isOpen && !w.isMinimized);
  // Fight.exe has a Pixel Spider of its own. Where there is no floor left beside its window, the ring stays free of a second one.
  const ring = activeWindowId === 'fight' ? windows.fight : null;
  const crowded = !!ring && (ring.isMaximized || Math.max(ring.position.x, window.innerWidth - ring.position.x - ring.size.width) < RINGSIDE);
  if (!settings.mascot || crowded || (isMobile && anyWindowVisible)) return null;

  const contextAnim = mascot.frame !== 'idle' && mascot.frame !== 'swinging' ? MOOD_TO_ANIM[mascot.frame] : null;
  const physical: Partial<Record<Mode, AnimName>> = { drag: 'swing', fall: tumbling ? 'tumble' : 'fall', land: 'land', hop: hopAnim, walk: skating ? 'skate' : running ? 'run' : 'walk', travel: travelAnim, hang: 'hang' };
  const anim: AnimName =
    physical[mode] ??
    mood?.anim ??
    contextAnim ??
    (sleeping ? 'sleep' : talking ? 'talk' : look ? (look === 'left' ? 'look-left' : 'look-right') : 'idle');
  // A strip that hasn't arrived (or failed) falls back to the idle pose.
  const shown = strips.has(anim) ? anim : 'idle';
  const oneShotKey = mode === 'hop' || mode === 'land' ? playId : mood?.id ?? 0;

  const sx = mx.get();
  const sy = my.get();
  const vw = typeof window === 'undefined' ? 1280 : window.innerWidth;
  // The bubble opens toward the middle of the screen. Above his head when there's room;
  // near the top (perched on a high window) it goes beside him, never over the window he sits on.
  const bubbleLeft = sx + cx < vw / 2;
  const bubbleBeside = sy + head < 150;
  const bubbleTail: BubbleTail = bubbleBeside ? (bubbleLeft ? 'left' : 'right') : bubbleLeft ? 'bottom-left' : 'bottom-right';
  const bubbleTailOffset = bubbleLeft ? cx : size - cx;
  const standing = mode === 'stand' || mode === 'walk' || mode === 'hop' || mode === 'land';

  return (
    <>
      <style>{keyframes}</style>

      {/* Web shot at the cursor */}
      <AnimatePresence>
        {webShot && (
          <motion.svg
            key={webShot.id}
            aria-hidden="true"
            className="fixed inset-0 w-screen h-screen pointer-events-none z-[748]"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.line
              x1={webShot.x1}
              y1={webShot.y1}
              x2={webShot.x2}
              y2={webShot.y2}
              stroke="rgb(var(--c-lavender))"
              strokeWidth={2}
              strokeDasharray="1 0"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            />
            <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.16, duration: 0.15 }} style={{ originX: `${webShot.x2}px`, originY: `${webShot.y2}px` }}>
              {[0, 45, 90, 135].map((deg) => (
                <line
                  key={deg}
                  x1={webShot.x2 - 9 * Math.cos((deg * Math.PI) / 180)}
                  y1={webShot.y2 - 9 * Math.sin((deg * Math.PI) / 180)}
                  x2={webShot.x2 + 9 * Math.cos((deg * Math.PI) / 180)}
                  y2={webShot.y2 + 9 * Math.sin((deg * Math.PI) / 180)}
                  stroke="rgb(var(--c-lavender))"
                  strokeWidth={1.5}
                />
              ))}
              <circle cx={webShot.x2} cy={webShot.y2} r={5} fill="none" stroke="rgb(var(--c-lavender))" strokeWidth={1.5} />
            </motion.g>
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Web line from the top of the screen while swinging */}
      {(mode === 'travel' || mode === 'hang') && (
        <motion.div
          aria-hidden="true"
          className="fixed top-0 w-[2px] bg-lavender/70 z-[749] pointer-events-none"
          // Swinging or climbing it runs to his hand; upside down it is tied to his feet.
          style={mode === 'hang' ? { left: sx + cx - 1, height: Math.max(0, sy + head + 8) } : { left: threadLeft, height: threadHeight }}
        />
      )}

      <div ref={boxRef} className="fixed left-0 top-0 z-[750] pointer-events-none" style={{ width: size, height: size }}>
        {/* Web line from the cursor while carried */}
        {mode === 'drag' && (
          <div aria-hidden="true" className="absolute w-[2px] bg-lavender/80" style={{ left: grip() - 1, top: gripY - DRAG_THREAD, height: DRAG_THREAD }} />
        )}

        {mascot.speechText && (standing || mode === 'hang') && shown !== 'backflip' && (anims[shown].h ?? 96) <= 96 && (
          <div
            className={`absolute flex w-[min(16rem,calc(100vw-24px))] md:w-[240px] ${bubbleLeft ? 'justify-start' : 'justify-end'}`}
            style={
              bubbleBeside
                ? { top: head, ...(bubbleLeft ? { left: Math.round(size * 0.82) } : { right: Math.round(size * 0.82) }) }
                : { bottom: size - head + 8, ...(bubbleLeft ? { left: 0 } : { right: 0 }) }
            }
          >
            <div className="pointer-events-auto max-w-full">
              <SpeechBubble
                text={mascot.speechText}
                startedAt={mascot.speechAt}
                tail={bubbleTail}
                tailOffset={bubbleTailOffset}
                onDismiss={() => mascot.setSpeechText(undefined)}
              />
            </div>
          </div>
        )}

        {standing && (
          <div
            aria-hidden="true"
            className="absolute bg-black/40"
            // A stepped (octagon) pixel shadow instead of a blurred ellipse: crisp like the sprite.
            style={{
              left: cx - Math.round(size * 0.2),
              width: Math.round(size * 0.4),
              top: feet - Math.round(size * 0.03),
              height: Math.max(4, Math.round(size * 0.05)),
              clipPath: 'polygon(14% 0, 86% 0, 100% 34%, 100% 66%, 86% 100%, 14% 100%, 0 66%, 0 34%)',
            }}
          />
        )}

        {/* Landing dust */}
        <AnimatePresence>
          {puffId > 0 && mode === 'land' && (
            <motion.div key={puffId} aria-hidden="true" className="absolute pointer-events-none" style={{ left: cx, top: feet - 6 }}>
              {[-1, 1].map((side) =>
                [0, 1].map((i) => (
                  <motion.span
                    key={`${side}-${i}`}
                    className="absolute w-[6px] h-[6px] bg-slate/80"
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{ x: side * (16 + i * 14), y: -4 - i * 6, opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          data-mascot="spider"
          aria-label={linesRef.current.aria}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (E.current.drag = null)}
          onPointerEnter={(ev) => {
            // Mouse hovers over him: a little reaction (not on touch, not while busy).
            const e = E.current;
            if (ev.pointerType === 'touch' || e.mode !== 'stand' || moodRef.current || e.sleeping || Date.now() < e.hoverCooldownUntil) return;
            e.hoverCooldownUntil = Date.now() + 9000;
            const a = pick<AnimName>(['thumbs-up', 'laugh', 'wave']);
            setMood(a, a === 'thumbs-up' ? animMs(a) : 1800);
          }}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              handleClick();
            }
          }}
          onContextMenu={(ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            setMenu({ x: ev.clientX, y: ev.clientY });
          }}
          style={{ touchAction: 'none' }}
          className={`relative block pointer-events-auto select-none outline-none focus-visible:outline-dotted focus-visible:outline-2 focus-visible:outline-lavender ${
            mode === 'drag' ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <SpiderSprite
            anim={shown}
            meta={anims[shown]}
            src={strips.url(shown)}
            size={size}
            frame={shown === 'swing' ? swingFrame(flip ? -lean : lean, kick) : undefined}
            flip={DIRECTIONAL_ANIMS.has(anim) && flip}
            paused={reduceMotion}
            playId={oneShotKey}
            loops={shown === mood?.anim ? mood.loops : undefined}
            ending={shown === mood?.anim ? mood.ending : undefined}
            fallbackSrc={!strips.has(shown) ? asset('/mascot/idle-01.png') : undefined}
          />
        </motion.button>
      </div>

      {menu && (
        <SpiderMenu
          lines={linesRef.current}
          canHide={!isMobile}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          onPick={(cmd) => {
            setMenu(null);
            // The mouse is on top of him now: don't let the hover reaction cut the move short.
            E.current.hoverCooldownUntil = Date.now() + 6000;
            mascot.sendCommand(cmd);
          }}
          onWardrobe={() => {
            setMenu(null);
            openWindow('spider');
          }}
        />
      )}
    </>
  );
};

// Right-click menu on the spider itself.
const SpiderMenu: React.FC<{
  lines: (typeof SPIDER_LINES)[keyof typeof SPIDER_LINES];
  /** On a phone the menu opens on top of him, so a stray tap must not send him away for good. */
  canHide: boolean;
  x: number;
  y: number;
  onClose: () => void;
  onPick: (cmd: SpiderMenuCommand) => void;
  onWardrobe: () => void;
}> = ({ lines, canHide, x, y, onClose, onPick, onWardrobe }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const items: Array<{ cmd: SpiderMenuCommand; icon: React.ComponentProps<typeof PixelIcon>['name'] }> = [
    { cmd: 'pet', icon: 'star' },
    { cmd: 'dance', icon: 'jukebox' },
    { cmd: 'hop', icon: 'restore' },
    { cmd: 'flip', icon: 'restart' },
    { cmd: 'skate', icon: 'car' },
    { cmd: 'swing', icon: 'link' },
    { cmd: 'hang', icon: 'pin' },
    { cmd: 'web', icon: 'send' },
    { cmd: 'follow', icon: 'spider' },
    { cmd: 'nap', icon: 'clock' },
    { cmd: 'home', icon: 'desktop' },
    ...(canHide ? [{ cmd: 'hide' as const, icon: 'close' as const }] : []),
  ];
  const left = Math.min(x, (typeof window === 'undefined' ? 1280 : window.innerWidth) - 190);
  const top = Math.max(4, Math.min(y, (typeof window === 'undefined' ? 800 : window.innerHeight) - 440));

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={lines.name}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed z-[960] w-44 win9x-box-raised window-active-shadow p-1 font-pixel text-[11px] text-text"
      style={{ left, top }}
    >
      <p className="title-bar-active px-2 py-0.5 mb-1 text-[10px]">{lines.name}</p>
      <button
        role="menuitem"
        onClick={onWardrobe}
        className="w-full flex items-center gap-2 px-2 py-1.5 text-start hover:bg-spidey hover:text-onAccent focus-visible:bg-spidey focus-visible:text-onAccent focus-visible:outline-none"
      >
        <PixelIcon name="trophy" /> {lines.wardrobe}
      </button>
      <div className="my-1 border-t border-slate/40" />
      {items.map((it, i) => (
        <React.Fragment key={it.cmd}>
          {it.cmd === 'hide' && <div className="my-1 border-t border-slate/40" />}
          <button
            role="menuitem"
            onClick={() => onPick(it.cmd)}
            className="w-full flex items-center gap-2 px-2 py-1.5 text-start hover:bg-spidey hover:text-onAccent focus-visible:bg-spidey focus-visible:text-onAccent focus-visible:outline-none"
          >
            <PixelIcon name={it.icon} /> {lines.menu[it.cmd]}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};
