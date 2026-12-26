'use client';

import React, { useState, useEffect } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { m as motion, AnimatePresence } from 'framer-motion';
import { useSound } from '@/context/SoundContext';
import { useLanguage } from '@/context/LanguageContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { moveLedge } from '@/lib/ledge';
import { readStorage, writeStorage } from '@/lib/storage';

/** Something the mascot stands on. The cleanup of an effect runs once the box has really left the page. */
const Ledge: React.FC<{ className: string; children: React.ReactNode }> = ({ className, children }) => {
  useEffect(() => {
    moveLedge();
    return moveLedge;
  }, []);
  return (
    <div data-ledge className={className}>
      {children}
    </div>
  );
};

export const SoundToast: React.FC = () => {
  const { toggleSound, isMuted } = useSound();
  const s = useLanguage().t.soundToast;
  // It would lie on the Fight button. The game has its own sound button, and the question comes back afterwards.
  const covers = useWindowManager().activeWindowId === 'fight';
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    // Only show on genuine first visit — key is absent from localStorage
    if (readStorage('adam_os_muted') === null) {
      // First visit: show the toast shortly after boot completes
      const timeout = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timeout);
    }
  }, []);

  const handleEnable = () => {
    // Enable sound: set muted=false
    if (isMuted) toggleSound();
    setVisible(false);
  };

  const handleDismiss = () => {
    // Keep muted (default), just record the preference so toast never shows again
    writeStorage('adam_os_muted', 'true');
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && !covers && (
        <Ledge className="fixed bottom-[68px] inset-x-3 md:bottom-14 z-[900] flex justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
          className="pointer-events-auto w-full md:w-80 win9x-box-raised bg-panel2 !border-spidey p-4 flex flex-col items-center gap-3 shadow-2xl"
          role="dialog"
          data-sound-toast
          aria-label={s.dialog}
          aria-modal="false"
        >
          {/* Icon + label */}
          <div className="flex items-center gap-2">
            <PixelIcon name="sound-on" size={32} />
            <p className="font-pixel text-xs md:text-[10px] text-text leading-snug">{s.question}</p>
          </div>

          <p className="font-body text-xs text-textDim text-center leading-relaxed">
            {s.body1}
            <br />
            {s.body2}
          </p>

          <div className="flex gap-3 w-full">
            <button
              onClick={handleEnable}
              className="win9x-button win9x-button-spidey flex-1 py-2 font-pixel text-xs md:text-[10px] text-text"
              aria-label={s.yesLabel}
            >
              <PixelIcon name="sound-on" /> {s.yes}
            </button>
            <button
              onClick={handleDismiss}
              className="win9x-button flex-1 py-2 font-pixel text-xs md:text-[10px] text-lavender hover:text-text"
              aria-label={s.noLabel}
            >
              <PixelIcon name="sound-off" /> {s.no}
            </button>
          </div>
        </motion.div>
        </Ledge>
      )}
    </AnimatePresence>
  );
};
