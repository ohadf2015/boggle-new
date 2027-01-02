import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * Practice API — word-count goal assignment completion.
 *
 * Teacher HQ's word-count homework (`lesson_assignments.word_count_target > 0`,
 * `practice_focus: null`) lets students practise in any mode. Non-board modes
 * (flashcard, spelling, matching, blitz, vocab_focus) report the practiced words
 * in `wordResults` rather than `wordsFound`. PATCH /api/education/practice must
 * pass those practiced words into `findSatisfiedAssignment` so finishing the
 * round stamps `student_lesson_progress.assignment_id` + `completed_at` for the
 * teacher's progress view.
 */

vi.mock('next/server', () => {
  class MockNextRequest {
    private _body: unknown;
    url: string;
    method: string;
    headers = new Map<string, string>();
    constructor(url: string, init?: { method?: string; body?: string }) {
      this.url = url;
      this.method = init?.method || 'GET';
      this._body = init?.body ? JSON.parse(init.body) : null;
    }
    async json() {
      return this._body;
    }
  }
  return {
    NextRequest: MockNextRequest,
    NextResponse: {
      json: vi.fn((data: unknown, init?: { status?: number }) => ({
        json: async () => data,
        status: init?.status || 200,
      })),
    },
  };
});

vi.mock('@/utils/supabase/server');
vi.mock('@/utils/logger', () => ({
  __esModule: true,
  default: { log: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock('@/backend/modules/educationXpManager', () => ({
  calculatePracticeXp: vi.fn(() => ({ totalXp: 50, breakdown: {}, masteryMessage: 'ok' })),
}));
vi.mock('@/lib/apiRateLimit', () => ({
  checkApiRateLimit: vi.fn().mockReturnValue({ success: true }),
}));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => null,
}));
vi.mock('@/lib/education/practiceXpLimits', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/education/practiceXpLimits')>()),
  readPracticeXpLimits: vi.fn().mockResolvedValue({ deckSize: 10, xpLast24h: 0 }),
}));
vi.mock('@/lib/education/assignmentEvents.server', () => ({
  captureAssignmentStartedServer: vi.fn(),
  captureAssignmentCompletedServer: vi.fn(),
}));
vi.mock('@/lib/education/practiceWordReviews', () => ({
  recordPracticeWordReviews: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/lib/education/grantStudentAwards', () => ({
  readAwardState: vi.fn().mockResolvedValue(null),
}));
vi.mock('@/lib/education/practiceRewards', () => ({
  grantPracticeRewards: vi.fn().mockResolvedValue(null),
}));

import { NextRequest } from 'next/server';
import { PATCH } from '../route';
import { createClient } from '@/utils/supabase/server';

const TEACHER_ID = '550e8400-e29b-41d4-a716-446655440010';
const STUDENT_ID = '550e8400-e29b-41d4-a716-446655440011';
const CLASSROOM_ID = '550e8400-e29b-41d4-a716-446655440012';
const LESSON_ID = '550e8400-e29b-41d4-a716-446655440013';
const ASSIGNMENT_ID = '550e8400-e29b-41d4-a716-446655440014';
const SESSION_ID = '550e8400-e29b-41d4-a716-446655440015';

function setupSupabase(wordCountTarget: number) {
  const progressUpsert = vi.fn().mockResolvedValue({ error: null });

  const existingSession = {
    id: SESSION_ID,
    student_id: STUDENT_ID,
    lesson_id: LESSON_ID,
    completed_at: null,
    practice_type: 'flashcard',
    mode: null,
    cards_reviewed: 0,
    cards_correct: 0,
    vocabulary_words_found: [],
    words_found: [],
    words_correct: 0,
    words_attempted: 0,
    max_combo: 0,
  };

  const from = vi.fn((table: string) => {
    if (table === 'practice_sessions') {
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: existingSession, error: null }),
            })),
          })),
        })),
        update: vi.fn((patch: Record<string, unknown>) => ({
          eq: vi.fn(() => ({
            is: vi.fn().mockReturnThis(),
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { ...existingSession, ...patch },
                error: null,
              }),
            })),
          })),
        })),
      };
    }

    if (table === 'lesson_assignments') {
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({
              data: [
                {
                  id: ASSIGNMENT_ID,
                  practice_focus: null,
                  word_count_target: wordCountTarget,
                  classroom_id: CLASSROOM_ID,
                  classrooms: { teacher_id: TEACHER_ID },
                },
              ],
              error: null,
            }),
          })),
        })),
      };
    }

    if (table === 'student_lesson_progress') {
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: null, error: null }),
            })),
          })),
        })),
        upsert: progressUpsert,
      };
    }

    throw new Error(`Unexpected table: ${table}`);
  });

  (createClient as ReturnType<typeof vi.fn>).mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: STUDENT_ID } }, error: null }),
    },
    from,
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  });

  return { progressUpsert };
}

describe('PATCH /api/education/practice — word-count goal assignment completion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('records assignment completion when a flashcard round meets word_count_target via wordResults', async () => {
    const { progressUpsert } = setupSupabase(3);

    const req = new NextRequest('http://localhost/api/education/practice', {
      method: 'PATCH',
      body: JSON.stringify({
        sessionId: SESSION_ID,
        completed: true,
        cardsReviewed: 3,
        cardsCorrect: 3,
        wordsAttempted: 3,
        wordResults: [
          { word: 'go', correct: true, kind: 'recognise' },
          { word: 'play', correct: true, kind: 'recognise' },
          { word: 'find', correct: true, kind: 'recognise' },
        ],
      }),
    });

    const res = await PATCH(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.assignmentCompleted).toBe(true);
    expect(progressUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        student_id: STUDENT_ID,
        lesson_id: LESSON_ID,
        assignment_id: ASSIGNMENT_ID,
        completed_at: expect.any(String),
      }),
      { onConflict: 'student_id,lesson_id' },
    );
  });

  it('does not record completion when unique practiced words in wordResults fall short of word_count_target', async () => {
    const { progressUpsert } = setupSupabase(3);

    const req = new NextRequest('http://localhost/api/education/practice', {
      method: 'PATCH',
      body: JSON.stringify({
        sessionId: SESSION_ID,
        completed: true,
        cardsReviewed: 3,
        cardsCorrect: 2,
        wordsAttempted: 3,
        wordResults: [
          { word: 'go', correct: true, kind: 'recognise' },
          { word: 'GO', correct: false, kind: 'recognise' },
          { word: 'play', correct: true, kind: 'recognise' },
        ],
      }),
    });

    const res = await PATCH(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.assignmentCompleted).toBe(false);
    expect(progressUpsert).not.toHaveBeenCalled();
  });
});
