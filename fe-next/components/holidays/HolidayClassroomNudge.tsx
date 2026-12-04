'use client';

import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { useHoliday } from '@/hooks/useHoliday';
import { gamesFor } from '@/lib/holidays/arcade/games';
import { isPartyGame } from '@/lib/holidays/arcade/party/games';
import { arcadeGameHref, arcadeLandingFor, arcadeLandingPath } from '@/lib/holidays/arcadeLanding';
import type { HolidayKey } from '@/lib/holidays/calendar';
import { cn } from '@/lib/utils';

const TONE: Record<HolidayKey, string> = {
  hanukkah: 'bg-neo-holiday-blue text-neo-white',
  christmas: 'bg-neo-holiday-pine text-neo-white',
};

/** The teacher's classroom holiday page in their language, else straight into the first big-screen game. */
export function classroomNudgeHref(language: string, holiday: HolidayKey): string {
  const page = arcadeLandingFor('classroom', language);
  if (page && page.holidays.includes(holiday)) return arcadeLandingPath(page);
  const party = gamesFor(holiday).find(isPartyGame);
  return party ? arcadeGameHref(language, holiday, party, true) : `/${language}/holiday-arcade?holiday=${holiday}`;
}

/** Shown on Teacher Home only while a holiday's arcade is open. */
export default function HolidayClassroomNudge() {
  const { t, language } = useLanguage();
  const { holiday } = useHoliday();
  if (!holiday) return null;
  return (
    <Link
      href={classroomNudgeHref(language, holiday)}
      data-testid="holiday-classroom-nudge"
      data-holiday={holiday}
      className={cn(
        'flex w-full flex-col gap-1 rounded-neo border-3 border-neo-black px-4 py-3 shadow-hard [overflow-wrap:anywhere] sm:flex-row sm:items-center sm:justify-between sm:gap-4',
        'focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-neo-cyan',
        TONE[holiday],
      )}
    >
      <span className="min-w-0">
        <span className="block font-neo-display text-lg font-black leading-tight">{t('holiday.classroomNudge.title')}</span>
        <span className="block font-neo-body text-sm font-bold opacity-90">{t('holiday.classroomNudge.body')}</span>
      </span>
      <span className="shrink-0 self-start rounded-neo-pill border-2 border-neo-black bg-neo-cream px-3 py-1 font-neo-display text-sm font-black text-neo-navy sm:self-auto">
        {t('holiday.classroomNudge.cta')}
      </span>
    </Link>
  );
}
