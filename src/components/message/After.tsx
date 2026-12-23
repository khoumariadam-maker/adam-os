'use client';

import { useReducedMotion } from 'framer-motion';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ANIMS, playPlan, type AnimName } from '@/components/mascot/anims';
import { SkinSprite } from '@/components/mascot/SkinSprite';
import { spriteKeyframes } from '@/components/mascot/SpiderSprite';
import { PixelIcon } from '@/components/PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { useSound } from '@/context/SoundContext';
import { MESSAGE_TEXT } from './text';

const SIZE = 128;

type Step = 'thanks' | 'sent' | 'gotcha' | 'scan' | 'reveal';

const POSE: Record<Step, AnimName> = { thanks: 'wave', sent: 'thumbs-up', gotcha: 'laugh', scan: 'cool', reveal: 'shrug' };
/** The trick runs by itself and always ends on the truth. */
const NEXT: Partial<Record<Step, { to: Step; ms: number }>> = {
  sent: { to: 'gotcha', ms: 2800 },
  gotcha: { to: 'scan', ms: 2600 },
  // As long as his sunglasses stay on.
  scan: { to: 'reveal', ms: 2900 },
};

/** Runs the trick. It lives above the window's content, which goes away when the window is closed. */
export function useTrick(visible: boolean) {
  const { lang } = useLanguage();
  const { setSpeechText } = useMascot();
  const { playPop, playBoing } = useSound();
  const [step, setStep] = useState<Step | null>(null);
  const relax = MESSAGE_TEXT[lang].relax;

  const go = useCallback(
    (to: Step) => {
      setStep(to);
      if (to === 'gotcha') playBoing();
      else playPop();
    },
    [playBoing, playPop]
  );

  useEffect(() => {
    const next = step && NEXT[step];
    if (!next) return;
    // Someone who closes the window in the middle must not leave believing it.
    if (!visible) {
      setStep('reveal');
      if (step !== 'sent') setSpeechText(relax);
      return;
    }
    const timer = setTimeout(() => go(next.to), next.ms);
    return () => clearTimeout(timer);
  }, [step, visible, go, setSpeechText, relax]);

  return { step, start: (signed: boolean) => setStep(signed ? 'thanks' : 'sent'), stop: () => setStep(null), reveal: () => go('reveal') };
}

/** What Pixel Spider does once a message has gone: thanks a signed sender, plays a trick on an anonymous one. */
export const After: React.FC<{ step: Step; name: string; onReveal: () => void; onAgain: () => void }> = ({ step, name, onReveal, onAgain }) => {
  const { lang } = useLanguage();
  const ui = MESSAGE_TEXT[lang];
  const { settings } = useSettings();
  const { playClick } = useSound();
  const reduceMotion = !!useReducedMotion();
  const line = useRef<HTMLParagraphElement>(null);
  const keyframes = useMemo(() => spriteKeyframes(Object.values(POSE).map((a) => DEFAULT_ANIMS[a]), SIZE), []);

  useEffect(() => line.current?.focus({ preventScroll: true }), []);

  const said = step === 'thanks' ? ui.thanks(name) : ui[step];
  const pose = POSE[step];
  const scanning = step === 'scan' || step === 'reveal';

  return (
    <div data-step={step} className="space-y-4">
      <style>{`${keyframes}@keyframes scan-row{from{visibility:hidden}to{visibility:visible}}`}</style>
      <div className="win9x-box-recessed relative overflow-hidden flex flex-col items-center gap-2 pt-4">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-6 bg-spidey/20 border-t-2 border-spidey/40" />
        <div className="relative min-h-[84px] flex items-end">
          <p
            ref={line}
            tabIndex={-1}
            role="status"
            className={`mx-4 px-3 py-2 win9x-box-raised !border-spidey text-center text-text outline-none ${
              step === 'gotcha' || step === 'scan' ? 'font-pixel text-[14px]' : 'font-body text-[14px]'
            }`}
          >
            {said}
          </p>
        </div>
        <div className="relative">
          <SkinSprite skin={settings.mascotSkin} anim={pose} size={SIZE} paused={reduceMotion} loops={playPlan(DEFAULT_ANIMS[pose], NEXT[step]?.ms ?? 4000).loops} />
        </div>
      </div>

      {scanning && (
        <dl className="win9x-box-recessed p-3 font-mono text-[12px] space-y-1">
          <dt className="font-pixel text-[10px] uppercase tracking-wider text-yellow">{ui.scanTitle}</dt>
          {ui.scanRows.map(([label, value], i) => (
            <dd
              key={label}
              className="flex justify-between gap-4 text-textDim"
              style={reduceMotion ? undefined : { animation: `scan-row ${0.3 + i * 0.55}s steps(1, end) both` }}
            >
              <span>{label}</span>
              <span className={i === 2 && step === 'reveal' ? 'text-green' : 'text-text'}>{i === 2 && step === 'reveal' ? ui.notFound : value}</span>
            </dd>
          ))}
        </dl>
      )}

      <div className="flex justify-center min-h-11">
        {step === 'gotcha' || step === 'scan' ? (
          <button onClick={onReveal} className="win9x-button win9x-button-spidey px-4 min-h-11 font-pixel text-[11px]">
            {ui.panic}
          </button>
        ) : step === 'sent' ? null : (
          <button
            onClick={() => {
              playClick();
              onAgain();
            }}
            className="win9x-button px-4 min-h-11 font-pixel text-[11px]"
          >
            <PixelIcon name="message" /> {ui.another}
          </button>
        )}
      </div>
    </div>
  );
};
