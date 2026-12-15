/**
 * Utility for generating random default player names
 * Names are localized based on UI language
 */

import { getCachedTranslation } from '@/translations/loadTranslation';

type SupportedLanguage = 'en' | 'he' | 'sv' | 'ja' | 'es';

/**
 * Get a random default player name from the translations
 * @param language - The UI language (en, he, sv, ja)
 */
export function getRandomDefaultName(language: string = 'en'): string {
  const lang = (language as SupportedLanguage) || 'en';
  const langTranslations = getCachedTranslation(lang) || getCachedTranslation('en');
  const defaultNames = (langTranslations as Record<string, any>)?.joinView?.defaultPlayerNames;

  let name: string;

  if (!defaultNames || !Array.isArray(defaultNames) || defaultNames.length === 0) {
    // Fallback to English if no names available for the language
    const fallbackNames = (getCachedTranslation('en') as Record<string, any>)?.joinView?.defaultPlayerNames;
    if (!fallbackNames || !Array.isArray(fallbackNames) || fallbackNames.length === 0) {
      name = 'Player';
    } else {
      name = fallbackNames[Math.floor(Math.random() * fallbackNames.length)];
    }
  } else {
    name = defaultNames[Math.floor(Math.random() * defaultNames.length)];
  }

  return name;
}

