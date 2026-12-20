'use client';

import React, { useState, useEffect } from 'react';
import { LazyMotion } from 'framer-motion';

// Animation features load in their own chunk; components use the light `m` element (imported as `motion`).
const loadMotionFeatures = () => import('@/lib/motion-features').then((mod) => mod.default);
import { LanguageProvider } from '@/context/LanguageContext';
import { SoundProvider } from '@/context/SoundContext';
import { WindowManagerProvider } from '@/context/WindowManagerContext';
import { MascotProvider } from '@/context/MascotContext';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { BootSequence } from '@/components/BootSequence';
import { Desktop } from '@/components/Desktop';
import { CustomCursor } from '@/components/CustomCursor';
import { SoundToast } from '@/components/SoundToast';
import { Screensaver } from '@/components/Screensaver';
import { readStorage, writeStorage } from '@/lib/storage';
import { StaticShell } from '@/components/StaticShell';
import dynamic from 'next/dynamic';

// The first-visit tour is its own chunk: most visits never show it.
const Tour = dynamic(() => import('@/components/Tour').then((m) => m.Tour), { ssr: false });

const BOOTED_KEY = 'adam_os_booted';

const Shell: React.FC<{ initialBoot: boolean }> = ({ initialBoot }) => {
  const [isBooting, setIsBooting] = useState<boolean>(initialBoot);
  const { settings } = useSettings();

  const finishBoot = () => {
    writeStorage(BOOTED_KEY, '1');
    setIsBooting(false);
  };

  return (
    <main className="os-shell fixed inset-0 h-[100dvh] overflow-hidden bg-base">
      {settings.customCursor && <CustomCursor />}
      <Desktop onReboot={() => setIsBooting(true)} />
      {isBooting && <BootSequence onComplete={finishBoot} />}
      {!isBooting && <SoundToast />}
      {!isBooting && <Tour />}
      <Screensaver enabled={settings.screensaver && !isBooting} />
    </main>
  );
};

export default function Home() {
  const [initialBoot, setInitialBoot] = useState<boolean | null>(null);

  // Returning visitors skip straight to the desktop; `?boot` replays the sequence.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // A shared deep link (?open=…) goes straight to its window, like ?skipboot.
    setInitialBoot(params.has('boot') || (!params.has('skipboot') && !params.has('open') && readStorage(BOOTED_KEY) === null));
  }, []);

  if (initialBoot === null) return <StaticShell />;

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <LanguageProvider>
        <SoundProvider>
          <SettingsProvider>
            <WindowManagerProvider>
              <MascotProvider>
                <Shell initialBoot={initialBoot} />
              </MascotProvider>
            </WindowManagerProvider>
          </SettingsProvider>
        </SoundProvider>
      </LanguageProvider>
    </LazyMotion>
  );
}
