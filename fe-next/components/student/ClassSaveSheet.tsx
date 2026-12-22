'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useLanguage } from '@/contexts/LanguageContext';
import { GOOGLE_AUTH_FAILED_EVENT } from '@/lib/auth/googleOneTap';
import { clearClassSave, readClassSave, type ClassSave } from '@/lib/education/classSave';
import { trackGrowthEvent } from '@/utils/growthTracking';

const SOURCE = 'classroom_after';

/** The Google sign-in a class guest asked for mid-game, offered once they are out of the room. */
export function ClassSaveSheet({ isGuest, studentName }: { isGuest: boolean; studentName: string }) {
  const { t } = useLanguage();
  const [save, setSave] = useState<ClassSave | null>(null);
  const [failed, setFailed] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    if (!isGuest) clearClassSave();
    const waiting = readClassSave();
    setSave(waiting);
    if (!waiting || shown.current) return;
    shown.current = true;
    trackGrowthEvent('signup_prompt_shown', { source: SOURCE, surface: SOURCE, trigger: waiting });
  }, [isGuest]);

  useEffect(() => {
    const onFail = () => { setSave(readClassSave()); setFailed(readClassSave() !== 'exists'); };
    window.addEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
    return () => window.removeEventListener(GOOGLE_AUTH_FAILED_EVENT, onFail);
  }, []);

  if (!save) return null;

  const title = t(save === 'exists' ? 'eduLiveRoom.studentResults.existsTitle' : 'eduLiveRoom.studentResults.saveTitle');
  const body = save === 'exists'
    ? t('eduLiveRoom.studentResults.existsAfter', { name: studentName })
    : t('eduLiveRoom.studentResults.saveBody');
  const close = () => { clearClassSave(); setSave(null); };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center" role="dialog" aria-modal="true" aria-label={title} data-testid="class-save-sheet">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={close} className="absolute inset-0 bg-neo-black/70" />
      <div className="relative m-3 flex w-full max-w-md flex-col gap-3 rounded-neo border-3 border-edu-line bg-edu-surface p-4 shadow-edu-lip">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-neo-display text-xl font-black leading-tight text-edu-ink">{title}</h2>
          <button
            type="button"
            onClick={close}
            aria-label={t('common.close')}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-neo border-2 border-neo-black bg-edu-paper text-neo-black shadow-edu-lip-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <p role={failed ? 'alert' : undefined} className="font-neo-body text-base font-bold leading-snug text-edu-ink/85">
          {failed ? t('errors.signInFailedRetry') : body}
        </p>
        <GoogleSignInButton analyticsSource={SOURCE} className="w-full" />
      </div>
    </div>
  );
}
