'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';
import { ART_H } from '@/components/fight/art';
import { Cap, capLabel, type Hand } from '@/components/fight/Caps';
import { Coach } from '@/components/fight/Coach';
import { Help, type HelpTab } from '@/components/fight/Help';
import { Hud } from '@/components/fight/Hud';
import { Icon } from '@/components/fight/icons';
import { Menu } from '@/components/fight/Menu';
import { Pads } from '@/components/fight/Pads';
import { mainAction, Panel } from '@/components/fight/Panel';
import { TEXT } from '@/components/fight/text';
import { Tools } from '@/components/fight/Tools';
import { useFight } from '@/components/fight/useFight';
import { LEFT, RIGHT, SOLO, useKeys } from '@/components/fight/useKeys';
import { useLayoutMap } from '@/components/fight/useLayoutMap';
import { BAR_H, useView } from '@/components/fight/useView';
import { SIDEWAYS, useFullScreen } from '@/components/threadline/useFullScreen';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSound } from '@/context/SoundContext';
import { TASKBAR_HEIGHT, useWindowManager } from '@/context/WindowManagerContext';
import { isPhoneViewport } from '@/lib/hooks/useIsMobile';
import { RINGSIDE } from '@/lib/ledge';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { Window } from '../Window';

/** The pixel letters, also on an Arabic page: the logo is a logo. */
const LATIN = 'var(--font-pixel), monospace';

/** How long the keys stay on the floor, in steps: the count-in and the first seconds. */
const EARLY = 600;

/** Between two thumbs and the bars of a small phone the picture can get lower than this. Then a fight takes the whole screen. */
const STAMP = 140;

/** Where the game sits in the window. The game itself lives in `host` and survives the window being minimised. */
const Slot: React.FC<{ host: HTMLElement; slot: React.RefObject<HTMLDivElement> }> = ({ host, slot }) => {
  useLayoutEffect(() => {
    const at = slot.current;
    if (at && host.parentNode !== document.body) at.appendChild(host);
    else if (at && host.dataset.parked) {
      at.appendChild(host);
      host.className = 'contents';
    }
    delete host.dataset.parked;
    return () => {
      if (host.dataset.overlayOpen) return;
      host.dataset.parked = 'true';
      host.className = 'hidden';
      document.body.appendChild(host);
    };
  }, [host, slot]);
  return <div ref={slot} className="contents" />;
};

/** Fight.exe: the arena first, everything else around it. */
export const FightWindow: React.FC = () => {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const ui = TEXT[lang];
  const px = ar ? 'font-body' : 'font-pixel';
  const { windows, activeWindowId, focusWindow, updatePosition } = useWindowManager();
  const win = windows.fight;
  const open = win.isOpen && !win.isMinimized;
  const front = open && activeWindowId === 'fight';
  const calm = !!useReducedMotion();
  const touch = useMediaQuery('(pointer: coarse)');
  const { toggleSound } = useSound();
  const layout = useLayoutMap();
  const [help, setHelp] = useState<HelpTab | null>(null);
  const hand: Hand = { ui, keys: SOLO, layout, touch };
  const helped = useRef(false);

  // Turning the phone pauses first, so nobody is hit meanwhile. `fight` exists by the time it can happen.
  const [onTurn] = useState(() => ({ pause: () => undefined as void }));
  const { host, slot, full, enter, leave, ask } = useFullScreen(front, () => onTurn.pause());
  const look = useView(touch);
  const { view, u, css, root } = look;
  const { tall } = view;
  const fight = useFight({ front, calm, viewW: view.w, touch });
  onTurn.pause = fight.pause;
  const { screen, pause } = fight;

  const toggleFull = useCallback(() => (full ? leave() : enter()), [full, enter, leave]);
  const onHelp = useCallback((tab: HelpTab) => {
    pause();
    helped.current = true;
    setHelp(tab);
  }, [pause]);
  const grown = useRef(false);
  const go = (what: () => void) => {
    if (full) ask(); // a press: the browser allows real full screen now
    else if (touch && tall && css.height < STAMP) {
      grown.current = true;
      enter();
    }
    what();
  };
  // It was the game's idea, so the game also gives the screen back. A phone on its side keeps it: turning it back ends that.
  useEffect(() => {
    if (screen !== 'menu' || !grown.current) return;
    grown.current = false;
    if (!window.matchMedia(SIDEWAYS).matches) leave();
  }, [screen, leave]);
  const main = () => {
    const what = mainAction(fight);
    go(what === 'resume' ? fight.resume : what === 'again' ? fight.again : fight.play);
  };
  useKeys({ fight, front, busy: !!help, full, toggleFull, leave, mute: toggleSound, start: main, rtl: ar });

  // The keyboard goes where the action is: into the arena while they fight, else onto the button that goes on.
  useEffect(() => {
    if (!front || help) return;
    // The help dialog gives the focus back to the button that opened it. Leave it there.
    if (helped.current) {
      helped.current = false;
      if (root.current?.contains(document.activeElement) && document.activeElement !== root.current) return;
    }
    const el = screen === 'playing' ? root.current : root.current?.querySelector<HTMLElement>('[data-main]');
    el?.focus({ preventScroll: true });
  }, [front, screen, help, tall, full, root]);

  // A click anywhere else on the desktop means he is busy with something else.
  useEffect(() => {
    if (screen !== 'playing') return;
    const away = (e: PointerEvent) => {
      if (host && e.target instanceof Node && !host.contains(e.target)) pause();
    };
    window.addEventListener('pointerdown', away, true);
    return () => window.removeEventListener('pointerdown', away, true);
  }, [screen, host, pause]);

  // A tablet that is turned moves the window under his fingers.
  useEffect(() => {
    if (screen !== 'playing' || full) return;
    const turned = window.matchMedia('(orientation: portrait)');
    turned.addEventListener('change', pause);
    return () => turned.removeEventListener('change', pause);
  }, [screen, full, pause]);

  // This window is nearly as big as a small laptop's screen. New windows open a step further than the last one,
  // which would push the Fight button under the taskbar: it moves back in once, and is the visitor's from then on.
  useEffect(() => {
    if (!open || win.isMaximized || isPhoneViewport()) return;
    const x = Math.max(0, Math.min(win.position.x, window.innerWidth - win.size.width));
    const y = Math.max(0, Math.min(win.position.y, window.innerHeight - TASKBAR_HEIGHT - win.size.height));
    if (win.position.x !== x || win.position.y !== y) updatePosition('fight', { x, y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The mascot steps out of the picture when the game opens and when a fight starts, and watches from beside the window.
  const { sendCommand, setSpeechText } = useMascot();
  useEffect(() => {
    if (!open || (screen !== 'playing' && screen !== 'menu')) return;
    // What he was saying would cover the faces to choose from.
    setSpeechText(undefined);
    if (full || win.isMaximized || isPhoneViewport()) return;
    const left = win.position.x;
    const right = window.innerWidth - win.position.x - win.size.width;
    if (Math.max(left, right) < RINGSIDE) return;
    // Far enough to leave the corner that resizes the window free.
    const off = Math.max(56, Math.min(80, Math.max(left, right) - 64));
    sendCommand('goto', left > right ? left - off : window.innerWidth - right + off);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, screen]);

  // A menu over the picture covers the floor, so the camera looks a little lower until the fight begins.
  const menuBox = useRef<HTMLDivElement>(null);
  const [lift, setLift] = useState(0);
  const over = screen === 'menu' && !tall;
  useLayoutEffect(() => {
    const box = menuBox.current;
    const stage = box?.parentElement;
    if (!over || !box || !stage) return setLift(0);
    const measure = () => {
      const free = (stage.clientHeight - css.height) / 2;
      const hidden = Math.max(0, box.offsetHeight - free);
      // Heads stay in the picture. Whole art pixels, so nothing gets blurred.
      setLift(Math.round(Math.min(hidden / u, 84)) * u);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [over, css.height, u]);

  const playing = screen === 'playing';
  /** The bars have portraits. */
  const wide = css.width >= 620;
  /** A small phone on its side: the name goes into the corner, the heads need the middle. */
  const sideways = view.small && !tall;
  // Where no bar shows the keys, they stand on the floor for the start of a fight.
  const [early, setEarly] = useState(false);
  /** The one line for a newcomer is up: the keys below it make room. */
  const [coached, setCoached] = useState(false);
  const { watch } = fight;
  useEffect(() => (playing ? watch((w) => setEarly(w.round === 1 && w.time < EARLY)) : undefined), [playing, watch]);
  const tools = <Tools {...{ fight, ui, full, toggleFull, onHelp, touch }} />;
  const caps = (codes: readonly string[], what: string) => (
    <span className="inline-flex items-center gap-1 h-7 whitespace-nowrap">
      <span dir="ltr" className="inline-flex gap-0.5">{codes.map((c) => <Cap key={c}>{capLabel(c, ui, layout)}</Cap>)}</span>
      <span>{what}</span>
    </span>
  );

  const friends = fight.save.mode === 'versus' && fight.save.friend && !touch;
  // Everybody's keys. In the bar whole keys drop out when it is too narrow; elsewhere they take a second line.
  const hints = (wrap: boolean) => (
    <div data-keys className={`flex flex-wrap items-center overflow-hidden ${friends ? 'gap-x-4' : 'gap-x-3'} ${wrap ? 'justify-center' : 'h-7'}`}>
      {friends
        ? // What each button does, once, with the keys of both: yellow is player 1 and red player 2, like the numbers over their heads.
          (['move', 'light', 'heavy', 'block', 'shot', 'super'] as const).map((name) => (
            <span key={name} className="inline-flex items-center gap-1.5 h-7 whitespace-nowrap">
              <span dir="ltr" className="inline-flex gap-1">
                {([[1, LEFT, 'border-[#ffe55c]'], [2, RIGHT, 'border-[#ff3a66]']] as const).map(([n, keys, tone]) => (
                  <span key={n} title={ui.player(n)} className={`inline-flex gap-0.5 pb-px border-b-2 ${tone}`}>
                    {(name === 'move' ? [keys.left[0], keys.right[0]] : [keys[name][0]]).map((c) => <Cap key={c}>{capLabel(c, ui, layout)}</Cap>)}
                  </span>
                ))}
              </span>
              <span>{ui.buttons[name]}</span>
            </span>
          ))
        : ([[['KeyA', 'KeyD'], 'move'], [['KeyW'], 'jump'], [['KeyJ'], 'light'], [['KeyK'], 'heavy'], [['KeyL'], 'block'], [['KeyU'], 'shot'], [['KeyI'], 'super'], [['Space'], 'dash'], [['KeyS'], 'charge']] as const).map(([codes, name]) => (
            <React.Fragment key={name}>{caps(codes, ui.buttons[name])}</React.Fragment>
          ))}
    </div>
  );

  const game = (
    <div
      ref={root}
      tabIndex={-1}
      role={full ? 'dialog' : undefined}
      aria-label={full ? 'Fight.exe' : undefined}
      data-fight=""
      data-screen={screen}
      data-mode={screen === 'menu' ? fight.save.mode : fight.bout.mode}
      data-full={full}
      className={`relative isolate w-full h-full flex flex-col overflow-hidden outline-none select-none bg-panel text-text ${full ? 'bg-base' : ''}`}
      style={{ touchAction: 'manipulation', WebkitTouchCallout: 'none' }}
      onContextMenu={(e) => playing && e.preventDefault()}
      onPointerDownCapture={() => focusWindow('fight')}
    >
      <div className={`theme-dark relative flex items-center justify-center overflow-hidden ${tall ? 'shrink-0' : 'flex-1 min-h-0'}`} style={{ background: '#0b0b10', touchAction: playing ? 'none' : undefined }}>
        <div dir="ltr" className="relative shrink-0 overflow-hidden" style={css}>
          <canvas
            ref={fight.canvas}
            role="img"
            aria-label={ui.canvas}
            width={view.w}
            height={ART_H}
            data-scale={view.k}
            className="block"
            style={{ ...css, imageRendering: 'pixelated', transform: lift ? `translateY(${-lift}px)` : undefined, transition: calm ? undefined : 'transform 240ms steps(10, end)' }}
          />
          {screen !== 'menu' && screen !== 'done' && <Hud {...{ fight, ui, px, ar, calm, touch, layout, u }} width={css.width} high={css.height} />}
          {screen === 'menu' && (
            <p aria-hidden="true" dir="ltr" className={`absolute inset-x-0 leading-none text-text pointer-events-none ${sideways ? 'text-left ps-3' : 'text-center'}`} style={{ fontFamily: LATIN, top: tall ? 18 : 14, fontSize: sideways ? 22 : Math.max(26, Math.min(56, u * 17)), textShadow: '3px 3px 0 #212cf4, 0 3px 0 #0b0b10, 3px 0 0 #0b0b10' }}>
              FIGHT<span style={{ color: '#ffe55c' }}>.EXE</span>
            </p>
          )}
        </div>
        {/* Under the portrait on the right: in the middle it would cover whoever flies. */}
        {playing && !tall && !view.bar && (
          <button type="button" onClick={pause} aria-label={ui.pause} title={ui.pause} className={`win9x-button absolute flex items-center justify-center z-20 ${touch ? 'w-11 h-11' : 'w-8 h-7'} ${wide ? '' : 'left-1/2 -translate-x-1/2'}`} style={{ top: `calc(50% - ${css.height / 2}px + ${wide ? 70 : 44}px)`, right: wide ? `calc(50% - ${css.width / 2}px + 16px)` : undefined }}>
            <Icon of="pause" />
          </button>
        )}
        {playing && early && !coached && !tall && !(view.bar && view.roomy) && !touch && (
          <div className="absolute bottom-2 inset-x-0 z-10 flex justify-center pointer-events-none text-[12px] text-textDim">
            <div className="bg-base border border-slate px-3 py-0.5 max-w-full">{hints(true)}</div>
          </div>
        )}
        {playing && <Coach fight={fight} hand={hand} wait={touch || (view.bar && view.roomy) ? 240 : EARLY} onShow={setCoached} className={`absolute bottom-2 z-10 ${!tall && touch ? 'left-[22%] right-[27%]' : 'inset-x-2'}`} />}
        {playing && !tall && touch && <Pads {...{ fight, ui, px, calm }} over />}
      </div>

      {/* Outside the dark arena, so these follow the theme. */}
      {over && !view.bar && <div className="absolute top-2 right-2 z-20">{tools}</div>}
      {over && (
        <div className={`absolute inset-x-0 z-10 ${full ? 'p-2' : ''}`} style={{ bottom: view.bar ? BAR_H : 0 }} ref={menuBox}>
          <Menu {...{ fight, ui, px, ar, tall, touch }} short={view.small} onFight={main} hints={touch || (view.bar && view.roomy) ? undefined : hints(true)} />
        </div>
      )}
      {!playing && screen !== 'menu' && !tall && <Panel {...{ fight, ui, px, ar, tall, touch, onHelp }} short={tall && view.small} tools={view.bar ? undefined : tools} bottom={view.bar ? BAR_H + 16 : 16} onMain={main} onAgain={() => go(fight.again)} />}

      {tall && (
        <div className="shrink-0 flex items-center justify-between gap-2 px-2 py-1 border-b border-slate">
          {tools}
          <p className="text-[12px] text-textDim leading-4 line-clamp-2 text-end">{screen === 'menu' ? (fight.save.wins ? ui.won(fight.save.wins) : touch ? ui.quickTouch : friends ? '' : ui.quick) : fight.bout.mode === 'ladder' ? ui.ladderStep(fight.bout.rung + 1, fight.ladder.length) : ui.versus}</p>
        </div>
      )}
      {tall && screen === 'menu' && <Menu {...{ fight, ui, px, ar, tall, touch }} short={view.small} onFight={main} hints={friends ? hints(true) : undefined} />}
      {tall && playing && early && !touch && <div className="px-3 py-2 text-[12px] text-textDim">{hints(true)}</div>}
      {tall && playing && touch && <Pads {...{ fight, ui, px, calm }} over={false} turn={full} />}
      {tall && !playing && screen !== 'menu' && <Panel {...{ fight, ui, px, ar, tall, touch, onHelp }} short={tall && view.small} onMain={main} onAgain={() => go(fight.again)} />}

      {/* The end of the ladder is the one result the bars don't announce: they are gone by then. */}
      <p role="status" className="sr-only">{screen === 'done' ? `${ui.ladderDone}. ${ui.endings[fight.bout.ids[0]]}` : ''}</p>

      {view.bar && (
        <div className="shrink-0 flex items-center justify-between gap-3 pl-2 pr-6 border-t border-slate text-[12px] text-textDim" style={{ height: BAR_H }}>
          {tools}
          {(view.roomy || !(friends || over || (playing && early))) && hints(false)}
        </div>
      )}
    </div>
  );

  return (
    <>
      <Window id="fight" flush>
        {host && <Slot host={host} slot={slot} />}
      </Window>
      {host && createPortal(game, host)}
      {help && open && <Help {...{ hand, px, ar }} tab={help} who={screen === 'menu' ? fight.save.me : fight.bout.ids[0]} onClose={() => setHelp(null)} />}
    </>
  );
};
