'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { signedInNeedsRecovery } from '@/lib/education/unconfirmedJoinEmail';
import { cn } from '@/lib/utils';
import { JOIN_CODE_LENGTH, joinCodeOverflows, sanitizeJoinCode } from './JoinCodeField';
import { useJoinFlow } from './useJoinFlow';
import { pickFunName } from './funName';
import { getStoredUsername } from '@/utils/profileStorage';
import { JoinSuccessPanel } from './JoinSuccessPanel';
import { JoinCodeStep } from './JoinCodeStep';
import { JoinNameStep } from './JoinNameStep';
import { JoinEndedPanel } from './JoinEndedPanel';
import { TeacherOwnClassPanel } from './TeacherOwnClassPanel';
import { BoundedConfettiBurst } from '@/components/motion/BoundedConfettiBurst';
import { UnconfirmedJoinEmail } from './UnconfirmedJoinEmail';
import { JoinReturningStep } from './JoinReturningStep';
import { extractJoinCode } from './joinCodeFromLink';
import { useReturningStudent } from './useReturningStudent';
import { QuickLanguageSwitcher } from '@/components/QuickLanguageSwitcher';

/**
 * The student's whole way in: code, nickname, playing.
 *
 * Two screens, one per decision, each with exactly one thing to do. Every
 * refusal is inline and stays on screen; the confirmation slot has a reserved
 * height so a late class name cannot move GO under a finger; this is a
 * dark-only surface, so the navy is hardcoded (recurring pitfall class 5).
 *
 * The layout is fluid CSS on every door: one column that grows with the
 * screen, two columns on a phone on its side, and a frame locked to the
 * viewport whose one inner region scrolls, so an open keyboard can never hide
 * the field or its button and the page itself never scrolls.
 */

interface JoinFlowProps {
  /** From `/join/[code]` or `/join?code=` — the QR lands here pre-filled. */
  initialCode?: string;
  /** Fills the code box and waits there for the student. */
  typedCode?: string;
  /** Called on successful join, before navigation. May return a Promise to delay it. */
  onSuccessBeforeNavigation?: () => Promise<void> | void;
}

const K = 'education.student.join';
const STEPS = ['code', 'name'] as const;

export function JoinFlow({
  initialCode = '',
  typedCode = '',
  onSuccessBeforeNavigation: externalCallback,
}: JoinFlowProps) {
  const { t, dir, language } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const returning = useReturningStudent(user, authLoading);
  const [showSuccessCelebration, setShowSuccessCelebration] = useState(false);

  // Confetti, then navigation: the celebration must not be erased instantly.
  const handleSuccessBeforeNavigation = useCallback(async () => {
    setShowSuccessCelebration(true);
    await new Promise((resolve) => setTimeout(resolve, 750));
    if (externalCallback) {
      await Promise.resolve(externalCallback());
    }
  }, [externalCallback]);

  const flow = useJoinFlow(initialCode, handleSuccessBeforeNavigation, returning.holdJoin, typedCode);
  const asking = returning.askName !== null && flow.step === 'name' && !flow.joined && !flow.ended;

  const confirmReturning = () => {
    returning.confirm();
    if (returning.hasSession) return flow.submit();
    flow.setName(returning.askName ?? '');
    flow.submit(returning.askName ?? '');
  };

  const rejectReturning = () => {
    flow.setName('');
    void returning.reject();
  };
  const nameRef = useRef<HTMLInputElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const [pasteNoteKey, setPasteNoteKey] = useState<string | null>(null);
  const funNames = t('eduStudent.join.funNames');

  // Land on the nickname with the keyboard already up; a signed-in student
  // with nothing to type lands on GO.
  useEffect(() => {
    if (flow.step !== 'name') return;
    if (flow.showNameField) nameRef.current?.focus();
    else goRef.current?.focus();
  }, [flow.step, flow.showNameField]);

  // A name typed into the server markup lives only in the DOM until React adopts it.
  useEffect(() => {
    const typed = nameRef.current?.value;
    if (typed && !flow.name) flow.setName(typed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Invite link + guest: one GO, not type-a-name-from-blank. Wait until the
  // code lookup has spoken — a seeded name would look like "they started
  // typing" and block the invalid-code bounce back to the code step.
  useEffect(() => {
    if (returning.holdJoin) return;
    if (flow.step !== 'name' || !flow.showNameField || flow.name.trim() || nameRef.current?.value.trim()) return;
    if (sanitizeJoinCode(initialCode).length !== JOIN_CODE_LENGTH) return;
    if (flow.isChecking || !flow.target || flow.target.verdict === 'invalid') return;
    const seed = getStoredUsername() || pickFunName(funNames, '');
    if (seed) flow.setName(seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow.step, flow.showNameField, initialCode, flow.isChecking, flow.target, funNames, returning.holdJoin]);

  // Any refusal about the NAME — empty, or taken — puts the cursor back in the
  // field that fixes it, so the two refusals behave the same (class 3).
  useEffect(() => {
    if (flow.nameError) nameRef.current?.focus();
  }, [flow.nameError]);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const linked = extractJoinCode(text);
      if (!linked && joinCodeOverflows(text)) {
        setPasteNoteKey(null);
        flow.refuseTooLong();
        return;
      }
      const cleaned = linked ?? sanitizeJoinCode(text);
      if (!cleaned) {
        setPasteNoteKey(`${K}.emptyClipboard`);
        return;
      }
      flow.setCode(cleaned);
      setPasteNoteKey(`${K}.codePasted`);
      if (cleaned.length === JOIN_CODE_LENGTH) flow.advance(cleaned);
    } catch {
      // Clipboard read is permission-gated on mobile Safari. Say so; typing still works.
      setPasteNoteKey(`${K}.clipboardError`);
    }
  };

  const currentStep = STEPS.indexOf(flow.step) + 1;

  return (
    <BoundedConfettiBurst trigger={showSuccessCelebration}>
      <div
        data-testid="join-root"
        dir={dir}
        className="fixed inset-x-0 top-0 bottom-[var(--cookie-consent-height,0px)] isolate flex flex-col overflow-hidden text-edu-ink"
      >
        <div
          data-testid="join-scroll"
          className="relative z-10 flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain"
        >
        <main
          data-testid="join-stage"
          className={cn(
            'mx-auto flex w-full max-w-md flex-col justify-start sm:max-w-lg [@media(orientation:landscape)_and_(max-height:520px)_and_(min-width:600px)]:max-w-3xl',
            // Top set by the viewport (as if centring the usual step height, less the 1.75rem links row), never by content: a step that lands later grows or shrinks downward only.
            'mb-auto mt-[max(0px,calc((100dvh-1.75rem-38.75rem)/2))] w-full flex-none px-4 py-6 short:py-3 lg:mt-[max(0px,calc((100dvh-1.75rem-43rem)/2))] lg:max-w-2xl lg:px-6 lg:py-10 tv:mt-[max(0px,calc((100dvh-1.75rem-45.5rem)/2))] tv:max-w-4xl'
          )}
        >
          <header className="mb-5 flex items-center justify-between gap-3 short:mb-3 lg:mb-8">
            <span className="inline-block -rotate-2 rounded-neo border-3 border-neo-black bg-neo-yellow px-3 py-1 font-neo-display text-lg font-black uppercase tracking-tight text-neo-black shadow-edu-lip-sm lg:text-2xl">
              LexiClash
            </span>
            <div className="flex items-center gap-3">
            {!flow.joined && !showSuccessCelebration && !flow.ended && !flow.ownClass && (
              <ol className="flex items-center gap-1.5" aria-label={t(`${K}.flow.steps`)}>
                {STEPS.map((s) => (
                  <li
                    key={s}
                    aria-current={flow.step === s ? 'step' : undefined}
                    className={cn(
                      'h-2.5 rounded-full border-2 border-neo-black transition-[width,height,background-color,border-color] lg:h-3',
                      flow.step === s ? 'w-8 bg-neo-cyan lg:w-10' : 'w-2.5 bg-edu-ink/30 lg:w-3'
                    )}
                  >
                    {flow.step === s && (
                      <span className="sr-only">{t(`${K}.flow.stepOf`, { current: currentStep, total: STEPS.length })}</span>
                    )}
                  </li>
                ))}
              </ol>
            )}
            <QuickLanguageSwitcher compact />
            </div>
          </header>

          {flow.joined ? (
            <JoinSuccessPanel
              mode="class"
              classroomId={flow.joined.classroomId}
              alreadyMember={flow.joined.alreadyMember}
              endedSession={flow.joined.endedSession}
              label={flow.target?.label}
            />
          ) : showSuccessCelebration ? (
            <JoinSuccessPanel mode="game" label={flow.target?.label} name={flow.name.trim() || undefined} />
          ) : flow.ownClass ? (
            <TeacherOwnClassPanel classroomId={flow.ownClass.classroomId} liveGameCode={flow.ownClass.liveGameCode} joinCode={flow.code} />
          ) : flow.ended ? (
            <JoinEndedPanel
              code={flow.code}
              label={flow.target?.label}
              onNewCode={flow.typeNewCode}
            />
          ) : asking ? (
            <JoinReturningStep
              name={returning.askName ?? ''}
              leaving={returning.leaving}
              leaveFailed={returning.leaveFailed}
              onYes={confirmReturning}
              onNotMe={rejectReturning}
            />
          ) : flow.step === 'code' ? (
            <JoinCodeStep flow={flow} pasteNoteKey={pasteNoteKey} onPaste={handlePaste} />
          ) : (
            <>
              <JoinNameStep flow={flow} nameRef={nameRef} goRef={goRef} />
              {signedInNeedsRecovery(user) && <UnconfirmedJoinEmail joinCode={flow.code} signedInEmail={user?.email} />}
            </>
          )}
        </main>
        <nav className="relative z-10 flex justify-center gap-4 px-4 pb-3 text-xs text-edu-ink/60">
          <Link prefetch={false} href={`/${language}/legal/privacy`} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-edu-ink hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-black">
            {t('legal.privacyPolicy')}
            <span className="sr-only"> ({t('common.opensInNewTab')})</span>
          </Link>
          <Link prefetch={false} href={`/${language}/legal/terms`} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-edu-ink hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-black">
            {t('legal.termsOfService')}
            <span className="sr-only"> ({t('common.opensInNewTab')})</span>
          </Link>
        </nav>
        </div>
      </div>
    </BoundedConfettiBurst>
  );
}

export default JoinFlow;
