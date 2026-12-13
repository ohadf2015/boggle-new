/**
 * /api/education/word-list/generate: "Make a list with AI" in the teacher's list editor.
 * GET reads the monthly meter; POST turns a topic or a pasted passage into dictionary-checked
 * single words with kid-friendly definitions. Free teachers get a few per month; Pro or a live
 * access trial is unlimited. A failed allowance read never blocks.
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { checkApiRateLimit, rateLimitResponse } from '@/lib/apiRateLimit';
import { isTeacherProfile } from '@/lib/education/teacherRole';
import { EDUCATION_LANGUAGES } from '@/lib/supabase/education/types';
import {
  AI_LIST_COUNT_MAX,
  AI_LIST_COUNT_MIN,
  AI_LIST_TEXT_MAX,
  AI_LIST_TOPIC_MAX,
  buildAiListPrompt,
  filterToDictionary,
  parseAiListResponse,
  sanitizeAiListInput,
} from '@/lib/education/aiWordList';
import { readAiListAllowance, recordAiListGeneration } from '@/lib/education/aiWordListServer';
import { loadWordChecker } from '@/lib/server/dictionarySet';
import { generateAiListText } from './generate';
import logger from '@/utils/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RATE_LIMIT_CONFIG = { maxRequests: 10, windowMs: 60_000, blockDurationMs: 300_000 };

const bodySchema = z.object({
  topic: z.string().max(AI_LIST_TOPIC_MAX * 4).optional(),
  text: z.string().max(AI_LIST_TEXT_MAX * 4).optional(),
  language: z.enum(EDUCATION_LANGUAGES),
  grade: z.enum(['k2', 'g35', 'g68', 'g912']).optional(),
  count: z.number().int().min(AI_LIST_COUNT_MIN).max(AI_LIST_COUNT_MAX).default(15),
});

async function authTeacher(): Promise<{ userId: string; denied?: undefined } | { denied: NextResponse }> {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { denied: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  const { data: profile } = await supabase.from('profiles').select('user_role, is_admin').eq('id', user.id).single();
  if (!isTeacherProfile(profile)) return { denied: NextResponse.json({ error: 'Teacher access required' }, { status: 403 }) };
  return { userId: user.id };
}

export async function GET() {
  try {
    const auth = await authTeacher();
    if (auth.denied) return auth.denied;
    const { unlimited, used, limit } = await readAiListAllowance(auth.userId);
    return NextResponse.json({ unlimited, used, limit });
  } catch (error) {
    logger.error('word-list/generate GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const rateLimit = checkApiRateLimit(request, 'education-word-list-generate', RATE_LIMIT_CONFIG);
  if (!rateLimit.success) return rateLimitResponse(rateLimit);

  try {
    const auth = await authTeacher();
    if (auth.denied) return auth.denied;

    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error.issues.map((i) => i.message) }, { status: 400 });
    }
    const { language, grade, count } = parsed.data;
    const topic = sanitizeAiListInput(parsed.data.topic ?? '', AI_LIST_TOPIC_MAX);
    const text = sanitizeAiListInput(parsed.data.text ?? '', AI_LIST_TEXT_MAX);
    if (!topic && !text) {
      return NextResponse.json({ error: 'Invalid request', details: ['Give a topic or some text'] }, { status: 400 });
    }

    const allowance = await readAiListAllowance(auth.userId);
    if (!allowance.allowed) {
      return NextResponse.json({ code: 'ai_list_allowance', used: allowance.used, limit: allowance.limit }, { status: 402 });
    }

    const isWord = await loadWordChecker(language);
    if (!isWord) {
      logger.error(`word-list/generate: no dictionary for ${language}`);
      return NextResponse.json({ error: 'Word lists are not available right now' }, { status: 503 });
    }

    let reply: string;
    try {
      reply = await generateAiListText(buildAiListPrompt({ topic: topic || undefined, text: text || undefined, language, grade, count }));
    } catch (error) {
      logger.error('word-list/generate: AI unavailable', error);
      return NextResponse.json({ error: 'Word lists are not available right now' }, { status: 503 });
    }

    const { kept, dropped } = filterToDictionary(parseAiListResponse(reply), language, isWord, count);
    if (kept.length > 0) await recordAiListGeneration(auth.userId, language, kept.length);
    const used = allowance.used + (kept.length > 0 ? 1 : 0);
    return NextResponse.json({
      words: kept,
      dropped: dropped.length,
      allowance: { unlimited: allowance.unlimited, used, limit: allowance.limit },
    });
  } catch (error) {
    logger.error('word-list/generate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
