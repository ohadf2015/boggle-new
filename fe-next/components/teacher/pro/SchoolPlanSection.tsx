'use client';

import { ChevronDown, Mail, ListChecks, Users } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { NB_ADVANCED } from '@/components/teacher/nb/nbStyles';
import { cn } from '@/lib/utils';
import { SchoolPriceTag } from './SchoolPriceTag';
import { SchoolQuoteForm } from './SchoolQuoteForm';
import { SchoolPayCard } from './SchoolPayCard';

const STEPS = [
  { icon: Users, key: 'step1' },
  { icon: Mail, key: 'step2' },
  { icon: ListChecks, key: 'step3' },
] as const;

export function SchoolPlanSection({ requester, payToken = '', paid = false }: { requester: string; payToken?: string; paid?: boolean }) {
  const { t } = useLanguage();
  const quote = (
    <section data-testid="school-plan-section" className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8">
      <div className="min-w-0">
        <h2 className="font-neo-display text-2xl font-black text-edu-ink lg:text-3xl" style={{ textWrap: 'balance' }}>
          {t('eg2Pro.school.title')}
        </h2>
        <SchoolPriceTag className="mt-4 inline-block rounded-neo border-3 border-neo-black bg-neo-purple px-4 py-3 text-neo-white shadow-hard-sm" />
        <ol className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {STEPS.map(({ icon: Icon, key }) => (
            <li key={key} data-tm className="flex items-center gap-3 text-base font-black text-edu-ink">
              <span className="grid size-11 shrink-0 place-items-center rounded-neo border-2 border-neo-black bg-neo-yellow text-neo-black shadow-hard-sm">
                <Icon className="size-5" strokeWidth={2.5} aria-hidden />
              </span>
              {t(`eg2Pro.school.${key}Title`)}
            </li>
          ))}
        </ol>
      </div>
      <SchoolQuoteForm requester={payToken || paid ? '' : requester} />
    </section>
  );
  if (!payToken && !paid) return quote;
  return (
    <>
      <SchoolPayCard requester={requester} token={payToken} paid={paid} />
      <details className="group">
        <summary className={cn(NB_ADVANCED, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden')}>
          {t('eg2Pro.year.moreTeachers')}
          <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
        </summary>
        <div className="mt-5">{quote}</div>
      </details>
    </>
  );
}
