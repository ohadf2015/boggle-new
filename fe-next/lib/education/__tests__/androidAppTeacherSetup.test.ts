// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuickLaunchIntent } from '@/components/teacher/dashboard/quickLaunchIntent';
import type { Classroom, VocabularyLesson } from '@/lib/supabase/education/types';

/**
 * Teacher setup against a fetch that behaves like the Android app's WebView
 * (LOAD_CACHE_ELSE_NETWORK): any GET it has seen is answered from its cache, for good, unless the
 * request says `no-store`. The Supabase clients are the real ones, created in the app's order.
 */
describe('teacher setup in the Android app', () => {
  let role: string;
  let classes: Classroom[];

  function network(url: string): unknown {
    if (url.includes('/rest/v1/profiles')) return { id: 'teacher-1', user_role: role };
    if (url.includes('/rest/v1/classrooms')) return classes;
    return [];
  }

  beforeEach(async () => {
    role = 'student';
    classes = [];
    const httpCache = new Map<string, string>();
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://unit.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const url = String(input);
      const mayUseCache = (init.method ?? 'GET') === 'GET' && init.cache !== 'no-store';
      const body = (mayUseCache && httpCache.get(url)) || JSON.stringify(network(url));
      if (mayUseCache) httpCache.set(url, body);
      return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
    });
    // The socket asks for its client before the auth chunk loads lib/supabase.
    const { createClient } = await import('@/utils/supabase/client');
    createClient();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('given the request is approved, when the profile is read again, then the gate sees a teacher', async () => {
    const { getProfile } = await import('@/lib/supabase');
    const { isTeacherProfile } = await import('../teacherRole');
    expect(isTeacherProfile((await getProfile('teacher-1')).data)).toBe(false);

    role = 'teacher';

    expect(isTeacherProfile((await getProfile('teacher-1')).data)).toBe(true);
  });

  it('given two quick starts, then both open the same class and the lobby lists it', async () => {
    const { getClassrooms } = await import('@/lib/supabase/education');
    const { provisionQuickLaunch } = await import('@/components/education/lobby/quickLaunchProvision');
    const intent: QuickLaunchIntent = { source: 'lesson', lessonId: 'l-1', title: 'Unit 4', language: 'en', mode: 'blast', createdAt: 1 };
    const quickStart = () =>
      provisionQuickLaunch(
        {
          defaultClassName: 'My class',
          uiLanguage: 'en',
          listClassrooms: async () => (await getClassrooms('teacher-1')).data,
          createClassroom: async (name, language) => {
            const made = { id: `c-${classes.length + 1}`, teacher_id: 'teacher-1', name, language } as Classroom;
            classes = [made, ...classes];
            return { success: true, data: made };
          },
          getLessonById: async () => ({ id: 'l-1', name: 'Unit 4', words: [{ word: 'river' }] }) as unknown as VocabularyLesson,
          createLesson: async () => ({ data: null, error: { message: 'unused' } }),
        },
        intent,
      );

    expect(await quickStart()).toMatchObject({ ok: true, classroomId: 'c-1' });
    expect((await getClassrooms('teacher-1')).data.map((c) => c.id)).toEqual(['c-1']);
    expect(await quickStart()).toMatchObject({ ok: true, classroomId: 'c-1' });
    expect(classes).toHaveLength(1);
  });
});
