'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import {
  NOTE_MAX_CHARS,
  NOTE_MIN_CHARS,
  sendFeedbackNote,
  type FeedbackNoteContext,
} from '@/lib/feedback/sendFeedbackNote';

/**
 * FeedbackNoteStep — the optional line after a one-tap answer ("What got in
 * the way?"). Skip is always one tap; nothing is sent unless the player types
 * and presses Send. The note reaches the owner through /api/feedback.
 */
export interface FeedbackNoteStepProps {
  /** Translation key of the question above the box. */
  promptKey: string;
  context: FeedbackNoteContext;
  /** Called once the step is over: sent, skipped, or failed and acknowledged. */
  onDone: () => void;
  /** `game` on the dark game screens, `edu` on the light teacher screens. */
  tone?: 'game' | 'edu';
}

const TONES = {
  game: {
    label: 'text-neo-white',
    box: 'border-black bg-neo-navy text-neo-white placeholder:text-neo-white/50',
    skip: 'text-neo-white/80 hover:text-neo-white',
    sent: 'text-neo-lime',
    failed: 'text-neo-white/80',
  },
  edu: {
    label: 'text-edu-ink',
    box: 'border-edu-line bg-white text-edu-ink placeholder:text-edu-ink/50',
    skip: 'text-edu-ink/70 hover:text-edu-ink',
    sent: 'text-edu-ink',
    failed: 'text-edu-ink/80',
  },
} as const;

type Phase = 'editing' | 'sending' | 'sent' | 'failed';

export const FeedbackNoteStep: React.FC<FeedbackNoteStepProps> = ({ promptKey, context, onDone, tone = 'game' }) => {
  const c = TONES[tone];
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<Phase>('editing');
  const canSend = text.trim().length >= NOTE_MIN_CHARS && phase === 'editing';

  const send = async () => {
    if (!canSend) return;
    setPhase('sending');
    const ok = await sendFeedbackNote({ message: text, context, locale: language, userId: user?.id ?? null });
    setPhase(ok ? 'sent' : 'failed');
    if (ok && typeof window !== 'undefined') window.setTimeout(onDone, 1800);
  };

  if (phase === 'sent' || phase === 'failed') {
    return (
      <p
        role="status"
        data-testid="feedback-note-result"
        className={`py-1 text-center font-neo-body text-sm font-semibold ${phase === 'sent' ? c.sent : c.failed}`}
      >
        {t(phase === 'sent' ? 'gameFeedback.note.sent' : 'gameFeedback.note.failed')}
      </p>
    );
  }

  return (
    <div data-testid="feedback-note-step" className="flex flex-col gap-2">
      <label htmlFor="feedback-note" className={`font-neo-body text-sm font-semibold ${c.label}`}>
        {t(promptKey)}
      </label>
      <textarea
        id="feedback-note"
        dir="auto"
        rows={2}
        maxLength={NOTE_MAX_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t('gameFeedback.note.placeholder')}
        className={`w-full resize-none rounded-neo border-2 px-3 py-2 font-neo-body text-sm focus:outline-none focus:ring-2 focus:ring-neo-cyan ${c.box}`}
      />
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onDone}
          className={`min-h-9 rounded-neo px-3 font-neo-body text-sm ${c.skip}`}
        >
          {t('gameFeedback.note.skip')}
        </button>
        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          className="min-h-9 rounded-neo border-2 border-black bg-neo-lime px-4 font-neo-body text-sm font-bold text-neo-navy shadow-hard-sm disabled:opacity-50"
        >
          {t('gameFeedback.note.send')}
        </button>
      </div>
    </div>
  );
};

export default FeedbackNoteStep;
