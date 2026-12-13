import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../data/translations';

export type Language = 'en' | 'ar';
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: (text: string) => string };

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'brew-bite-language';
let activeLanguage: Language = 'en';

export const translate = (text: string): string => {
  if (activeLanguage !== 'ar') return text;
  const leading = text.match(/^\s*/)?.[0] ?? '';
  const trailing = text.match(/\s*$/)?.[0] ?? '';
  const trimmed = text.trim();
  return `${leading}${translations[trimmed] ?? trimmed}${trailing}`;
};

export const LanguageProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  activeLanguage = language;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Language remains available for this session when storage is unavailable.
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage: (nextLanguage: Language) => { activeLanguage = nextLanguage; setLanguageState(nextLanguage); },
    t: (text: string) => language === 'ar' ? translations[text] ?? text : text,
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider.');
  return context;
};
