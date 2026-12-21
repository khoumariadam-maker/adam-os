'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { AnimName, SpiderFrame } from '@/components/mascot/anims';
import { useSound } from './SoundContext';
import { readStorage, writeStorage } from '@/lib/storage';
import { isPhoneViewport } from '@/lib/hooks/useIsMobile';
import { useLanguage } from './LanguageContext';
import { OS_LINES, SPIDER_GREETING, SPIDER_TIPS } from '@/components/mascot/lines';

export const WALLPAPERS = ['night-city', 'cyber-forest', 'pixel-mountains', 'y2k-pattern'] as const;
export type WallpaperName = (typeof WALLPAPERS)[number];

const WALLPAPER_NAMES: Record<WallpaperName, { en: string; ar: string }> = {
  'night-city': { en: 'Night city', ar: 'مدينة الليل' },
  'cyber-forest': { en: 'Cyber forest', ar: 'غابة رقمية' },
  'pixel-mountains': { en: 'Pixel mountains', ar: 'جبال البكسل' },
  'y2k-pattern': { en: 'Y2K pattern', ar: 'نقوش Y2K' },
};
export const wallpaperName = (w: WallpaperName, lang: 'en' | 'ar') => WALLPAPER_NAMES[w][lang];

// Things other apps can ask the spider to *do* (not just look like).
export type MascotCommand =
  | 'pet' | 'dance' | 'nap' | 'hop' | 'wave' | 'home' | 'swing' | 'hide' | 'show'
  | 'sit' | 'web' | 'thumbs' | 'laugh' | 'trick'
  | 'flip' | 'skate' | 'hang' | 'follow'
  // Play one animation from the wardrobe (`anim`).
  | 'emote'
  // Walk to the point under x (px from the left), e.g. next to what the tour is showing.
  | 'goto';

interface MascotContextType {
  frame: SpiderFrame;
  speechText: string | undefined;
  // When the current line started (ms epoch): the bubble types from here, so it never restarts when the spider moves.
  speechAt: number;
  isSwinging: boolean;
  activeWallpaper: WallpaperName;
  setFrame: (frame: SpiderFrame) => void;
  setSpeechText: (text: string | undefined) => void;
  // Shows a frame + line, then returns to idle after `ms`.
  react: (frame: SpiderFrame, text?: string, ms?: number) => void;
  triggerRandomInteraction: () => void;
  notifyWindowEvent: (type: 'open' | 'close' | 'minimize', windowTitle?: string) => void;
  changeWallpaper: (name: WallpaperName) => void;
  // Latest command for the spider; `id` changes on every send so repeats still fire.
  command: { type: MascotCommand; id: number; at?: number; anim?: AnimName } | null;
  sendCommand: (type: MascotCommand, at?: number, anim?: AnimName) => void;
}

const WALLPAPER_KEY = 'adam_os_wallpaper';


// The bubble types one character every SPEECH_TYPE_MS, then stays up long enough to read.
export const SPEECH_TYPE_MS = 22;
const speechDuration = (text: string) => text.length * SPEECH_TYPE_MS + Math.min(12_000, 4_500 + text.length * 45);

const MascotContext = createContext<MascotContextType | undefined>(undefined);

export const MascotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playSwing, playClick, playDownloadFanfare } = useSound();
  const { lang } = useLanguage();
  const langRef = useRef(lang);
  langRef.current = lang;
  const [frame, setFrame] = useState<SpiderFrame>('idle');
  // Phones skip the greeting: the screen is small and the home card already says hello.
  const [speech, setSpeech] = useState<{ text: string; at: number } | undefined>(() =>
    isPhoneViewport() ? undefined : { text: SPIDER_GREETING[lang], at: Date.now() }
  );
  const setSpeechText = useCallback((text: string | undefined) => setSpeech(text ? { text, at: Date.now() } : undefined), []);
  // One lifetime per line, kept here rather than in the bubble: typing time plus a reading pause.
  useEffect(() => {
    if (!speech) return;
    const left = speechDuration(speech.text) - (Date.now() - speech.at);
    const t = setTimeout(() => setSpeech((cur) => (cur === speech ? undefined : cur)), Math.max(0, left));
    return () => clearTimeout(t);
  }, [speech]);
  const [isSwinging, setIsSwinging] = useState<boolean>(false);
  const [activeWallpaper, setActiveWallpaper] = useState<WallpaperName>('night-city');
  const [command, setCommand] = useState<MascotContextType['command']>(null);
  const tipIndex = useRef(0);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = readStorage(WALLPAPER_KEY) as WallpaperName | null;
    if (saved && WALLPAPERS.includes(saved)) setActiveWallpaper(saved);
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const react = useCallback((nextFrame: SpiderFrame, text?: string, ms = 1800) => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setFrame(nextFrame);
    if (text !== undefined) setSpeechText(text);
    resetTimer.current = setTimeout(() => {
      setFrame('idle');
      setIsSwinging(false);
    }, ms);
  }, []);

  const changeWallpaper = useCallback(
    (name: WallpaperName) => {
      setActiveWallpaper(name);
      writeStorage(WALLPAPER_KEY, name);
      playClick();
      react('celebrating', OS_LINES[langRef.current].wallpaper(wallpaperName(name, langRef.current)), 1500);
    },
    [playClick, react]
  );

  const triggerRandomInteraction = useCallback(() => {
    const tip = SPIDER_TIPS[tipIndex.current % SPIDER_TIPS.length];
    tipIndex.current += 1;
    if (tip.sound === 'swing') {
      playSwing();
      setIsSwinging(true);
    } else if (tip.sound === 'fanfare') {
      playDownloadFanfare();
    } else {
      playClick();
    }
    react(tip.frame, tip.text[langRef.current], tip.frame === 'sleeping' ? 2500 : 1800);
  }, [playSwing, playDownloadFanfare, playClick, react]);

  const sendCommand = useCallback((type: MascotCommand, at?: number, anim?: AnimName) => setCommand({ type, id: Date.now() + Math.random(), at, anim }), []);

  const notifyWindowEvent = useCallback(
    (type: 'open' | 'close' | 'minimize', windowTitle?: string) => {
      if (type === 'open') react('loading', windowTitle ? OS_LINES[langRef.current].opening(windowTitle) : undefined, 900);
      else if (type === 'close') react('waving', undefined, 900);
    },
    [react]
  );

  return (
    <MascotContext.Provider
      value={{
        frame,
        speechText: speech?.text,
        speechAt: speech?.at ?? 0,
        isSwinging,
        activeWallpaper,
        setFrame,
        setSpeechText,
        react,
        triggerRandomInteraction,
        notifyWindowEvent,
        changeWallpaper,
        command,
        sendCommand,
      }}
    >
      {children}
    </MascotContext.Provider>
  );
};

export const useMascot = () => {
  const context = useContext(MascotContext);
  if (!context) {
    throw new Error('useMascot must be used within MascotProvider');
  }
  return context;
};
