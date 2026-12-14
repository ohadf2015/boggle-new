'use client';

/**
 * A lime band under the practice run's header: "Ready for your real class?" with one tap to email the class link.
 * New teachers make a class, try it as a student and leave mid-game, never reaching Teacher Home's card.
 * The automatic email has usually gone already, so a tap the same day answers "already sent to …" (shared daily limit).
 * Hidden for this class once dismissed.
 */
import { useState } from 'react';
import { Check, Loader2, Mail, RotateCcw, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NB_BLOCK, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { useSendClassLink } from '@/components/education/useSendClassLink';
import type { Translate } from './eduLiveStyles';

const K = 'eduLiveRoom.practice.classLink';
const SEND = 'eduShell.home.sendLink';
const hiddenKey = (classroomId: string) => `lexiclash:practice-class-link-hidden:${classroomId}`;

function readHidden(classroomId: string): boolean {
  try {
    return localStorage.getItem(hiddenKey(classroomId)) === '1';
  } catch {
    return false;
  }
}

export function PracticeClassLinkStrip({ classroomId, t }: { classroomId: string; t: Translate }) {
  const [hidden, setHidden] = useState(() => readHidden(classroomId));
  if (hidden) return null;
  const hide = () => {
    try {
      localStorage.setItem(hiddenKey(classroomId), '1');
    } catch {
      /* storage blocked: hidden for this visit only */
    }
    setHidden(true);
  };
  return <Strip classroomId={classroomId} t={t} onHide={hide} />;
}

function Strip({ classroomId, t, onHide }: { classroomId: string; t: Translate; onHide: () => void }) {
  const { status, send, done } = useSendClassLink(classroomId, 'practice_run');
  return (
    <section
      data-testid="practice-class-link"
      aria-label={t(`${K}.title`)}
      aria-busy={status.kind === 'sending'}
      className="flex shrink-0 items-center gap-2 border-b-[3px] border-neo-black bg-neo-lime px-2 py-1.5 text-neo-black sm:gap-3 sm:px-3"
    >
      <span aria-hidden="true" className="inline-flex size-8 shrink-0 -rotate-3 items-center justify-center rounded-neo border-2 border-neo-black bg-neo-cream max-sm:hidden">
        {done ? <Check className="size-4" /> : <Mail className="size-4" />}
      </span>
      <div className="min-w-0 flex-1">
        {done ? (
          <p role="status" dir="auto" className="break-words font-neo-body text-sm font-bold leading-snug">
            {t(`${SEND}.${status.kind}`, { email: 'email' in status ? status.email : '' })} <span className="font-semibold opacity-80">{t(`${SEND}.spam`)}</span>
          </p>
        ) : status.kind === 'error' ? (
          <p role="alert" className="font-neo-body text-sm font-bold leading-snug">{t(`${SEND}.error`)}</p>
        ) : (
          <>
            <p className="font-neo-display text-sm font-black leading-tight sm:text-base">{t(`${K}.title`)}</p>
            <p className="font-neo-body text-xs font-semibold leading-snug max-sm:hidden">{t(`${K}.body`)}</p>
          </>
        )}
      </div>
      {!done && (
        <button
          type="button"
          data-testid="practice-class-link-send"
          disabled={status.kind === 'sending'}
          onClick={() => void send()}
          className={cn(NB_SMALL, NB_BLOCK.cream, 'shrink-0 disabled:opacity-70')}
        >
          {status.kind === 'sending' ? (
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : status.kind === 'error' ? (
            <RotateCcw className="size-4" aria-hidden="true" />
          ) : (
            <Mail className="size-4" aria-hidden="true" />
          )}
          {t(status.kind === 'sending' ? `${SEND}.sending` : status.kind === 'error' ? `${SEND}.retry` : `${SEND}.cta`)}
        </button>
      )}
      <button
        type="button"
        data-testid="practice-class-link-hide"
        onClick={onHide}
        aria-label={t(`${K}.hide`)}
        title={t(`${K}.hide`)}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-neo text-neo-black hover:bg-neo-black/10 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-neo-black"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </section>
  );
}

export default PracticeClassLinkStrip;
