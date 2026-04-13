import { createContext, useContext, useState, useEffect } from 'react';
import { getLocales } from 'expo-localization';
import { createT, type Locale } from '@2960/i18n';

type I18nContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: ReturnType<typeof createT>;
};

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const deviceLocale = getLocales()[0]?.languageCode || 'fr';
  const [locale, setLocale] = useState<Locale>(
    deviceLocale === 'en' ? 'en' : 'fr'
  );

  const t = createT(locale);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}
