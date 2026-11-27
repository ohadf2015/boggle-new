import type { useLanguage } from '@/contexts/LanguageContext';

type T = ReturnType<typeof useLanguage>['t'];

export const growingLabel = (t: T, count: number) =>
  count === 1 ? t('wordTree.growingOne', '{count} word growing', { count }) : t('wordTree.growing', '{count} words growing', { count });

export const thirstyLabel = (t: T, count: number) =>
  count === 1 ? t('wordTree.needsWaterOne', '{count} needs water', { count }) : t('wordTree.needsWaterCount', '{count} need water', { count });

/** "Grow N more words to reach X" in the language's own plural form (Russian has one / few / many). */
export function wordsToNextLabel(t: T, language: string, count: number, stage: string): string {
  const form = new Intl.PluralRules(language).select(count);
  const key = form === 'one' ? 'wordTree.wordsToNextOne' : form === 'few' ? 'wordTree.wordsToNextFew' : 'wordTree.wordsToNext';
  const fallback = form === 'one' ? 'Grow 1 more word to reach {stage}' : 'Grow {count} more words to reach {stage}';
  return t(key, fallback, { count, stage });
}
