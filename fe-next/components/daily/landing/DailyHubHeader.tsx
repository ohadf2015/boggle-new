'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { PersistentStreakDisplay } from '../streak/PersistentStreakDisplay';

/**
 * The hub's heading, for screen readers and search only: the island map says what the page is,
 * so a visible title just pushed the play button off the first screen. `contents` keeps the wrapper
 * out of the layout, so nothing here takes a row unless the streak-saved toast shows.
 */
export function DailyHubHeader() {
  const { t } = useLanguage();

  return (
    <div className="contents" data-testid="daily-hub-header">
      <h1 className="sr-only">
        {t('daily.todaysPuzzles')}
      </h1>
      <PersistentStreakDisplay />
    </div>
  );
}
