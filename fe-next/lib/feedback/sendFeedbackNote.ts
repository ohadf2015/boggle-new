import { trackGrowthEvent } from '@/utils/growthTracking';
import { PROMPTED_MIN_CHARS } from './promptContext';

/**
 * sendFeedbackNote — the optional one-line note a player or teacher adds after
 * answering an in-app feedback question.
 *
 * Goes through /api/feedback (the Report a Bug pipeline: feedback_reports row,
 * Telegram, email to the owner) tagged with `context`, so the owner sees which
 * question it answers. PostHog gets only that the note was sent and its length,
 * never the text.
 */

export type FeedbackPrompt = 'rating_followup' | 'clarity' | 'teacher_session';
export type FeedbackAnswer = 'bad' | 'ok' | 'great' | 'clear' | 'unclear';

export interface FeedbackNoteContext {
  prompt: FeedbackPrompt;
  surface: string;
  answer: FeedbackAnswer;
  gameMode?: string;
  role: 'player' | 'teacher';
}

/** Matches the server: a prompted note may be short ("too fast"). */
export const NOTE_MIN_CHARS = PROMPTED_MIN_CHARS;
export const NOTE_MAX_CHARS = 500;

export interface SendFeedbackNoteArgs {
  message: string;
  context: FeedbackNoteContext;
  locale: string;
  userId?: string | null;
}

export async function sendFeedbackNote({ message, context, locale, userId }: SendFeedbackNoteArgs): Promise<boolean> {
  const text = message.trim().slice(0, NOTE_MAX_CHARS);
  if (text.length < NOTE_MIN_CHARS) return false;
  const hasWindow = typeof window !== 'undefined';
  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        type: 'general',
        context,
        page: hasWindow ? window.location.pathname : '',
        url: hasWindow ? window.location.href : '',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        userId: userId ?? null,
        locale,
        viewport: hasWindow ? `${window.innerWidth}x${window.innerHeight}` : '',
        appVersion: process.env.NEXT_PUBLIC_APP_VERSION ?? '',
      }),
    });
    if (!res.ok) return false;
    trackGrowthEvent('feedback_note_submitted', {
      prompt: context.prompt,
      surface: context.surface,
      answer: context.answer,
      gameMode: context.gameMode,
      role: context.role,
      length: text.length,
    });
    return true;
  } catch {
    return false;
  }
}
