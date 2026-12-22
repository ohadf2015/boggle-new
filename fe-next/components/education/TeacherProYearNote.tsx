'use client';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_YEAR_PRICE_USD, yearSavingPercent } from '@/lib/education/pro/yearPlan';

/** The one-time year next to a monthly Teacher Pro price, in the words /teacher/upgrade sells it with. */
export function TeacherProYearNote({ className }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <p data-testid="pro-year-note" className={cn('text-sm leading-snug', className)}>
      <span className="block font-black">{t('eg2Pro.year.cta', { price: `$${TEACHER_PRO_YEAR_PRICE_USD}` })}</span>
      <span className="block text-xs font-bold opacity-85">
        {t('eg2Pro.year.note', { percent: yearSavingPercent(TEACHER_PRO_PRICE_USD) })}
      </span>
    </p>
  );
}
