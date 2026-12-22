'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';
import { ZONES } from '@/components/threadline/journey';
import { Options } from '@/components/threadline/Options';
import { FullIcon, Stage } from '@/components/threadline/Stage';
import { TEXT } from '@/components/threadline/text';
import { useControls } from '@/components/threadline/useControls';
import { useFullScreen } from '@/components/threadline/useFullScreen';
import { useRun } from '@/components/threadline/useRun';
import { useView } from '@/components/threadline/useView';
import { useLanguage } from '@/context/LanguageContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { Window } from '../Window';

/** Fingers instead of a mouse. */
const useTouch = () => {
  const [touch, setTouch] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);
  useEffect(() => {
    const m = window.matchMedia('(pointer: coarse)');
    const on = () => setTouch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return touch;
};

export const ThreadlineWindow: React.FC = () => {
  const { lang } = useLanguage();
  const ui = TEXT[lang];
  const px = lang === 'ar' ? 'font-body' : 'font-pixel';
  const { windows, activeWindowId } = useWindowManager();
  const win = windows.threadline;
  const front = win.isOpen && !win.isMinimized && activeWindowId === 'threadline';
  const calm = !!useReducedMotion();
  const touch = useTouch();

  // Turning the phone pauses first, so no run is lost to it. `run` exists by the time it can happen.
  const [onTurn] = useState(() => ({ pause: () => undefined as void }));
  const { host, slot, full, enter, leave, ask } = useFullScreen(front, () => onTurn.pause());
  const look = useView(full);
  const run = useRun(front, calm, look.view.w);
  onTurn.pause = run.pause;

  const { stage } = look;
  const { phase, hud, start, save, pick, reached, best } = run;
  const running = phase === 'playing';
  const toggleFull = useCallback(() => (full ? leave() : enter()), [full, enter, leave]);
  const begin = useCallback(
    (atBoss = false) => {
      if (full) ask(); // a tap: the browser allows real full screen now
      start(atBoss);
      stage.current?.focus({ preventScroll: true });
    },
    [full, ask, start, stage]
  );
  const primary = useCallback(() => {
    if (phase === 'paused') run.resume();
    else begin(phase === 'over' && save.mode === 'story' && save.met);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, begin, save.mode, save.met, run.resume]);
  const controls = useControls(run, front, full, toggleFull, primary);

  const story = save.mode === 'story';
  const stats: Array<[string, string]> = [
    [ui.zone, ZONES[hud.zone][lang]],
    [ui.hearts, String(hud.hearts)],
    ...(story ? [] : ([[ui.dist, `${hud.m} m`]] as Array<[string, string]>)),
    [ui.bits, String(hud.bits)],
    [ui.score, String(hud.score)],
    ...(story ? [] : ([[ui.best, best ? `${best} m` : '-']] as Array<[string, string]>)),
  ];

  const fullButton = (
    <button type="button" onClick={toggleFull} className={`win9x-button px-3 min-h-8 tap ${px} text-[11px] flex items-center gap-2`}>
      <FullIcon on={full} /> {ui.full}
    </button>
  );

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
        <div ref={slot} className="contents" />
        {host && createPortal(<Stage {...{ run, ui, lang, px, look, controls, full, touch, calm, begin, toggleFull }} />, host)}

        {touch && running && (
          <div className="flex flex-col gap-2 select-none" style={{ touchAction: 'none' }}>
            <div dir="ltr" className="grid grid-cols-2 gap-2">
              <button type="button" {...controls.pad('shoot')} className={`win9x-button min-h-20 ${px} text-[13px]`}>{ui.shoot}</button>
              <button type="button" {...controls.pad('swing')} className={`win9x-button-spidey min-h-20 ${px} text-[13px]`}>{ui.swing}</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => controls.act('power')} disabled={!hud.charged} className={`${hud.charged ? 'win9x-button-spidey' : 'win9x-button opacity-60'} min-h-11 ${px} text-[11px]`}>{ui.power}</button>
              <button type="button" onClick={() => controls.act('emote')} className={`win9x-button min-h-11 ${px} text-[11px]`}>{ui.emote}</button>
              <button type="button" onClick={toggleFull} className={`win9x-button min-h-11 ${px} text-[11px]`}>{ui.full}</button>
            </div>
          </div>
        )}
        {!running &&
          (phase === 'paused' || phase === 'ending' ? (
            <div className="flex">{fullButton}</div>
          ) : (
            <Options {...{ ui, lang, px, save, reached, pick }}>{fullButton}</Options>
          ))}
        {!(touch && running) && (
          <div className="text-[12px] text-textDim space-y-1">
            {touch ? (
              <p>{ui.touch} {ui.turn}</p>
            ) : (
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {ui.keys.map(([k, what]) => (
                  <li key={what}><kbd className="font-mono text-lavender">{k}</kbd> {what}</li>
                ))}
              </ul>
            )}
            <p>{ui.howMore}</p>
          </div>
        )}
      </div>
    </Window>
  );
};
