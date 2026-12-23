'use client';

import { useRef, useState, type RefObject } from 'react';
import { ArrowLeft, Dices, Sparkles } from 'lucide-react';
import { DirectionalIcon } from '@/components/ui/DirectionalIcon';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { pickFunName } from './funName';
import { JoinAlert } from './JoinAlert';
import { JoinRoomLocked } from './JoinRoomLocked';
import { NAME_NOT_ALLOWED_KEY, ROOM_LOCKED_KEY } from './joinFailure';
import { JoinPrimaryButton } from './JoinPrimaryButton';
import { JoinTargetCard } from './JoinTargetCard';
import { useKeepInView } from './useKeepInView';
import type { JoinFlowState } from './joinFlowState';

const K = 'education.student.join';

/** `common.error` is a dead end for a student; say what to try. */
export function studentFormErrorKey(key: string | null): string | null {
  return key === 'common.error' ? `${K}.flow.genericError` : key;
}

interface JoinNameStepProps {
  flow: JoinFlowState;
  nameRef: RefObject<HTMLInputElement | null>;
  goRef: RefObject<HTMLButtonElement | null>;
}

export function JoinNameStep({ flow, nameRef, goRef }: JoinNameStepProps) {
  const { t } = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);
  useKeepInView(formRef, goRef);
  const [diceSpin, setDiceSpin] = useState(0);
  const formError = studentFormErrorKey(flow.formErrorKey);
  // A refused name has one way forward: the suggestion. GO comes back the moment they type.
  const suggestionLeads = flow.nameError && !!flow.suggestedName;

  return (
    <form
      ref={formRef}
      data-testid="join-name-step"
      onSubmit={(e) => {
        e.preventDefault();
        flow.submit();
      }}
      className="flex flex-col gap-4 short:gap-3 [@media(orientation:landscape)_and_(max-height:520px)_and_(min-width:600px)]:grid [@media(orientation:landscape)_and_(max-height:520px)_and_(min-width:600px)]:grid-cols-2 [@media(orientation:landscape)_and_(max-height:520px)_and_(min-width:600px)]:items-start [@media(orientation:landscape)_and_(max-height:520px)_and_(min-width:600px)]:gap-x-8"
    >
      <div className="flex flex-col gap-4 short:gap-3">
        {/* The code, and the way back to it. One control, so there is no
            second "change code" affordance to diverge from this one. */}
        <button
          type="button"
          onClick={flow.backToCode}
          aria-label={t(`${K}.flow.changeCode`)}
          title={t(`${K}.flow.changeCode`)}
          className="edu-card flex min-h-11 items-center gap-2 self-start px-2 py-1.5 transition-transform duration-100 motion-safe:active:translate-y-0.5 active:shadow-edu-lip-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-neo-cyan"
        >
          <DirectionalIcon icon={ArrowLeft} className="mx-1 size-5 text-edu-ink" />
          <span dir="ltr" data-testid="join-code-chip" className="flex gap-1">
            {flow.code.split('').map((ch, i) => (
              <span key={i} className="edu-tile size-9 rounded-neo border-2 text-xl leading-none">
                {ch}
              </span>
            ))}
          </span>
        </button>

        {/* Reserved height: the confirmation resolves over the network and
            must never move the button underneath it. */}
        <div data-testid="join-confirm-slot" className="min-h-[124px]">
          {flow.codeRejected ? (
            <JoinAlert>{t(`${K}.invalidCode`)}</JoinAlert>
          ) : flow.target?.verdict === 'ended' ? (
            <p data-testid="join-ended-note" role="status" className="rounded-neo border-3 border-edu-line bg-edu-surface p-3 font-neo-body text-base font-bold text-edu-ink shadow-edu-lip">
              {t('education.student.gameEnded.joinClassLine')}
            </p>
          ) : flow.target && (flow.target.label || flow.target.verdict === 'game') ? (
            <JoinTargetCard target={flow.target} />
          ) : flow.isChecking ? (
            <div className="rounded-neo border-3 border-edu-line bg-edu-surface p-3 shadow-edu-lip">
              <div className="h-3 w-24 rounded-full bg-neo-cyan/40 motion-safe:animate-pulse" />
              <div className="mt-2 h-4 w-40 rounded-full bg-neo-cyan/25 motion-safe:animate-pulse" />
            </div>
          ) : null}
        </div>

        <h1 className="font-neo-display text-4xl font-black uppercase leading-[0.95] tracking-tight wrap-break-word text-edu-ink short:text-2xl sm:text-5xl lg:text-6xl">
          {t(flow.showNameField ? `${K}.flow.nameHeadline` : `${K}.flow.readyHeadline`)}
        </h1>
      </div>

      <div className="flex flex-col gap-3">
        {flow.showNameField ? (
          <div className="flex flex-col gap-2">
            <label
              htmlFor="join-nickname"
              className="font-neo-display text-sm font-black uppercase tracking-wide text-edu-ink lg:text-base"
            >
              {t(`${K}.nameLabel`)}
            </label>
            <input
              id="join-nickname"
              ref={nameRef}
              value={flow.name}
              onChange={(e) => flow.setName(e.target.value)}
              maxLength={40}
              autoComplete="off"
              autoCapitalize="words"
              enterKeyHint="go"
              placeholder={t(`${K}.namePlaceholder`)}
              aria-invalid={flow.nameError || undefined}
              aria-describedby="join-name-hint"
              className={cn(
                'min-h-14 w-full rounded-neo border-3 border-neo-black bg-neo-cream px-4 py-3 text-center font-neo-display text-2xl font-black text-neo-navy shadow-edu-lip outline-none placeholder:font-neo-body placeholder:text-xl placeholder:font-bold placeholder:text-neo-navy/50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-neo-cyan lg:text-3xl',
                flow.nameError && 'border-neo-red shadow-hard-pink motion-safe:animate-neo-shake'
              )}
            />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <button
                type="button"
                onClick={() => {
                  flow.setName(pickFunName(t('eduStudent.join.funNames'), flow.name));
                  setDiceSpin((n) => n + 1);
                  nameRef.current?.focus();
                }}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-neo px-4 py-2 font-neo-display text-base font-black text-edu-ink transition-transform motion-safe:active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-neo-cyan',
                  suggestionLeads ? 'border-2 border-edu-line bg-transparent px-3 text-sm text-edu-ink/80' : 'edu-card ps-1.5 shadow-edu-lip-sm'
                )}
              >
                <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-neo border-2 border-neo-black bg-neo-cyan text-neo-black">
                  <Dices
                    key={diceSpin}
                    className="size-5 motion-safe:animate-[lc-join-dice_450ms_ease-out]"
                    strokeWidth={2.5}
                  />
                </span>
                {t('eduStudent.join.surpriseMe')}
              </button>
              <p id="join-name-hint" className="font-neo-body text-sm text-edu-ink/75">
                {t(`${K}.nameHint`)}
              </p>
            </div>
            <style>{'@keyframes lc-join-dice{0%{transform:rotate(0) scale(.8)}60%{transform:rotate(300deg) scale(1.15)}100%{transform:rotate(360deg) scale(1)}}'}</style>
          </div>
        ) : (
          <p className="font-neo-body text-base font-bold text-edu-ink/80 lg:text-lg">{t(`${K}.flow.readySub`)}</p>
        )}

        {flow.suggestedName && (
          <>
          <div role="alert" className="rounded-neo border-3 border-neo-black bg-neo-yellow p-3 shadow-edu-lip">
            <p className="font-neo-body text-sm font-bold text-neo-navy">
              {t(formError === NAME_NOT_ALLOWED_KEY ? NAME_NOT_ALLOWED_KEY : `${K}.nameTaken`, { suggestedName: flow.suggestedName })}
            </p>
          </div>
            <JoinPrimaryButton
              type="button"
              data-primary={suggestionLeads ? 'true' : undefined}
              disabled={flow.isSubmitting}
              onClick={() => flow.submit(flow.suggestedName ?? undefined)}
              className="normal-case"
            >
              <Sparkles aria-hidden="true" className="size-6 shrink-0" />
              <span dir="auto" className="min-w-0 truncate">{t(`${K}.useSuggestedName`, { suggestedName: flow.suggestedName })}</span>
            </JoinPrimaryButton>
          </>
        )}

        {formError === ROOM_LOCKED_KEY ? (
          <JoinRoomLocked onRetry={() => flow.submit()} busy={flow.isSubmitting} />
        ) : (
          formError && !flow.suggestedName && <JoinAlert>{t(formError)}</JoinAlert>
        )}

        <JoinPrimaryButton
          ref={goRef}
          data-primary={suggestionLeads ? undefined : 'true'}
          disabled={!flow.canSubmit || suggestionLeads}
          className={cn('text-2xl lg:text-3xl', suggestionLeads && 'border-edu-line bg-edu-surface text-edu-ink shadow-none')}
        >
          <Sparkles aria-hidden="true" className="size-6" />
          {flow.isSubmitting ? t(`${K}.joining`) : t(`${K}.flow.go`)}
        </JoinPrimaryButton>

        {(flow.isHolding || flow.isSubmitting) && (
          <p role="status" className="text-center font-neo-body text-sm font-bold text-edu-lime-ink">
            {t(flow.isWaiting ? `${K}.flow.waiting` : flow.isSubmitting ? `${K}.flow.entering` : `${K}.preparing`)}
          </p>
        )}
      </div>
    </form>
  );
}
