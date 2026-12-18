'use client';

import { m } from 'framer-motion';
import { Bell, CreditCard, Gift } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_MOTION, useReducedMotionSafe } from '@/components/education/motion';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { cn } from '@/lib/utils';

/** The card trial at a glance: free today, an email the day before, then the first charge. */
export function TrialTimeline({ className }: { className?: string }) {
  const { t } = useLanguage();
  const still = useReducedMotionSafe();
  const steps = [
    { icon: Gift, tone: 'bg-neo-lime', when: t('eg2Pro.timeline.today'), what: t('eg2Pro.timeline.free') },
    { icon: Bell, tone: 'bg-neo-yellow', when: t('eg2Pro.sample.inDays', { days: TEACHER_PRO_TRIAL_DAYS - 1 }), what: t('eg2Pro.timeline.email') },
    {
      icon: CreditCard,
      tone: 'bg-edu-paper',
      when: t('eg2Pro.sample.inDays', { days: TEACHER_PRO_TRIAL_DAYS }),
      what: <><bdi dir="ltr">{`$${TEACHER_PRO_PRICE_USD}`}</bdi>{t('teacher.subscription.perMonth')}</>,
    },
  ];
  return (
    <div data-testid="trial-timeline" key={String(still)} className={cn('min-w-0', className)}>
      <div className="relative">
        <m.span
          aria-hidden="true"
          className="absolute inset-x-[16.66%] top-[18px] h-1 origin-left bg-neo-black rtl:origin-right"
          initial={still ? false : { scaleX: 0.05 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut', delay: 0.25 }}
        />
        <ol className="relative grid grid-cols-3 gap-1 text-center text-neo-black">
          {steps.map(({ icon: Icon, tone, when, what }, i) => (
            <li key={i} className="flex min-w-0 flex-col items-center">
              <m.span
                className={cn('grid size-10 place-items-center rounded-full border-[3px] border-neo-black', tone)}
                initial={still ? false : { scale: 0.4 }}
                animate={{ scale: 1 }}
                transition={{ ...EDU_MOTION.spring.pop, delay: 0.25 + i * 0.35 }}
              >
                <Icon className="size-5" strokeWidth={2.5} aria-hidden="true" />
              </m.span>
              <span className="mt-1 text-sm font-black leading-tight">{when}</span>
              <span className="text-xs font-bold leading-tight">{what}</span>
            </li>
          ))}
        </ol>
      </div>
      <p data-testid="trial-opt-out" className="mt-2 text-center text-sm font-black text-neo-black">
        {t('eg2Pro.timeline.optOut', { days: TEACHER_PRO_TRIAL_DAYS })}
      </p>
    </div>
  );
}
