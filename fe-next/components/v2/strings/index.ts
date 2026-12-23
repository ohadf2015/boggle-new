import { createContext, useContext } from 'react';
import { en, type V2Strings } from './en';

export type { V2Strings };
export type V2Locale = 'en' | 'he' | 'sv' | 'ja' | 'es' | 'ru';

const LOAD: Record<V2Locale, () => Promise<V2Strings>> = {
  en: async () => en,
  he: () => import('./he').then((m) => m.he),
  sv: () => import('./sv').then((m) => m.sv),
  ja: () => import('./ja').then((m) => m.ja),
  es: () => import('./es').then((m) => m.es),
  ru: () => import('./ru').then((m) => m.ru),
};
export const loadStrings = (locale: string): Promise<V2Strings> => (LOAD[locale as V2Locale] ?? LOAD.en)().catch(() => en);

export const StringsContext = createContext<V2Strings>(en);
export const useStrings = () => useContext(StringsContext);

/** Fill the {gaps} in a line. */
/** "{n} point|{n} points": the first form is for exactly one. */
export const fill = (line: string, gaps: Record<string, string | number>): string => {
  const [one, many = one] = line.split('|');
  return (gaps.n === 1 ? one : many).replace(/\{(\w+)\}/g, (all, k: string) => (k in gaps ? String(gaps[k]) : all));
};
