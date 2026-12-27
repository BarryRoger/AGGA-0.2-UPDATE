import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language, LocalizedText } from '../types/agga';
import { ar } from '../i18n/ar';
import { en } from '../i18n/en';

interface LanguageContextValue {
  lang: Language;
  isRtl: boolean;
  t: typeof ar | typeof en;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  localize: (text: LocalizedText) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'agga_lang';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'ar';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const localize = (text: LocalizedText) => text[lang];
  const t = lang === 'ar' ? ar : en;

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isRtl: lang === 'ar',
        t,
        setLang,
        toggleLang,
        localize,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
