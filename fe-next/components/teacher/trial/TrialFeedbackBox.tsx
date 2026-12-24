'use client';

import { useId, useState, type FormEvent } from 'react';
import { m } from 'framer-motion';
import { Check } from 'lucide-react';
import { EDU_MOTION } from '@/components/education/motion';
import { NB_BLOCK, NB_INPUT, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TeacherTrialPageCopy } from '@/lib/education/pro/teacherTrialPageCopy';
import { TRIAL_FEEDBACK_MAX } from '@/lib/education/teacherCancelRetention';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { cn } from '@/lib/utils';

/** Optional words from a teacher on the trial. Nothing on the page waits for it. */
export function TrialFeedbackBox({ copy, still, className }: { copy: TeacherTrialPageCopy; still: boolean; className?: string }) {
  const { t } = useLanguage();
  const id = useId();
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (phase === 'sending' || text.trim().length < 2) return;
    setPhase('sending');
    try {
      const res = await fetch('/api/subscription/trial-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(`trial-feedback ${res.status}`);
      setPhase('sent');
      trackGrowthEvent('teacher_trial_feedback_completed', {});
    } catch {
      setPhase('failed');
    }
  };

  if (phase === 'sent') {
    return (
      <p role="status" data-testid="trial-feedback-sent" className={cn('flex items-center gap-3 font-neo-body text-base font-black text-edu-ink', className)}>
        <m.span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full border-[3px] border-neo-black bg-neo-lime text-neo-black"
          initial={still ? false : { scale: 0.3, rotate: -40 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={EDU_MOTION.spring.pop}
        >
          <Check className="size-6" strokeWidth={3.5} />
        </m.span>
        {copy.feedbackSent}
      </p>
    );
  }

  return (
    <form data-testid="trial-feedback" onSubmit={(e) => void send(e)} className={className}>
      <label htmlFor={id} className="block font-neo-display text-lg font-black text-edu-ink">{copy.feedbackTitle}</label>
      <textarea
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={TRIAL_FEEDBACK_MAX}
        rows={3}
        placeholder={copy.feedbackPlaceholder}
        className={cn(NB_INPUT, 'mt-2 resize-y py-3')}
      />
      <div className="mt-2 flex items-center gap-3">
        <button type="submit" disabled={phase === 'sending' || text.trim().length < 2} className={cn(NB_SMALL, NB_BLOCK.yellow, 'px-5 disabled:opacity-50')}>
          {phase === 'sending' ? t('common.loading') : copy.feedbackSend}
        </button>
        {phase === 'failed' ? <p role="alert" className="font-neo-body text-sm font-black text-edu-pink-ink">{copy.error}</p> : null}
      </div>
    </form>
  );
}
