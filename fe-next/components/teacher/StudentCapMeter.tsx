/**
 * Per-classroom student count vs the free-tier cap, plus the Teacher Pro ask
 * when that classroom has actually engaged.
 *
 * The dashboard used to show a raw roster number with no limit, and the only
 * Pro strip was a dismissible banner that never named student count. The
 * conversion lever is a teacher who can see they are at (or past) the wall.
 *
 * Below the hard cap the CTA still links to /teacher/upgrade. At the cap it
 * opens the usage-gate sheet, which POSTs the same Polar checkout as the HQ
 * trial countdown.
 */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { FREE_TIER_LIMITS, TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { hasProAccess, isFreePlanUsageBlocked, capCheckoutRequestsTrial } from '@/lib/education/teacherPlanGate';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { TEACHER_PRO_MILESTONE_MIN_STUDENTS } from '@/lib/education/teacherProMilestone';
import { trackGrowthEvent } from '@/utils/growthTracking';
import {
  beaconTeacherProUpgradeShown,
  beaconTeacherProUpgradeClicked,
} from '@/lib/education/teacherProUpgradeBeacon';
import { cn } from '@/lib/utils';
import ClassLimitUpsellModal from '@/components/teacher/ClassLimitUpsellModal';
import { LIVE_LESSON_ROSTER_CEILING } from '@/lib/education/liveLessonSeats';

/**
 * What a full free roster means for the next lesson, in one line, or null under the cap.
 * A live game still admits new students past the cap (up to the ceiling), so a teacher
 * whose roster filled with one-off guest accounts is not surprised mid-lesson.
 */
export function rosterHeadsUp(count: number, limit: number): 'full' | 'over' | 'ceiling' | null {
  if (count < limit) return null;
  if (count >= LIVE_LESSON_ROSTER_CEILING) return 'ceiling';
  return count > limit ? 'over' : 'full';
}

export function shouldShowStudentCapUpgradeCta(studentCount: number, hasPro: boolean): boolean {
  if (hasPro) return false;
  const count = studentCount ?? 0;
  return count >= TEACHER_PRO_MILESTONE_MIN_STUDENTS || count >= FREE_TIER_LIMITS.studentsPerClass;
}

export interface StudentCapMeterProps {
  studentCount: number;
  className?: string;
  classroomName?: string;
  /** Distinguishes dashboard vs classroom-card impressions. */
  source?: 'dashboard' | 'classroom_card';
}

export function StudentCapMeter({
  studentCount,
  className,
  classroomName,
  source = 'dashboard',
}: StudentCapMeterProps) {
  const { t, language } = useLanguage();
  const pro = useTeacherPro();
  const [nowMs] = useState(() => Date.now());
  const hasPro = hasProAccess(pro, nowMs);
  const count = studentCount ?? 0;
  const limit = FREE_TIER_LIMITS.studentsPerClass;
  const atCap = isFreePlanUsageBlocked(hasPro, count, limit);
  const showCta = !pro.loading && shouldShowStudentCapUpgradeCta(count, hasPro);
  const trialEligible = capCheckoutRequestsTrial(pro);
  const [gateOpen, setGateOpen] = useState(false);
  const headsUp = rosterHeadsUp(count, limit);

  useEffect(() => {
    if (!showCta) return;
    trackGrowthEvent('iap_viewed', {
      product: 'teacher_pro',
      source: `student_cap_${source}`,
      studentCount: count,
      limit,
      atCap,
    });
    if (atCap) {
      beaconTeacherProUpgradeShown({
        placement: `student_cap_${source}`,
        reason: 'free_tier_limit',
        count,
        limit,
        locale: language,
      });
    }
  }, [showCta, source, count, limit, atCap, language]);

  if (pro.loading || hasPro) return null;

  const ctaClass = 'inline-flex min-h-11 items-center text-start font-neo-body text-sm font-bold text-edu-ink underline decoration-2 underline-offset-4 hover:text-edu-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-edu-line';
  const ctaLabel = atCap
    ? trialEligible
      ? t('teacher.classroom.capTrialCta', `Try Pro free for ${TEACHER_PRO_TRIAL_DAYS} days`)
      : t('academy.classes.proCta', 'Get Pro: {{price}}/mo', { price: `$${TEACHER_PRO_PRICE_USD}` })
    : t('academy.classes.proUnlocks', 'Pro adds class analytics + printable reports');

  return (
    <div
      data-testid="student-cap-meter"
      data-at-cap={atCap ? 'true' : 'false'}
      className={cn('flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-edu-ink', className)}
    >
        <p data-testid="student-cap-count" className="font-neo-body text-sm font-bold tabular-nums text-edu-ink/85">
          {classroomName ? (
            <span data-testid="student-cap-class-name" className="font-neo-display font-black text-edu-ink me-2">
              {classroomName}
            </span>
          ) : null}
          {t('teacher.classroom.studentCapActive', '{{count}} active students', {
            count: String(count),
          })}
        </p>
        {showCta ? (
          atCap ? (
            <button
              type="button"
              data-testid="student-cap-upgrade-cta"
              className={ctaClass}
              onClick={() => {
                trackGrowthEvent('landing_cta_clicked', {
                  cta: 'teacher_pro',
                  source: `student_cap_${source}`,
                  studentCount: count,
                  limit,
                  atCap: true,
                });
                beaconTeacherProUpgradeClicked({
                  placement: `student_cap_${source}`,
                  reason: 'free_tier_limit',
                  count,
                  limit,
                  locale: language,
                });
                setGateOpen(true);
              }}
            >
              {ctaLabel}
            </button>
          ) : (
            <Link
              href={`/${language}/teacher/upgrade`}
              data-testid="student-cap-upgrade-cta"
              className={ctaClass}
              onClick={() =>
                trackGrowthEvent('landing_cta_clicked', {
                  cta: 'teacher_pro',
                  source: `student_cap_${source}`,
                  studentCount: count,
                  limit,
                  atCap: false,
                })
              }
            >
              {ctaLabel}
            </Link>
          )
        ) : null}
      {headsUp ? (
        <p
          data-testid="student-cap-heads-up"
          data-heads-up={headsUp}
          role="status"
          className="w-full border-s-4 border-edu-ink bg-edu-paper/60 ps-2 font-neo-body text-sm font-bold text-edu-ink"
        >
          {headsUp === 'ceiling'
            ? t('teacher.classroom.studentCapHeadsUpCeiling', 'New students can\'t join until you get Pro. Seats from past lessons that haven\'t played in 14 days no longer count.')
            : headsUp === 'over'
              ? t('teacher.classroom.studentCapHeadsUpOver', '{{over}} joined past the free limit during live games. New students can join only while a game is live.', { over: String(count - limit) })
              : t('teacher.classroom.studentCapHeadsUpFull', 'Roster full. New students can still join while a game is live.')}
        </p>
      ) : null}
      <ClassLimitUpsellModal
        isOpen={gateOpen}
        onClose={() => setGateOpen(false)}
        currentCount={count}
        limit={limit}
        reason="student_limit"
        studentTotal={count}
      />
    </div>
  );
}

export default StudentCapMeter;
