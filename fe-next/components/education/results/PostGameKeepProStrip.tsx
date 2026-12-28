'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useCheckoutBlockedInApp } from '@/hooks/useCheckoutBlockedInApp';
import { ProBadge } from '@/components/ui/ProBadge';
import { cn } from '@/lib/utils';
import { NB_BLOCK, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { checkoutFailureKey, goToPolarCheckout, postTeacherProCheckout } from '@/lib/education/postTeacherProCheckout';
import { reportProOfferClick, reportProOfferImpression } from '@/lib/education/reportProCtaClick';
import { REAL_CLASS_MIN_PLAYERS } from '@/lib/education/teacherUsagePrompt';
import {
  POST_GAME_KEEP_PRO_PLACEMENT,
  POST_GAME_KEEP_PRO_YEAR_SOURCE,
  postGameKeepProCopy,
  showPostGameKeepPro,
} from '@/lib/education/pro/postGameKeepProCopy';
import { EduSkyRoot } from '@/components/education/EduSkyRoot';

/**
 * One quiet line under the host results, after a real class game, for a teacher still in
 * the free access window. "Keep Pro" opens the trial checkout: the server sets the Polar
 * trial to the free days left, so the first $9 lands the day the window ends.
 */
export function PostGameKeepProStrip({ students, practice }: { students: number; practice: boolean }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { loading, known, hasPro, trialUsed, accessTrialExpires } = useTeacherPro();
  const blockedInApp = useCheckoutBlockedInApp();
  const [nowMs] = useState(() => Date.now());
  const [pending, setPending] = useState(false);
  const show =
    !loading &&
    !blockedInApp &&
    showPostGameKeepPro({
      known: known === true,
      hasPro,
      trialUsed: trialUsed === true,
      accessTrialExpires: accessTrialExpires ?? null,
      students,
      minStudents: REAL_CLASS_MIN_PLAYERS,
      practice,
      nowMs,
    });
  const copy = show && accessTrialExpires ? postGameKeepProCopy(language, accessTrialExpires) : null;
  const offer = useRef({ placement: POST_GAME_KEEP_PRO_PLACEMENT, locale: language, cta: copy?.cta ?? '', offer: 'keep_after_trial' as const });
  offer.current = { placement: POST_GAME_KEEP_PRO_PLACEMENT, locale: language, cta: copy?.cta ?? '', offer: 'keep_after_trial' };

  useEffect(() => {
    if (!show) return;
    try {
      reportProOfferImpression({ ...offer.current, stage: 'rendered' }, { userId });
    } catch {
      /* analytics must never block the till */
    }
  }, [show, userId]);

  const start = useCallback(async () => {
    if (pending) return;
    try {
      reportProOfferClick(offer.current);
    } catch {
      /* analytics must never block the till */
    }
    setPending(true);
    try {
      const result = await postTeacherProCheckout(fetch, {
        trial: true,
        locale: language,
        placement: POST_GAME_KEEP_PRO_PLACEMENT,
        source: POST_GAME_KEEP_PRO_PLACEMENT,
      });
      if (!result.ok) {
        toast.error(t(checkoutFailureKey(result)));
        return;
      }
      goToPolarCheckout(result.url);
    } catch {
      toast.error(t('teacher.subscription.checkoutError'));
    } finally {
      setPending(false);
    }
  }, [pending, language, t]);

  if (!copy) return null;

  return (
    <aside
      data-testid="post-game-keep-pro"
      data-edu-theme="sky"
      data-placement={POST_GAME_KEEP_PRO_PLACEMENT}
      dir={copy.dir}
      className="flex items-center gap-2 rounded-neo-lg border-[3px] border-edu-line bg-edu-surface p-2.5 text-edu-ink shadow-hard"
    >
      <EduSkyRoot />
      <ProBadge label={t('eduShell.nav.pro')} className="self-start" />
      <div className="min-w-0 flex-1 text-sm leading-snug">
        <p className="font-neo-display text-base font-black">{copy.title}</p>
        <p className="font-semibold text-edu-ink/80">{copy.body}</p>
        <a
          data-testid="post-game-keep-pro-year"
          href={`/${language}/teacher/upgrade?source=${POST_GAME_KEEP_PRO_YEAR_SOURCE}`}
          className="text-xs font-bold underline decoration-2 underline-offset-2"
        >
          {copy.year}
        </a>
      </div>
      <button
        type="button"
        data-testid="post-game-keep-pro-cta"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() => void start()}
        className={cn(NB_SMALL, NB_BLOCK.yellow, 'min-h-11 shrink-0 whitespace-nowrap px-3')}
      >
        {pending ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
        {copy.cta}
      </button>
    </aside>
  );
}
