'use client';

import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { m } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { NB_PRIMARY } from '@/components/teacher/nb/nbStyles';
import { TEACHER_PRO_YEAR_PRICE_USD } from '@/lib/education/pro/yearPlan';
import { CelebrationBurst, EDU_MOTION, useReducedMotionSafe } from '@/components/education/motion';
import { cn } from '@/lib/utils';
import { ProStage } from './ProStage';

const ERROR_KEY: Record<number, string> = { 400: 'eg2Pro.year.errLink', 409: 'eg2Pro.year.errHasPro' };

/** What a principal sees from a teacher's link: pay for that teacher's year, or the thank-you after paying. */
export function SchoolPayCard({ requester, token, paid }: { requester: string; token: string; paid: boolean }) {
  const { t, language } = useLanguage();
  const still = useReducedMotionSafe();
  const [pending, setPending] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const price = `$${TEACHER_PRO_YEAR_PRICE_USD}`;

  const pay = async () => {
    setPending(true);
    setErrorKey(null);
    try {
      const res = await fetch('/api/subscription/school-pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, locale: language }),
      });
      if (!res.ok) {
        setErrorKey(ERROR_KEY[res.status] ?? 'eg2Pro.year.errGeneric');
        setPending(false);
        return;
      }
      const { url } = (await res.json()) as { url: string };
      window.location.href = url;
    } catch {
      setErrorKey('eg2Pro.year.errGeneric');
      setPending(false);
    }
  };

  if (paid) {
    return (
      <section data-testid="school-pay-done" role="status" className="relative mx-auto mb-6 flex max-w-xl flex-col items-center rounded-neo-xl border-3 border-neo-black bg-neo-lime px-4 py-10 text-center text-neo-black shadow-hard">
        <CelebrationBurst playing count={16} />
        <m.span
          key={String(still)}
          className="mb-4 grid size-20 place-items-center rounded-full border-[3px] border-neo-black bg-edu-paper shadow-hard"
          initial={still ? false : { scale: 0.3, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={EDU_MOTION.spring.pop}
        >
          <Check className="size-12" strokeWidth={3.5} aria-hidden="true" />
        </m.span>
        <h1 className="font-neo-display text-3xl font-black">{t('eg2Pro.year.paidTitle')}</h1>
        <p className="mt-1 text-base font-bold">{t('eg2Pro.year.paidBody')}</p>
      </section>
    );
  }

  return (
    <section data-testid="school-pay-card" className="edu-card mb-6 grid min-w-0 gap-5 p-4 text-neo-black sm:p-6 md:grid-cols-2 md:items-center">
      <div className="min-w-0">
        <h1 className="font-neo-display text-3xl font-black leading-tight [overflow-wrap:anywhere]">
          {requester ? t('eg2Pro.year.payTitle', { name: requester }) : t('eg2Pro.year.payTitleUnnamed')}
        </h1>
        <p className="mt-4"><bdi dir="ltr" className="font-neo-display text-6xl font-black leading-none">{price}</bdi></p>
        <p className="mt-2 text-base font-bold">{t('eg2Pro.year.payBody')}</p>
        {errorKey ? <p role="alert" data-testid="school-pay-error" className="mt-2 text-sm font-black text-neo-black underline decoration-neo-red decoration-4 underline-offset-4">{t(errorKey)}</p> : null}
      <button type="button" onClick={() => { void pay(); }} disabled={pending} aria-busy={pending || undefined} data-testid="school-pay-cta" className={cn(NB_PRIMARY, 'mt-5 w-full disabled:cursor-wait')}>
        {pending ? <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
        {pending ? t('common.loading') : t('eg2Pro.year.payCta', { price })}
      </button>
      </div>
      <ProStage />
    </section>
  );
}
