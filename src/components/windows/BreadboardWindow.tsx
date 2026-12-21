'use client';

// Breadboard.exe: a 3D breadboard you can build real circuits on. The physics is a proper
// DC solver (src/lib/circuit/solver.ts); the 3D scene is lazy-loaded so three.js only
// downloads when this window opens.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Window } from '../Window';
import { Glyph } from '../breadboard/Glyph';
import { Inspector } from '../breadboard/Inspector';
import { Scope } from '../breadboard/Scope';
import { ChallengeCard, ChallengeList } from '../breadboard/Challenges';
import { useSound } from '@/context/SoundContext';
import { useMascot } from '@/context/MascotContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useIsMobile } from '@/lib/hooks/useIsMobile';
import { soundSynth } from '@/lib/audio/sound-synth';
import { readJSON, writeStorage } from '@/lib/storage';
import { getHole, holeDistance, isRail, netOf } from '@/lib/circuit/board';
import {
  BATTERIES,
  BatteryType,
  CAP_REVERSE_LIMIT,
  CAP_VALUES,
  FUSE,
  LED_BURN,
  LED_SPECS,
  LedColor,
  MAX_SPAN,
  Part,
  PartKind,
  RESISTOR_VALUES,
  SINGLE,
  WIRE_COLORS,
  WIRE_HEX,
  WireColor,
  formatAmps,
  formatFarads,
  formatOhms,
  formatVolts,
  newPartId,
} from '@/lib/circuit/parts';
import { BATTERY_PART, PRESETS } from '@/lib/circuit/presets';
import { BB_UI, batteryName, holeName, ledName, partName, presetText, wireName } from '@/lib/circuit/strings';
import { useLanguage } from '@/context/LanguageContext';
import { SolveResult, solveCircuit } from '@/lib/circuit/solver';
import { DEFAULT_DELAY, mcuLevel } from '@/lib/circuit/mcu';
import { CHALLENGES, CHALLENGE_KEY } from '@/lib/circuit/challenges';
import { circuitUrl, cleanParts, takeSharedCircuit } from '@/lib/circuit/share';
import { copyText, shareUrl, useItemSelection } from '@/lib/deep-link';
import { award } from '@/lib/trophies';
import type { SceneProps, ViewMode } from '../breadboard/BreadboardScene';

const SceneLoading: React.FC = () => {
  const { lang } = useLanguage();
  return (
    <div role="status" className="absolute inset-0 flex items-center justify-center font-pixel text-[10px] text-lavender">
      {BB_UI[lang].loading}
    </div>
  );
};

const BreadboardScene = dynamic(() => import('../breadboard/BreadboardScene'), {
  ssr: false,
  loading: () => <SceneLoading />,
});

type PlaceKind = Exclude<PartKind, 'battery'>;
type Tool = 'select' | 'delete' | PlaceKind;

const STORE_KEY = 'adam_os_breadboard_v1';
const PLACE_TOOLS: PlaceKind[] = ['wire', 'resistor', 'led', 'button', 'switch', 'buzzer', 'motor', 'pot', 'ldr', 'diode', 'cap', 'fuse', 'mcu', 'meter'];

// Keyboard shortcuts for the tools.
const TOOL_KEYS: Record<string, Tool> = { v: 'select', w: 'wire', r: 'resistor', l: 'led', b: 'button', z: 'buzzer', p: 'pot', c: 'cap', m: 'meter', x: 'delete', d: 'diode', s: 'switch', h: 'ldr', o: 'motor', f: 'fuse', e: 'mcu' };
const KEY_OF = Object.fromEntries(Object.entries(TOOL_KEYS).map(([k, t]) => [t, k.toUpperCase()])) as Record<Tool, string>;

const defaultParts = (): Part[] => [{ ...BATTERY_PART }, ...PRESETS[0].parts.map((p) => ({ ...p }))];

const readSolved = (): string[] => {
  const saved = readJSON<unknown>(CHALLENGE_KEY, []);
  return Array.isArray(saved) ? CHALLENGES.map((c) => c.id).filter((id) => saved.includes(id)) : [];
};

const nowSeconds = () => performance.now() / 1000;

export const BreadboardWindow: React.FC = () => {
  return (
    <Window id="breadboard" flush>
      <Breadboard />
    </Window>
  );
};

const Breadboard: React.FC = () => {
  const isMobile = useIsMobile();
  const { isMuted, playClick, playError } = useSound();
  const { react } = useMascot();
  const { activeWindowId } = useWindowManager();
  const isActive = activeWindowId === 'breadboard';
  const { lang } = useLanguage();
  const ui = BB_UI[lang];
  const nm = (p: Part) => partName(p, lang);
  const hn = (id: string) => holeName(id, lang);

  const [parts, setPartsRaw] = useState<Part[]>(() => cleanParts(readJSON<{ parts?: unknown }>(STORE_KEY, {}).parts) ?? defaultParts());
  const history = useRef<Part[][]>([]);
  const [tool, setToolRaw] = useState<Tool>('select');
  const [pending, setPending] = useState<string | null>(null);
  const [hover, setHover] = useState<{ id: string; x: number; y: number; touch?: boolean } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pressed, setPressed] = useState<Set<string>>(() => new Set());
  const [view, setView] = useState<ViewMode>('angle');
  const [viewNonce, setViewNonce] = useState(0);
  // Flowing-current dots are motion: off by default when the system asks for reduced motion.
  const [showCurrent, setShowCurrent] = useState(() => typeof window === 'undefined' || !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [pixel, setPixel] = useState(false);
  const [burns, setBurns] = useState<{ id: string; at: number }[]>([]);
  const [message, setMessage] = useState<{ text: string; tone: 'info' | 'warn' | 'good' } | null>(null);
  // Index of the example whose lesson card is showing (text is looked up per language).
  const [lesson, setLesson] = useState<number | null>(() => (readJSON<{ parts?: unknown }>(STORE_KEY, {}).parts ? null : 0));
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [challengesOpen, setChallengesOpen] = useState(false);
  // Index of the challenge being played, and the ids of the ones solved so far.
  const [challenge, setChallenge] = useState<number | null>(null);
  const [solved, setSolved] = useState<string[]>(readSolved);
  const [scopeOn, setScopeOn] = useState(false);
  const [opts, setOpts] = useState<{ ohms: number; led: LedColor; wire: WireColor; uf: number }>({ ohms: 330, led: 'red', wire: 'red', uf: 1000 });
  // Properties carried over when a part is moved (applied to the next placement only).
  const carry = useRef<Partial<Part> | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const autoTopDone = useRef(false);

  const setParts = useCallback((next: Part[] | ((prev: Part[]) => Part[]), record = true) => {
    setPartsRaw((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      if (record && value !== prev) {
        history.current.push(prev);
        if (history.current.length > 60) history.current.shift();
      }
      return value;
    });
  }, []);

  useEffect(() => writeStorage(STORE_KEY, JSON.stringify({ parts })), [parts]);

  const flash = useCallback((text: string, tone: 'info' | 'warn' | 'good' = 'info') => setMessage({ text, tone }), []);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), message.tone === 'warn' ? 7000 : 4200);
    return () => clearTimeout(t);
  }, [message]);

  // Capacitors and running ESP32 programs need time, so while any exist the solver runs in real
  // time: every frame for capacitors (until they settle), and whenever the pin changes otherwise.
  const hasCaps = parts.some((p) => p.kind === 'cap');
  const mcu = parts.find((p) => p.kind === 'mcu');
  const runs = !!mcu && mcu.program !== 'on';
  const live = hasCaps || runs;
  const dcResult = useMemo(() => (live ? null : solveCircuit(parts, pressed)), [live, parts, pressed]);
  const capV = useRef<Record<string, number>>({});
  const levelRef = useRef(1);
  const [stepResult, setStepResult] = useState<SolveResult | null>(null);
  useEffect(() => {
    if (!hasCaps) capV.current = {};
    levelRef.current = 1;
    if (!live) {
      setStepResult(null);
      return;
    }
    const chip = parts.find((p) => p.kind === 'mcu');
    let raf = 0;
    let last = performance.now();
    let quiet = 0;
    let solvedLevel = -1;
    const step = () => {
      const now = performance.now();
      const level = chip ? mcuLevel(chip, nowSeconds()) : 1;
      if (!hasCaps) {
        // Only the pin moves: solve when it does, at most ~30 times a second while it fades.
        if (level !== solvedLevel && (now - last > 30 || solvedLevel < 0)) {
          last = now;
          solvedLevel = level;
          levelRef.current = level;
          setStepResult(solveCircuit(parts, pressed, undefined, level));
        }
        raf = requestAnimationFrame(step);
        return;
      }
      const elapsed = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
      last = now;
      const n = Math.ceil(elapsed / 0.004);
      const before = capV.current;
      let r: SolveResult | null = null;
      for (let i = 0; i < n; i++) {
        r = solveCircuit(parts, pressed, { capV: capV.current, dt: elapsed / n }, level);
        capV.current = r.capV;
      }
      levelRef.current = level;
      const delta = Math.max(0, ...Object.keys(capV.current).map((id) => Math.abs(capV.current[id] - (before[id] ?? 0))));
      setStepResult(r);
      quiet = delta < 2e-4 ? quiet + 1 : 0;
      if (quiet < 20 || runs) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [hasCaps, live, runs, parts, pressed]);
  const result: SolveResult =
    dcResult ?? stepResult ?? solveCircuit(parts, pressed, hasCaps ? { capV: capV.current, dt: 0.004 } : undefined, mcu ? mcuLevel(mcu, nowSeconds()) : 1);
  const battery = parts.find((p) => p.kind === 'battery')!;
  const selected = parts.find((p) => p.id === selectedId) ?? null;
  const meter = parts.find((p) => p.kind === 'meter');

  const occupied = useMemo(() => {
    const m = new Map<string, string>();
    // Meter probes just touch the metal, so they don't block a hole.
    for (const p of parts) if (p.kind !== 'meter') for (const h of p.pins) m.set(h, p.id);
    return m;
  }, [parts]);

  // ---- tool + placement -------------------------------------------------------------------------------
  const setTool = (t: Tool) => {
    playClick();
    setToolRaw(t);
    setPending(null);
    if (t !== 'select') setSelectedId(null);
    if (PLACE_TOOLS.includes(t as PlaceKind)) {
      flash(
        t === 'meter' ? ui.meterHelp : t === 'mcu' ? ui.mcuHelp : ui.toolHelp(ui.tools[t])
      );
      if (isMobile && view === 'angle' && !autoTopDone.current) {
        autoTopDone.current = true;
        setView('top');
        setViewNonce((n) => n + 1);
      }
    } else if (t === 'delete') flash(ui.deleteHelp);
  };

  const makePart = (kind: PlaceKind, a: string, b: string, id = newPartId(kind)): Part => {
    const base: Part = { id, kind, pins: [a, b] };
    if (kind === 'resistor') base.ohms = opts.ohms;
    if (kind === 'led') base.color = opts.led;
    if (kind === 'wire') base.color = opts.wire;
    if (kind === 'cap') base.uf = opts.uf;
    if (kind === 'pot') {
      base.ohms = 10000;
      base.pos = 0.5;
    }
    if (kind === 'ldr') base.light = 0.5;
    if (kind === 'mcu') {
      base.program = 'blink';
      base.delay = DEFAULT_DELAY;
    }
    return id === 'ghost' || !carry.current ? base : { ...base, ...carry.current, id, kind, pins: [a, b] };
  };

  const checkPlacement = (kind: PlaceKind, a: string, b: string): string | null => {
    if (kind !== 'meter' && occupied.has(b)) return ui.occupied;
    const d = holeDistance(a, b);
    if (d > MAX_SPAN[kind]) return ui.tooFar(ui.kind(kind), Math.floor(MAX_SPAN[kind]));
    return null;
  };

  const placing = PLACE_TOOLS.includes(tool as PlaceKind) ? (tool as PlaceKind) : null;
  const ghost = useMemo<SceneProps['ghost']>(() => {
    if (!placing || !pending || !hover || hover.id === pending) return null;
    const valid = !checkPlacement(placing, pending, hover.id);
    return { part: makePart(placing, pending, hover.id, 'ghost'), valid };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placing, pending, hover?.id, occupied, opts]);

  const removePart = (id: string) => {
    const p = parts.find((q) => q.id === id);
    if (!p || p.kind === 'battery') {
      if (p) flash(ui.batteryStays, 'warn');
      return;
    }
    soundSynth.playPop();
    setParts((prev) => prev.filter((q) => q.id !== id));
    if (selectedId === id) setSelectedId(null);
    flash(ui.removed(nm(p)));
  };

  const onHoleClick = (id: string) => {
    const owner = occupied.get(id);
    if (tool === 'select') {
      setSelectedId(owner ?? null);
      if (owner) playClick();
      return;
    }
    if (tool === 'delete') {
      if (owner) removePart(owner);
      return;
    }
    if (!placing) return;
    if (!pending) {
      if (owner && placing !== 'meter') {
        playError();
        flash(ui.occupied, 'warn');
        return;
      }
      playClick();
      setPending(id);
      return;
    }
    if (id === pending) {
      setPending(null);
      return;
    }
    const err = checkPlacement(placing, pending, id);
    if (err) {
      playError();
      flash(err, 'warn');
      return;
    }
    const part = makePart(placing, pending, id);
    carry.current = null;
    soundSynth.playTick(true);
    // The desk has one multimeter and one ESP32 board: placing it again moves its leads.
    setParts((prev) => {
      if (!SINGLE.includes(placing)) return [...prev, part];
      const old = prev.find((p) => p.kind === placing);
      return [...prev.filter((p) => p !== old), { ...part, ...old, id: part.id, pins: part.pins }];
    });
    setPending(null);
    if (placing === 'mcu') setToolRaw('select');
    if (placing === 'meter') {
      flash(ui.probesPlaced, 'good');
      setToolRaw('select');
    } else if (placing !== 'wire' && netOf(part.pins[0]) === netOf(part.pins[1])) {
      flash(ui.shorted(ui.kind(placing)), 'warn');
    } else flash(ui.placed(nm(part)), 'good');
  };

  const onPartClick = (id: string) => {
    if (tool === 'delete') return removePart(id);
    playClick();
    const p = parts.find((q) => q.id === id);
    if (p?.kind === 'switch') toggleSwitch(p);
    setSelectedId(id);
  };

  const toggleSwitch = (p: Part) => {
    soundSynth.playTick(!p.on);
    updatePart(p.id, { on: !p.on });
  };

  const press = useCallback((id: string, down: boolean) => {
    setPressed((prev) => {
      if (down === prev.has(id)) return prev;
      const next = new Set(prev);
      if (down) next.add(id);
      else next.delete(id);
      soundSynth.playTick(down);
      return next;
    });
  }, []);

  // Release every held button when the pointer comes up anywhere.
  useEffect(() => {
    if (!pressed.size) return;
    const up = () => setPressed(new Set());
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [pressed.size]);

  const undo = useCallback(() => {
    const prev = history.current.pop();
    if (!prev) return flash(ui.nothingToUndo);
    setPartsRaw(prev);
    setSelectedId(null);
    setPending(null);
    flash(ui.undone);
  }, [flash, ui]);

  const updatePart = (id: string, patch: Partial<Part>, record = true) => setParts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)), record);

  // Pick a part back up: remove it and place a copy (same value/colour) at two new holes.
  const movePart = (id: string) => {
    const p = parts.find((q) => q.id === id);
    if (!p || p.kind === 'battery') return;
    setParts((prev) => prev.filter((q) => q.id !== id));
    setSelectedId(null);
    setToolRaw(p.kind as PlaceKind);
    setPending(null);
    const { id: _id, pins: _pins, kind: _kind, ...props } = p;
    carry.current = { ...props, burnt: false };
    playClick();
    flash(ui.moving(nm(p)));
  };

  const onKnob = useCallback(
    (id: string, pos: number, phase: 'start' | 'move' | 'end') => {
      if (phase === 'start') {
        setPartsRaw((prev) => {
          history.current.push(prev);
          return prev;
        });
        setSelectedId(id);
      } else if (phase === 'move') {
        setPartsRaw((prev) => prev.map((p) => (p.id === id ? { ...p, pos } : p)));
      }
    },
    []
  );

  const loadBoard = (next: Part[]) => {
    setParts(next.map((p) => ({ ...p })));
    setSelectedId(null);
    setPending(null);
    setToolRaw('select');
    setExamplesOpen(false);
    setChallengesOpen(false);
    setLesson(null);
    setChallenge(null);
    setBurns([]);
  };

  const loadPreset = (i: number) => {
    loadBoard([{ ...battery, battery: '9v', on: true }, ...PRESETS[i].parts]);
    setLesson(i);
    playClick();
  };

  // ---- challenges ----------------------------------------------------------------------------------------
  const startChallenge = (i: number) => {
    const c = CHALLENGES[i];
    loadBoard([{ ...battery, battery: c.battery, on: true }, ...c.start]);
    setChallenge(i);
    playClick();
  };

  const openChallenges = () => {
    setExamplesOpen(false);
    setSelectedId(null);
    setChallengesOpen(true);
  };
  useItemSelection('breadboard', (item) => {
    if (item === 'challenges') return openChallenges();
    // Links: item=<example id>, or item=challenge-<id>.
    const c = CHALLENGES.findIndex((x) => `challenge-${x.id}` === item);
    if (c >= 0) return startChallenge(c);
    const p = PRESETS.findIndex((x) => x.id === item);
    if (p >= 0) loadPreset(p);
  });

  // ---- share ---------------------------------------------------------------------------------------------
  const share = async () => {
    playClick();
    const ok = await copyText(circuitUrl(shareUrl('breadboard'), parts));
    flash(ok ? ui.shared : ui.shareFailed, ok ? 'good' : 'warn');
  };
  const openShared = useRef<() => void>(() => undefined);
  openShared.current = () => {
    const shared = takeSharedCircuit();
    if (!shared) return;
    if (shared === 'broken') return flash(ui.sharedBroken, 'warn');
    loadBoard(shared);
    flash(ui.sharedLoaded, 'good');
  };
  useEffect(() => {
    const read = () => openShared.current();
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const clearBoard = () => {
    setParts([{ ...battery }]);
    setSelectedId(null);
    setPending(null);
    setLesson(null);
    setChallenge(null);
    flash(ui.cleared);
  };

  // ---- keyboard ---------------------------------------------------------------------------------------
  useEffect(() => {
    if (!isActive) return;
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape' && (pending || selectedId || tool !== 'select' || examplesOpen || challengesOpen)) {
        e.preventDefault();
        if (examplesOpen) setExamplesOpen(false);
        else if (challengesOpen) setChallengesOpen(false);
        else if (pending) setPending(null);
        else if (selectedId) setSelectedId(null);
        else setToolRaw('select');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        removePart(selectedId);
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && TOOL_KEYS[e.key.toLowerCase()]) {
        e.preventDefault();
        setTool(TOOL_KEYS[e.key.toLowerCase()]);
      } else if (e.key === ' ' && selected?.kind === 'button' && !e.repeat) {
        e.preventDefault();
        press(selected.id, true);
      } else if (e.key === ' ' && selected?.kind === 'switch' && !e.repeat && tag !== 'BUTTON') {
        e.preventDefault();
        toggleSwitch(selected);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ' && selected?.kind === 'button') press(selected.id, false);
    };
    // Capture phase so Escape is handled here before the window manager closes the window.
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up, true);
    return () => {
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, pending, selectedId, tool, examplesOpen, challengesOpen, selected, undo, press]);

  // ---- consequences: burnt LEDs, shorts, buzzers, mascot -------------------------------------------------
  const resultRef = useRef(result);
  resultRef.current = result;
  const overSince = useRef(new Map<string, number>());
  const lastSay = useRef(0);
  const say = useCallback(
    (frame: Parameters<typeof react>[0], text: string, ms = 2400, force = false) => {
      const now = Date.now();
      if (!force && now - lastSay.current < 7000) return;
      lastSay.current = now;
      react(frame, text, ms);
    },
    [react]
  );

  // One watcher for anything that can be destroyed: LEDs with too much current, and
  // electrolytic capacitors connected backwards. Each gets a moment of drama first.
  const partsRef = useRef(parts);
  partsRef.current = parts;
  useEffect(() => {
    const timer = setInterval(() => {
      const t = performance.now();
      const r = resultRef.current;
      const over = new Set<string>();
      const toBurn: Part[] = [];
      for (const p of partsRef.current) {
        if (p.burnt) continue;
        let limit = 0;
        if (p.kind === 'led') {
          const amps = r.parts[p.id]?.current ?? 0;
          if (amps > LED_BURN) limit = amps > 0.1 ? 1100 : 1800;
        } else if (p.kind === 'cap' && (r.parts[p.id]?.drop ?? 0) < -CAP_REVERSE_LIMIT) limit = 1600;
        else if (p.kind === 'fuse' && Math.abs(r.parts[p.id]?.current ?? 0) > FUSE.amps) limit = 250;
        if (!limit) continue;
        over.add(p.id);
        const since = overSince.current.get(p.id) ?? t;
        overSince.current.set(p.id, since);
        if (t - since > limit) toBurn.push(p);
      }
      overSince.current.forEach((_, id) => !over.has(id) && overSince.current.delete(id));
      if (!toBurn.length) return;
      const ids = toBurn.map((p) => p.id);
      ids.forEach((id) => overSince.current.delete(id));
      soundSynth.playBurnout();
      setBurns((b) => [...b.filter((x) => t - x.at < 3000), ...ids.map((id) => ({ id, at: t }))]);
      setParts((prev) => prev.map((p) => (ids.includes(p.id) ? { ...p, burnt: true } : p)), false);
      if (toBurn.some((p) => p.kind === 'cap')) {
        flash(ui.capBang, 'warn');
        say('surprised', ui.sayCapBang, 2800, true);
      } else if (toBurn.every((p) => p.kind === 'fuse')) {
        flash(ui.fuseBlown, 'warn');
        say('surprised', ui.sayFuse, 2800, true);
      } else {
        flash(ui.ledPop, 'warn');
        say('surprised', ui.sayLedPop, 2800, true);
      }
    }, 80);
    return () => clearInterval(timer);
  }, [flash, say, setParts, ui]);

  const wasShort = useRef(false);
  useEffect(() => {
    if (result.short && !wasShort.current) {
      playError();
      say('dizzy', ui.sayShort, 2600, true);
    }
    wasShort.current = result.short;
  }, [result.short, playError, say, ui]);

  const litCount = parts.filter((p) => p.kind === 'led' && result.parts[p.id]?.on).length;
  const prevLit = useRef(litCount);
  // Cheer once per change of the circuit, not at every blink of an ESP32 program.
  const cheered = useRef<Part[] | null>(null);
  useEffect(() => {
    if (litCount > prevLit.current && cheered.current !== partsRef.current) {
      cheered.current = partsRef.current;
      const lines = ui.sayLit;
      say('celebrating', lines[Math.floor(Math.random() * lines.length)], 1800);
    }
    prevLit.current = litCount;
  }, [litCount, say, ui]);

  // While a challenge is open, test the board shortly after every change to it.
  useEffect(() => {
    if (challenge === null) return;
    const c = CHALLENGES[challenge];
    if (solved.includes(c.id)) return;
    const t = setTimeout(() => {
      if (!c.check(parts)) return;
      const next = [...solved, c.id];
      setSolved(next);
      writeStorage(CHALLENGE_KEY, JSON.stringify(next));
      soundSynth.playDownloadFanfare();
      say('flex', ui.ch.say[next.length % ui.ch.say.length], 2600, true);
      if (next.length === CHALLENGES.length) award('bench');
      award('first-light');
    }, 350);
    return () => clearTimeout(t);
  }, [challenge, parts, solved, say, ui]);

  const buzzLevel = parts.reduce((m, p) => (p.kind === 'buzzer' && result.parts[p.id]?.on ? Math.max(m, result.parts[p.id].current / 0.04) : m), 0);
  useEffect(() => {
    soundSynth.setBuzzer(isMuted ? 0 : buzzLevel);
  }, [buzzLevel, isMuted]);
  useEffect(() => () => soundSynth.setBuzzer(0), []);

  // ---- hover / probe ------------------------------------------------------------------------------------
  const onHoverHole = useCallback((id: string | null, x: number, y: number) => {
    setHover((prev) => {
      if (!id) return prev?.touch ? prev : null;
      if (prev && prev.id === id && !prev.touch && Math.abs(prev.x - x) < 24 && Math.abs(prev.y - y) < 24) return prev;
      return { id, x, y };
    });
  }, []);
  const onHoleClickWrapped = (id: string) => {
    onHoleClick(id);
    setHover((h) => (h ? { ...h, id, touch: true } : h));
  };
  useEffect(() => {
    if (!hover?.touch) return;
    const t = setTimeout(() => setHover((h) => (h?.touch ? null : h)), 2600);
    return () => clearTimeout(t);
  }, [hover]);

  const hoverValid = !!hover && (!placing ? true : pending ? !checkPlacement(placing, pending, hover.id) || hover.id === pending : !occupied.has(hover.id));

  const tooltip = useMemo(() => {
    if (!hover || !stageRef.current) return null;
    const rect = stageRef.current.getBoundingClientRect();
    const h = getHole(hover.id);
    if (!h) return null;
    const net = netOf(hover.id);
    const v = result.net[net];
    const owner = occupied.get(hover.id);
    const ownerPart = owner ? parts.find((p) => p.id === owner) : undefined;
    const lines = [
      holeName(hover.id, lang),
      isRail(h.row) ? ui.railConnected : ui.stripConnected(h.col, 'abcde'.includes(h.row) ? 'a–e' : 'f–j'),
      v === undefined ? ui.notConnected : !result.reachable.has(net) ? ui.floating : ui.vsMinus(formatVolts(v)),
    ];
    if (ownerPart) lines.push(ui.legOf(partName(ownerPart, lang)));
    const left = Math.min(rect.width - 190, Math.max(4, hover.x - rect.left + 14));
    const top = Math.min(rect.height - 80, Math.max(4, hover.y - rect.top + 16));
    return { left, top, lines };
  }, [hover, result, occupied, parts, lang, ui]);

  // ---- status line ----------------------------------------------------------------------------------------
  const status = (() => {
    if (placing === 'meter') return pending ? ui.blackProbe(hn(pending)) : ui.redProbe;
    if (placing === 'mcu') return pending ? ui.gndLeg(hn(pending)) : ui.gpioLeg;
    if (placing && pending) return ui.secondLeg(hn(pending));
    if (placing) return ui.placing(ui.tools[placing]);
    if (tool === 'delete') return ui.tapDelete;
    return isMobile ? ui.idleTouch : ui.idleMouse;
  })();

  const spec = BATTERIES[battery.battery ?? '9v'];
  const battOn = battery.on !== false;

  const cycleView = () => {
    playClick();
    setView((v) => (v === 'angle' ? 'top' : 'angle'));
    setViewNonce((n) => n + 1);
  };

  // ---- render ------------------------------------------------------------------------------------------------
  const bar = isMobile ? 'h-11 min-w-11 px-3' : 'h-8 px-2';
  const row2 = isMobile ? 'h-11 px-3' : 'h-7 px-2';
  const toolBtn = (t: Tool) => (
    <button
      key={t}
      onClick={() => setTool(t)}
      aria-pressed={tool === t}
      title={`${ui.tools[t]} (${KEY_OF[t]})`}
      className={`win9x-button ${bar} flex items-center justify-center gap-1.5 text-[10px] shrink-0 ${tool === t ? 'win9x-button-spidey' : ''}`}
    >
      <Glyph kind={t} />
      <span className={isMobile ? 'sr-only' : ''}>{ui.tools[t]}</span>
    </button>
  );

  const swatch = (hex: string, active: boolean, label: string, onClick: () => void) => (
    <button
      key={label}
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`w-6 h-6 shrink-0 border-2 ${active ? 'border-text scale-110' : 'border-slate/60'}`}
      style={{ background: hex }}
    />
  );

  const optionsBar = (() => {
    if (tool === 'resistor')
      return (
        <label className="flex items-center gap-1.5 text-[10px] text-lavender shrink-0">
          {ui.value}
          <select
            value={opts.ohms}
            onChange={(e) => setOpts((o) => ({ ...o, ohms: Number(e.target.value) }))}
            className="win9x-box-recessed bg-base text-text px-1 py-1 text-[11px] font-mono"
          >
            {RESISTOR_VALUES.map((v) => (
              <option key={v} value={v}>
                {formatOhms(v)}
              </option>
            ))}
          </select>
        </label>
      );
    if (tool === 'cap')
      return (
        <label className="flex items-center gap-1.5 text-[10px] text-lavender shrink-0">
          {ui.value}
          <select
            value={opts.uf}
            onChange={(e) => setOpts((o) => ({ ...o, uf: Number(e.target.value) }))}
            className="win9x-box-recessed bg-base text-text px-1 py-1 text-[11px] font-mono"
          >
            {CAP_VALUES.map((v) => (
              <option key={v} value={v}>
                {formatFarads(v)}
              </option>
            ))}
          </select>
          <span className="font-body text-[11px] text-textDim normal-case">{ui.stripe}</span>
        </label>
      );
    if (tool === 'led')
      return (
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] text-lavender">{ui.colour}</span>
          {(Object.keys(LED_SPECS) as LedColor[]).map((c) => swatch(LED_SPECS[c].hex, opts.led === c, ledName(c, lang), () => setOpts((o) => ({ ...o, led: c }))))}
        </div>
      );
    if (tool === 'wire')
      return (
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] text-lavender">{ui.colour}</span>
          {WIRE_COLORS.map((c) => swatch(WIRE_HEX[c], opts.wire === c, wireName(c, lang), () => setOpts((o) => ({ ...o, wire: c }))))}
        </div>
      );
    return null;
  })();

  return (
    <div className="h-full min-h-0 flex flex-col font-pixel text-text select-none">
      {/* Toolbar */}
      <div className={`flex items-center gap-1 px-1.5 py-1 border-b-2 border-slate/40 ${isMobile ? 'overflow-x-auto no-scrollbar' : 'flex-wrap'}`}>
        {(['select', ...PLACE_TOOLS, 'delete'] as Tool[]).map(toolBtn)}
        <span className="w-px h-6 bg-slate/50 mx-1 shrink-0" />
        <button onClick={undo} title={ui.undoTip} className={`win9x-button ${bar} flex items-center justify-center gap-1.5 text-[10px] shrink-0`}>
          <Glyph kind="undo" />
          <span className={isMobile ? 'sr-only' : ''}>{ui.undo}</span>
        </button>
        <button onClick={share} title={ui.shareTip} className={`win9x-button ${bar} flex items-center justify-center gap-1.5 text-[10px] shrink-0`}>
          <Glyph kind="share" />
          <span className={isMobile ? 'sr-only' : ''}>{ui.share}</span>
        </button>
      </div>

      {/* Second row: battery, view and part options */}
      <div className="flex items-center gap-2 px-1.5 py-1 border-b-2 border-slate/40 overflow-x-auto no-scrollbar text-[10px]">
        <button
          onClick={() => {
            setChallengesOpen(false);
            setExamplesOpen((o) => !o);
          }}
          aria-expanded={examplesOpen}
          className={`win9x-button ${row2} shrink-0 ${examplesOpen ? 'win9x-button-spidey' : ''}`}
        >
          {ui.examples}
        </button>
        <button
          onClick={() => (challengesOpen ? setChallengesOpen(false) : openChallenges())}
          aria-expanded={challengesOpen}
          className={`win9x-button ${row2} flex items-center gap-1 shrink-0 ${challengesOpen || challenge !== null ? 'win9x-button-spidey' : ''}`}
        >
          <Glyph kind="flag" />
          {ui.ch.button(solved.length, CHALLENGES.length)}
        </button>
        <span className="w-px h-5 bg-slate/50 shrink-0" />
        <span className="flex items-center gap-1 text-lavender shrink-0">
          <Glyph kind="battery" />
        </span>
        <select
          value={battery.battery ?? '9v'}
          onChange={(e) => {
            updatePart(battery.id, { battery: e.target.value as BatteryType });
            playClick();
          }}
          aria-label={ui.battery}
          className="win9x-box-recessed bg-base text-text px-1 py-1 text-[11px] font-mono shrink-0"
        >
          {(Object.keys(BATTERIES) as BatteryType[]).map((b) => (
            <option key={b} value={b}>
              {batteryName(b, lang)}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            updatePart(battery.id, { on: !battOn });
            playClick();
          }}
          aria-pressed={battOn}
          className={`win9x-button ${row2} shrink-0 ${battOn ? 'win9x-button-spidey' : ''}`}
        >
          {battOn ? ui.on : ui.off}
        </button>
        <span className="w-px h-5 bg-slate/50 shrink-0" />
        <button onClick={cycleView} className={`win9x-button ${row2} flex items-center gap-1 shrink-0`} title={ui.viewTip}>
          <Glyph kind="view" />
          {view === 'angle' ? ui.topView : ui.view3d}
        </button>
        <button
          onClick={() => setShowCurrent((s) => !s)}
          aria-pressed={showCurrent}
          className={`win9x-button ${row2} flex items-center gap-1 shrink-0 ${showCurrent ? 'win9x-button-spidey' : ''}`}
          title={ui.currentTip}
        >
          <Glyph kind="flow" />
          {ui.current}
        </button>
        <button
          onClick={() => setPixel((s) => !s)}
          aria-pressed={pixel}
          className={`win9x-button ${row2} flex items-center gap-1 shrink-0 ${pixel ? 'win9x-button-spidey' : ''}`}
          title={ui.pixelTip}
        >
          <Glyph kind="pixel" />
          {ui.pixel}
        </button>
        {optionsBar && <span className="w-px h-5 bg-slate/50 shrink-0" />}
        {optionsBar}
      </div>

      {/* 3D stage */}
      <div ref={stageRef} className="relative flex-1 min-h-[220px] bg-base overflow-hidden">
        <BreadboardScene
          parts={parts}
          result={result}
          ghost={ghost}
          pending={pending}
          hover={hover?.id ?? null}
          hoverValid={hoverValid}
          selectedId={selectedId}
          pressed={pressed}
          showCurrent={showCurrent}
          view={view}
          viewNonce={viewNonce}
          pixel={pixel}
          burns={burns}
          interactive={placing ? 'place' : tool === 'delete' ? 'delete' : 'select'}
          onHoverHole={onHoverHole}
          onHoleClick={onHoleClickWrapped}
          onPartClick={onPartClick}
          onPress={press}
          onKnob={onKnob}
          onToggleBattery={() => {
            updatePart(battery.id, { on: !battOn });
            playClick();
          }}
          onBackgroundClick={() => {
            if (pending) setPending(null);
            else setSelectedId(null);
          }}
        />

        {/* Everything over the 3D canvas has the over-canvas class: see globals.css. */}
        {tooltip && (
          <div className="over-canvas absolute pointer-events-none win9x-box-raised px-2 py-1 text-[10px] leading-relaxed max-w-[200px] z-10" style={{ left: tooltip.left, top: tooltip.top }}>
            {tooltip.lines.map((l, i) => (
              <div key={i} className={i === 0 ? 'text-text' : 'text-textDim font-body text-[11px]'}>
                {l}
              </div>
            ))}
          </div>
        )}

        {meter && !selected && (
          <div className={`over-canvas absolute z-10 flex flex-col items-end gap-1 ${isMobile ? 'top-1 end-1' : 'top-2 end-2'}`}>
          <div className="flex gap-1">
          <button
            onClick={() => {
              playClick();
              setScopeOn((o) => !o);
            }}
            aria-pressed={scopeOn}
            title={ui.scopeTip}
            className={`win9x-button ${row2} flex items-center gap-1 text-[10px] ${scopeOn ? 'win9x-button-spidey' : ''}`}
          >
            <Glyph kind="scope" />
            {ui.scope}
          </button>
          <button
            onClick={() => setSelectedId(meter.id)}
            className={`win9x-button ${row2} font-mono text-[12px] flex items-center gap-1.5`}
            title={ui.meterTip}
          >
            <Glyph kind="meter" />
            <span dir="ltr">{formatVolts(result.parts[meter.id]?.drop ?? 0)}</span>
          </button>
          </div>
          {scopeOn && <Scope read={() => resultRef.current.parts[meter.id]?.drop ?? 0} label={ui.scopeLabel(formatVolts(result.parts[meter.id]?.drop ?? 0))} small={isMobile} />}
          </div>
        )}

        {result.short && (
          <div role="alert" className="over-canvas absolute top-2 left-1/2 -translate-x-1/2 bg-red text-white px-3 py-1.5 text-[10px] border-2 border-black/40 animate-pulse z-10 max-w-[90%] text-center">
            {ui.shortBanner(formatAmps(result.batteryCurrent))}
          </div>
        )}

        {examplesOpen && (
          <div className="over-canvas absolute top-1 start-1 z-20 win9x-box-raised p-1 w-[min(320px,calc(100%-8px))] max-h-[80%] overflow-y-auto" data-overlay-open="true">
            {PRESETS.map((p, i) => (
              <button key={p.id} onClick={() => loadPreset(i)} className="block w-full text-start px-2 py-1.5 hover:bg-spidey hover:text-onAccent group">
                <div className="text-[10px] text-text group-hover:text-onAccent">{presetText(i, lang).title}</div>
                <div className="font-body text-[11px] text-textDim group-hover:text-onAccent/85 leading-snug">{presetText(i, lang).blurb}</div>
              </button>
            ))}
            <div className="border-t-2 border-slate/40 mt-1 pt-1">
              <button
                onClick={() => {
                  setExamplesOpen(false);
                  clearBoard();
                }}
                className="block w-full text-start px-2 py-1.5 hover:bg-spidey hover:text-onAccent text-[10px] text-text"
              >
                {ui.clearBoard}
              </button>
            </div>
          </div>
        )}

        {challengesOpen && <ChallengeList lang={lang} ui={ui} solved={solved} current={challenge} onPick={startChallenge} />}

        {challenge !== null && !selected && !challengesOpen && (
          <ChallengeCard
            key={challenge}
            index={challenge}
            lang={lang}
            ui={ui}
            solved={solved}
            mobile={isMobile}
            onNext={startChallenge}
            onClose={() => setChallenge(null)}
          />
        )}

        {lesson !== null && !selected && !challengesOpen && (
          <div className={`over-canvas absolute z-10 win9x-box-raised p-2 ${isMobile ? 'start-1 end-1 bottom-1' : 'start-2 bottom-2 w-72'}`}>
            <div className="flex justify-between items-start gap-2">
              <div className="text-[10px] text-text">{presetText(lesson, lang).title}</div>
              <button onClick={() => setLesson(null)} aria-label={ui.closeLesson} className="win9x-button w-5 h-5 text-[10px] leading-none">
                ×
              </button>
            </div>
            <p className="font-body text-[12px] text-textDim leading-snug mt-1">{presetText(lesson, lang).blurb}</p>
          </div>
        )}

        {selected && (
          <Inspector
            part={selected}
            result={result}
            pressed={pressed.has(selected.id)}
            level={mcu && mcu.program === 'on' ? 1 : levelRef.current}
            mobile={isMobile}
            lang={lang}
            ui={ui}
            onClose={() => setSelectedId(null)}
            onChange={(patch) => updatePart(selected.id, patch)}
            onDelete={() => removePart(selected.id)}
            onMove={() => movePart(selected.id)}
            onPress={(down) => press(selected.id, down)}
          />
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between gap-2 px-2 py-1 border-t-2 border-slate/40 text-[10px] min-h-[30px]">
        <span
          className={`truncate font-body text-[12px] ${message?.tone === 'warn' ? 'text-red' : message?.tone === 'good' ? 'text-green' : 'text-textDim'}`}
          aria-live="polite"
        >
          {message?.text ?? status}
        </span>
        <span dir={battOn ? 'ltr' : undefined} className="shrink-0 font-mono text-[11px] text-lavender">
          {battOn ? `${formatVolts(spec.volts)} · ${formatAmps(result.batteryCurrent)}` : ui.batteryOff}
        </span>
      </div>
    </div>
  );
};
