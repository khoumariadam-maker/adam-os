'use client';

import React, { useEffect, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { m as motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { SPEECH_TYPE_MS } from '@/context/MascotContext';

/** Which edge of the bubble the tail sits on, pointing at the spider. */
export type BubbleTail = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'left' | 'right';

interface SpeechBubbleProps {
  text: string;
  /** When this line started (ms epoch). Typing is derived from it, so a remount continues instead of restarting. */
  startedAt: number;
  onDismiss?: () => void;
  tail?: BubbleTail;
  /** Distance in px from the bubble's corner to the tail, so it lines up with the spider's head. */
  tailOffset?: number;
}

// The tail is a rotated square with two bordered sides; physical sides on purpose,
// since it points at the spider on screen whatever the text direction.
const TAIL_CLASS: Record<BubbleTail, string> = {
  'bottom-left': '-bottom-[7px] border-r-2 border-b-2',
  'bottom-right': '-bottom-[7px] border-r-2 border-b-2',
  'top-left': '-top-[7px] border-l-2 border-t-2',
  'top-right': '-top-[7px] border-l-2 border-t-2',
  left: '-left-[7px] top-4 border-l-2 border-b-2',
  right: '-right-[7px] top-4 border-r-2 border-t-2',
};
const ORIGIN: Record<BubbleTail, string> = {
  'bottom-left': 'bottom left',
  'bottom-right': 'bottom right',
  'top-left': 'top left',
  'top-right': 'top right',
  left: 'left top',
  right: 'right top',
};

const typedChars = (text: string, startedAt: number) => Math.min(text.length, Math.max(0, Math.floor((Date.now() - startedAt) / SPEECH_TYPE_MS)));

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({ text, startedAt, onDismiss, tail = 'bottom-right', tailOffset = 32 }) => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [visibleChars, setVisibleChars] = useState<number>(() => (shouldReduceMotion ? text.length : typedChars(text, startedAt)));

  // Typewriter: the count comes from the clock, so no characters are dropped or doubled,
  // and the bubble picks up where it was if it hides while the spider climbs or swings.
  useEffect(() => {
    if (shouldReduceMotion) {
      setVisibleChars(text.length);
      return;
    }
    setVisibleChars(typedChars(text, startedAt));
    const interval = setInterval(() => {
      const n = typedChars(text, startedAt);
      setVisibleChars(n);
      if (n >= text.length) clearInterval(interval);
    }, SPEECH_TYPE_MS);
    return () => clearInterval(interval);
  }, [text, startedAt, shouldReduceMotion]);

  const done = visibleChars >= text.length;
  const vertical = tail.startsWith('top') || tail.startsWith('bottom');
  const tailStyle: React.CSSProperties = vertical
    ? tail.endsWith('left')
      ? { left: Math.max(10, tailOffset - 6) }
      : { right: Math.max(10, tailOffset - 6) }
    : {};

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.15 }}
      role="status"
      aria-live="polite"
      style={{ transformOrigin: ORIGIN[tail] }}
      className="win9x-box-raised bg-panel2 !border-spidey p-3 max-w-[16rem] md:max-w-xs relative text-text text-xs font-body"
    >
      <div aria-hidden="true" className={`absolute w-3 h-3 bg-panel2 border-spidey rotate-45 ${TAIL_CLASS[tail]}`} style={tailStyle} />

      <div className="flex justify-between items-start gap-2">
        {/* Full text for screen readers, typed text for the eyes */}
        <p className="sr-only">{text}</p>
        <p aria-hidden="true" className="leading-relaxed text-textDim text-xs md:text-[13px] min-h-[1.5em]">
          {text.slice(0, visibleChars)}
          {!done && <span className="inline-block w-1.5 h-3 bg-lavender cursor-blink ms-0.5 align-middle" />}
        </p>
        {onDismiss && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            aria-label={t.a11y.dismiss}
            className="text-lavender hover:text-text font-pixel text-[10px] -mt-1 -me-1 w-6 h-6 shrink-0"
          >
            <PixelIcon name="close" />
          </button>
        )}
      </div>
    </motion.div>
  );
};
