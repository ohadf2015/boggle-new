'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export const SLOW_JOIN_MS = 15_000;

/** Mounted while a join is waiting. One the server keeps turning away retries for minutes: say so, and offer a way out. */
export function SlowJoinNotice({ onStop }: { onStop: () => void }) {
  const { t } = useLanguage();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_JOIN_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!slow) return null;

  return (
    <div
      data-testid="slow-join-notice"
      className="fixed inset-x-3 bottom-[calc(var(--cookie-consent-height,0px)+0.75rem)] z-[110] mx-auto flex max-w-md flex-col gap-3 rounded-neo border-2 border-neo-cream/40 bg-neo-navy-light p-4 shadow-hard"
    >
      <p role="status" className="font-neo-body text-base font-bold leading-snug text-neo-white">
        {t('mpUi.entry.stillJoining')}
      </p>
      <button
        type="button"
        onClick={onStop}
        className="min-h-11 w-full rounded-neo border-2 border-neo-black bg-neo-cream px-4 py-2 font-neo-display text-base font-bold text-neo-black shadow-hard-sm transition-transform active:translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-lime"
      >
        {t('mpUi.entry.stopJoining')}
      </button>
    </div>
  );
}
