/**
 * Per-classroom assignment count vs the free-tier cap — the third usage row a
 * free teacher never saw. Classes had the hero cap label, students had
 * StudentCapMeter; assignments surfaced only inside AssignmentCreator, and
 * only once the teacher was already blocked (the orphaned
 * `usagePromptAssignmentsBody` copy shows the ask was planned, never wired).
 *
 * The count comes from useFreeTierUsage — the same classroom/assignment lists
 * Home and the creator already load, so a warm cache costs no network. An
 * unknown count renders nothing: "not loaded" is never shown as zero.
 *
 * The CTA links to /teacher/upgrade in both states. Assignment surfaces do
 * not POST checkout themselves — the upgrade page is the one till (see
 * AssignmentLimitUpsell's header for the 401/503 drift that rule prevents).
 */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useFreeTierUsage } from '@/hooks/useFreeTierUsage';
import { FREE_TIER_LIMITS, TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { hasProAccess, isFreePlanUsageBlocked } from '@/lib/education/teacherPlanGate';
import { trackGrowthEvent } from '@/utils/growthTracking';
import {
  beaconTeacherProUpgradeShown,
  beaconTeacherProUpgradeClicked,
} from '@/lib/education/teacherProUpgradeBeacon';
import { cn } from '@/lib/utils';

/**
 * One assignment shy of the cap is where the ask appears — the same
 * "approaching" line approachingFreeTierLimit draws for assignments. Below it
 * the row is just the count.
 */
export function shouldShowAssignmentCapUpgradeCta(assignmentCount: number, hasPro: boolean): boolean {
  if (hasPro) return false;
  const count = assignmentCount ?? 0;
  return count >= FREE_TIER_LIMITS.assignmentsPerClass - 1;
}

export interface AssignmentCapMeterProps {
  classroomId: string;
  className?: string;
  classroomName?: string;
  /** Distinguishes dashboard vs future surfaces in impression events. */
  source?: 'dashboard';
}

export function AssignmentCapMeter({
  classroomId,
  className,
  classroomName,
  source = 'dashboard',
}: AssignmentCapMeterProps) {
  const { t, language } = useLanguage();
  const pro = useTeacherPro();
  const [nowMs] = useState(() => Date.now());
  const hasPro = hasProAccess(pro, nowMs);
  const freeTeacher = !pro.loading && !hasPro;
  const { usage } = useFreeTierUsage(classroomId, freeTeacher);
  const count = usage?.assignmentCount;
  const known = typeof count === 'number';
  const limit = FREE_TIER_LIMITS.assignmentsPerClass;
  const atCap = known && isFreePlanUsageBlocked(false, count, limit);
  const showCta = freeTeacher && known && shouldShowAssignmentCapUpgradeCta(count, false);

  useEffect(() => {
    if (!showCta) return;
    trackGrowthEvent('iap_viewed', {
      product: 'teacher_pro',
      source: `assignment_cap_${source}`,
      assignmentCount: count,
      limit,
      atCap,
    });
    if (atCap) {
      beaconTeacherProUpgradeShown({
        placement: `assignment_cap_${source}`,
        reason: 'free_tier_limit',
        count,
        limit,
        locale: language,
      });
    }
  }, [showCta, source, count, limit, atCap, language]);

  if (!freeTeacher || !known) return null;

  const ctaClass = 'inline-flex min-h-11 items-center text-start font-neo-body text-sm font-bold text-edu-ink underline decoration-2 underline-offset-4 hover:text-edu-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-edu-line';

  return (
    <div
      data-testid="assignment-cap-meter"
      data-at-cap={atCap ? 'true' : 'false'}
      className={cn('flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-edu-ink', className)}
    >
      <p data-testid="assignment-cap-count" className="font-neo-body text-sm font-bold tabular-nums text-edu-ink/85">
        {classroomName ? (
          <span data-testid="assignment-cap-class-name" className="font-neo-display font-black text-edu-ink me-2">
            {classroomName}
          </span>
        ) : null}
        {t('teacher.classroom.assignmentCap', '{{count}} / {{limit}} assignments', {
          count: String(count),
          limit: String(limit),
        })}
      </p>
      {showCta ? (
        <Link
          href={`/${language}/teacher/upgrade`}
          data-testid="assignment-cap-upgrade-cta"
          className={ctaClass}
          onClick={() => {
            trackGrowthEvent('landing_cta_clicked', {
              cta: 'teacher_pro',
              source: `assignment_cap_${source}`,
              assignmentCount: count,
              limit,
              atCap,
            });
            if (atCap) {
              beaconTeacherProUpgradeClicked({
                placement: `assignment_cap_${source}`,
                reason: 'free_tier_limit',
                count,
                limit,
                locale: language,
              });
            }
          }}
        >
          {atCap
            ? t('academy.classes.proCta', 'Get Pro: {{price}}/mo', { price: `$${TEACHER_PRO_PRICE_USD}` })
            : t('academy.classes.proUnlocks', 'Pro adds class analytics + printable reports')}
        </Link>
      ) : null}
      {atCap ? (
        <p
          data-testid="assignment-cap-heads-up"
          role="status"
          className="w-full border-s-4 border-edu-ink bg-edu-paper/60 ps-2 font-neo-body text-sm font-bold text-edu-ink"
        >
          {t(
            'teacher.classroom.assignmentCapHeadsUpFull',
            'Assignment limit reached. Delete an old assignment to free a slot, or get Pro for unlimited assignments.',
          )}
        </p>
      ) : null}
    </div>
  );
}

export default AssignmentCapMeter;
