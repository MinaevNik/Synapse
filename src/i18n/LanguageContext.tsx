import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations, type Language } from './translations';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: <T>(obj: { ru: T; en: T }) => T;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('synapse_lang');
      if (saved === 'ru' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'ru';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem('synapse_lang', next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === 'ru' ? 'en' : 'ru');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = <T,>(obj: { ru: T; en: T }): T => obj[lang];

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

export { translations };
