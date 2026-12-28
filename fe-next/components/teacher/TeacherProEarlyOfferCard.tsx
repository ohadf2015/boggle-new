'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TEACHER_PRO_UPSELL_HERO } from '@/lib/education/pro/teacherProUpsellHero';
import { NB_BLOCK, NB_DARK_EDGE, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { EduSkyRoot } from '@/components/education/EduSkyRoot';

export interface TeacherProEarlyOfferCardProps {
  /** Wrapper test id (dashboard-pro-offer / classroom-pro-offer). */
  testId: string;
  /** Inner card test id; class page keeps classroom-pro-offer-card. */
  cardTestId?: string;
  ctaTestId: string;
  title: ReactNode;
  body?: ReactNode;
  ctaLabel: string;
  heroAlt: string;
  pending?: boolean;
  onActivate: () => void;
  onDismiss?: () => void;
  dismissLabel?: string;
  dismissTestId?: string;
  dir?: 'ltr' | 'rtl';
  offer?: string;
  placement?: string;
  children?: ReactNode;
}

/**
 * Light Education Teacher Pro offer used on Home and the class page, before a
 * free-plan cap. Same Higgsfield hero as the at-limit modal; this card never
 * replaces that modal.
 */
export function TeacherProEarlyOfferCard({
  testId,
  cardTestId,
  ctaTestId,
  title,
  body,
  ctaLabel,
  heroAlt,
  pending = false,
  onActivate,
  onDismiss,
  dismissLabel,
  dismissTestId,
  dir,
  offer,
  placement,
  children,
}: TeacherProEarlyOfferCardProps) {
  return (
    <aside
      data-testid={testId}
      data-edu-theme="sky"
      data-placement={placement}
      data-offer={offer}
      dir={dir}
      className="relative overflow-hidden rounded-neo-xl border-[3px] border-edu-line bg-edu-surface text-edu-ink shadow-hard-xl"
    >
      <EduSkyRoot />
      {onDismiss ? (
        <button
          type="button"
          data-testid={dismissTestId}
          onClick={onDismiss}
          aria-label={dismissLabel}
          className={cn(
            'absolute end-2 top-2 z-10 grid size-11 place-items-center rounded-neo border-2 text-edu-ink/80 transition-colors hover:bg-edu-ink/10 hover:text-edu-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan',
            NB_DARK_EDGE,
          )}
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      ) : null}

      <div data-testid={cardTestId} className="flex flex-col gap-3 p-3 sm:p-4">
        <div className={cn('overflow-hidden rounded-neo border-[3px] border-edu-line shadow-edu-lip-sm', onDismiss && 'me-12')}>
          <Image
            src={TEACHER_PRO_UPSELL_HERO.src}
            alt={heroAlt}
            width={TEACHER_PRO_UPSELL_HERO.width}
            height={TEACHER_PRO_UPSELL_HERO.height}
            className="h-auto w-full max-h-28 object-cover object-center sm:max-h-32"
            sizes="(max-width: 28rem) 100vw, 36rem"
          />
        </div>
        <div className="min-w-0">
          <h3 className="font-neo-display text-lg font-black leading-snug text-edu-ink sm:text-xl">{title}</h3>
          {body ? (
            <p className="mt-1 font-neo-body text-sm font-semibold leading-snug text-edu-ink/80">{body}</p>
          ) : null}
        </div>
        <button
          type="button"
          data-testid={ctaTestId}
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={onActivate}
          className={cn(NB_SMALL, NB_BLOCK.yellow, 'cursor-pointer w-full min-w-0 min-h-12 whitespace-normal break-words px-3 py-2 text-center leading-tight')}
        >
          {pending ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
          <span className="min-w-0 text-balance">{ctaLabel}</span>
        </button>
        {children}
      </div>
    </aside>
  );
}
