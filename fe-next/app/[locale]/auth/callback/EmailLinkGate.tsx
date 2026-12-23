'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { PageLoader } from '@/components/ui/PageLoader';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { defaultLocale } from '@/lib/i18n';
import { EMAIL_LINK_MARK, forgetEmailLink, readEmailLink } from '@/lib/auth/emailLink';
import { authFailureHref, eduAuthOriginFromCookies, withRememberedEduOrigin } from '@/lib/navigation/authReturnPath';
import AuthCallbackPageClient from './PageClient';
import { reportCallbackNoSession } from './reportCallbackNoSession';

const Loading = () => <div className="flex flex-1 items-center justify-center"><PageLoader size="lg" /></div>;

function Gate() {
  const { t } = useLanguage();
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const [link] = useState(() => readEmailLink(searchParams));
  const [waiting, setWaiting] = useState(link !== null);
  // Reloaded before the tap: the token went with the old page, though the link in the email still works.
  const lost = !link && searchParams.has(EMAIL_LINK_MARK);

  useEffect(() => {
    if (!lost) return;
    reportCallbackNoSession('link_reloaded');
    const next = withRememberedEduOrigin(searchParams.get('next'), eduAuthOriginFromCookies(document.cookie));
    router.replace(authFailureHref((params?.locale as string) || defaultLocale, next, 'link_reloaded'));
  }, [lost, params, router, searchParams]);

  useEffect(() => forgetEmailLink, []);

  useEffect(() => {
    if (waiting) trackGrowthEvent('auth_email_link_opened');
  }, [waiting]);

  if (lost) return <Loading />;
  if (!waiting) return <AuthCallbackPageClient emailLink={link ?? undefined} />;
  return (
    <div className="flex min-h-[70dvh] flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-balance font-neo-display text-3xl font-black text-neo-white">{t('auth.callback.continueTitle')}</h1>
      <button
        type="button"
        onClick={() => {
          trackGrowthEvent('auth_email_link_continued');
          forgetEmailLink();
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
export function EmailLinkGate() {
  return (
    <Suspense fallback={<Loading />}>
      <Gate />
    </Suspense>
  );
}
