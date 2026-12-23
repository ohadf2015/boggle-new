'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { GOOGLE_AUTH_FAILED_EVENT } from '@/lib/auth/googleOneTap';
import { loadAuthClient } from '@/lib/auth/loadAuthClient';
import { clearClassSave, readClassSave, type ClassSave } from '@/lib/education/classSave';
import { resolveStudentDisplayName } from '@/lib/education/studentDisplayName';
import { stripLocalePrefix } from '@/lib/perf/heavyGamePath';
import { trackGrowthEvent, trackSignupFailed } from '@/utils/growthTracking';

const SOURCE = 'classroom_after';

/** A class guest's Google sign-in: offered once they are out of the room, and explained when it did not work. */
export default function ClassSaveSheet({ guestId }: { guestId: string }) {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const onStudentPage = stripLocalePrefix(usePathname() ?? '') === '/student';
  const [save, setSave] = useState<ClassSave | null>(null);
  const shown = useRef(false);

  useEffect(() => {
    if (!onStudentPage) return;
    const waiting = readClassSave(guestId);
    setSave(waiting);
    if (!waiting || shown.current) return;
    shown.current = true;
    trackGrowthEvent('signup_prompt_shown', { source: SOURCE, surface: SOURCE, trigger: waiting });
  }, [guestId, onStudentPage]);

  useEffect(() => {
    // A results card on this page may answer first (ClassroomGuestSave): listeners run in mount order, so look after them.
    const onFail = (e: Event) => queueMicrotask(() => {
      if (e.defaultPrevented) return;
      setSave((e as CustomEvent<{ accountExists?: true }>).detail?.accountExists ? 'exists' : 'failed');
    });
    window.addEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
    return () => window.removeEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
  }, []);

  if (!save) return null;

  const exists = save === 'exists';
  const title = t(exists ? 'eduLiveRoom.studentResults.existsTitle' : 'eduLiveRoom.studentResults.saveTitle');
  const body = exists
    ? t('eduLiveRoom.studentResults.existsAfter', { name: resolveStudentDisplayName(profile, user, t('student.dashboard.defaultName')) })
    : t(save === 'failed' ? 'errors.signInFailedRetry' : 'eduLiveRoom.studentResults.saveBody');
  const close = () => { clearClassSave(); setSave(null); };

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center" role="dialog" aria-modal="true" aria-label={title} data-testid="class-save-sheet">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={close} className="absolute inset-0 bg-neo-black/70" />
      <div className="relative m-3 flex w-full max-w-md flex-col gap-3 rounded-neo border-3 border-neo-cream edu-sky:border-edu-line bg-neo-navy-light edu-sky:bg-edu-surface p-4 shadow-hard edu-sky:shadow-edu-lip">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-neo-display text-xl font-black leading-tight text-neo-white edu-sky:text-edu-ink">{title}</h2>
          <button
            type="button"
            onClick={close}
            aria-label={t('common.close')}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-neo border-2 border-neo-black bg-neo-white edu-sky:bg-edu-paper text-neo-black shadow-hard-sm edu-sky:shadow-edu-lip-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <p role={save === 'failed' ? 'alert' : undefined} className="font-neo-body text-base font-bold leading-snug text-neo-cream/85 edu-sky:text-edu-ink/85">
          {body}
        </p>
        {exists ? <OpenExistingAccount /> : <GoogleSignInButton analyticsSource={SOURCE} className="w-full" />}
      </div>
    </div>
  );
}

/** Leaves the class seat for the account Google already has here, so it is never what a failed save falls into. */
function OpenExistingAccount() {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);

  const open = async () => {
    setFailed(false);
    try {
      const { error } = await (await loadAuthClient()).signInWithGoogle({ leaveGuest: true });
      if (error) throw new Error(error.message);
    } catch (e) {
      setFailed(true);
      trackSignupFailed('oauth_redirect_error', { source: SOURCE, message: e instanceof Error ? e.message : String(e) });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void open()}
        className="min-h-12 w-full rounded-neo border-3 border-neo-black bg-neo-lime px-4 py-2 font-neo-display text-lg font-black text-neo-black shadow-hard-sm edu-sky:shadow-edu-lip-sm active:brightness-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
      >
        {t('eduLiveRoom.studentResults.existsOpen')}
      </button>
      {failed && <p role="alert" className="font-neo-body text-sm font-bold text-neo-white edu-sky:text-edu-ink">{t('errors.signInFailedRetry')}</p>}
    </>
  );
}
