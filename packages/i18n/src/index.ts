import { fr } from './locales/fr';
import { en } from './locales/en';

export type Locale = 'fr' | 'en';
export type TranslationKey = typeof fr;

const translations: Record<Locale, TranslationKey> = {
  fr,
  en,
};

/**
 * Create a typed translation function for a given locale
 */
export function createT(locale: Locale) {
  const dict = translations[locale];

  return function t(key: string): string {
    const keys = key.split('.');
    let value: any = dict;

    for (const k of keys) {
      value = value?.[k];
      if (value === undefined) {
        console.warn(`Translation key not found: ${key}`);
        return key;
      }
    }

    return typeof value === 'string' ? value : key;
  };
}

/**
 * Get all translations for a locale
 */
export function getTranslations(locale: Locale): TranslationKey {
  return translations[locale];
}

/**
 * Export locale dictionaries
 */
export { fr, en };
