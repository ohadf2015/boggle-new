'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { REPORT_HERO_PANEL } from './reteachParts';

/** The reteach panel while its data loads, at its loaded height. Shared by the Reports page and its route fallback. */
export function ReportsReteachLoading() {
  const { t } = useLanguage();
  return (
    <section data-testid="reports-reteach-panel" aria-busy="true" className={cn(REPORT_HERO_PANEL, 'mb-6 min-h-[24.5rem]')}>
      <span className="sr-only" role="status">{t('teacher.reports.loadingClassrooms')}</span>
      <div aria-hidden="true" className="h-8 w-56 rounded-neo bg-edu-ink/10 motion-safe:animate-pulse" />
      <div aria-hidden="true" className="mt-4 grid gap-2 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-12 rounded-neo bg-edu-ink/10 motion-safe:animate-pulse" />
        ))}
      </div>
    </section>
  );
}
