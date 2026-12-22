'use client';

import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { PageLoader } from '@/components/ui/PageLoader';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { emailLinkToken } from './emailLinkToken';

function Gate({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const [waiting, setWaiting] = useState(() => emailLinkToken(searchParams) !== null);

  useEffect(() => {
    if (waiting) trackGrowthEvent('auth_email_link_opened');
  }, [waiting]);

  if (!waiting) return children;
  return (
    <div className="flex min-h-[70dvh] flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-balance font-neo-display text-3xl font-black text-neo-white">{t('auth.callback.continueTitle')}</h1>
      <button
        type="button"
        onClick={() => {
          trackGrowthEvent('auth_email_link_continued');
          setWaiting(false);
        }}
        className="min-h-14 w-full max-w-xs rounded-neo border-3 border-neo-black bg-neo-lime px-6 py-3 font-neo-display text-xl font-black text-neo-black shadow-hard transition-[box-shadow,translate] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-hard-pressed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
      >
        {t('auth.callback.continueCta')}
      </button>
    </div>
  );
}

/** Mail scanners open links before people do, and opening one spent it. The link is now used on a tap. */
export function EmailLinkGate({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="flex flex-1 items-center justify-center"><PageLoader size="lg" /></div>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
