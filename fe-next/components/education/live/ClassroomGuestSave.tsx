'use client';

/**
 * Visible Google save for an anonymous classroom guest.
 *
 * ResultsSocialSlot (and its guest card) sits inside the closed "More from
 * this round" fold, so a student who just played never sees it. This card
 * sits on the results screen itself. The Google button links the identity
 * onto this same user (see exchangeGoogleOneTapCredential) — it does not
 * open a second account and drop the class.
 */
import { useEffect, useRef, useState } from 'react';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { GOOGLE_AUTH_FAILED_EVENT } from '@/lib/auth/googleOneTap';
import { trackGrowthEvent } from '@/utils/growthTracking';

const SOURCE = 'classroom_results';

export function ClassroomGuestSave() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const anonymous = !loading && !!user && user.is_anonymous === true;
  const shown = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!anonymous || shown.current) return;
    shown.current = true;
    trackGrowthEvent('signup_prompt_shown', { source: SOURCE, surface: SOURCE, trigger: SOURCE });
  }, [anonymous]);

  useEffect(() => {
    if (!anonymous) return;
    const onFail = () => {
      setFailed(true);
      void import('@/components/NeoToast').then(({ neoErrorToast }) => {
        neoErrorToast(t('errors.signInFailedRetry'));
      });
    };
    window.addEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
    return () => window.removeEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
  }, [anonymous, t]);

  if (!anonymous) return null;

  return (
    <section
      data-testid="classroom-guest-save"
      aria-label={t('eduLiveRoom.studentResults.saveTitle')}
      className="flex w-full max-w-xl flex-col gap-2 rounded-neo-lg border-[3px] border-edu-line bg-edu-surface p-3 shadow-hard"
    >
      <h2 className="font-neo-display text-lg font-black leading-tight text-edu-ink">
        {t('eduLiveRoom.studentResults.saveTitle')}
      </h2>
      <p className="font-neo-body text-sm font-bold leading-snug text-edu-ink/80">
        {failed ? t('errors.signInFailedRetry') : t('eduLiveRoom.studentResults.saveBody')}
      </p>
      <GoogleSignInButton analyticsSource={SOURCE} className="w-full" />
    </section>
  );
}
