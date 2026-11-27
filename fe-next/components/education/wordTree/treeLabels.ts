import type { useLanguage } from '@/contexts/LanguageContext';

type T = ReturnType<typeof useLanguage>['t'];

export const growingLabel = (t: T, count: number) =>
  count === 1 ? t('wordTree.growingOne', '{count} word growing', { count }) : t('wordTree.growing', '{count} words growing', { count });

export const thirstyLabel = (t: T, count: number) =>
  count === 1 ? t('wordTree.needsWaterOne', '{count} needs water', { count }) : t('wordTree.needsWaterCount', '{count} need water', { count });
