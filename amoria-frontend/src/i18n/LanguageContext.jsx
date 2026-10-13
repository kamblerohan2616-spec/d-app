import React, { createContext, useContext, useState, useEffect } from 'react';
import en from './locales/en';
import hi from './locales/hi';
import mr from './locales/mr';

const translations = { en, hi, mr };

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('letsmeet_lang') || localStorage.getItem('amoria_lang') || 'en';
  });

  const setLanguage = (lang) => {
    if (translations[lang]) {
      setLanguageState(lang);
      localStorage.setItem('letsmeet_lang', lang);
      localStorage.removeItem('amoria_lang');
    }
  };

  const t = (path, defaultValue = '') => {
    const keys = path.split('.');
    let current = translations[language] || translations.en;
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return defaultValue || path;
      }
    }
    return typeof current === 'string' ? current : defaultValue || path;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, availableLanguages: ['en', 'hi', 'mr'] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;