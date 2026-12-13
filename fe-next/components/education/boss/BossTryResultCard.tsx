'use client';

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useIsPhoneRecap } from '@/components/education/results/useIsPhoneRecap';
import { ProOfferCompactLink } from '@/components/education/results/ProOfferCompactLink';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { hasProAccess } from '@/lib/education/teacherPlanGate';
import { useClassroomBossStore } from '@/stores/classroomBossStore';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { CLASSROOM_BOSS_IDS, FREE_CLASSROOM_BOSS_ID } from '@/shared/types/classroomBoss';
import { bossNameKey } from './bossArt';

export const BOSS_TRY_RESULT_PLACEMENT = 'boss_try_result' as const;

function readLaunchClassName(): string | null {
  try {
    const raw = sessionStorage.getItem('lessonGameData');
    const name = raw ? (JSON.parse(raw) as { classroomName?: unknown }).classroomName : null;
    return typeof name === 'string' && name.trim() ? name : null;
  } catch {
    return null;
  }
}

/** On the teacher's phone recap only: a free teacher's class beat a locked boss, so name the other bosses Pro brings. */
export function BossTryResultCard() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const phone = useIsPhoneRecap();
  const pro = useTeacherPro();
  const view = useClassroomBossStore((s) => s.view);
  const [className] = useState(readLaunchClassName);
  const [nowMs] = useState(() => Date.now());

  const bossId = view?.bossId;
  const show =
    phone &&
    !pro.loading &&
    pro.known &&
    !hasProAccess({ hasPro: pro.hasPro, accessTrialExpires: pro.accessTrialExpires ?? null }, nowMs) &&
    view?.status === 'defeated' &&
    !!bossId &&
    bossId !== FREE_CLASSROOM_BOSS_ID;

  useEffect(() => {
    if (show && bossId) trackGrowthEvent('boss_try_result_shown', { boss: bossId, surface: 'teacher_results', mode: 'classic' });
  }, [show, bossId]);

  if (!show || !bossId) return null;
  const boss = t(bossNameKey(bossId));
  const offer = resolveProOffer(language, pro, resultsTrialCopy(language));

  return (
    <div data-testid="boss-try-result" className="flex flex-col gap-1 rounded-neo border-[3px] border-edu-line bg-edu-surface px-3 py-2 text-edu-ink">
      <p className="flex items-center gap-2 font-neo-display text-base font-black">
        <Trophy className="size-5 shrink-0 text-edu-lime-ink" aria-hidden="true" />
        <span dir="auto">
          {className ? t('classroomBoss.tryResult.title', { className, boss }) : t('classroomBoss.tryResult.titleNoClass', { boss })}
        </span>
      </p>
      <ProOfferCompactLink
        label={t('classroomBoss.tryResult.more', { count: CLASSROOM_BOSS_IDS.length - 1 })}
        placement={BOSS_TRY_RESULT_PLACEMENT}
        language={language}
        cta={offer.cta}
        offer={offer.offer}
        userId={user?.id ?? null}
        href={`/${language}/teacher/upgrade?source=${BOSS_TRY_RESULT_PLACEMENT}`}
        className="text-edu-ink hover:text-edu-ink edu-sky:text-edu-ink edu-sky:hover:text-edu-ink"
      />
    </div>
  );
}
