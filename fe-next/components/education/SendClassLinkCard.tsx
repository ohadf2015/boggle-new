'use client';

import { useId } from 'react';
import { Check, Loader2, Mail, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { PRESS } from '@/components/education/live/eduLiveStyles';
import { NB_BLOCK, NB_ICON_TILE, NB_PANEL_POP } from '@/components/teacher/nb/nbStyles';
import type { ClassLinkSource } from '@/lib/education/classLinkTelemetry';
import { useSendClassLink } from './useSendClassLink';

type T = (key: string, params?: Record<string, string | number>) => string;

const K = 'eduShell.home.sendLink';
const BUTTON = cn(
  PRESS,
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-neo-lg border-[3px] border-neo-black bg-neo-lime px-4 text-center font-neo-display text-base font-black text-neo-black shadow-hard transition-[transform,box-shadow] duration-150 hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-70 motion-reduce:transition-none sm:text-lg',
);

/**
 * "Not with your class right now?": new teachers make a class away from their students and leave. One tap emails them
 * the join link, a QR code and three first-lesson steps, so they can open it in class (POST /api/education/class-link).
 */
export function SendClassLinkCard({ classroomId, source, className }: { classroomId: string; source: ClassLinkSource; className?: string }) {
  const { t: rawT } = useLanguage();
  const t = rawT as T;
  const titleId = useId();
  const { status, send, done } = useSendClassLink(classroomId, source);
  return (
    <section
      data-testid="send-class-link"
      aria-labelledby={titleId}
      aria-busy={status.kind === 'sending'}
      className={cn(NB_PANEL_POP.lime, 'flex flex-col gap-3 p-4 sm:p-5', className)}
    >
      <div className="flex items-start gap-3">
        <span className={cn(NB_ICON_TILE, NB_BLOCK.lime)} aria-hidden="true">
          <Mail className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="font-neo-display text-lg font-black leading-tight sm:text-xl">{t(`${K}.title`)}</h2>
          {done ? null : <p className="mt-1 font-neo-body text-sm font-bold text-edu-ink/80">{t(`${K}.body`)}</p>}
        </div>
      </div>

      {status.kind === 'error' ? null : done ? (
        <div role="status" className="flex flex-col gap-1">
          <p className="flex min-w-0 items-start gap-2 font-neo-body text-base font-bold text-edu-ink">
            <Check className="mt-0.5 size-5 shrink-0 text-edu-lime-ink" aria-hidden="true" />
            <span dir="auto" className="min-w-0 break-words">{t(`${K}.${status.kind}`, { email: 'email' in status ? status.email : '' })}</span>
          </p>
          <p className="ps-7 font-neo-body text-xs font-semibold text-edu-ink/70">{t(`${K}.spam`)}</p>
        </div>
      ) : (
        <button type="button" data-testid="send-class-link-cta" disabled={status.kind === 'sending'} onClick={() => void send()} className={BUTTON}>
          {status.kind === 'sending' ? <Loader2 className="size-5 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Mail className="size-5 shrink-0" aria-hidden="true" />}
          {t(status.kind === 'sending' ? `${K}.sending` : `${K}.cta`)}
        </button>
      )}

      {status.kind === 'error' ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p role="alert" className="font-neo-body text-sm font-bold text-edu-pink-ink">{t(`${K}.error`)}</p>
          <button type="button" onClick={() => void send()} className={cn(PRESS, 'inline-flex min-h-11 items-center gap-1 font-neo-display text-sm font-black text-edu-ink underline underline-offset-4')}>
            <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
            {t(`${K}.retry`)}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export default SendClassLinkCard;
