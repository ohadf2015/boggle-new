import { randomUUID } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';
import { ExamRequestError, practiceAnswer, practiceNext } from '@/lib/exams/server/service';
import { QUESTION_TYPES, type QuestionType } from '@/lib/exams/types';

export const POST = (request: NextRequest) =>
  examRoute(request, '/api/exams/practice', async ({ store, playerId, body }) => {
    if (body.action === 'next') {
      const only = QUESTION_TYPES.includes(body.only as QuestionType) ? (body.only as QuestionType) : undefined;
      const recent = Array.isArray(body.recent) ? body.recent.filter((id): id is string => typeof id === 'string').slice(-200) : [];
      return { next: await practiceNext(store, playerId, { only, recent, seed: randomUUID() }, Date.now()) };
    }
    if (body.action === 'answer' && typeof body.itemId === 'string' && typeof body.chosen === 'string') {
      return practiceAnswer(store, playerId, body.itemId, body.chosen, Date.now());
    }
    throw new ExamRequestError(400, 'bad_action');
  });
