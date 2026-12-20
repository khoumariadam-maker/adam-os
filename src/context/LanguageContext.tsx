'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '@/lib/i18n/en.json';
import ar from '@/lib/i18n/ar.json';
import { readStorage, writeStorage } from '@/lib/storage';

type Language = 'en' | 'ar';
type Dictionary = typeof en;

interface LanguageContextType {
  lang: Language;
  dir: 'ltr' | 'rtl';
  t: Dictionary;
  toggleLanguage: () => void;
}

const dictionaries: Record<Language, Dictionary> = {
  en,
  ar: ar as unknown as Dictionary,
};

function initialLanguage(): Language {
  const saved = readStorage('adam_os_lang');
  if (saved === 'en' || saved === 'ar') return saved;
  return typeof navigator !== 'undefined' && navigator.language.startsWith('ar') ? 'ar' : 'en';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Lazy init: the providers mount only on the client (page.tsx waits for its mount effect), so reading
  // storage here is safe and the first frame is already in the right language (no English/LTR flash).
  const [lang, setLang] = useState<Language>(initialLanguage);

  const toggleLanguage = () => {
    const nextLang = lang === 'en' ? 'ar' : 'en';
    setLang(nextLang);
    writeStorage('adam_os_lang', nextLang);
  };

  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = dictionaries[lang];

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
  }, [dir, lang]);

  return (
    <LanguageContext.Provider value={{ lang, dir, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
