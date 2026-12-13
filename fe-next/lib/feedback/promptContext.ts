/**
 * Context for /api/feedback notes that answer an in-app question.
 * Kept out of route.ts: an App Router route file may only export handlers.
 */

/**
 * Set when the note answers an in-app question (lib/feedback/sendFeedbackNote):
 * which question, on which screen, and the tap that came before it.
 */
export interface PromptContext {
  prompt: 'rating_followup' | 'clarity' | 'teacher_session';
  surface: string;
  answer: 'bad' | 'ok' | 'great' | 'clear' | 'unclear';
  gameMode: string | null;
  role: 'player' | 'teacher';
}

const PROMPTS = ['rating_followup', 'clarity', 'teacher_session'] as const;
const ANSWERS = ['bad', 'ok', 'great', 'clear', 'unclear'] as const;
/** A prompted note may be short ("too fast"); a bug report still needs 10. */
export const PROMPTED_MIN_CHARS = 3;
export const REPORT_MIN_CHARS = 10;

export function parsePromptContext(raw: unknown): PromptContext | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const c = raw as Record<string, unknown>;
  const prompt = PROMPTS.find((p) => p === c.prompt);
  const answer = ANSWERS.find((a) => a === c.answer);
  const surface = typeof c.surface === 'string' && /^[a-z_]{1,24}$/.test(c.surface) ? c.surface : null;
  if (!prompt || !answer || !surface) return null;
  const gameMode = typeof c.gameMode === 'string' && /^[a-z0-9_-]{1,32}$/.test(c.gameMode) ? c.gameMode : null;
  return { prompt, surface, answer, gameMode, role: c.role === 'teacher' ? 'teacher' : 'player' };
}

export function describeContext(ctx: PromptContext): string {
  const asked = ctx.prompt === 'clarity' ? 'was it clear how to play' : ctx.prompt === 'teacher_session' ? 'how did class go' : 'how was that round';
  return `${ctx.role} on ${ctx.surface}${ctx.gameMode ? ` (${ctx.gameMode})` : ''}, asked "${asked}", answered ${ctx.answer}`;
}
