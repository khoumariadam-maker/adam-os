'use client';

// Challenge mode for Breadboard.exe: the list, and the card with the current goal.

import React, { useState } from 'react';
import { CHALLENGES } from '@/lib/circuit/challenges';
import type { BBStrings, Lang } from '@/lib/circuit/strings';

export const ChallengeList: React.FC<{
  lang: Lang;
  ui: BBStrings;
  solved: string[];
  current: number | null;
  onPick: (i: number) => void;
}> = ({ lang, ui, solved, current, onPick }) => (
  <div
    role="group"
    aria-label={ui.ch.title}
    data-overlay-open="true"
    className="over-canvas absolute top-1 start-1 z-20 win9x-box-raised p-1 w-[min(340px,calc(100%-8px))] max-h-[88%] overflow-y-auto"
  >
    <p className="px-2 py-1.5 font-body text-[12px] text-textDim leading-snug">{ui.ch.intro}</p>
    {CHALLENGES.map((c, i) => {
      const done = solved.includes(c.id);
      return (
        <button
          key={c.id}
          data-challenge={c.id}
          onClick={() => onPick(i)}
          aria-current={current === i || undefined}
          className={`flex gap-2 w-full text-start px-2 py-2 hover:bg-spidey hover:text-onAccent group ${current === i ? 'outline outline-2 -outline-offset-2 outline-spidey' : ''}`}
        >
          <span aria-hidden className={`font-mono text-[12px] w-5 shrink-0 text-center ${done ? 'text-green group-hover:text-onAccent' : 'text-lavender group-hover:text-onAccent'}`}>
            {done ? '✓' : i + 1}
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] text-text group-hover:text-onAccent">
              {c.title[lang]}
              {done && <span className="sr-only"> ({ui.ch.done})</span>}
            </span>
            <span className="block font-body text-[12px] text-textDim group-hover:text-onAccent leading-snug">{c.goal[lang]}</span>
          </span>
        </button>
      );
    })}
  </div>
);

export const ChallengeCard: React.FC<{
  index: number;
  lang: Lang;
  ui: BBStrings;
  solved: string[];
  mobile: boolean;
  onNext: (i: number) => void;
  onClose: () => void;
}> = ({ index, lang, ui, solved, mobile, onNext, onClose }) => {
  const [hint, setHint] = useState(false);
  const c = CHALLENGES[index];
  const done = solved.includes(c.id);
  // The next unsolved one, going round.
  const next = CHALLENGES.map((_, k) => (index + 1 + k) % CHALLENGES.length).find((k) => !solved.includes(CHALLENGES[k].id));
  const btn = `win9x-button px-3 text-[10px] ${mobile ? 'min-h-11' : 'min-h-8'}`;
  return (
    <div data-challenge-card={c.id} className={`over-canvas absolute z-10 win9x-box-raised p-2 ${mobile ? 'start-1 end-1 bottom-1' : 'start-2 bottom-2 w-80'}`}>
      <div className="flex justify-between items-start gap-2">
        <div className="text-[10px] text-text">
          <span className="font-mono text-lavender">{index + 1}. </span>
          {c.title[lang]}
        </div>
        <button onClick={onClose} aria-label={ui.ch.quit} className={`win9x-button shrink-0 text-[10px] leading-none ${mobile ? 'w-11 h-11 -m-1' : 'w-6 h-6'}`}>
          ×
        </button>
      </div>
      <p className="font-body text-[12px] text-textDim leading-snug mt-1">{c.goal[lang]}</p>
      {hint && !done && <p className="font-body text-[12px] text-text leading-snug mt-1.5">{c.hint[lang]}</p>}
      <p role="status" className={done ? 'font-body text-[12px] text-green leading-snug mt-1.5' : 'sr-only'}>
        {done && (next === undefined ? ui.ch.allDone : ui.ch.solved)}
      </p>
      <div className="flex gap-1.5 mt-2">
        {!done && (
          <button onClick={() => setHint((h) => !h)} aria-expanded={hint} className={btn}>
            {ui.ch.hint}
          </button>
        )}
        {done && next !== undefined && (
          <button onClick={() => onNext(next)} className={`${btn} win9x-button-spidey`}>
            {ui.ch.next}
          </button>
        )}
      </div>
    </div>
  );
};
