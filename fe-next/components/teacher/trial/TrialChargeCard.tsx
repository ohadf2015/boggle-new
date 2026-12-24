'use client';

import { m } from 'framer-motion';
import { EDU_MOTION } from '@/components/education/motion';
import type { TeacherTrialPageCopy } from '@/lib/education/pro/teacherTrialPageCopy';
import { cn } from '@/lib/utils';

function dayParts(iso: string | null, language: string): { day: string; month: string; time: string } | null {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  return {
    day: String(d.getDate()),
    month: new Intl.DateTimeFormat(language, { month: 'long' }).format(d),
    time: new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(d),
  };
}

/** A calendar page for the charge day beside the amount. Cancelling strikes the amount out and stamps the card. */
export function TrialChargeCard({ copy, chargeAt, language, cancelled, still, className }: {
  copy: TeacherTrialPageCopy;
  chargeAt: string | null;
  language: string;
  cancelled: boolean;
  still: boolean;
  className?: string;
}) {
  const when = dayParts(chargeAt, language);
  return (
    <section data-testid="trial-charge-card" className={cn('edu-card relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-4 sm:gap-6 sm:p-6', className)}>
      <div className="[perspective:600px]">
        <m.div
          className="w-28 origin-top overflow-hidden rounded-neo-lg border-[3px] border-neo-black bg-edu-paper text-center text-neo-black sm:w-36"
          initial={still ? false : { rotateX: -70 }}
          animate={{ rotateX: 0 }}
          transition={EDU_MOTION.spring.settle}
        >
          <span className="block truncate border-b-[3px] border-neo-black bg-neo-pink px-1 py-1 font-neo-body text-sm font-black">{when?.month ?? copy.chargeLabel}</span>
          <span className="block py-1 font-neo-display text-6xl font-black leading-none tabular-nums sm:text-7xl">{when?.day ?? '?'}</span>
          <span className="block pb-1.5 font-neo-body text-sm font-bold">{when?.time}</span>
        </m.div>
      </div>
      <dl className="min-w-0 text-edu-ink">
        <dt className="font-neo-body text-sm font-bold">{copy.amountLabel}</dt>
        <dd dir="ltr" className="relative w-fit font-neo-display text-5xl font-black leading-tight sm:text-6xl">
          <span data-testid="trial-charge-amount">{cancelled ? <><s className="decoration-transparent opacity-60">{copy.amount}</s> $0</> : copy.amount}</span>
          {cancelled ? (
            <m.span
              aria-hidden="true"
              className="absolute start-0 top-1/2 h-1.5 w-[45%] origin-left rounded-full bg-neo-pink"
              initial={still ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          ) : null}
        </dd>
        {cancelled ? null : <dd className="mt-1 text-pretty font-neo-body text-sm font-bold">{copy.monthly}</dd>}
      </dl>
      {cancelled ? (
        <m.span
          data-testid="trial-cancelled-stamp"
          className="absolute -top-4 end-4 rounded-neo border-4 border-neo-black bg-neo-lime px-3 py-1 font-neo-display text-lg font-black text-neo-black shadow-hard"
          initial={still ? { rotate: 6 } : { scale: 2.4, rotate: 26 }}
          animate={{ scale: 1, rotate: 6 }}
          transition={still ? { duration: 0 } : { ...EDU_MOTION.spring.pop, delay: 0.2 }}
        >
          {copy.stamp}
        </m.span>
      ) : null}
    </section>
  );
}
