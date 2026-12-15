'use client';

import { Check, Loader2, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NB_LINK } from '@/components/teacher/nb/nbStyles';
import type { ClassLinkSource } from '@/lib/education/classLinkTelemetry';
import { useSendClassLink } from './useSendClassLink';

type T = (key: string, params?: Record<string, string | number>) => string;

const K = 'eduShell.home.sendLink';

/** The class link by email as a quiet line: the first copy already goes out when the class is made. */
export function ClassLinkEmailRow({ classroomId, source, t }: { classroomId: string; source: ClassLinkSource; t: T }) {
  const { status, send, done } = useSendClassLink(classroomId, source);
  const sending = status.kind === 'sending';
  return (
    <div className="flex flex-col items-start gap-1 border-t-[3px] border-edu-line/20 pt-2">
      <div data-testid="class-link-status" role="status" className="font-neo-body text-sm font-bold text-edu-ink empty:hidden">
        {done ? (
          <span className="inline-flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-edu-lime-ink" aria-hidden="true" />
            <span dir="auto" className="min-w-0 break-words">{t(`${K}.${status.kind}`, { email: 'email' in status ? status.email : '' })}</span>
          </span>
        ) : status.kind === 'error' ? (
          t(`${K}.error`)
        ) : null}
      </div>
      {done ? null : (
        <button type="button" data-testid="class-link-email" disabled={sending} aria-busy={sending || undefined} onClick={() => void send()} className={cn(NB_LINK, '-ms-2 self-start')}>
          {sending ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Mail className="size-4" aria-hidden="true" />}
          {t(sending ? `${K}.sending` : `${K}.cta`)}
        </button>
      )}
    </div>
  );
}

export default ClassLinkEmailRow;
