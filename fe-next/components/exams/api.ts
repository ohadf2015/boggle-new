import type { AccuracyReport } from '@/lib/exams/accuracy';
import type { ExamView, Overview, PracticeVerdict, PracticeView } from '@/lib/exams/server/service';
import type { QuestionType } from '@/lib/exams/types';
import type { ExamKind } from '@/lib/exams/session';

export class ExamApiError extends Error {}

async function call<T>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/exams/${path}`, {
      method, cache: 'no-store', ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ExamApiError('offline');
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok || data === null) throw new ExamApiError((data as { error?: string } | null)?.error ?? 'failed');
  return data as T;
}

export const examApi = {
  overview: () => call<Overview>('overview'),
  usage: () => call<{ exams: number; people: number }>('usage'),
  accuracy: () => call<AccuracyReport & { modelVersion: string }>('accuracy'),
  start: (kind: ExamKind) => call<ExamView>('sessions', { kind }),
  read: (id: string) => call<ExamView>(`sessions/${id}`),
  open: (id: string) => call<ExamView>(`sessions/${id}`, { action: 'open' }),
  submit: (id: string, section: number, answers: Record<string, number | null>) => call<ExamView>(`sessions/${id}`, { action: 'submit', section, answers }),
  abandon: (id: string) => call<{ ok: true }>(`sessions/${id}`, { action: 'abandon' }),
  practiceNext: (only: QuestionType | undefined, recent: string[]) => call<{ next: PracticeView | null }>('practice', { action: 'next', only, recent }),
  practiceAnswer: (itemId: string, chosen: string) => call<PracticeVerdict>('practice', { action: 'answer', itemId, chosen }),
  report: (examDate: string, score: number) => call<{ ok: true }>('official-score', { examDate, score, consent: true }),
  removeScore: (id: string) => call<{ ok: true }>('official-score', { id }, 'DELETE'),
};

/** Error codes the interface has words for; anything else reads as a plain failure. */
const KNOWN = ['offline', 'storage_missing', 'fixed_already_taken', 'changed_elsewhere', 'questions_changed', 'already_reported', 'bad_score', 'bad_date'] as const;
export const errorKey = (error: unknown): string => {
  const code = error instanceof ExamApiError ? error.message : 'failed';
  return `examTrainer.errors.${(KNOWN as readonly string[]).includes(code) ? code : 'failed'}`;
};
