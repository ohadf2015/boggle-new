import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';
import { abandonExam, ExamRequestError, openExamSection, readExam, submitExamSection } from '@/lib/exams/server/service';

type Context = { params: Promise<{ id: string }> };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function sessionId({ params }: Context): Promise<string> {
  const { id } = await params;
  if (!UUID.test(id)) throw new ExamRequestError(404, 'not_found');
  return id;
}

export const GET = (request: NextRequest, context: Context) =>
  examRoute(request, '/api/exams/sessions/[id]', async ({ store, playerId }) => readExam(store, playerId, await sessionId(context), Date.now()));

export const POST = (request: NextRequest, context: Context) =>
  examRoute(request, '/api/exams/sessions/[id]', async ({ store, playerId, body }) => {
    const id = await sessionId(context);
    if (body.action === 'open') return openExamSection(store, playerId, id, Date.now());
    if (body.action === 'abandon') return abandonExam(store, playerId, id);
    if (body.action !== 'submit' || typeof body.section !== 'number' || !body.answers || typeof body.answers !== 'object') {
      throw new ExamRequestError(400, 'bad_action');
    }
    return submitExamSection(store, playerId, id, body.section, body.answers as Record<string, unknown>, Date.now());
  });
