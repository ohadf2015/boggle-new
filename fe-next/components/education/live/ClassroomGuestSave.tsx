'use client';

/**
 * Visible Google save for an anonymous classroom guest.
 *
 * ResultsSocialSlot (and its guest card) sits inside the closed "More from
 * this round" fold, so a student who just played never sees it. This card
 * sits on the results screen itself. The Google button links the identity
 * onto this same user (see exchangeGoogleOneTapCredential) — it does not
 * open a second account and drop the class. When it can't be done from inside
 * the room, the card says why and ClassSaveSheet offers it after they leave.
 */
import { useEffect, useRef, useState } from 'react';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { GOOGLE_AUTH_FAILED_EVENT } from '@/lib/auth/googleOneTap';
import { noteClassSave, readClassSave, type ClassSave } from '@/lib/education/classSave';
import { trackGrowthEvent } from '@/utils/growthTracking';

const SOURCE = 'classroom_results';

export function ClassroomGuestSave() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const anonymous = !loading && !!user && user.is_anonymous === true;
  const shown = useRef(false);
  const [failed, setFailed] = useState(false);
  const [save, setWaiting] = useState<ClassSave | null>(null);
  const waiting = save === 'failed' ? null : save;

  useEffect(() => {
    if (!anonymous || shown.current) return;
    shown.current = true;
    trackGrowthEvent('signup_prompt_shown', { source: SOURCE, surface: SOURCE, trigger: SOURCE });
  }, [anonymous]);

  const guestId = user?.id;
  useEffect(() => {
    if (guestId) setWaiting(readClassSave(guestId));
  }, [guestId]);

  useEffect(() => {
    if (!anonymous) return;
    const onFail = (e: Event) => {
      e.preventDefault();
      if ((e as CustomEvent<{ accountExists?: true }>).detail?.accountExists) {
        setWaiting('exists');
        return;
      }
      setFailed(true);
      void import('@/components/NeoToast').then(({ neoErrorToast }) => {
        neoErrorToast(t('errors.signInFailedRetry'));
      });
    };
    window.addEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
    return () => window.removeEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
  }, [anonymous, t]);

  if (!anonymous) return null;

  const title = t(waiting === 'exists' ? 'eduLiveRoom.studentResults.existsTitle' : 'eduLiveRoom.studentResults.saveTitle');
  const body = waiting === 'exists' ? 'eduLiveRoom.studentResults.existsLive'
    : waiting === 'later' ? 'eduLiveRoom.studentResults.laterLive'
    : failed ? 'errors.signInFailedRetry'
    : 'eduLiveRoom.studentResults.saveBody';

  return (
    <section
      data-testid="classroom-guest-save"
      aria-label={title}
      className="flex w-full max-w-xl flex-col gap-2 rounded-neo-lg border-[3px] border-edu-line bg-edu-surface p-3 shadow-hard"
    >
      <h2 className="font-neo-display text-lg font-black leading-tight text-edu-ink">
        {title}
      </h2>
      <p role="status" className="font-neo-body text-sm font-bold leading-snug text-edu-ink/80">
        {t(body)}
      </p>
      {!waiting && (
        <GoogleSignInButton
          analyticsSource={SOURCE}
          className="w-full"
          onRedirect={() => { noteClassSave('later', user.id); setWaiting('later'); }}
        />
      )}
    </section>
  );
}
