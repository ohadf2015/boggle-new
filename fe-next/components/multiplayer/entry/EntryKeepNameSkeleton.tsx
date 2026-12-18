'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

export const KEEP_NAME_ROW = 'mx-auto mt-2 w-full max-w-[400px] px-1 desktop-tall:mt-0';
export const googleConfigured = () => !!process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export function KeepNameText() {
  const { t } = useLanguage();
  return (
    <p className="mb-1.5 text-sm tv:text-xl leading-5 desktop-tall:text-center">
      <span className="font-black text-neo-white">{t('mpUi.entry.keepName')}</span>{' '}
      <span className="font-bold text-neo-cream/80">{t('mpUi.entry.keepNameSub')}</span>
    </p>
  );
}

/** Holds the row's height until auth settles, so the play buttons below never move for a guest. */
export function EntryKeepNameSkeleton() {
  if (!googleConfigured()) return null;
  return (
    <div data-testid="entry-keep-name-skeleton" aria-hidden="true" className={cn(KEEP_NAME_ROW, 'invisible [.mp-signed-in_&]:hidden')}>
      <KeepNameText />
      <div className="h-[50px]" />
    </div>
  );
}
