'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { canPromptTeacher, markTeacherPrompted } from '@/lib/feedback/feedbackThrottle';
import { FeedbackNoteStep } from '@/components/feedback/FeedbackNoteStep';
import type { FeedbackRating } from '@/hooks/useGameFeedback';

/** The light teacher look for the note step (kept here: FeedbackNoteStep also renders on dark game pages). */
const EDU_NOTE_TONE = {
  label: 'text-edu-ink',
  box: 'border-edu-line bg-edu-page text-edu-ink placeholder:text-edu-ink/50',
  skip: 'text-edu-ink/70 hover:text-edu-ink',
  sent: 'text-edu-ink',
  failed: 'text-edu-ink/80',
};

/**
 * TeacherSessionFeedback — "How did your recent class go?" on Teacher Home.
 *
 * Asked on the teacher's own screen, never on the projected results. Shows
 * after live classes on two different days, the latest in the last 3 days, at
 * most once every 14 days (lib/feedback/feedbackThrottle). One tap rates
 * (game_feedback, surface teacher_session); an optional note reaches the owner.
 */

const RATINGS: ReadonlyArray<{ key: FeedbackRating; emoji: string; labelKey: string }> = [
  { key: 'bad', emoji: '😕', labelKey: 'gameFeedback.bad' },
  { key: 'ok', emoji: '😐', labelKey: 'gameFeedback.ok' },
  { key: 'great', emoji: '🤩', labelKey: 'gameFeedback.great' },
];

export const TeacherSessionFeedback: React.FC = () => {
  const { t, language } = useLanguage();
  const [show, setShow] = useState(false);
  const [rating, setRating] = useState<FeedbackRating | null>(null);

  // Decided after mount: the budget lives in localStorage, so SSR stays empty.
  useEffect(() => {
    setShow(canPromptTeacher());
  }, []);

  if (!show) return null;

  const rate = (r: FeedbackRating) => {
    markTeacherPrompted();
    trackGrowthEvent('game_feedback', { surface: 'teacher_session', rating: r, ratingValue: r === 'bad' ? 1 : r === 'ok' ? 2 : 3, language });
    setRating(r);
  };

  const close = () => {
    markTeacherPrompted();
    setShow(false);
  };

  return (
    <section
      data-testid="teacher-session-feedback"
      aria-label={t('gameFeedback.teacher.prompt')}
      className="relative min-w-0 rounded-neo-xl border-[3px] border-edu-line bg-edu-surface p-4 shadow-edu-lip"
    >
      {rating ? (
        <FeedbackNoteStep
          promptKey="gameFeedback.teacher.notePrompt"
          context={{ prompt: 'teacher_session', surface: 'teacher_home', answer: rating, role: 'teacher' }}
          onDone={() => setShow(false)}
          tone={EDU_NOTE_TONE}
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-neo-body text-base font-bold text-edu-ink">{t('gameFeedback.teacher.prompt')}</h2>
            <button
              type="button"
              aria-label={t('gameFeedback.dismiss')}
              onClick={close}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-neo text-edu-ink/70 hover:bg-edu-ink/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex items-center justify-center gap-3">
            {RATINGS.map((r) => (
              <button
                key={r.key}
                type="button"
                aria-label={t(r.labelKey)}
                onClick={() => rate(r.key)}
                className="flex h-12 w-12 items-center justify-center rounded-neo border-2 border-edu-line bg-edu-tile text-2xl shadow-edu-lip transition active:translate-y-0.5"
              >
                <span aria-hidden="true">{r.emoji}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default TeacherSessionFeedback;
