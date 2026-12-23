'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { isPhoneViewport } from '@/lib/hooks/useIsMobile';
import { readJSON, readStorage, writeStorage } from '@/lib/storage';

export type ThemeName = 'dark' | 'classic';

export interface Settings {
  theme: ThemeName;
  crtBloom: boolean;
  scanlines: number; // 0-100
  screensaver: boolean;
  liveWallpaper: boolean;
  customCursor: boolean;
  mascot: boolean;
  /** Skin id from components/mascot/skins.ts. */
  mascotSkin: string;
}

const DEFAULTS: Settings = { theme: 'dark', crtBloom: false, scanlines: 30, screensaver: true, liveWallpaper: true, customCursor: true, mascot: true, mascotSkin: 'classic' };
const KEY = 'adam_os_settings';
const MASCOT_BACK_KEY = 'adam_os_mascot_back';

const initial = (): Settings => {
  const saved = { ...DEFAULTS, ...readJSON<Partial<Settings>>(KEY, {}) };
  // The mascot's menu used to have "Hide" right under the thumb on phones, and one stray tap was remembered
  // for good. So a phone brings him back once; hiding him in Settings after that is respected.
  if (isPhoneViewport() && readStorage(MASCOT_BACK_KEY) === null) {
    writeStorage(MASCOT_BACK_KEY, '1');
    if (!saved.mascot) {
      saved.mascot = true;
      writeStorage(KEY, JSON.stringify(saved));
    }
  }
  return saved;
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (changes: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Lazy init (client-only provider): saved settings apply on the first frame, so a classic-theme
  // visitor no longer sees one dark frame before the desktop turns teal.
  const [settings, setSettings] = useState<Settings>(initial);

  useEffect(() => {
    document.documentElement.style.setProperty('--scanline-opacity', String(settings.scanlines / 100));
  }, [settings.scanlines]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'classic' ? '#008080' : '#0B0B10');
  }, [settings.theme]);

  const updateSettings = (changes: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...changes };
      writeStorage(KEY, JSON.stringify(next));
      return next;
    });
  };

  return <SettingsContext.Provider value={{ settings, updateSettings }}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};
