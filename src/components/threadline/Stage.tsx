'use client';

import React from 'react';
import { BOSSES, legAt, progress } from '@/lib/games/threadline';
import { BOSS_NAMES } from './boss';
import type { Tone } from './cues';
import { Options } from './Options';
import { ART_H } from './scene';
import type { Text } from './text';
import type { Controls } from './useControls';
import type { Run } from './useRun';
import type { useView } from './useView';

interface StageProps {
  run: Run;
  ui: Text;
  lang: 'en' | 'ar';
  px: string;
  look: ReturnType<typeof useView>;
  controls: Controls;
  full: boolean;
  touch: boolean;
  calm: boolean;
  begin: (atBoss?: boolean) => void;
  toggleFull: () => void;
}

const TONES: Record<Tone, string> = { gold: '#ffe55c', white: '#ffffff', red: '#ff8fb1', green: '#72ffb4', blue: '#8fd8ff' };
const INK = '2px 0 0 #03020a, -2px 0 0 #03020a, 0 2px 0 #03020a, 0 -2px 0 #03020a, 2px 2px 0 #03020a, -2px -2px 0 #03020a, 2px -2px 0 #03020a, -2px 2px 0 #03020a';

const PauseIcon = () => (
  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor"><path d="M2 1h3v10H2zM7 1h3v10H7z" /></svg>
);
export const FullIcon: React.FC<{ on: boolean }> = ({ on }) => (
  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor">
    <path d={on ? 'M4 0h1v5H0V4h4zM7 0h1v4h4v1H7zM0 7h5v5H4V8H0zM7 7h5v1H8v4H7z' : 'M0 0h5v1H1v4H0zM7 0h5v5h-1V1H7zM0 7h1v4h4v1H0zM11 7h1v5H7v-1h4z'} />
  </svg>
);

/** The game's screen: the picture, the words that pop up, and the panels between runs. */
export const Stage: React.FC<StageProps> = ({ run, ui, lang, px, look, controls, full, touch, calm, begin, toggleFull }) => {
  const { phase, hud, record, save, toast, waiting, world, pause, resume, menu } = run;
  const { view, css } = look;
  const w = world.current;
  const running = phase === 'playing';
  const story = save.mode === 'story';
  const level = w ? Math.min(BOSSES.length - 1, legAt(w, w.x)) : 0;
  const boss = BOSS_NAMES[BOSSES[story ? Math.min(save.open, BOSSES.length - 1) : 0]][lang];
  const metBoss = story && save.met && phase !== 'won';
  const why = w?.dead === 'crash' ? ui.crash : w?.dead === 'bunny' ? ui.bunny : w?.dead === 'boss' ? ui.boss(BOSS_NAMES[BOSSES[level]][lang]) : ui.fall;
  const main = `win9x-button-spidey px-5 min-h-11 ${px} text-[12px]`;
  const other = `win9x-button px-4 min-h-11 ${px} text-[11px]`;
  const small = 'win9x-button w-11 h-11 flex items-center justify-center';
  const over = 'pointer-events-none absolute';
  const tally = story ? `${ui.score} ${hud.score}` : `${hud.m} m`;

  return (
    <div
      ref={look.stage}
      tabIndex={-1}
      role={full ? 'dialog' : undefined}
      aria-label={full ? ui.stage : undefined}
      data-phase={phase}
      data-mode={save.mode}
      data-zone={hud.zone}
      data-hearts={hud.hearts}
      data-boss={hud.boss ?? undefined}
      data-full={full}
      className={`theme-dark text-text outline-none flex justify-center bg-[#0b0d26] select-none ${full ? 'absolute inset-0 items-center overflow-hidden bg-[#03020a]' : 'win9x-box-recessed p-1 relative'}`}
      style={{ touchAction: running || full ? 'none' : 'manipulation', WebkitTouchCallout: 'none' }}
      {...controls.surface}
    >
      <canvas ref={run.canvas} role="img" aria-label={ui.canvas} width={view.w} height={ART_H} data-scale={view.k} className="block shrink-0" style={{ ...css, imageRendering: 'pixelated' }} />

      {running && (hud.idle || waiting) && (
        <p className={`${over} inset-x-0 top-[62%] text-center ${px} px-2`} style={{ color: '#ffffff', fontSize: Math.max(14, css.height * 0.045), fontWeight: lang === 'ar' ? 700 : undefined, textShadow: INK }}>
          {ui.go}
        </p>
      )}

      {toast && (running || phase === 'ending') && (
        <p key={toast.id} aria-hidden="true" className={`${over} inset-x-0 ${hud.boss ? 'top-[70%]' : 'top-[24%]'} text-center ${px} px-2`} style={{ color: TONES[toast.tone], fontSize: toast.rank >= 6 ? Math.max(18, css.height * 0.062) : Math.max(13, css.height * 0.042), fontWeight: lang === 'ar' ? 700 : undefined, textShadow: INK, animation: calm ? undefined : 'game-pop 1.1s linear forwards' }}>
          {toast.text}
        </p>
      )}

      {full && phase !== 'ready' && (
        <p dir={story ? undefined : 'ltr'} className={`${over} bottom-2 left-1/2 -translate-x-1/2 ${touch ? 'hidden' : ''} ${px} text-[12px]`} style={{ textShadow: INK }}>
          {tally}
        </p>
      )}

      {running && (
        <div className="absolute top-1.5 right-1.5 flex gap-1.5">
          {full && touch && <span dir={story ? undefined : 'ltr'} className={`${over} right-full top-3 mr-3 whitespace-nowrap ${px} text-[12px]`} style={{ textShadow: INK }}>{tally}</span>}
          {(full || !touch) && (
            <button type="button" onClick={toggleFull} aria-label={full ? ui.leave : ui.full} title={full ? ui.leave : ui.full} className={small}>
              <FullIcon on={full} />
            </button>
          )}
          <button type="button" onClick={pause} aria-label={ui.pause} title={ui.pause} className={small}>
            <PauseIcon />
          </button>
        </div>
      )}

      {running && full && touch && (
        <>
          {hud.m < 14 && !hud.boss && (
            <>
              <p aria-hidden="true" className={`${over} left-[8%] bottom-[16%] ${px} text-[13px]`} style={{ textShadow: INK }}>{ui.shoot}</p>
              <p aria-hidden="true" className={`${over} right-[8%] bottom-[16%] ${px} text-[13px]`} style={{ textShadow: INK }}>{ui.swing}</p>
            </>
          )}
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-2">
            <button type="button" onClick={() => controls.act('power')} disabled={!hud.charged} className={`${hud.charged ? 'win9x-button-spidey' : 'win9x-button opacity-60'} px-3 min-h-11 ${px} text-[11px]`}>{ui.power}</button>
            <button type="button" onClick={() => controls.act('emote')} className={`win9x-button px-3 min-h-11 ${px} text-[11px]`}>{ui.emote}</button>
          </div>
        </>
      )}

      {!running && phase !== 'ending' && (
        <div className="absolute inset-1 bg-black/25 flex flex-col items-center justify-end p-3 text-center overflow-y-auto">
          <div className="win9x-box-raised bg-panel px-4 py-3 flex flex-col items-center gap-3 max-w-full">
            <div role="status" className="space-y-1">
              {phase === 'ready' && (
                <>
                  <p className={`${px} text-[12px]`}>{story ? ui.aboutStory(boss) : ui.aboutEndless}</p>
                  <p className="text-[13px] max-w-md">{ui.how}</p>
                </>
              )}
              {phase === 'paused' && <p className={`${px} text-[13px]`}>{ui.paused}</p>}
              {phase === 'over' && w && (
                <>
                  <p className="text-[13px]">{why}</p>
                  <p className={`${px} text-[13px]`}>{story ? (w.boss ? '' : ui.way(Math.floor(progress(w) * 100), boss)) : ui.over(hud.m, hud.score)}</p>
                  {record && <p className={`${px} text-[11px] text-yellow`}>{ui.record}</p>}
                </>
              )}
              {phase === 'won' && (
                <>
                  <p className={`${px} text-[13px] text-yellow`}>{ui.won(BOSS_NAMES[BOSSES[level]][lang])}</p>
                  <p className="text-[13px]">{ui.wonNext}</p>
                </>
              )}
            </div>
            {phase === 'ready' && full && <Options small ui={ui} lang={lang} px={px} save={save} reached={run.reached} pick={run.pick} />}
            <div className="flex flex-wrap justify-center gap-2">
              {phase === 'paused' ? (
                <button type="button" onClick={resume} className={main}>{ui.resume}</button>
              ) : phase === 'over' && metBoss ? (
                <>
                  <button type="button" onClick={() => begin(true)} className={main}>{ui.fight}</button>
                  <button type="button" onClick={() => begin()} className={other}>{ui.fromStart}</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => begin()} className={main}>{phase === 'ready' ? ui.start : ui.again}</button>
                  {phase === 'ready' && metBoss && <button type="button" onClick={() => begin(true)} className={other}>{ui.toBoss}</button>}
                </>
              )}
              {phase !== 'ready' && <button type="button" onClick={menu} className={other}>{ui.menu}</button>}
              {full && <button type="button" onClick={toggleFull} className={other}>{ui.leave}</button>}
            </div>
            {phase !== 'over' && phase !== 'won' && full && <p className="text-[12px] text-textDim max-w-md">{touch ? ui.touch : ui.keys.map(([k, what]) => `${k}: ${what}`).join(' · ')}</p>}
          </div>
        </div>
      )}
    </div>
  );
};
